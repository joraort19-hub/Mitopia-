import json
import os
import tempfile
import unittest

from comun.version import CarpetaDeVersion


class RecursosYDatos(unittest.TestCase):
    def setUp(self):
        self._temporal = tempfile.TemporaryDirectory()
        self.addCleanup(self._temporal.cleanup)
        carpeta = self._temporal.name
        for subcarpeta in ('recursos', 'datos'):
            os.mkdir(os.path.join(carpeta, subcarpeta))
        with open(os.path.join(carpeta, 'recursos', 'saludo.js'), 'w', encoding='utf-8') as archivo:
            archivo.write('var saludo = "¡Hola, Mitopía!";\n')
        with open(os.path.join(carpeta, 'datos', 'version.json'), 'w', encoding='utf-8') as archivo:
            json.dump({'version': '25.7'}, archivo)
        self.version = CarpetaDeVersion(carpeta)

    def test_un_recurso_se_lee_como_texto_con_sus_acentos(self):
        self.assertEqual(self.version.recurso('saludo.js'), 'var saludo = "¡Hola, Mitopía!";\n')

    def test_un_dato_se_lee_ya_convertido(self):
        self.assertEqual(self.version.dato('version'), {'version': '25.7'})

    def test_pedir_lo_que_no_existe_es_un_error(self):
        with self.assertRaises(FileNotFoundError):
            self.version.recurso('no-existe.js')


if __name__ == '__main__':
    unittest.main()
