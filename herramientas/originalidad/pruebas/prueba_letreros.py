"""Los letreros pintados: el renglón viejo se va entero, el nombre queda en medio y lo que no es letra no se toca."""
import unittest

try:
    import cv2
    import numpy as np
    from PIL import Image

    from cambios import letreros
except ImportError:                 # sin requirements.txt no se tocan dibujos
    cv2 = None

FONDO, TINTA = (246, 235, 208), (40, 24, 12)
RECTO = {'nombre': [300, 420], 'curva': [[300, 200], [500, 200], [700, 200]]}


def _letrero() -> 'np.ndarray':
    """Un letrero de mentiras: tres letras a la izquierda, tres a la derecha y una argolla que se asoma por arriba."""
    lienzo = np.full((400, 1000, 3), FONDO, np.uint8)
    for x in (300, 350, 400, 600, 640, 680):
        lienzo[150:200, x:x + 20] = TINTA
    lienzo[60:140, 480:492] = TINTA
    return lienzo


@unittest.skipIf(cv2 is None, 'pide requirements.txt')
class LosLetreros(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.antes = _letrero()
        cls.despues = np.asarray(letreros.arregla(Image.fromarray(cls.antes), RECTO)).astype(int)

    def _donde_hay_letra(self) -> 'np.ndarray':
        return np.flatnonzero((self.despues[150:200].max(axis=2) < 120).any(axis=0))

    def test_el_nombre_queda_en_medio(self):
        letras = self._donde_hay_letra()
        self.assertAlmostEqual((letras[0] + letras[-1]) / 2, 500, delta=2)
        self.assertAlmostEqual(letras[-1] - letras[0], 119, delta=4)

    def test_lo_que_se_quito_queda_del_color_del_letrero(self):
        for x0, x1 in ((290, 425), (590, 710)):
            self.assertLess(np.abs(self.despues[140:210, x0:x1] - FONDO).max(), 6)

    def test_la_argolla_se_queda_donde_estaba(self):
        np.testing.assert_array_equal(self.despues[60:120, 480:492], self.antes[60:120, 480:492])

    def test_un_nombre_nuevo_se_escribe_centrado_y_del_ancho_pedido(self):
        nuevo = {'dice': 'Poza', 'letra': 'nunito-800', 'tinta': list(TINTA), 'ancho': 200, 'curva': RECTO['curva']}
        self.despues = np.asarray(letreros.arregla(Image.fromarray(self.antes), nuevo)).astype(int)
        letras = self._donde_hay_letra()
        self.assertAlmostEqual((letras[0] + letras[-1]) / 2, 500, delta=6)
        self.assertAlmostEqual(letras[-1] - letras[0], 195, delta=12)


if __name__ == '__main__':
    unittest.main()
