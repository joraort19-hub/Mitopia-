"""La noticia y la versión de la v26.6."""
import re
import unittest

from pasos import cierre

import cambios
from cambios import aventura

AVENTURAS = aventura.lee_las_aventuras()
SENDEROS = cambios.dato('senderos')


class LaNoticia(unittest.TestCase):
    """La noticia se escribe a mano: si la tabla de niveles cambia, tiene que cambiar con ella."""

    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')

    def test_presenta_a_los_guardianes_nuevos_y_a_sus_tierras(self):
        for tierra, de_la_tierra in AVENTURAS['tierras'].items():
            if tierra == 'isla':
                continue                  # la suya la presentó la v26.1
            self.assertIn('<b>%s</b>' % de_la_tierra['guardian']['nombre'], self.noticia)
            self.assertIn(SENDEROS[tierra]['tierra'], self.noticia)

    def test_dice_cuantos_niveles_hay_y_los_premios_de_la_tabla(self):
        premios = AVENTURAS['premios']
        for de_la_tierra in AVENTURAS['tierras'].values():
            self.assertIn('un camino de %d niveles' % len(de_la_tierra['niveles']), self.noticia)
        self.assertIn('Cada estrella nueva vale %s Mitopuntos' % aventura.con_comas(premios['porEstrella']), self.noticia)
        self.assertIn('por primera vez, %s más' % aventura.con_comas(premios['porGuardian']), self.noticia)
        self.assertIn('tus %d estrellas' % aventura.ESTRELLAS_POR_NIVEL, self.noticia)

    def test_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, cambios.dato('version')['version'], '2026-12-28', '09:30')
        self.assertIn('id="n26-6"', llena)
        self.assertIn('<time data-fecha="2026-12-28">2026-12-28</time> a las 09:30 HM', llena)
        self.assertIsNone(re.search(r'\{\w+\}', llena), 'quedó un hueco sin llenar')


class LaVersion(unittest.TestCase):
    def test_cierra_la_26_6_y_la_copia_sin_conexion_guarda_las_aventuras(self):
        de_la_version = cambios.dato('version')
        self.assertEqual(de_la_version['version'], '26.6')
        self.assertEqual(de_la_version['al_manifiesto'], ['juegos3d/*', 'aventura-*.html'])


if __name__ == '__main__':
    unittest.main()
