"""Una copia de los archivos del sitio que tocan los pasos, con todos ya corridos (menos el cierre)."""
import argparse
import glob
import importlib
import os
import shutil
import tempfile
import unittest

from comun.sitio import Sitio

import cambios

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(cambios.CARPETA))
LO_QUE_TOCAN = ('*.html', '*.js', '*.css', 'LEEME.txt', 'version.json', 'anillos/*.js', 'secretos/tablas.js')
EN_SU_ORDEN = ('paginas', 'cuenta', 'novedades')


class ConLosPasos(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.carpeta = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.carpeta.cleanup)
        for patron in LO_QUE_TOCAN:
            for archivo in glob.glob(patron, root_dir=RAIZ_DEL_SITIO):
                os.makedirs(os.path.dirname(os.path.join(cls.carpeta.name, archivo)), exist_ok=True)
                shutil.copy(os.path.join(RAIZ_DEL_SITIO, archivo), os.path.join(cls.carpeta.name, archivo))
        cls.aplica()
        cls.sitio = Sitio(cls.carpeta.name)

    @classmethod
    def aplica(cls):
        for paso in EN_SU_ORDEN:
            importlib.import_module('cambios.' + paso).ejecuta(argparse.Namespace(sitio=cls.carpeta.name))

    @classmethod
    def archivos(cls) -> dict[str, str]:
        contenido = {}
        for ruta in glob.glob(os.path.join(cls.carpeta.name, '*.*')):
            with open(ruta, encoding='utf8') as archivo:
                contenido[os.path.basename(ruta)] = archivo.read()
        return contenido
