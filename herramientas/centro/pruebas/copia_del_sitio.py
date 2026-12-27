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
LO_QUE_TOCAN = ('*.html', '*.js', '*.css')
EN_SU_ORDEN = ('reglamento', 'mundo', 'respuesta', 'economia', 'heraldo', 'conteos', 'mando', 'celular')


class ConLosPasos(unittest.TestCase):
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
        for paso in EN_SU_ORDEN:
            importlib.import_module('cambios.' + paso).ejecuta(argparse.Namespace(sitio=cls.carpeta.name))

    @classmethod
    def archivos(cls) -> dict[str, str]:
        contenido = {}
        for ruta in glob.glob(os.path.join(cls.carpeta.name, '*.*')):
            with open(ruta, encoding='utf8') as archivo:
                contenido[os.path.basename(ruta)] = archivo.read()
        return contenido
