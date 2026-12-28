import unittest

from PIL import Image

from pasos import muebles


class Resplandor(unittest.TestCase):
    def setUp(self):
        self.dibujo = Image.new('RGBA', (200, 100), (0, 0, 0, 0))
        self.dibujo.paste((255, 255, 255, 255), (20, 20, 180, 80))
        self.halo, self.caja = muebles.resplandor(self.dibujo, '#7fe3ff')

    def test_el_halo_se_sale_del_dibujo_lo_mismo_por_todos_lados(self):
        margen = round(200 * muebles.HALO_MARGEN)
        self.assertEqual(self.halo.size, (200 + 2 * margen, 100 + 2 * margen))

    def test_la_caja_va_en_porcentajes_del_dibujo(self):
        izquierda, arriba, ancho, alto = self.caja
        self.assertEqual((izquierda, arriba), (-16.0, -32.0))
        self.assertEqual((ancho, alto), (132.0, 164.0))

    def test_es_del_color_de_la_ficha_y_nunca_opaco(self):
        centro = self.halo.getpixel((self.halo.width // 2, self.halo.height // 2))
        self.assertEqual(centro[:3], (0x7f, 0xe3, 0xff))
        self.assertLessEqual(self.halo.getextrema()[3][1], muebles.HALO_OPACIDAD)
        self.assertEqual(self.halo.getpixel((0, 0))[3], 0)


class Medidas(unittest.TestCase):
    def test_solo_cambia_la_proporcion_del_mueble_con_dibujo_nuevo(self):
        tapete = ['m24_tapete', 'Tapete', 195000, 'tapete', 1.3, 'au', 'Casa de autor', 1.522]
        sofa = ['m24_sofa', 'Sofá', 190000, 'piso', 1.15, 'au', 'Casa de autor', 1.6]
        tabla = [list(tapete), list(sofa)]
        muebles.con_su_proporcion(tabla, {'m24_tapete': {'aspecto': 1.0, 'halo': [-16, -16, 132, 132]}})
        self.assertEqual(tabla, [[*tapete[:7], 1.0], sofa])


if __name__ == '__main__':
    unittest.main()
