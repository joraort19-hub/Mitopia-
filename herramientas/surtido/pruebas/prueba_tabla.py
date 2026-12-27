"""La tabla que viaja al sitio: lo que cada tienda vende, por giro, sin repetir lo que el navegador ya sabe."""
import unittest

from pruebas.prueba_reparto import accesorio, comida, reparto
from reglas.tabla import tabla_del_sitio


class TablaDelSitio(unittest.TestCase):
    def setUp(self):
        self.tabla = tabla_del_sitio(reparto(comida('baya', precio=30), comida('manzana', precio=10), accesorio('Varita', 'isla')))

    def test_cada_tienda_lista_sus_productos_por_giro_del_mas_barato_al_mas_caro(self):
        self.assertEqual(self.tabla['tiendas']['mercado']['vende'], {'fresco': 'manzana baya'})

    def test_cada_tienda_empieza_por_su_oficio(self):
        forja = tabla_del_sitio(reparto(accesorio('Varita', 'isla'), accesorio('Espada', 'draco')))['tiendas']['forja']
        self.assertEqual(list(forja['vende']), ['armas', 'magia'], 'la varita es de las que «también» lleva')

    def test_cada_giro_dice_su_clase_de_producto_y_su_nombre(self):
        self.assertEqual(self.tabla['giros']['fresco'], ['com', 'Frutas'])
        self.assertEqual(self.tabla['giros']['magia'], ['acc', 'Magia'])

    def test_no_viajan_los_giros_que_nadie_vende(self):
        self.assertNotIn('ropa', self.tabla['giros'])

    def test_cada_tienda_lleva_lo_que_hace_falta_para_pintarla(self):
        self.assertEqual({clave: valor for clave, valor in self.tabla['tiendas']['mercado'].items() if clave != 'vende'},
                         {'nombre': 'Mercado', 'tierra': 'isla', 'tendero': 'Nutro', 'lema': 'fruta', 'escena': 'supermercado', 'pagina': 'mercado.html', 'forma': 'tienda'})


if __name__ == '__main__':
    unittest.main()
