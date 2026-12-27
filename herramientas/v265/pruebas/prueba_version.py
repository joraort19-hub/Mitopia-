"""La noticia y la versión de la v26.5."""
import unittest

from pasos import cierre

import cambios


class LaNoticia(unittest.TestCase):
    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')

    def test_dice_como_se_enciende_y_que_viene_apagado(self):
        for dicho in ('≈ Ambiente', '♪ Música', 'vienen apagados'):
            self.assertIn(dicho, self.noticia)

    def test_dice_como_se_gana_un_disco(self):
        self.assertIn('diez discos', self.noticia)
        self.assertIn('al jugar sus tres juegos', self.noticia)
        self.assertIn('Gran Tablero', self.noticia)

    def test_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, cambios.dato('version')['version'], '2026-12-28', '09:30')
        self.assertIn('id="n26-5"', llena)
        self.assertIn('data-post="n26-5"', llena)
        self.assertIn('<time data-fecha="2026-12-28">2026-12-28</time> a las 09:30 HM', llena)
        self.assertNotRegex(llena, r'\{\w+\}', 'quedó un hueco sin llenar')


class LaVersion(unittest.TestCase):
    def test_cierra_la_26_5_y_la_copia_sin_conexion_guarda_lo_que_suena(self):
        de_la_version = cambios.dato('version')
        self.assertEqual(de_la_version['version'], '26.5')
        self.assertEqual(de_la_version['al_manifiesto'], ['juegos3d/*', 'paisaje-sonoro.js'])


if __name__ == '__main__':
    unittest.main()
