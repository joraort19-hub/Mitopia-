"""El Mapa del sitio: cada página y cada hoja que se visita está en un tema, una sola vez, con el nombre que dice su pestaña."""
import tempfile
import unittest

from comun import parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio

MAPA = ('<p>Todas las páginas de Mitopía (10), con lo que hay en cada una.</p><div>lo de antes</div><!--lugares-de-las-tierras--><ul>lugares</ul>'
        '<!--/lugares-de-las-tierras--><div>lo de antes</div>\n</main>')
TABLA = {
    'nombres': {'index.html': 'Inicio'},
    'antes_de_los_lugares': [{'titulo': 'Para empezar', 'paginas': ['index.html', 'ayuda.html']},
                             {'titulo': 'El Heraldo', 'paginas': [], 'y_los_demas': 'heraldo-*.html', 'por': 'fecha'}],
    'despues_de_los_lugares': [{'titulo': 'Juegos', 'paginas': ['juegos.html'], 'y_los_demas': 'juego.html[?]hoja=*', 'por': 'nombre'}],
}
PAGINAS = {'index.html': 'Mitopía · Mundo virtual', 'ayuda.html': 'Ayuda', 'juegos.html': 'Juegos', 'heraldo-2026-11.html': 'Noviembre', 'heraldo-2026-12.html': 'Diciembre',
           '404.html': 'No está', 'sin-conexion.html': 'Sin conexión', 'mando.html': 'Centro de mando'}
JUEGOS = {'coco': 'Ñandú y cocos', 'lava': 'Ámbar &amp; lava'}


def pagina(titulo: str) -> str:
    return '<title>%s · Mitopía</title><body class="tema-isla"><main id="contenido" tabindex="-1"></main>' % titulo


class ElMapaDelSitio(unittest.TestCase):
    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.sitio = Sitio(carpeta.name)
        for archivo, titulo in PAGINAS.items():
            self.sitio.escribe(archivo, pagina(titulo))
        metas = ''.join('<meta name="hoja" content="%s" data-titulo="%s" data-cuerpo="tema-isla" data-pagina="juego">' % juego for juego in JUEGOS.items())
        plantillas = ''.join('<template data-hoja="%s">\n<p>%s</p>\n</template>\n' % juego for juego in JUEGOS.items())
        self.sitio.escribe('juego.html', '<title>Juegos · Mitopía</title><meta name="sin-portada" content="si">' + metas
                           + '<body class="tema-isla"><main id="contenido" tabindex="-1">%s</main>' % plantillas)

    def test_ordena_por_temas_con_cada_hoja_y_cuenta_las_paginas(self):
        mapa = mapa_del_sitio.con_los_temas(MAPA, self.sitio, TABLA)
        self.assertIn('Todas las páginas de Mitopía (6), con lo que hay en cada una.', mapa)
        en_orden = ['index.html">Inicio', 'ayuda.html">Ayuda', 'heraldo-2026-12.html', 'heraldo-2026-11.html', '<ul>lugares</ul>',
                    'juegos.html', 'juego.html?hoja=lava">Ámbar &amp; lava', 'juego.html?hoja=coco">Ñandú y cocos']
        lugares = [mapa.index(cada) for cada in en_orden]
        self.assertEqual(lugares, sorted(lugares))
        for no_se_visita in ('lo de antes', '404.html', 'sin-conexion.html', 'mando.html', '"juego.html"'):
            self.assertNotIn(no_se_visita, mapa)

    def test_volver_a_armarlo_deja_lo_mismo(self):
        una_vez = mapa_del_sitio.con_los_temas(MAPA, self.sitio, TABLA)
        self.assertEqual(mapa_del_sitio.con_los_temas(una_vez, self.sitio, TABLA), una_vez)

    def test_una_pagina_sin_tema_lo_detiene_y_dice_cual_es(self):
        self.sitio.escribe('pociones.html', pagina('Pociones'))
        with self.assertRaisesRegex(mapa_del_sitio.PaginaSinTema, 'pociones.html'):
            mapa_del_sitio.con_los_temas(MAPA, self.sitio, TABLA)

    def test_una_pagina_en_dos_temas_tambien(self):
        repetida = {**TABLA, 'despues_de_los_lugares': [*TABLA['despues_de_los_lugares'], {'titulo': 'Otra vez', 'paginas': ['ayuda.html']}]}
        with self.assertRaisesRegex(mapa_del_sitio.PaginaSinTema, 'ayuda.html'):
            mapa_del_sitio.con_los_temas(MAPA, self.sitio, repetida)

    def test_falla_si_el_mapa_no_trae_la_cuenta_o_la_pagina_no_esta(self):
        with self.assertRaises(parches.ParcheNoAplica):
            mapa_del_sitio.con_los_temas(MAPA.replace('Todas', 'Las'), self.sitio, TABLA)
        with self.assertRaises(parches.ParcheNoAplica):
            mapa_del_sitio.nombre_de(self.sitio, 'ayuda.html?hoja=guia')


if __name__ == '__main__':
    unittest.main()
