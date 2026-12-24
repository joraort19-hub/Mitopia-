import unittest

from comun.atuendos import caja_sobre_la_criatura


class Cajas(unittest.TestCase):
    """Valores que ya tiene el juego (tabla N24A de los motores) para dibujos de esa proporción."""

    def test_un_sombrero_se_apoya_en_la_coronilla(self):
        x, y, ancho, alto = caja_sobre_la_criatura('cabeza', 'Corona real', 1.0)
        self.assertEqual((ancho, alto), (78, 78.0))
        self.assertEqual(y + alto, 50)                 # su base queda en la coronilla
        self.assertEqual(x + ancho / 2, 100)           # centrado

    def test_las_alas_van_centradas_y_las_mochilas_a_un_lado(self):
        alas = caja_sobre_la_criatura('espalda', 'Alas de vitral de catedral', 1.103)
        mochila = caja_sobre_la_criatura('espalda', 'Mochila caracol viajero', 0.983)
        self.assertEqual(alas, [22.8, 30.0, 154.4, 140.0])
        self.assertAlmostEqual(mochila[0] + mochila[2] / 2, 146, delta=0.1)

    def test_el_monoculo_va_sobre_un_solo_ojo(self):
        x, _, ancho, _ = caja_sobre_la_criatura('cara', 'Monóculo de cuarzo rosa', 0.656)
        self.assertAlmostEqual(x + ancho / 2, 122, delta=0.1)

    def test_lo_alargado_se_sostiene_mas_arriba(self):
        baston = caja_sobre_la_criatura('mano', 'Bastón', 0.3)
        farol = caja_sobre_la_criatura('mano', 'Farol', 0.9)
        self.assertLess(baston[1], farol[1])

    def test_una_ranura_desconocida_es_un_error(self):
        with self.assertRaises(ValueError):
            caja_sobre_la_criatura('cola', 'Moño', 1.0)


if __name__ == '__main__':
    unittest.main()
