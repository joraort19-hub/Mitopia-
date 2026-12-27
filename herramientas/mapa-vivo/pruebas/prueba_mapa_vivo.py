"""Pruebas de la herramienta de mapas con profundidad.

Desde herramientas/mapa-vivo:  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
from __future__ import annotations

import json
import pathlib
import sys
import tempfile
import unittest

import numpy as np
from PIL import Image

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))

import arma  # noqa: E402
import figuras  # noqa: E402
import pagina  # noqa: E402
import relieve  # noqa: E402
import zonas  # noqa: E402

BASE = (100, 80)
AGUA, PASTO = (60, 150, 230), (110, 190, 90)


def ilustracion_de_prueba() -> Image.Image:
    """Un prado con un río que baja derecho por el centro (de x = 40 a x = 60)."""
    imagen = Image.new('RGB', BASE, PASTO)
    imagen.paste(AGUA, (40, 0, 60, 80))
    return imagen


RECETA = {
    'mapa': 'prado', 'pagina': 'prado.html', 'ilustracion': 'img/prado.webp', 'base': list(BASE),
    'relieve': {
        'tamano': [50, 40], 'horizonte': [[0, 10], [100, 10]], 'colinas': [[0, 20], [100, 20]],
        'cielo': 0.0, 'colina': 0.25, 'suelo': {'lejos': 0.4, 'cerca': 0.8},
        'primer_plano': [{'caja': [0, 70, 20, 80], 'profundidad': 0.95}], 'acostados': ['lago.html'],
    },
    'zonas': {'tamano': [100, 80]},
    'agua': {'color': {'tono': [180, 240], 'saturacion': 0.3, 'brillo': 0.5}, 'rios': [{'cauce': [[50, 0], [50, 80]], 'ancho': 30}]},
    'mecida': [{'elipse': [20, 40, 10, 10], 'fuerza': 0.5}],
    'flota': [{'caja': [70, 0, 90, 8]}],
}
PAGINA = (
    '<map name="m"><area data-etq="60|24|30|10|14" shape="rect" coords="70,30,90,60" href="casa.html" alt="Casa">'
    '<area shape="rect" coords="0,40,30,70" href="lago.html" alt="Lago">'
    '<area shape="circle" coords="5,5,3" href="sol.html" alt="Sol"></map>'
)


class Figuras(unittest.TestCase):
    def test_la_rejilla_da_el_centro_de_cada_pixel_en_medidas_de_la_base(self):
        xs, ys = figuras.rejilla((10, 8), BASE)
        self.assertEqual(xs.shape, (8, 10))
        self.assertAlmostEqual(xs[0, 0], 5)
        self.assertAlmostEqual(ys[-1, 0], 75)

    def test_la_linea_quebrada_se_lee_en_cualquier_x_aunque_venga_desordenada(self):
        alturas = figuras.altura_de_la_linea([[100, 30], [0, 10]], np.array([0.0, 50.0, 100.0]))
        np.testing.assert_allclose(alturas, [10, 20, 30])

    def test_junto_al_cauce_da_la_distancia_y_el_rumbo_rio_abajo(self):
        xs, ys = np.array([[60.0]]), np.array([[40.0]])
        distancia, corre_x, corre_y = figuras.junto_al_cauce(xs, ys, [[50, 0], [50, 80]])
        self.assertAlmostEqual(distancia[0, 0], 10)
        self.assertAlmostEqual(corre_x[0, 0], 0)
        self.assertAlmostEqual(corre_y[0, 0], 1)

    def test_un_cauce_al_reves_corre_al_reves(self):
        _, _, corre_y = figuras.junto_al_cauce(np.array([[50.0]]), np.array([[40.0]]), [[50, 80], [50, 0]])
        self.assertAlmostEqual(corre_y[0, 0], -1)


    def test_dentro_de_un_poligono_aunque_no_sea_recto(self):
        ele = {'poligono': [[0, 0], [40, 0], [40, 20], [20, 20], [20, 60], [0, 60]]}
        xs, ys = np.array([10.0, 30.0, 30.0]), np.array([50.0, 10.0, 50.0])
        self.assertEqual(figuras.en_la_figura(xs, ys, ele).tolist(), [True, True, False])

    def test_un_tono_que_da_la_vuelta_reconoce_los_rojos_y_los_rosas(self):
        colores = Image.new('RGB', (3, 1))
        for x, color in enumerate([(230, 60, 120), (230, 70, 40), AGUA]):
            colores.putpixel((x, 0), color)
        self.assertEqual(figuras.del_color(colores, {'tono': [320, 30]})[0].tolist(), [True, True, False])


class Pagina(unittest.TestCase):
    def test_lee_las_zonas_rectangulares_con_su_destino(self):
        leidas = pagina.zonas_de_la_pagina(PAGINA)
        self.assertEqual(leidas, [
            {'destino': 'casa.html', 'caja': [70, 30, 90, 60], 'letrero': [60, 24, 90, 34]},
            {'destino': 'lago.html', 'caja': [0, 40, 30, 70]},
        ])

    def test_las_acostadas_no_cuentan_como_de_pie(self):
        self.assertEqual(arma.cajas_de_pie(pagina.zonas_de_la_pagina(PAGINA), ['lago.html']), [[70, 30, 90, 60]])


class Relieve(unittest.TestCase):
    def setUp(self):
        self.fondo = relieve.profundidad(RECETA['relieve'], [[70, 30, 90, 60]], [], (100, 80), BASE)

    def test_el_cielo_es_lo_mas_lejano_y_el_suelo_se_acerca_hacia_abajo(self):
        self.assertLess(self.fondo[2, 50], 0.05)
        self.assertAlmostEqual(self.fondo[15, 50], 0.25, delta=0.03)
        self.assertGreater(self.fondo[75, 50], self.fondo[30, 50])

    def test_lo_que_esta_de_pie_toma_entero_la_profundidad_del_suelo_que_pisa(self):
        arriba, abajo = self.fondo[35, 80], self.fondo[55, 80]
        self.assertAlmostEqual(arriba, abajo, delta=0.01)
        self.assertGreater(arriba, self.fondo[35, 50])  # más cerca que el suelo de su misma altura

    def test_un_letrero_queda_en_un_solo_plano_aunque_tape_cielo_y_suelo(self):
        con_letrero = relieve.profundidad(RECETA['relieve'], [], [[30, 5, 50, 30]], (100, 80), BASE)
        en_el_letrero = con_letrero[5:30, 30:50]
        self.assertAlmostEqual(en_el_letrero.min(), en_el_letrero.max())
        self.assertGreater(en_el_letrero[0, 0], con_letrero[2, 80])    # ya no es cielo...
        self.assertLess(en_el_letrero[0, 0], con_letrero[29, 80])      # ...ni el suelo de más abajo

    def test_el_primer_plano_queda_delante_de_todo(self):
        self.assertGreater(self.fondo[76, 8], 0.9)

    def test_un_plano_lejano_queda_detras_de_lo_que_esta_de_pie(self):
        receta = {**RECETA['relieve'], 'lejanos': [{'caja': [40, 20, 100, 80], 'profundidad': 0.1}]}
        fondo = relieve.profundidad(receta, [[70, 30, 90, 60]], [], (100, 80), BASE)
        self.assertAlmostEqual(fondo[50, 50], 0.1, delta=0.02)
        self.assertGreater(fondo[50, 80], 0.6)

    def test_la_corriente_sigue_al_cauce_y_fuera_del_rio_no_hay(self):
        corre_x, corre_y = relieve.corriente(RECETA['agua']['rios'], (100, 80), BASE)
        self.assertAlmostEqual(corre_y[40, 50], 1, delta=0.02)
        self.assertAlmostEqual(corre_x[40, 50], 0, delta=0.02)
        self.assertAlmostEqual(corre_y[40, 10], 0, delta=0.02)

    def test_la_imagen_guarda_la_corriente_alrededor_del_gris_medio(self):
        quieta = relieve.imagen(np.zeros((2, 2)), np.zeros((2, 2)), np.zeros((2, 2)))
        self.assertEqual(quieta.getpixel((0, 0)), (0, 128, 128))


class Zonas(unittest.TestCase):
    def setUp(self):
        self.imagen = zonas.imagen(ilustracion_de_prueba(), RECETA, BASE)

    def test_el_agua_es_lo_que_tiene_color_de_agua_junto_al_cauce(self):
        self.assertGreater(self.imagen.getpixel((50, 40))[0], 240)   # el río
        self.assertLess(self.imagen.getpixel((37, 40))[0], 20)       # pasto dentro del ancho del cauce
        self.assertLess(self.imagen.getpixel((10, 40))[0], 5)        # lejos del río

    def test_un_rio_puede_traer_su_propio_color(self):
        de_pasto = {**RECETA, 'agua': {**RECETA['agua'], 'rios': [
            {'cauce': [[20, 0], [20, 80]], 'ancho': 20, 'color': {'tono': [60, 160], 'saturacion': 0.2}}]}}
        self.assertGreater(zonas.imagen(ilustracion_de_prueba(), de_pasto, BASE).getpixel((20, 40))[0], 240)

    def test_un_letrero_encima_de_una_zona_se_queda_quieto(self):
        con_letrero = zonas.imagen(ilustracion_de_prueba(), RECETA, BASE, [[45, 30, 55, 50]])
        self.assertEqual(con_letrero.getpixel((50, 40)), (0, 0, 0))
        self.assertGreater(con_letrero.getpixel((50, 10))[0], 240)

    def test_la_mecida_lleva_la_fuerza_de_su_figura(self):
        self.assertAlmostEqual(self.imagen.getpixel((20, 40))[1], 128, delta=3)
        self.assertEqual(self.imagen.getpixel((80, 40))[1], 0)

    def test_lo_que_flota_va_en_su_canal(self):
        self.assertGreater(self.imagen.getpixel((80, 4))[2], 240)
        self.assertEqual(self.imagen.getpixel((80, 40))[2], 0)


class Arma(unittest.TestCase):
    def test_deja_las_dos_imagenes_en_el_sitio_sin_perdida_y_a_su_tamano(self):
        with tempfile.TemporaryDirectory() as carpeta:
            sitio = pathlib.Path(carpeta)
            (sitio / 'img').mkdir()
            ilustracion_de_prueba().save(sitio / 'img/prado.webp', 'WEBP', lossless=True)
            (sitio / 'prado.html').write_text(PAGINA, encoding='utf-8')
            hechas = arma.arma_receta(RECETA, sitio)
            self.assertEqual(len(hechas), 2)
            with Image.open(sitio / 'img/vivo/prado-relieve.webp') as fondo, Image.open(sitio / 'img/vivo/prado-zonas.webp') as movil:
                self.assertEqual(fondo.size, (50, 40))
                self.assertEqual(movil.size, (100, 80))
                self.assertGreater(movil.convert('RGB').getpixel((50, 40))[0], 240)

    def test_cada_receta_se_arma_con_el_sitio_de_verdad_y_lo_que_se_mueve_no_se_come_el_mapa(self):
        for ruta in sorted(pathlib.Path(arma.AQUI).glob('*.json')):
            receta = json.loads(ruta.read_text(encoding='utf-8'))
            with self.subTest(mapa=receta['mapa']), tempfile.TemporaryDirectory() as carpeta:
                self.assertEqual(ruta.stem, receta['mapa'])
                copia = pathlib.Path(carpeta)
                (copia / 'img').mkdir()
                for archivo in (receta['pagina'], receta['ilustracion']):
                    (copia / archivo).write_bytes((arma.SITIO / archivo).read_bytes())
                self.assertEqual(len(arma.arma_receta(receta, copia)), 2)
                with Image.open(copia / f"img/vivo/{receta['mapa']}-zonas.webp") as movil:
                    canales = np.asarray(movil.convert('RGB')) > 128
                agua, mecida, flota = canales.reshape(-1, 3).mean(axis=0)
                self.assertGreater(agua + mecida + flota, 0.02)
                self.assertEqual(agua > 0, 'agua' in receta)   # el agua se reconoció por su color
                self.assertLess(max(agua, mecida, flota), 0.2)


if __name__ == '__main__':
    unittest.main()
