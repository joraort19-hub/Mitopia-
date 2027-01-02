"""Lo que quedó en el sitio: a dónde llevan los dos lugares, qué dice la Ayuda y cómo están los marcos."""
import os
import unittest

import numpy as np
from PIL import Image

from cambios import CARPETA, dato
from comun.sitio import Sitio

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
SUS_PAGINAS = {'ciudad-dulce.html': ('Torre Dona', 'rueda.html?en=dulce-torre-dona'),
               'ciudad-aurora.html': ('Carrito de la suerte', 'rueda.html?en=aurora-carrito-de-la-suerte')}


def el_marco(rueda: str, apellido: str = '') -> Image.Image:
    with Image.open(SITIO.ruta('img/ruedas/marco-%s%s.webp' % (rueda, apellido))) as marco:
        return marco.convert('RGBA')


class LosLugares(unittest.TestCase):
    def test_en_el_mapa_de_su_tierra_abren_su_rueda_y_lo_dicen(self):
        for pagina, (lugar, rueda) in SUS_PAGINAS.items():
            self.assertIn('href="%s" alt="%s · rueda de la suerte"' % (rueda, lugar), SITIO.lee(pagina))

    def test_el_mapa_del_sitio_dice_lo_mismo(self):
        for lugar, rueda in SUS_PAGINAS.values():
            self.assertIn('<a href="%s">%s</a> <small>rueda de la suerte</small>' % (rueda, lugar), SITIO.lee('sitio.html'))


class LaAyuda(unittest.TestCase):
    def test_dice_que_son_tres(self):
        for archivo, cambios in dato('textos').items():
            texto = SITIO.lee(archivo)
            for que_es, antes, ahora in cambios:
                self.assertEqual((texto.count(antes), texto.count(ahora)), (0, 1), que_es)


class LosMarcos(unittest.TestCase):
    def test_arriba_solo_sobresale_el_adorno(self):
        for rueda, arreglo in dato('marcos').items():
            eje, (izquierda, _) = arreglo['adorno']['eje'], arreglo['adorno']['silueta'][0]
            alfa = np.array(el_marco(rueda, '-2x').getchannel('A'))
            self.assertEqual(alfa[:50, :int(izquierda) - 2].max(), 0, rueda)
            self.assertEqual(alfa[:50, int(2 * eje - izquierda) + 3:].max(), 0, rueda)
            self.assertEqual(alfa[int(arreglo['adorno']['silueta'][-1][1]) + 6, int(eje)], 255, rueda)

    def test_el_chico_es_el_grande_a_la_mitad(self):
        for rueda in dato('marcos'):
            chico, grande = el_marco(rueda), el_marco(rueda, '-2x')
            self.assertEqual(chico.size, (600, round(grande.height / 2)), rueda)


if __name__ == '__main__':
    unittest.main()
