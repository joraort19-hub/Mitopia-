import unittest

from PIL import Image

from comun import resplandor


class Resplandor(unittest.TestCase):
    def setUp(self):
        self.dibujo = Image.new('RGBA', (200, 100), (0, 0, 0, 0))
        self.dibujo.paste((255, 255, 255, 255), (20, 20, 180, 80))
        self.halo, self.caja = resplandor.resplandor(self.dibujo, '#7fe3ff')

    def test_el_halo_se_sale_del_dibujo_lo_mismo_por_todos_lados(self):
        margen = round(200 * resplandor.HALO_MARGEN)
        self.assertEqual(self.halo.size, (200 + 2 * margen, 100 + 2 * margen))

    def test_la_caja_va_en_porcentajes_del_dibujo(self):
        izquierda, arriba, ancho, alto = self.caja
        self.assertEqual((izquierda, arriba), (-16.0, -32.0))
        self.assertEqual((ancho, alto), (132.0, 164.0))

    def test_es_del_color_de_la_ficha_y_nunca_opaco(self):
        centro = self.halo.getpixel((self.halo.width // 2, self.halo.height // 2))
        self.assertEqual(centro[:3], (0x7f, 0xe3, 0xff))
        self.assertLessEqual(self.halo.getextrema()[3][1], resplandor.HALO_OPACIDAD)
        self.assertEqual(self.halo.getpixel((0, 0))[3], 0)


if __name__ == '__main__':
    unittest.main()
