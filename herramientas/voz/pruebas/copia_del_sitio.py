"""Una copia de lo que tocan los pasos, con todos ya corridos (menos el cierre)."""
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
LO_QUE_TOCAN = ('*.html', '*.js', '*.css', 'LEEME.txt', 'version.json', 'tesoros/*.js', 'secretos/*.js', 'secretos/historias/*.js',
                'img/fondo/central-*', 'img/ic/regular.webp', 'img/web/baldosa-fiestas.webp', 'fuentes/fredoka-600.woff2')
EN_SU_ORDEN = ('fechas', 'lugares', 'fallas', 'letrero', 'sitio', 'estilo', 'textos')


class ConLosPasos(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        carpeta = tempfile.TemporaryDirectory()
        cls.addClassCleanup(carpeta.cleanup)
        cls.raiz = carpeta.name
        for archivo in cls.los_que_tocan(RAIZ_DEL_SITIO):
            os.makedirs(os.path.dirname(os.path.join(cls.raiz, archivo)), exist_ok=True)
            shutil.copy(os.path.join(RAIZ_DEL_SITIO, archivo), os.path.join(cls.raiz, archivo))
        cls.sitio = Sitio(cls.raiz)
        cls.aplica()

    @staticmethod
    def los_que_tocan(raiz: str) -> list[str]:
        return sorted(archivo for patron in LO_QUE_TOCAN for archivo in glob.glob(patron, root_dir=raiz))

    @classmethod
    def aplica(cls):
        for paso in EN_SU_ORDEN:
            importlib.import_module('cambios.' + paso).ejecuta(argparse.Namespace(sitio=cls.raiz))

    def distintos(self) -> list[str]:
        """Los archivos de la copia que no son iguales a los del repositorio."""
        def bytes_de(raiz: str, archivo: str) -> bytes | None:
            ruta = os.path.join(raiz, archivo)
            if not os.path.exists(ruta):
                return None
            with open(ruta, 'rb') as abierto:
                return abierto.read()
        todos = set(self.los_que_tocan(self.raiz)) | set(self.los_que_tocan(RAIZ_DEL_SITIO))
        return sorted(archivo for archivo in todos if bytes_de(self.raiz, archivo) != bytes_de(RAIZ_DEL_SITIO, archivo))
