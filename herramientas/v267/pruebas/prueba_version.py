"""La noticia y la versión de la v26.7."""
import unittest

from pasos import cierre

import cambios


class LaVersion(unittest.TestCase):
    def test_la_noticia_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(cambios.recurso('noticia.html'), cambios.dato('version')['version'], '2026-12-28', '09:30')
        self.assertIn('id="n26-7"', llena)
        self.assertNotRegex(llena, r'\{\w+\}', 'quedó un hueco sin llenar')

    def test_la_copia_sin_conexion_guarda_los_mapas(self):
        self.assertEqual(cambios.dato('version')['al_manifiesto'], ['img/vivo/*', 'mapa-vivo.js'])


if __name__ == '__main__':
    unittest.main()
