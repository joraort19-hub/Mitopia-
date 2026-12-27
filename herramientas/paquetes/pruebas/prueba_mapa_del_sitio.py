"""El Mapa del sitio: cada página que se visita está en un tema, una sola vez, con el nombre que dice su pestaña."""
import tempfile
import unittest

from comun import parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio

MAPA = ('<p>Todas las páginas de Mitopía (10).</p><div>lo de antes</div><!--lugares-de-las-tierras--><ul>lugares</ul>'
        '<!--/lugares-de-las-tierras--><div>lo de antes</div>\n</main>')
TABLA = {
    'nombres': {'index.html': 'Inicio'},
    'antes_de_los_lugares': [{'titulo': 'Para empezar', 'paginas': ['index.html', 'ayuda.html']},
                             {'titulo': 'El Heraldo', 'paginas': [], 'y_los_demas': 'heraldo-*.html', 'por': 'fecha'}],
    'despues_de_los_lugares': [{'titulo': 'Juegos', 'paginas': ['juegos.html'], 'y_los_demas': 'juego-*.html', 'por': 'nombre'}],
}
PAGINAS = {'index.html': 'Mitopía · Mundo virtual', 'ayuda.html': 'Ayuda', 'juegos.html': 'Juegos', 'juego-coco.html': 'Ñandú y cocos',
           'juego-lava.html': 'Ámbar &amp; lava', 'heraldo-2026-11.html': 'Noviembre', 'heraldo-2026-12.html': 'Diciembre',
           '404.html': 'No está', 'sin-conexion.html': 'Sin conexión', 'mando.html': 'Centro de mando'}


class ElMapaDelSitio(unittest.TestCase):
    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.sitio = Sitio(carpeta.name)
        for archivo, titulo in PAGINAS.items():
            self.sitio.escribe(archivo, '<title>%s · Mitopía</title>' % titulo)
        self.sitio.escribe('mercado-2.html', '<title>Supermercado · Mitopía</title><script src="mudada.js"></script>')

    def test_ordena_por_temas_y_cuenta_solo_las_que_se_visitan(self):
        mapa = mapa_del_sitio.con_los_temas(MAPA, self.sitio, TABLA)
        self.assertIn('Todas las páginas de Mitopía (7).', mapa)
        en_orden = ['index.html">Inicio', 'ayuda.html">Ayuda', 'heraldo-2026-12.html', 'heraldo-2026-11.html', '<ul>lugares</ul>',
                    'juegos.html', 'juego-lava.html">Ámbar &amp; lava', 'juego-coco.html">Ñandú y cocos']
        lugares = [mapa.index(cada) for cada in en_orden]
        self.assertEqual(lugares, sorted(lugares))
        for no_se_visita in ('lo de antes', '404.html', 'sin-conexion.html', 'mando.html', 'mercado-2.html'):
            self.assertNotIn(no_se_visita, mapa)

    def test_volver_a_armarlo_deja_lo_mismo(self):
        una_vez = mapa_del_sitio.con_los_temas(MAPA, self.sitio, TABLA)
        self.assertEqual(mapa_del_sitio.con_los_temas(una_vez, self.sitio, TABLA), una_vez)

    def test_una_pagina_sin_tema_lo_detiene_y_dice_cual_es(self):
        self.sitio.escribe('pociones.html', '<title>Pociones · Mitopía</title>')
        with self.assertRaisesRegex(mapa_del_sitio.PaginaSinTema, 'pociones.html'):
            mapa_del_sitio.con_los_temas(MAPA, self.sitio, TABLA)

    def test_una_pagina_en_dos_temas_tambien(self):
        repetida = {**TABLA, 'despues_de_los_lugares': [*TABLA['despues_de_los_lugares'], {'titulo': 'Otra vez', 'paginas': ['ayuda.html']}]}
        with self.assertRaisesRegex(mapa_del_sitio.PaginaSinTema, 'ayuda.html'):
            mapa_del_sitio.con_los_temas(MAPA, self.sitio, repetida)

    def test_falla_si_el_mapa_no_trae_la_cuenta_o_una_pagina_no_dice_su_nombre(self):
        with self.assertRaises(parches.ParcheNoAplica):
            mapa_del_sitio.con_los_temas(MAPA.replace('Todas', 'Las'), self.sitio, TABLA)
        self.sitio.escribe('ayuda.html', '<title>Ayuda</title>')
        with self.assertRaises(parches.ParcheNoAplica):
            mapa_del_sitio.nombre_de(self.sitio, 'ayuda.html')


if __name__ == '__main__':
    unittest.main()
