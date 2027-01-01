"""La limpieza de un dibujo: lo que sobra se va y lo pintado se queda."""
import unittest

import numpy as np

from cambios import limpieza

CAFE = (110, 70, 40)


def _dibujo() -> np.ndarray:
    """Un cuerpo café de 120 puntos en medio de nada."""
    puntos = np.zeros((200, 200, 4), np.uint8)
    puntos[40:160, 40:160] = (*CAFE, 255)
    return puntos


class LaLimpieza(unittest.TestCase):
    def test_lo_pintado_no_cambia(self):
        puntos = _dibujo()
        self.assertTrue(np.array_equal(limpieza.limpia(puntos), puntos))

    def test_se_van_el_velo_y_las_motas(self):
        puntos = _dibujo()
        puntos[5:20, 5:190] = (255, 255, 255, limpieza.VELO - 1)
        puntos[180:184, 180:184] = (*CAFE, 255)
        limpio = limpieza.limpia(puntos)
        self.assertEqual(limpio[:40, :, 3].max(), 0)
        self.assertEqual(limpio[170:, 170:, 3].max(), 0)

    def test_un_destello_suelto_se_queda(self):
        puntos = _dibujo()
        puntos[10:22, 10:22] = (255, 220, 90, 255)
        self.assertEqual(limpieza.limpia(puntos)[15, 15, 3], 255)

    def test_la_rayita_blanca_se_vuelve_transparencia(self):
        puntos = _dibujo()
        puntos[40:42, 40:160, :3] = (245, 243, 240)
        limpio = limpieza.limpia(puntos)
        self.assertLess(limpio[40, 100, 3], 40)
        self.assertEqual(limpio[45, 100].tolist(), [*CAFE, 255])

    def test_un_dibujo_blanco_conserva_su_orilla(self):
        puntos = _dibujo()
        puntos[40:160, 40:160, :3] = (244, 242, 238)
        self.assertEqual(limpieza.limpia(puntos)[40, 100, 3], 255)
