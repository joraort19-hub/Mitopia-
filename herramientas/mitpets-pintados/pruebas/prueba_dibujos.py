"""Este sitio: cada Mitpet que JROV pintó está entero, en los cuatro motores y en la Enciclopedia."""
import json
import os
import re
import unittest

from PIL import Image

from comun import parches
from comun.sitio import Sitio

import cambios
from cambios import acomodo, dato, dibujos

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))
DIBUJOS = dato('dibujos')
_FICHA = re.compile(r'<a class="mp245" id="(\w+)"[^>]*? data-pint="([^"]*)"')


class EsteSitio(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tablas = [parches.lee_tabla(SITIO.lee(motor), dibujos.TABLA) for motor in dibujos.MOTORES]
        cls.fichas = {especie: set(filter(None, pinceles.split(','))) for especie, pinceles in _FICHA.findall(SITIO.lee('especies.html'))}

    def test_cada_dibujo_sale_de_un_archivo_distinto(self):
        self.assertEqual(len(set(DIBUJOS.values())), len(DIBUJOS))

    def test_cada_dibujo_esta_entero_y_a_su_medida(self):
        for nombre in DIBUJOS:
            with self.subTest(nombre), Image.open(SITIO.ruta('%s/%s.webp' % (dibujos.CARPETA, nombre))) as dibujo:
                self.assertEqual(dibujo.mode, 'RGBA')
                self.assertLessEqual(dibujo.height, dibujos.ALTO)
                self.assertGreater(dibujo.height, dibujos.ALTO * .6)
                self.assertEqual(dibujo.getbbox(), (0, 0, *dibujo.size), 'le sobra orilla transparente')

    def test_los_cuatro_motores_dicen_lo_mismo(self):
        for motor, tabla in zip(dibujos.MOTORES, self.tablas):
            self.assertEqual(json.dumps(tabla), json.dumps(self.tablas[0]), motor)

    def test_cada_dibujo_tiene_su_caja_se_ve_entero_y_no_se_deforma(self):
        for nombre in DIBUJOS:
            with self.subTest(nombre):
                x, y, ancho, alto, *ventana = self.tablas[0][nombre.replace('-', '|')]
                izquierda, arriba, de_ancho, de_alto = (float(medida) for medida in ventana[0].split()) if ventana else acomodo.VENTANA
                self.assertTrue(izquierda <= x and arriba <= y and x + ancho <= izquierda + de_ancho + .1 and y + alto <= arriba + de_alto + .1)
                with Image.open(SITIO.ruta('%s/%s.webp' % (dibujos.CARPETA, nombre))) as dibujo:
                    self.assertAlmostEqual(ancho / alto, dibujo.width / dibujo.height, delta=.02)

    def test_la_enciclopedia_y_el_motor_conocen_los_mismos(self):
        del_motor = {tuple(clave.split('|')) for clave in self.tablas[0]}
        de_las_fichas = {(especie, pincel) for especie, pinceles in self.fichas.items() for pincel in pinceles}
        self.assertEqual(de_las_fichas, del_motor)

    def test_no_hay_dibujos_sueltos_ni_cajas_sin_dibujo(self):
        archivos = {nombre[:-len('.webp')].replace('-', '|') for nombre in os.listdir(SITIO.ruta(dibujos.CARPETA)) if nombre.endswith('.webp')}
        self.assertEqual(archivos, set(self.tablas[0]))
