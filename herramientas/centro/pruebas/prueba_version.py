"""La noticia y la versión."""
import glob
import os
import unittest

from pasos import cierre

import cambios


class LaNoticia(unittest.TestCase):
    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')

    def test_dice_donde_esta_el_reglamento_y_como_se_reporta(self):
        for dicho in ('Gran Árbol', 'menú <b>Ayuda</b>', 'al pie de cada página', 'Tus reportes', 'Nunca le decimos a nadie quién avisó'):
            self.assertIn(dicho, self.noticia)

    def test_se_llena_sin_dejar_huecos(self):
        llena = cierre.llena_la_noticia(self.noticia, '99.1', '2026-12-28', '09:30')
        self.assertIn('id="n99-1"', llena)
        self.assertIn('<time data-fecha="2026-12-28">2026-12-28</time> a las 09:30 HM', llena)
        self.assertNotRegex(llena, r'\{\w+\}', 'quedó un hueco sin llenar')


class LaVersion(unittest.TestCase):
    def test_el_sql_lleva_el_numero_de_la_version(self):
        version = cambios.dato('version')['version']
        sql = glob.glob(os.path.join(cambios.CARPETA, '..', '..', 'supabase', 'v*-moderacion.sql'))
        self.assertEqual([os.path.basename(ruta) for ruta in sql], ['v%s-moderacion.sql' % version])

    def test_la_copia_sin_conexion_guarda_el_reglamento(self):
        self.assertEqual(cambios.dato('version')['al_manifiesto'], ['reglamento.html', 'reglamento.css', 'reglamento.js'])


if __name__ == '__main__':
    unittest.main()
