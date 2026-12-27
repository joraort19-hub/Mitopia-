"""La noticia y la versión de la v26.3."""
import os
import re
import unittest

from pasos import cierre

import cambios

TEMAS = os.path.join(os.path.dirname(cambios.CARPETA), 'paisaje-sonoro', 'src', 'temas.js')


class LaNoticia(unittest.TestCase):
    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')
        with open(TEMAS, encoding='utf8') as fuente:
            self.nombres = re.findall(r"nombre: '([^']+)'", fuente.read())

    def test_nombra_cada_tierra_con_tema(self):
        self.assertEqual(len(self.nombres), 10)
        self.assertIn('diez temas', self.noticia)
        for nombre in self.nombres:
            self.assertIn(nombre.lower(), self.noticia.lower(), 'la noticia no nombra «%s»' % nombre)

    def test_dice_que_viene_apagada_y_como_se_enciende(self):
        self.assertIn('Viene apagada', self.noticia)
        self.assertIn('♪ Música', self.noticia)

    def test_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, cambios.dato('version')['version'], '2026-12-27', '09:30')
        self.assertIn('id="n26-3"', llena)
        self.assertIn('data-post="n26-3"', llena)
        self.assertIn('<time data-fecha="2026-12-27">2026-12-27</time> a las 09:30 HM', llena)
        self.assertNotRegex(llena, r'\{\w+\}', 'quedó un hueco sin llenar')


class LaVersion(unittest.TestCase):
    def test_cierra_la_26_3_y_la_copia_sin_conexion_guarda_la_musica(self):
        de_la_version = cambios.dato('version')
        self.assertEqual(de_la_version['version'], '26.3')
        self.assertEqual(de_la_version['al_manifiesto'], ['juegos3d/*', 'paisaje-sonoro.js'])


if __name__ == '__main__':
    unittest.main()
