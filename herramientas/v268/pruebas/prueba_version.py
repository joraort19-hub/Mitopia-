"""La noticia y la versión de la v26.8."""
import re
import unittest

from pasos import cierre

import cambios
from cambios import medidor

REGLAS = cambios.dato('medidor')


class LaNoticia(unittest.TestCase):
    """La noticia se escribe a mano: si el tope cambia antes de publicarla, tiene que cambiar con él."""

    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')

    def test_dice_el_tope_de_las_reglas(self):
        self.assertIn('hasta %s Mitopuntos al día' % medidor.con_comas(REGLAS['tope']), self.noticia)

    def test_dice_que_sigue_dando_cada_juego_y_que_queda_fuera_del_medidor(self):
        self.assertIn('siguen dando récords, estrellas y discos', self.noticia)
        self.assertIn('El Cofre del Gran Tablero y las estrellas de las Aventuras se premian aparte', self.noticia)

    def test_lleva_al_salon_y_a_la_explicacion_de_la_ayuda(self):
        self.assertIn('href="juegos.html"', self.noticia)
        self.assertIn('href="ayuda.html#medidor-de-hoy"', self.noticia)
        self.assertIn(medidor.ABRE_LA_EXPLICACION, cambios.recurso('ayuda.html'))

    def test_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, cambios.dato('version')['version'], '2026-12-28', '09:30')
        self.assertIn('id="n26-8"', llena)
        self.assertIn('<time data-fecha="2026-12-28">2026-12-28</time> a las 09:30 HM', llena)
        self.assertIsNone(re.search(r'\{\w+\}', llena), 'quedó un hueco sin llenar')


class LaVersion(unittest.TestCase):
    def test_cierra_la_26_8_y_la_copia_sin_conexion_guarda_los_juegos_recien_compilados(self):
        de_la_version = cambios.dato('version')
        self.assertEqual(de_la_version['version'], '26.8')
        self.assertEqual(de_la_version['al_manifiesto'], ['juegos3d/*'])


if __name__ == '__main__':
    unittest.main()
