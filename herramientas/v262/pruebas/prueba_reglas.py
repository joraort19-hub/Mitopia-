"""La noticia de la v26.2 se escribe a mano: tiene que nombrar a los juegos tal como se llaman en el motor."""
import os
import re
import unittest

from pasos import cierre

import cambios

_HERRAMIENTAS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_JUEGOS = os.path.join(_HERRAMIENTAS, 'juegos3d', 'src', 'juegos')
_SALE_DE_UN_MOLDE = re.compile(r"from '\.\./plantillas/(corredor|atrapar|blancos|memoria|ritmo)\.js'")
_TITULO = re.compile(r"titulo: '([^']+)'")
JUEGOS_DE_MOLDE = 17


def titulos_de_los_juegos_de_molde() -> list:
    """El título de cada juego que sale de un molde, leído de su fuente en el motor."""
    titulos = []
    for archivo in sorted(os.listdir(_JUEGOS)):
        with open(os.path.join(_JUEGOS, archivo), encoding='utf8') as fuente:
            texto = fuente.read()
        if _SALE_DE_UN_MOLDE.search(texto):
            titulos.append(_TITULO.search(texto).group(1))
    return titulos


class LaNoticia(unittest.TestCase):
    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')
        self.titulos = titulos_de_los_juegos_de_molde()

    def test_son_17_los_juegos_que_estrenan_regla(self):
        self.assertEqual(len(self.titulos), JUEGOS_DE_MOLDE)
        self.assertIn('%d juegos estrenan' % JUEGOS_DE_MOLDE, self.noticia)

    def test_nombra_a_cada_juego_por_su_titulo(self):
        for titulo in self.titulos:
            self.assertIn(titulo, self.noticia, 'la noticia no nombra a «%s»' % titulo)

    def test_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, cambios.dato('version')['version'], '2026-12-27', '09:30')
        self.assertIn('id="n26-2"', llena)
        self.assertIn('data-post="n26-2"', llena)
        self.assertIn('<time data-fecha="2026-12-27">2026-12-27</time> a las 09:30 HM', llena)
        self.assertNotRegex(llena, r'\{\w+\}', 'quedó un hueco sin llenar')

    def test_lleva_al_salon(self):
        self.assertIn('href="juegos.html"', self.noticia)


class LaVersion(unittest.TestCase):
    def test_cierra_la_26_2_y_pone_al_dia_los_juegos_en_la_copia_sin_conexion(self):
        de_la_version = cambios.dato('version')
        self.assertEqual(de_la_version['version'], '26.2')
        self.assertEqual(de_la_version['al_manifiesto'], ['juegos3d/*'])


if __name__ == '__main__':
    unittest.main()
