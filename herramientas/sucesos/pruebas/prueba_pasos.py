"""Los pasos de la herramienta: que limpien lo que iba encima de los dibujos y que el sitio tenga lo de hoy.

Desde herramientas/sucesos:  python3 -m unittest pruebas.prueba_pasos
"""
import os
import re
import unittest

from comun.sitio import Sitio

import cambios
from cambios import ayuda, encimados, estilos, modulos

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))


class LosEncimados(unittest.TestCase):
    def test_ninguna_hoja_conserva_sus_estilos(self):
        for patron in encimados.HOJAS:
            hoja = SITIO.lee(SITIO.unico(patron))
            for clase in encimados.JUBILADAS:
                with self.subTest(patron, clase=clase):
                    self.assertIsNone(re.search(r'\.%s(?![\w-])' % re.escape(clase), hoja))

    def test_ningun_guion_ni_pagina_las_usa(self):
        archivos = ['portal.js'] + [nombre for nombre in os.listdir(SITIO.raiz) if nombre.endswith('.html')]
        for nombre in archivos:
            texto = SITIO.lee(nombre)
            for clase in encimados.JUBILADAS:
                with self.subTest(nombre, clase=clase):
                    self.assertIsNone(re.search(r'class=\\?"[^"]*(?<![\w-])%s(?![\w-])' % re.escape(clase), texto))


class LosModulos(unittest.TestCase):
    def test_el_sitio_los_tiene_al_dia(self):
        for nombre, contenido in modulos.los_archivos().items():
            with self.subTest(nombre):
                self.assertEqual(SITIO.lee('sucesos/' + nombre), contenido)

    def test_solo_piden_archivos_que_existen(self):
        for nombre, texto in modulos.los_archivos().items():
            for pedido in re.findall(r"""(?:from |import\()'([^']+)'""", texto):
                with self.subTest(nombre, pedido=pedido):
                    self.assertTrue(os.path.exists(os.path.join(SITIO.raiz, 'sucesos', pedido)))


class LosEstilosYLaAyuda(unittest.TestCase):
    def test_estan_al_dia_y_volver_a_correrlos_no_cambia_nada(self):
        for nombre, pon in ((SITIO.unico(cambios.HOJA), estilos.ponlos), (ayuda.PAGINA, ayuda.en_la_ayuda)):
            with self.subTest(nombre):
                self.assertEqual(pon(SITIO.lee(nombre)), SITIO.lee(nombre))

    def test_los_enlaces_de_los_textos_existen(self):
        for recurso in ('entrada-ayuda.html', 'noticia.html'):
            for enlace in re.findall(r'(?:href|src)="([^"#?]+)', cambios.recurso(recurso)):
                with self.subTest(recurso, enlace=enlace):
                    self.assertTrue(os.path.exists(os.path.join(SITIO.raiz, enlace)))


if __name__ == '__main__':
    unittest.main()
