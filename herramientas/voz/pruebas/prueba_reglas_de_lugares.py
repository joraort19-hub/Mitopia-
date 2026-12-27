"""El artículo de una tierra, también cuando su nombre va dentro de un enlace."""
import unittest

from reglas.lugares import con_articulos


class ConArticulos(unittest.TestCase):
    def test_la_preposicion_que_quedo_fuera_del_enlace(self):
        for antes, ahora in (
                ('Juego 3D de <a href="oasis.html">Oasis Espejismo</a>', 'Juego 3D del <a href="oasis.html">Oasis Espejismo</a>'),
                ('Ve a <a href="mapa.html"><b>Centro de Mitopía</b></a>', 'Ve al <a href="mapa.html"><b>Centro de Mitopía</b></a>'),
                ('en <b>Caldera de Engranes</b>', 'en la <b>Caldera de Engranes</b>'),
                ('desde la <b>Centro de Mitopía</b>', 'desde el <b>Centro de Mitopía</b>'),
                ('La <b>Oasis Espejismo</b>', 'El <b>Oasis Espejismo</b>')):
            self.assertEqual(con_articulos(antes), ahora)
            self.assertEqual(con_articulos(ahora), ahora)

    def test_las_tierras_sin_articulo_se_quedan_igual(self):
        for bien in ('Juego 3D de <a href="aurora.html">Aldea Aurora</a>', '<a href="mapa.html">Centro de Mitopía</a>'):
            self.assertEqual(con_articulos(bien), bien)


if __name__ == '__main__':
    unittest.main()
