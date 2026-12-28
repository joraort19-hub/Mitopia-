"""Las tablas de «datos/» contra el catálogo que publica el sitio."""
import os
import unittest

from comun import productos
from comun.sitio import Sitio
from comun.version import CarpetaDeVersion

from reglas.reparto import Reparto, tablas_de

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAIZ = os.path.dirname(os.path.dirname(AQUI))


class SurtidoDeMitopia(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sitio = Sitio(RAIZ)
        cls.reparto = Reparto(productos.lee(cls.sitio), tablas_de(CarpetaDeVersion(AQUI).dato))

    def tiendas(self, tipo, clave):
        return self.reparto.tiendas_de((tipo, clave))

    def test_todas_las_tiendas_tienen_algo_que_vender(self):
        self.assertEqual(self.reparto.vacias(), [])

    def test_las_comidas_clasificadas_existen_y_ninguna_sobra(self):
        en_el_catalogo = {id_ for tipo, id_ in self.reparto.productos if tipo == 'com' and not id_.startswith('pz_')}
        self.assertEqual(set(self.reparto.tablas.comidas['se_venden']), en_el_catalogo)

    def test_lo_que_una_tienda_lleva_aparte_existe(self):
        for tienda in self.reparto.tablas.tiendas:
            for escrito in tienda.get('tambien', ()):
                self.assertIn(tuple(escrito.split(':')), self.reparto.productos, tienda['clave'])

    def test_cada_tierra_tiene_un_solo_puesto(self):
        puestos = [tienda['tierra'] for tienda in self.reparto.tablas.tiendas if tienda.get('puesto')]
        self.assertEqual(sorted(puestos), sorted(set(tienda['tierra'] for tienda in self.reparto.tablas.tiendas)))

    def test_lo_que_dijo_jrov_cada_cosa_en_la_tienda_que_le_toca(self):
        """Los casos que se veían mal: helado en la nevería, pan en la panadería, faroles con los faroles."""
        casos = {
            ('com', 'heladoarcoiris'): 'aurora-neveria-copo-dulce', ('com', 'pan'): 'cempasuchil-panaderia-calabaza',
            ('com', 'fantasma_dulce'): 'cempasuchil-dulceria-calaverita', ('com', 'taco'): 'caldera-fonda-del-fogon',
            ('acc', 'o24_linterna_de_laton'): 'caldera-faroles-de-chispa', ('acc', 'o24_mortero_de_piedra'): 'farmacia',
            ('acc', 'o24_escudo_de_madera'): 'draco-forja-de-cristales', ('acc', 'e24_peluche_oso'): 'juegos',
            ('acc', 'o24_trompo_de_madera'): 'draco-jugueteria-del-dragon', ('acc', 'o24_regadera'): 'jardin', ('acc', 'o24_mapa_del_tesoro'): 'biblioteca',
        }
        for (tipo, clave), tienda in casos.items():
            self.assertIn(tienda, self.tiendas(tipo, clave), clave)

    def test_el_supermercado_ya_no_vende_de_todo(self):
        for clave in ('heladoarcoiris', 'pan', 'chocolate', 'caramelo', 'taco', 'sopa'):
            self.assertNotIn('mercado', self.tiendas('com', clave), clave)


if __name__ == '__main__':
    unittest.main()
