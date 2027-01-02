"""El orden en que una página pide lo que necesita."""
import os
import re
import unittest

from cambios import CARPETA, orden
from comun.sitio import Sitio

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
PAGINA = ('<link rel="stylesheet" href="portal.401d75d6.css"><link rel="stylesheet" href="pieles.css">\n<script src="pref.js"></script>\n'
          '<body><script src="datos.js"></script>\n<script src="portal.js"></script></body>')


class LosAnuncios(unittest.TestCase):
    def setUp(self):
        self.puesta = orden.pon(PAGINA)

    def test_van_en_el_orden_en_que_se_usan(self):
        self.assertEqual(re.findall(r'href="([^"]+)" as="script"', self.puesta), ['pref-min.js', 'datos.js', 'portal.js'])

    def test_el_encabezado_va_entre_las_preferencias_y_los_demas(self):
        en_fila = re.findall(r'rel="preload" href="([^"]+)"', self.puesta)
        self.assertEqual(en_fila[0], 'pref-min.js')
        self.assertTrue(all('img/pieles/' in una for una in en_fila[1:3]))

    def test_dos_veces_deja_lo_mismo(self):
        self.assertEqual(orden.pon(self.puesta), self.puesta)

    def test_carga_las_copias_ligeras(self):
        self.assertNotRegex(self.puesta, r'href="(?:portal\.\w+|pieles)\.css"|src="pref\.js"')

    def test_una_pagina_sin_portal_se_queda_igual(self):
        suelta = '<title>Sin portal</title><script src="otro.js"></script>'
        self.assertEqual(orden.pon(suelta), suelta)


class ElSitio(unittest.TestCase):
    def test_ninguna_pagina_se_quedo_atras(self):
        for pagina in SITIO.archivos('*.html'):
            with self.subTest(pagina):
                self.assertEqual(orden.pon(SITIO.lee(pagina)), SITIO.lee(pagina), 'falta correr el paso «orden»')


if __name__ == '__main__':
    unittest.main()
