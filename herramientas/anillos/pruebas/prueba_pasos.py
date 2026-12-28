"""Los pasos de la herramienta. Lo que debe coincidir entre archivos se revisa contra los archivos de verdad."""
import os
import re
import unittest

from comun import parches
from comun.sitio import Sitio
from pasos import anillos

import cambios
from cambios import modulos, paginas

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))
LOS_DEL_CIERRE = {'anillos.js', 'agenda.js', 'lugares.js'}


class LosModulos(unittest.TestCase):
    def setUp(self):
        self.archivos = modulos.los_archivos()

    def test_solo_piden_archivos_que_van_al_sitio(self):
        van = set(self.archivos) | LOS_DEL_CIERRE
        for nombre, texto in self.archivos.items():
            for pedido in re.findall(r"""(?:from|import\()\s*['"]\./([\w/-]+\.js)['"]""", texto):
                with self.subTest(nombre):
                    self.assertIn(pedido, van)

    def test_el_indice_no_cuenta_lo_que_todavia_no_abre(self):
        indice = self.archivos['misterios/indice.js']
        for capitulo in cambios.dato('misterios'):
            with self.subTest(capitulo['id']):
                self.assertNotIn(capitulo['cabo'], indice)
                self.assertNotIn(capitulo['pistas'][0]['texto'], indice)

    def test_el_sitio_los_tiene_al_dia(self):
        for nombre, contenido in self.archivos.items():
            with self.subTest(nombre):
                self.assertEqual(SITIO.lee('anillos/' + nombre), contenido)


class LasPaginas(unittest.TestCase):
    def test_la_pagina_existe_una_vez_en_cada_entrada(self):
        for nombre in ('misterio.html', 'mundo.html', 'secretos.html', 'hallazgos.html'):
            with self.subTest(nombre):
                self.assertEqual(SITIO.lee(nombre).count('<a href="anillos.html">'), 1)
        self.assertEqual(SITIO.lee('ayuda.html').count('id="los-anillos-del-gran-arbol"'), 1)

    def test_los_enlaces_de_los_textos_existen(self):
        for recurso in ('pagina.html', 'entrada-ayuda.html', 'noticia.html'):
            for enlace in re.findall(r'href="([^"#?]+)', cambios.recurso(recurso)):
                with self.subTest(recurso):
                    self.assertTrue(enlace == paginas.PAGINA or SITIO.existe(enlace))

    def test_los_rumores_llevan_a_paginas_que_existen(self):
        for rumor in (rumor for paquete in cambios.dato('rumores') for rumor in paquete['rumores'] if 'enlace' in rumor):
            with self.subTest(rumor['id']):
                self.assertTrue(SITIO.existe(re.split('[?#]', rumor['enlace'][0])[0]))


class LaCopiaSinConexion(unittest.TestCase):
    def test_todo_lo_que_se_descarga_va_en_ella(self):
        van = {archivo for patron in anillos.AL_MANIFIESTO for archivo in SITIO.archivos(patron)}
        en_disco = set(SITIO.archivos('anillos/**/*.js')) | set(SITIO.archivos('anillos/*.css'))
        self.assertEqual(en_disco - van, set())

    def test_cada_lugar_que_se_nombra_tiene_nombre_y_pagina(self):
        lugares = parches.lee_tabla(SITIO.lee('anillos/lugares.js'), 'export const LUGARES = ')
        for clave, lugar in lugares.items():
            with self.subTest(clave):
                self.assertTrue(lugar['nombre'] and SITIO.existe(re.split('[?#]', lugar['pagina'])[0]))


if __name__ == '__main__':
    unittest.main()
