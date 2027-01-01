"""El lugar de cada pintado: encima del de siempre, o con los pies en el mismo suelo, y siempre entero."""
import unittest

import cv2
import numpy as np

from cambios import acomodo

IZQUIERDA, ARRIBA, ANCHO, ALTO = acomodo.VENTANA


def _mitpet(semilla: int = 7) -> np.ndarray:
    """Un cuerpo con muchas señas, para que haya rasgos que reconocer."""
    azar = np.random.default_rng(semilla)
    puntos = np.zeros((acomodo.ALTO, 900, 4), np.uint8)
    cv2.ellipse(puntos, (450, 512), (400, 511), 0, 0, 360, (180, 150, 120, 255), -1)
    for _ in range(160):
        centro = (int(azar.integers(200, 700)), int(azar.integers(160, 860)))
        cv2.ellipse(puntos, centro, (int(azar.integers(8, 34)), int(azar.integers(8, 34))), int(azar.integers(0, 180)), 0, 360,
                    (*(int(tono) for tono in azar.integers(0, 255, 3)), 255), -1)
    return puntos


class ElAcomodo(unittest.TestCase):
    def test_la_misma_pose_cae_justo_encima(self):
        de_siempre = _mitpet()
        pintado = cv2.warpAffine(de_siempre, np.float32([[.9, 0, 60], [0, .9, 40]]), (1000, acomodo.ALTO))
        donde = acomodo.acomoda(pintado, de_siempre)
        self.assertTrue(donde.por_rasgos)
        self.assertAlmostEqual(donde.escala, 1 / .9, places=2)
        self.assertAlmostEqual(donde.x, -60 / .9, delta=2)
        self.assertAlmostEqual(donde.y, -40 / .9, delta=2)

    def test_otra_pose_queda_del_mismo_alto_y_con_los_pies_en_el_suelo(self):
        de_siempre = _mitpet()
        pintado = np.zeros((acomodo.ALTO, 900, 4), np.uint8)
        cv2.ellipse(pintado, (300, 600), (200, 300), 0, 0, 360, (90, 90, 200, 255), -1)
        donde = acomodo.acomoda(pintado, de_siempre)
        self.assertFalse(donde.por_rasgos)
        self.assertAlmostEqual(900 * donde.escala + donde.y, acomodo.ALTO, delta=4)
        self.assertAlmostEqual(300 * donde.escala + donde.x, 450, delta=4)


class LaVentana(unittest.TestCase):
    def test_si_cabe_no_hace_falta_otra(self):
        self.assertEqual(acomodo.ventana_para(0, 0, 200, 200), '')

    def test_si_no_cabe_crece_con_la_misma_proporcion_y_lo_deja_entero(self):
        for caja in ((-60, 0, 300, 200), (0, -90, 180, 290), (-50, -80, 340, 300)):
            with self.subTest(caja):
                izquierda, arriba, ancho, alto = (float(medida) for medida in acomodo.ventana_para(*caja).split())
                self.assertAlmostEqual(ancho / alto, ANCHO / ALTO, places=2)
                self.assertLessEqual(izquierda, min(IZQUIERDA, caja[0]))
                self.assertLessEqual(arriba, min(ARRIBA, caja[1]))
                self.assertGreaterEqual(izquierda + ancho + .1, caja[0] + caja[2])
                self.assertGreaterEqual(arriba + alto + .1, caja[1] + caja[3])
