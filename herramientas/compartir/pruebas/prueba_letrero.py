"""El recorte del letrero: por la tinta, sin lo que tenía detrás y con la placa completa."""
import unittest

import cv2
import numpy as np
from PIL import Image

from cambios import LETRERO, letrero

VERDE, PAPEL, TINTA = (40, 110, 60, 255), (240, 226, 196, 255), (96, 64, 28, 255)


def _papel_con_tinta() -> np.ndarray:
    """Un papel redondo con su línea de tinta, sobre verde."""
    puntos = np.zeros((120, 200, 4), np.uint8)
    puntos[:] = VERDE
    cv2.ellipse(puntos, (100, 60), (70, 40), 0, 0, 360, PAPEL, -1, cv2.LINE_AA)
    cv2.ellipse(puntos, (100, 60), (70, 40), 0, 0, 360, TINTA, 4, cv2.LINE_AA)
    return puntos


class ElRecorte(unittest.TestCase):
    def setUp(self):
        self.puntos = _papel_con_tinta()
        # Puntos a ojo, a unos pasos de la tinta: el camino entre ellos la tiene que encontrar.
        self.dentro = letrero.silueta(letrero.lo_que_cuesta(self.puntos), [[101, 22], [168, 60], [99, 98], [32, 61]], 4)

    def test_sigue_la_curva_y_no_la_recta_entre_los_puntos(self):
        de_verdad = cv2.ellipse(np.zeros((120, 200), np.uint8), (100, 60), (70, 40), 0, 0, 360, 255, -1)
        distintos = np.count_nonzero(de_verdad != self.dentro)
        self.assertLess(distintos / np.count_nonzero(de_verdad), .06)

    def test_la_orilla_es_del_color_de_la_tinta_y_no_del_fondo(self):
        color = letrero.con_tinta_afuera(self.puntos, self.dentro)
        orilla = (letrero.orilla_suave(self.dentro) > .3) & (self.dentro == 0)
        self.assertTrue(orilla.any())
        rojo, verde = color[orilla][:, 0], color[orilla][:, 1]
        self.assertTrue((rojo > verde).all())

    def test_un_estandarte_de_otra_medida_no_se_recorta_a_ciegas(self):
        with self.assertRaises(ValueError):
            letrero.recorta(self.puntos, {'estandarte': [2640, 460]})


class LaPlaca(unittest.TestCase):
    def test_se_destapa_sin_tocar_la_gema(self):
        puntos = np.full((20, 60, 4), 200, np.uint8)
        puntos[8:14, 20:40] = (90, 60, 20, 255)
        gema = np.zeros((20, 60), np.uint8)
        gema[8:14, 28:32] = 255
        destapada = letrero.destapa_la_placa(puntos, gema, {'filas': [6, 16], 'tapa': [18, 42], 'limpias': [[2, 16], [44, 58]]})
        self.assertTrue((destapada[8:14, 20:28, :3] == 200).all())
        self.assertTrue((destapada[8:14, 28:32] == puntos[8:14, 28:32]).all())


class ElLetreroGuardado(unittest.TestCase):
    def test_esta_entero_y_sin_fondo(self):
        opacidad = np.array(Image.open(LETRERO).convert('RGBA'))[..., 3]
        self.assertEqual(opacidad.shape, (460, 1296))
        for esquina in (opacidad[:30, :60], opacidad[:30, -60:], opacidad[-30:, :20], opacidad[-30:, -15:]):
            self.assertEqual(esquina.max(), 0)
        piezas, _ = cv2.connectedComponents((opacidad > 127).astype(np.uint8))
        self.assertEqual(piezas - 1, 1, 'la placa cuelga del pergamino: todo es una sola pieza')


if __name__ == '__main__':
    unittest.main()
