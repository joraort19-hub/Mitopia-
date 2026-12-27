"""El Mapa del sitio: un renglón se suma una sola vez y la cuenta dice cuántas páginas se pueden visitar."""
import tempfile
import unittest

from comun import parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio

MAPA = 'Todas las páginas de Mitopía (10). <li><a href="reglamento.html">Reglamento</a></li>'


class ElMapaDelSitio(unittest.TestCase):
    def test_suma_un_renglon_una_sola_vez(self):
        una = mapa_del_sitio.con_pagina(MAPA, 'privacidad.html', 'Aviso', 'reglamento.html')
        self.assertIn('</li><li><a href="privacidad.html">Aviso</a></li>', una)
        self.assertEqual(mapa_del_sitio.con_pagina(una, 'privacidad.html', 'Aviso', 'reglamento.html'), una)

    def test_cuenta_las_que_se_visitan_y_no_las_de_error_ni_las_direcciones_viejas(self):
        with tempfile.TemporaryDirectory() as carpeta:
            sitio = Sitio(carpeta)
            for archivo in ('index.html', 'mercado.html', '404.html', 'sin-conexion.html', 'mando.html'):
                sitio.escribe(archivo, '<main></main>')
            sitio.escribe('mercado-2.html', '<script src="mudada.js"></script>')
            self.assertIn('Todas las páginas de Mitopía (2).', mapa_del_sitio.con_la_cuenta(MAPA, sitio))

    def test_falla_si_el_mapa_no_trae_la_cuenta(self):
        with tempfile.TemporaryDirectory() as carpeta, self.assertRaises(parches.ParcheNoAplica):
            mapa_del_sitio.con_la_cuenta('<ul></ul>', Sitio(carpeta))


if __name__ == '__main__':
    unittest.main()
