"""El paso `guardianes`: la cara de cada guardián y la portada de su duelo."""
import json
import os
import unittest

from PIL import Image

import cambios
from cambios import aventura, guardianes

AZUL, ROJO = (40, 90, 220), (220, 40, 40)


def criatura(ancho=400, alto=500) -> Image.Image:
    """Una criatura de mentira: un cuerpo azul con la cabeza roja, sobre fondo transparente."""
    dibujo = Image.new('RGBA', (ancho, alto), (0, 0, 0, 0))
    dibujo.paste(AZUL + (255,), (100, 200, 300, 480))
    dibujo.paste(ROJO + (255,), (150, 50, 250, 150))
    return dibujo


class LaCara(unittest.TestCase):
    CABEZA = [0.5, 0.2, 0.125]        # el centro de la cabeza roja y su medio lado, en fracciones del dibujo

    def setUp(self):
        self.cara = guardianes.cara(criatura(), self.CABEZA)
        self.medio = guardianes.LADO_DE_LA_CARA // 2

    def test_es_un_cuadrado_sin_transparencia_con_la_cabeza_al_centro(self):
        self.assertEqual((self.cara.size, self.cara.mode), ((guardianes.LADO_DE_LA_CARA,) * 2, 'RGB'))
        self.assertEqual(self.cara.getpixel((self.medio, self.medio)), ROJO)

    def test_la_cabeza_cabe_entera_y_alrededor_se_ve_el_fondo(self):
        lado = guardianes.LADO_DE_LA_CARA
        for lugar in ((4, self.medio), (lado - 5, self.medio), (self.medio, 4)):
            self.assertGreater(min(self.cara.getpixel(lugar)), 150, lugar)

    def test_una_cabeza_en_la_orilla_del_dibujo_no_deja_huecos_negros(self):
        self.assertGreater(min(guardianes.cara(criatura(), [0.02, 0.02, 0.1]).getpixel((2, 2))), 150)


class LaPortadaDelDuelo(unittest.TestCase):
    def setUp(self):
        self.mapa = Image.new('RGB', (1920, 1280), (90, 200, 120))

    def test_el_guardian_sale_de_cuerpo_entero_al_centro(self):
        portada = guardianes.portada_del_duelo(criatura(), self.mapa, [480, 320], 960)
        ancho, alto = guardianes.PORTADA
        self.assertEqual(portada.size, (ancho, alto))
        self.assertEqual(portada.getpixel((ancho // 2, alto - 60)), AZUL)
        self.assertEqual(portada.getpixel((ancho // 2, 110)), ROJO)

    def test_una_parada_en_la_esquina_no_se_sale_del_mapa(self):
        for parada in ([0, 0], [960, 640]):
            portada = guardianes.portada_del_duelo(criatura(), self.mapa, parada, 960)
            self.assertGreater(portada.getpixel((3, 3))[1], 60, parada)      # verde del mapa, no negro


class LosGuardianes(unittest.TestCase):
    def test_cada_guardian_de_este_paso_es_una_especie_con_anclas(self):
        with open(os.path.join(cambios.HERRAMIENTAS, 'juegos3d', 'src', 'datos', 'anclas.json'), encoding='utf-8') as archivo:
            anclas = json.load(archivo)
        senderos, tierras = cambios.dato('senderos'), aventura.lee_las_aventuras()['tierras']
        de_este_paso = [tierra for tierra in tierras if senderos[tierra]['caraDelGuardian'].startswith(guardianes.CARPETA_DE_IMAGENES)]
        self.assertEqual(len(de_este_paso), 8)
        for tierra in de_este_paso:
            especie, sendero = guardianes.especie_de(tierras[tierra]['guardian']), senderos[tierra]
            self.assertIn(especie, anclas, tierra)
            self.assertEqual(sendero['caraDelGuardian'], 'img/guardianes/%s-cara.webp' % especie)
            self.assertEqual(sendero['portadaDelDuelo']['tamanos'], ', '.join(
                'img/guardianes/%s%s.webp %dw' % (especie, sufijo, ancho) for sufijo, ancho in guardianes.TAMANOS_DE_PORTADA.items()))


if __name__ == '__main__':
    unittest.main()
