"""La noticia y la versión de la v25.8."""
import unittest

from pasos import cierre

import cambios


class LaVersion(unittest.TestCase):
    def test_la_noticia_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(cambios.recurso('noticia.html'), cambios.dato('version')['version'], '2026-12-26', '12:00')
        self.assertIn('id="n25-8"', llena)
        self.assertNotRegex(llena, r'\{\w+\}', 'quedó un hueco sin llenar')


if __name__ == '__main__':
    unittest.main()
