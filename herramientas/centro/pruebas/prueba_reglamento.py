"""El Reglamento y los otros dos pasos sobre una copia de los archivos del sitio que tocan."""
import argparse
import glob
import os
import re
import shutil
import tempfile
import unittest

from comun import catalogo
from comun.sitio import Sitio

import cambios
from cambios import mando, reglamento, respuesta

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(cambios.CARPETA))
LO_QUE_TOCAN = ('*.html', '*.js', 'en-linea.css', 'portal.*.css')
PASOS = (reglamento, respuesta, mando)


def archivos(carpeta: str) -> dict[str, str]:
    contenido = {}
    for ruta in glob.glob(os.path.join(carpeta, '*.*')):
        with open(ruta, encoding='utf8') as archivo:
            contenido[os.path.basename(ruta)] = archivo.read()
    return contenido


class LosPasos(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.carpeta = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.carpeta.cleanup)
        for patron in LO_QUE_TOCAN:
            for ruta in glob.glob(os.path.join(RAIZ_DEL_SITIO, patron)):
                shutil.copy(ruta, cls.carpeta.name)
        cls.aplica()
        cls.sitio = Sitio(cls.carpeta.name)

    @classmethod
    def aplica(cls):
        for paso in PASOS:
            paso.ejecuta(argparse.Namespace(sitio=cls.carpeta.name))

    def test_correrlos_otra_vez_no_cambia_nada(self):
        antes = archivos(self.carpeta.name)
        self.aplica()
        self.assertEqual(archivos(self.carpeta.name), antes)

    def test_la_pagina_es_del_reglamento_y_no_le_queda_nada_del_molde(self):
        pagina = self.sitio.lee('reglamento.html')
        self.assertIn('<title>Reglamento de Mitopía', pagina)
        self.assertEqual(pagina.count('<h1>'), 1)
        self.assertNotIn('arbol-dyn', pagina)
        for guion in ('social-config.js', 'en-linea.js', 'reglamento.js'):
            self.assertEqual(pagina.count('<script src="%s">' % guion), 1)

    def test_son_diez_reglas_con_un_icono_cada_una(self):
        reglas = re.search(r'<section class="regl-tronco".*?</section>', self.sitio.lee('reglamento.html'), re.S).group(0)
        self.assertEqual(reglas.count('<li>'), 10)
        self.assertEqual(len(set(re.findall(r'class="ic (ic-\w+)"', reglas))), 10, 'hay un icono repetido')

    def test_los_enlaces_de_la_pagina_existen(self):
        pagina = self.sitio.lee('reglamento.html')
        for destino in set(re.findall(r'href="([\w-]+\.html)', pagina)):
            self.assertTrue(os.path.exists(os.path.join(RAIZ_DEL_SITIO, destino)), destino)
        for ancla in set(re.findall(r'href="#([\w-]+)"', cambios.recurso('reglamento.html'))):
            self.assertIn('id="%s"' % ancla, pagina)

    def test_se_llega_desde_donde_hace_falta(self):
        for archivo in ('arbol.html', 'ayuda.html', 'entrar.html', 'sitio.html', 'plaza.js', 'jugadores.js', 'portal.js',
                        self.sitio.unico('marco.*.js')):
            self.assertIn('reglamento.html', self.sitio.lee(archivo), archivo)

    def test_el_buscador_lo_encuentra(self):
        self.assertIn('reglamento.html', str(catalogo.lee(self.sitio.lee(self.sitio.unico('catalogo.*.js')))))

    def test_la_cola_sustituye_a_la_lista_de_antes(self):
        centro = self.sitio.lee('mando-nube.js')
        self.assertEqual(len(re.findall(r'function reportes\(', centro)), 1)
        self.assertNotIn('"Atendido"', centro)


class LaCuentaDelMapaDelSitio(unittest.TestCase):
    def test_suma_una_pagina_una_sola_vez(self):
        antes = ('Todas las páginas de Mitopía (148). <li><a href="reabastecimiento.html">Guía de reabastecimiento</a></li>')
        una = reglamento.en_el_mapa_del_sitio(antes)
        self.assertIn('(149)', una)
        self.assertEqual(reglamento.en_el_mapa_del_sitio(una), una)


if __name__ == '__main__':
    unittest.main()
