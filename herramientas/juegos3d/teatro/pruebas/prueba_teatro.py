import json
import pathlib
import re
import tempfile
import unittest

import numpy as np
from PIL import Image, ImageDraw

import arma
import provisionales
import recortes

AQUI = pathlib.Path(arma.__file__).resolve().parent
RECETAS = sorted(AQUI.glob('*.json'))
JUEGOS = AQUI.parent / 'src' / 'juegos'
ORIGENES = ('archivo', 'de', 'dibujo')


def medida(ruta: pathlib.Path) -> tuple[int, int]:
    with Image.open(ruta) as imagen:
        return imagen.size


def disco(lado: int = 120, radio: int = 30, color=(200, 40, 40, 255)) -> Image.Image:
    """Un círculo de color en medio de un lienzo transparente."""
    imagen = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    centro = lado // 2
    ImageDraw.Draw(imagen).ellipse([centro - radio, centro - radio, centro + radio, centro + radio], fill=color)
    return imagen


class Recortes(unittest.TestCase):
    def test_ajustar_quita_el_aire_de_alrededor(self):
        ajustada = recortes.ajusta_a_la_figura(disco(radio=30))
        self.assertEqual(ajustada.size, (61, 61))

    def test_la_orilla_de_papel_es_blanca_y_rodea_a_la_figura(self):
        con_orilla = recortes.con_orilla_de_papel(recortes.ajusta_a_la_figura(disco()), 6)
        self.assertEqual(con_orilla.size, (61 + 12, 61 + 12))
        centro = con_orilla.height // 2
        self.assertEqual(con_orilla.getpixel((2, centro)), (255, 255, 255, 255))      # papel a la izquierda del disco
        self.assertEqual(con_orilla.getpixel((centro, centro)), (200, 40, 40, 255))   # la figura sigue intacta
        self.assertEqual(con_orilla.getpixel((0, 0))[3], 0)                           # la esquina sigue vacía

    def test_sin_orilla_la_pieza_no_cambia(self):
        pieza = disco()
        self.assertIs(recortes.con_orilla_de_papel(pieza, 0), pieza)

    def test_lo_transparente_queda_blanco_por_debajo(self):
        limpia = recortes.sin_bordes_oscuros(disco())
        self.assertEqual(limpia.getpixel((0, 0)), (255, 255, 255, 0))

    def test_la_pieza_terminada_mide_el_alto_pedido_con_todo_y_orilla(self):
        self.assertEqual(recortes.termina_la_pieza(disco(), 200, 0.05).height, 200)
        self.assertEqual(recortes.termina_la_pieza(disco(), 200, 0).height, 200)

    def test_una_textura_sin_costuras_empata_orilla_con_orilla(self):
        rampa = np.linspace(0, 255, 64, dtype=np.uint8)
        con_costura = Image.fromarray(np.stack([np.tile(rampa, (48, 1))] * 3, axis=-1), 'RGB')   # oscuro a la izquierda, claro a la derecha
        pixeles = np.asarray(recortes.sin_costuras(con_costura), dtype=int)
        self.assertLess(np.abs(pixeles[:, 0] - pixeles[:, -1]).max(), 12)
        self.assertLess(np.abs(pixeles[0] - pixeles[-1]).max(), 12)
        self.assertEqual(pixeles.shape, (48, 64, 3))


class Provisionales(unittest.TestCase):
    def test_cada_dibujo_sale_del_alto_pedido_y_con_transparencia(self):
        for nombre, dibuja in provisionales.DIBUJOS.items():
            with self.subTest(nombre):
                imagen = dibuja(96)
                self.assertEqual((imagen.mode, imagen.height), ('RGBA', 96))
                transparencia = imagen.getchannel('A').getextrema()
                self.assertEqual(transparencia, (0, 255))


class Recetas(unittest.TestCase):
    def test_hay_recetas(self):
        self.assertTrue(RECETAS)

    def test_cada_pieza_dice_de_donde_sale_y_cuanto_mide(self):
        for ruta in RECETAS:
            receta = json.loads(ruta.read_text(encoding='utf-8'))
            self.assertRegex(receta['carpeta'], r'^img/teatro/[a-z0-9-]+$')
            for nombre, pieza in receta['piezas'].items():
                with self.subTest(receta=ruta.name, pieza=nombre):
                    self.assertRegex(nombre, r'^[a-z0-9-]+$')
                    self.assertEqual(sum(origen in pieza for origen in ORIGENES), 1, 'una pieza sale de un solo lugar')
                    self.assertGreater(pieza['alto'], 0)
                    if 'de' in pieza:
                        self.assertEqual(len(pieza['caja']), 4)
                        self.assertTrue((arma.SITIO / pieza['de']).is_file(), pieza['de'])
                        self.assertIn('provisional', pieza, 'un recorte de otra ilustración siempre es provisional')
                    if 'dibujo' in pieza:
                        self.assertIn(pieza['dibujo'], provisionales.DIBUJOS)
                        self.assertIn('provisional', pieza, 'una figura hecha por código siempre es provisional')

    def test_el_sitio_tiene_cada_pieza_de_cada_receta(self):
        for ruta in RECETAS:
            receta = json.loads(ruta.read_text(encoding='utf-8'))
            for nombre in receta['piezas']:
                with self.subTest(receta=ruta.name, pieza=nombre):
                    self.assertTrue((arma.SITIO / receta['carpeta'] / f'{nombre}.webp').is_file())

    def test_el_juego_solo_pide_piezas_que_su_receta_arma(self):
        for ruta in RECETAS:
            piezas = json.loads(ruta.read_text(encoding='utf-8'))['piezas']
            fuente = (JUEGOS / f'{ruta.stem}.js').read_text(encoding='utf-8')
            lista = re.search(r'const PIEZAS = \[(.*?)\];', fuente, re.S)
            self.assertIsNotNone(lista, f'{ruta.stem}.js declara sus piezas en PIEZAS')
            pedidas = re.findall(r"'([a-z0-9-]+)'", lista.group(1))
            self.assertEqual(sorted(pedidas), sorted(piezas))


class Armado(unittest.TestCase):
    def test_arma_una_receta_con_piezas_ya_recortadas_dibujos_y_trozos_enteros(self):
        with tempfile.TemporaryDirectory() as carpeta:
            sitio = pathlib.Path(carpeta)
            disco().save(sitio / 'entregada.png')
            Image.new('RGB', (80, 40), (30, 60, 90)).save(sitio / 'fondo.png')
            receta = {'carpeta': 'img/teatro/prueba', 'orilla': 0.05, 'piezas': {
                'entregada': {'archivo': 'entregada.png', 'alto': 64},
                'dibujada': {'dibujo': 'estrella', 'alto': 48, 'provisional': 'figura hecha por código'},
                'suelo': {'de': 'fondo.png', 'caja': [0, 0, 80, 40], 'entera': True, 'mosaico': True, 'alto': 20, 'provisional': 'trozo de prueba'},
            }}
            hechas = arma.arma_receta(receta, sitio)
            self.assertEqual(len(hechas), 3)
            medidas = {nombre: medida(sitio / 'img/teatro/prueba' / f'{nombre}.webp') for nombre in receta['piezas']}
            self.assertEqual(medidas['entregada'], (64, 64))
            self.assertEqual(medidas['dibujada'][1], 48)
            self.assertEqual(medidas['suelo'], (40, 20))
            self.assertIn('(provisional)', hechas[1])
            self.assertNotIn('(provisional)', hechas[0])


if __name__ == '__main__':
    unittest.main()
