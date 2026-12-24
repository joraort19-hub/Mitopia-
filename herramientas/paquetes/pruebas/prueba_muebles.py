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
    PORTAL = ('MB243=[["m24_lampara","Lámpara",195000,"techo",0.8,"au","Casa de autor",0.61],'
              '["m24_sofa","Sofá",190000,"piso",1.15,"au","Casa de autor",1.6]];'
              'var FX244={"m24_lampara":[1,2,3,4]};' + muebles.PROPORCIONES_DE_V246.split('var ASP={};')[0] + 'var ASP={"m24_lampara":0.61,"m24_sofa":1.6};'
              + muebles.PROPORCIONES_DE_V246.split('var ASP={};')[1] + 'fin();')
    MUEBLES = {'lampara': {'objeto': 'm24_lampara', 'halo': '#fff', 'lugar': 'piso', 'escala': 0.95},
               'sofa': {'objeto': 'm24_sofa', 'halo': '#fff'}}
    MEDIDAS = {'m24_lampara': {'aspecto': 0.643, 'halo': [-25, -16, 150, 132]},
               'm24_sofa': {'aspecto': 1.167, 'halo': [-16, -19, 132, 137]}}

    def test_cada_mueble_recibe_su_proporcion_y_su_zona(self):
        portal = muebles.pon_las_medidas(self.PORTAL, self.MUEBLES, self.MEDIDAS)
        self.assertIn('["m24_lampara","Lámpara",195000,"piso",0.95,"au","Casa de autor",0.643]', portal)
        self.assertIn('["m24_sofa","Sofá",190000,"piso",1.15,"au","Casa de autor",1.167]', portal)
        self.assertIn('"m24_sofa":[-16,-19,132,137]', portal)

    def test_la_correccion_de_proporciones_de_v246_desaparece_cuando_queda_vacia(self):
        portal = muebles.pon_las_medidas(self.PORTAL, self.MUEBLES, self.MEDIDAS)
        self.assertNotIn('ASP', portal)
        self.assertTrue(portal.endswith('fin();'))
        self.assertEqual(muebles.pon_las_medidas(portal, self.MUEBLES, self.MEDIDAS), portal)


if __name__ == '__main__':
    unittest.main()
