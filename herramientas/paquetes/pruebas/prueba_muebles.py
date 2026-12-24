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
    PORTAL = ('MB243=[["m24_tapete","Tapete",195000,"tapete",1.3,"au","Casa de autor",1.522],'
              '["m24_sofa","Sofá",190000,"piso",1.15,"au","Casa de autor",1.6]];'
              'var FX244={"m24_tapete":[1,2,3,4],"m24_sofa":[5,6,7,8]};'
              'var ASP={"m24_tapete":1.522,"m24_sofa":0.937};fin();')
    MEDIDAS = {'m24_tapete': {'aspecto': 1.0, 'halo': [-16, -16, 132, 132]}}

    def setUp(self):
        self.portal = muebles.pon_las_medidas(self.PORTAL, self.MEDIDAS)

    def test_el_mueble_con_dibujo_nuevo_recibe_su_proporcion_y_su_resplandor(self):
        self.assertIn('["m24_tapete","Tapete",195000,"tapete",1.3,"au","Casa de autor",1.0]', self.portal)
        self.assertIn('"m24_tapete":[-16,-16,132,132]', self.portal)

    def test_sale_de_la_correccion_de_v246_para_que_valga_su_proporcion_nueva(self):
        self.assertIn('var ASP={"m24_sofa":0.937};fin();', self.portal)

    def test_el_que_conserva_su_dibujo_no_cambia(self):
        self.assertIn('["m24_sofa","Sofá",190000,"piso",1.15,"au","Casa de autor",1.6]', self.portal)
        self.assertIn('"m24_sofa":[5,6,7,8]', self.portal)

    def test_volver_a_correrlo_deja_lo_mismo(self):
        self.assertEqual(muebles.pon_las_medidas(self.portal, self.MEDIDAS), self.portal)


if __name__ == '__main__':
    unittest.main()
