"""El sitio de hoy: cada página con sus hojas y sus pestañas, y ninguna dirección que no abra algo."""
import argparse
import glob
import importlib
import os
import re
import shutil
import tempfile
import unittest
from unittest import mock

from comun import hojas
from comun.sitio import Sitio

from cambios import CARPETA, dato, direcciones

RAIZ = os.path.dirname(os.path.dirname(CARPETA))
SITIO = Sitio(RAIZ)
VISTAS = {vista.direccion: vista for vista in hojas.vistas(SITIO)}
PASOS = ('junta', 'direcciones', 'lugares', 'textos', 'fiestas', 'menu', 'marco')
LO_QUE_TOCAN = ('*.html', '*.js', '*.css', 'manifest.json', 'img/fiestas/*.svg', 'tesoros/*.js', 'secretos/**/*.js', 'anillos/**/*.js', 'trenza/**/*.js',
                'sucesos/**/*.js')


class LasHojas(unittest.TestCase):
    def test_cada_una_de_la_tabla_esta_en_su_pagina_y_ya_no_tiene_archivo_propio(self):
        for pagina, tabla in dato('paginas').items():
            for lugar, (clave, _, archivo, *_) in enumerate(tabla.get('hojas', ())):
                with self.subTest(pagina=pagina, hoja=clave):
                    self.assertIn(hojas.direccion(pagina, clave, not lugar), VISTAS)
                    self.assertTrue(not archivo or archivo == pagina or not SITIO.existe(archivo))

    def test_las_pestanas_son_las_de_su_pagina_y_marcan_en_cual_estas(self):
        for pagina, tabla in dato('paginas').items():
            if tabla.get('sin_pestanas') or 'hojas' not in tabla:
                continue
            suyas = [hojas.direccion(pagina, clave, not lugar) for lugar, (clave, *_) in enumerate(tabla['hojas'])]
            for direccion in suyas:
                with self.subTest(direccion):
                    barra = re.search(r'<nav class="ir-a hojas".*?</nav>', VISTAS[direccion].contenido, re.S).group(0)
                    self.assertEqual(re.findall(r'<a href="([^"]+)"', barra), suyas)
                    self.assertEqual(re.findall(r'<a href="([^"]+)" aria-current="page"', barra), [direccion])

    def test_cada_una_tiene_un_titulo_que_no_se_repite_en_su_pagina(self):
        for archivo in dato('paginas'):
            titulos = [vista.titulo for vista in hojas.vistas(SITIO, archivo)]
            self.assertEqual(len(set(titulos)), len(titulos), archivo)

    def test_dentro_de_una_pagina_no_hay_dos_cosas_con_el_mismo_nombre(self):
        """Solo hay una hoja a la vez, así que el mismo «id» en dos hojas no choca; en una misma hoja, sí."""
        for direccion, vista in VISTAS.items():
            ids = re.findall(r'\sid="?([\w-]+)', vista.contenido)
            self.assertEqual({uno for uno in ids if ids.count(uno) > 1}, set(), direccion)


class LasDirecciones(unittest.TestCase):
    def test_las_de_antes_abren_algo(self):
        for antes, hoy in direcciones.mudadas(SITIO).items():
            with self.subTest(antes):
                self.assertFalse(SITIO.existe(antes))
                self.assertIn(hoy, VISTAS)

    def test_ningun_enlace_lleva_a_donde_no_hay_nada(self):
        for direccion, vista in VISTAS.items():
            for destino in set(re.findall(r'<(?:a|area)\b[^>]*\bhref="([\w-]+\.html[^"#]*)', vista.contenido)):
                self.assertIn(hojas.sin_lugar(re.sub(r'(?:&amp;|&|\?)(?!hoja=)\w+=[^&"]*', '', destino)), VISTAS, '%s lleva a %s' % (direccion, destino))


class LosPasos(unittest.TestCase):
    def test_correrlos_otra_vez_no_cambia_nada(self):
        with tempfile.TemporaryDirectory() as carpeta, mock.patch('cambios.direcciones.de_las_herramientas', return_value=0), \
                mock.patch('cambios.lugares.de_las_herramientas', return_value=0):
            archivos = sorted({archivo for patron in LO_QUE_TOCAN for archivo in glob.glob(patron, root_dir=RAIZ, recursive=True)})
            for archivo in archivos:
                os.makedirs(os.path.dirname(os.path.join(carpeta, archivo)), exist_ok=True)
                shutil.copy(os.path.join(RAIZ, archivo), os.path.join(carpeta, archivo))
            for paso in PASOS:
                importlib.import_module('cambios.' + paso).ejecuta(argparse.Namespace(sitio=carpeta, desde=None, solo_el_sitio=False))
            copia = Sitio(carpeta)
            self.assertEqual([archivo for archivo in archivos if not copia.existe(archivo) or copia.lee(archivo) != SITIO.lee(archivo)], [])


if __name__ == '__main__':
    unittest.main()
