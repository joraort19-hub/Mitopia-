"""La comparación: encuentra el mismo dibujo recortado, aclarado o en espejo, y no confunde dos dibujos distintos."""
import unittest

try:
    import cv2
    import numpy as np

    import compara
except ImportError:                 # sin requirements.txt no hay con qué comparar
    cv2 = None


def _dibujo(semilla: int) -> 'np.ndarray':
    """Un dibujo de mentiras: figuras de tamaños y tonos al azar, con su contorno."""
    azar, lienzo = np.random.default_rng(semilla), np.full((600, 900), 235, np.uint8)
    for _ in range(140):
        x, y, lado = int(azar.integers(0, 900)), int(azar.integers(0, 600)), int(azar.integers(12, 60))
        esquinas = np.int32([[x + azar.integers(-lado, lado), y + azar.integers(-lado, lado)] for _ in range(5)])
        cv2.fillPoly(lienzo, [esquinas], int(azar.integers(30, 220)))
        cv2.polylines(lienzo, [esquinas], True, 20, 2)
    return lienzo


@unittest.skipIf(cv2 is None, 'pide requirements.txt')
class LaComparacion(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.detector = cv2.SIFT_create(compara.RASGOS)
        cls.referencia = cls._rasgos(_dibujo(1))

    @classmethod
    def _rasgos(cls, gris):
        return compara.saca_rasgos('dibujo', np.ascontiguousarray(gris), cls.detector)

    def _parecido(self, gris) -> int:
        return compara.cuantos_coinciden(self._rasgos(gris), self.referencia)

    def test_encuentra_el_mismo_dibujo_recortado_achicado_y_aclarado(self):
        pedazo = cv2.resize(_dibujo(1)[60:560, 100:800], None, fx=.8, fy=.8, interpolation=cv2.INTER_AREA)
        self.assertGreater(self._parecido(cv2.convertScaleAbs(pedazo, alpha=.8, beta=40)), compara.MUY_PARECIDO)

    def test_en_espejo_se_encuentra_al_voltearlo(self):
        espejo = _dibujo(1)[:, ::-1]
        self.assertLess(self._parecido(espejo), compara.SOSPECHOSO)
        self.assertGreater(self._parecido(espejo[:, ::-1]), compara.MUY_PARECIDO)

    def test_otro_dibujo_no_se_parece(self):
        self.assertLess(self._parecido(_dibujo(2)), compara.SOSPECHOSO)

    def test_los_tamanos_de_un_dibujo_van_juntos(self):
        self.assertEqual(compara.por_dibujo(['img/a-2x.webp', 'img/a-480.webp', 'img/a-480.avif', 'img/a-v-720.webp', 'img/b.webp']),
                         [['img/a-2x.webp', 'img/a-480.webp', 'img/a-480.avif'], ['img/a-v-720.webp'], ['img/b.webp']])


if __name__ == '__main__':
    unittest.main()
