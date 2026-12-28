"""Las reglas del reparto, con un mundo chico: dos tierras, cinco tiendas y unos cuantos productos."""
import unittest

from comun.productos import Producto
from reglas.reparto import Reparto, SinLugar, Tablas

LETRERO = {'nombre': '', 'tendero': '', 'lema': '', 'escena': '', 'pagina': 'puesto.html', 'forma': 'tienda'}      # lo que el reparto no mira
TIENDAS = [
    {'clave': 'mercado', 'nombre': 'Mercado', 'tendero': 'Nutro', 'lema': 'fruta', 'escena': 'supermercado', 'pagina': 'mercado.html', 'forma': 'tienda',
     'tierra': 'isla', 'propios': ['fresco'], 'comunes': ['fresco']},
    {'clave': 'magia', **LETRERO, 'tierra': 'isla', 'propios': ['magia', 'ropa'], 'comunes': ['magia']},
    {'clave': 'puesto-isla', **LETRERO, 'tierra': 'isla', 'propios': [], 'comunes': [], 'puesto': True},
    {'clave': 'forja', **LETRERO, 'tierra': 'draco', 'propios': ['armas'], 'comunes': [], 'tambien': ['acc:varita', 'pz:trono']},
    {'clave': 'frutas-de-draco', **LETRERO, 'tierra': 'draco', 'propios': ['fresco', 'joyas'], 'comunes': ['fresco'], 'puesto': True},
    {'clave': 'caravana', **LETRERO, 'tierra': 'isla', 'propios': [], 'comunes': [], 'caravana': True},
]
GIROS = {
    'comida': {'fresco': {'nombre': 'Frutas', 'casa': ['mercado']}},
    'accesorio': {
        'magia': {'nombre': 'Magia', 'casa': ['magia']},
        'juguetes': {'nombre': 'Juguetes', 'casa': ['magia', 'frutas-de-draco']},
        'armas': {'nombre': 'Armas', 'casa': ['forja']},
        'ropa': {'nombre': 'Ropa', 'casa': ['puesto']},
        'joyas': {'nombre': 'Joyas', 'casa': ['puesto']},
        'artesania': {'nombre': 'Artesanías', 'casa': ['puesto']},
    },
    'pincel': {'pincel': {'nombre': 'Pinceles', 'casa': ['magia']}},
    'pieza': {'cuarto': {'nombre': 'Para el cuarto', 'casa': ['puesto']}},
}
ACCESORIOS = {
    'de_leyenda': ['z'], 'premios': ['p'],
    'reglas': [['magia', 'Varita|Libro de hechizos'], ['juguetes', 'Trompo'], ['armas', 'Escudo|Espada'], ['ropa', 'Capa|Bufanda'], ['joyas', 'Anillo'],
               ['artesania', 'Caparazón|Concha']],
}
COMIDAS = {'se_venden': {'manzana': ['fresco', ''], 'datil': ['fresco', 'draco'], 'baya': ['fresco', 'isla']},
           'no_se_venden': '^pz_'}


def accesorio(nombre, *tierras, fuente='b:mano-1', precio=100):
    return Producto(tipo='acc', id=nombre.lower().replace(' ', '_'), nombre=nombre, precio=precio, tierras=tierras, fuente=fuente)


def comida(clave, precio=10):
    return Producto(tipo='com', id=clave, nombre=clave, precio=precio, tierras=(), fuente='')


MUEBLES = {'familias': {'Espejos': 'magia'}, 'piezas': {'trono': ['puesto-isla', 'Es un trono de madera del Gran Árbol.']}}


def reparto(*productos):
    return Reparto(list(productos), Tablas(TIENDAS, GIROS, ACCESORIOS, COMIDAS, {'tierra': {}}, MUEBLES))


class DondeSeVende(unittest.TestCase):
    def tiendas(self, producto):
        return reparto(producto).tiendas_de(producto.clave)

    def test_lo_de_una_tierra_se_vende_en_la_tienda_de_esa_tierra_que_lleva_su_giro(self):
        self.assertEqual(self.tiendas(accesorio('Escudo de dragón', 'draco')), ['forja'])

    def test_si_su_tierra_no_tiene_quien_lo_venda_va_a_la_casa_del_giro(self):
        self.assertEqual(self.tiendas(accesorio('Varita de fuego', 'draco')), ['magia'])
        self.assertEqual(self.tiendas(accesorio('Escudo de hoja', 'isla')), ['forja'])

    def test_si_la_casa_es_el_puesto_va_al_puesto_de_su_tierra(self):
        self.assertEqual(self.tiendas(accesorio('Capa de escamas', 'draco')), ['frutas-de-draco'])

    def test_lo_que_es_de_dos_tierras_se_vende_en_las_dos(self):
        self.assertEqual(self.tiendas(accesorio('Concha rosa', 'isla', 'draco')), ['puesto-isla', 'frutas-de-draco'])

    def test_lo_que_es_de_todas_las_tierras_se_vende_donde_ese_giro_es_comun(self):
        self.assertEqual(self.tiendas(comida('manzana')), ['mercado', 'frutas-de-draco'])

    def test_lo_que_es_de_todas_y_nadie_lleva_como_comun_se_queda_en_el_centro(self):
        self.assertEqual(self.tiendas(accesorio('Capa sencilla')), ['magia'])
        self.assertEqual(self.tiendas(accesorio('Concha sencilla')), ['puesto-isla'])

    def test_la_comida_de_una_tierra_no_se_vende_en_otra(self):
        self.assertEqual(self.tiendas(comida('baya')), ['mercado'])
        self.assertEqual(self.tiendas(comida('datil')), ['frutas-de-draco'])

    def test_lo_legendario_va_a_la_tienda_de_su_oficio(self):
        self.assertEqual(self.tiendas(accesorio('Espada del fin', 'draco', fuente='z')), ['forja'])

    def test_lo_legendario_que_solo_cabria_en_un_puesto_lo_trae_la_caravana(self):
        self.assertEqual(self.tiendas(accesorio('Concha del abismo', 'draco', fuente='z')), ['caravana'])

    def test_un_puesto_con_oficio_propio_se_queda_con_lo_legendario_de_su_oficio(self):
        self.assertEqual(self.tiendas(accesorio('Anillo del volcán', 'draco', fuente='z')), ['frutas-de-draco'])

    def test_una_tienda_puede_llevar_tambien_algo_que_no_es_de_su_giro(self):
        self.assertEqual(self.tiendas(accesorio('Varita', 'isla')), ['magia', 'forja'])


class PorQueSeVendeAhi(unittest.TestCase):
    """El motivo de cada tienda: lo cuenta la Biblia de Mitopía en la ficha del producto."""

    def motivos(self, producto):
        hecho = reparto(producto)
        return {tienda: hecho.motivo_de(producto.clave, tienda) for tienda in hecho.tiendas_de(producto.clave)}

    def test_es_de_esa_tierra_y_la_tienda_lleva_su_giro(self):
        self.assertEqual(self.motivos(accesorio('Escudo de dragón', 'draco')), {'forja': 'tierra'})

    def test_en_su_tierra_nadie_lo_vende_y_lo_recibe_la_casa_del_giro(self):
        self.assertEqual(self.motivos(accesorio('Varita de fuego', 'draco')), {'magia': 'casa'})

    def test_un_giro_puede_tener_dos_casas(self):
        juguete = accesorio('Trompo', 'draco')
        self.assertEqual(self.motivos(juguete), {'magia': 'casa', 'frutas-de-draco': 'casa'})

    def test_es_de_las_artesanias_que_cada_tierra_vende_en_su_puesto(self):
        self.assertEqual(self.motivos(accesorio('Capa de escamas', 'draco')), {'frutas-de-draco': 'puesto'})

    def test_es_de_todas_las_tierras(self):
        self.assertEqual(self.motivos(comida('manzana')), {'mercado': 'comun', 'frutas-de-draco': 'comun'})

    def test_es_de_leyenda_y_lo_trae_la_caravana(self):
        self.assertEqual(self.motivos(accesorio('Concha del abismo', 'draco', fuente='z')), {'caravana': 'leyenda'})

    def test_la_tienda_lo_lleva_aunque_no_sea_de_su_giro(self):
        self.assertEqual(self.motivos(accesorio('Varita', 'isla')), {'magia': 'tierra', 'forja': 'tambien'})

    def test_es_una_pieza_del_cuarto_de_la_familia_de_la_tienda(self):
        pieza = Producto(tipo='pz', id='espejo', nombre='Espejo', precio=500, tierras=('draco',), fuente='t:draco', familia='Espejos')
        self.assertEqual(self.motivos(pieza), {'magia': 'familia'})

    def test_es_una_pieza_que_tiene_su_propia_tienda(self):
        pieza = Producto(tipo='pz', id='trono', nombre='Trono', precio=500, tierras=('draco',), fuente='t:draco', familia='Espejos')
        self.assertEqual(self.motivos(pieza), {'puesto-isla': 'pieza', 'forja': 'tambien'})


class PiezasDelCuarto(unittest.TestCase):
    def pieza(self, clave, familia, tierra='draco'):
        return Producto(tipo='pz', id=clave, nombre=clave, precio=500, tierras=(tierra,), fuente='t:' + tierra, familia=familia)

    def test_una_pieza_se_vende_en_la_tienda_de_su_familia(self):
        self.assertEqual(reparto(self.pieza('espejo', 'Espejos')).tiendas_de(('pz', 'espejo')), ['magia'])

    def test_sin_tienda_para_su_familia_se_queda_en_el_puesto_de_su_tierra(self):
        self.assertEqual(reparto(self.pieza('silla', 'Sillas')).tiendas_de(('pz', 'silla')), ['frutas-de-draco'])

    def test_una_pieza_puede_tener_su_propia_tienda_y_estar_tambien_en_otra(self):
        self.assertEqual(reparto(self.pieza('trono', 'Espejos')).tiendas_de(('pz', 'trono')), ['puesto-isla', 'forja'])


class GiroPorNombre(unittest.TestCase):
    def test_la_regla_reconoce_palabras_enteras_al_principio_del_nombre(self):
        self.assertEqual(reparto(accesorio('Caparazón de hada', 'isla')).giro_de(('acc', 'caparazón_de_hada')), 'artesania')
        self.assertEqual(reparto(accesorio('Capa de hada', 'isla')).giro_de(('acc', 'capa_de_hada')), 'ropa')

    def test_un_nombre_que_ninguna_regla_reconoce_detiene_el_reparto(self):
        with self.assertRaisesRegex(SinLugar, 'Cosa rara'):
            reparto(accesorio('Cosa rara', 'isla'))

    def test_una_comida_sin_clasificar_detiene_el_reparto(self):
        with self.assertRaisesRegex(SinLugar, 'guayaba'):
            reparto(comida('guayaba'))


class LoQueNoSeVende(unittest.TestCase):
    def test_los_premios_y_los_pedazos_de_platillo_no_tienen_tienda(self):
        hecho = reparto(accesorio('Corona de flores', 'isla', fuente='p', precio=0), comida('pz_sopa', precio=0))
        self.assertEqual(hecho.tiendas_de(('acc', 'corona_de_flores')), [])
        self.assertEqual(hecho.tiendas_de(('com', 'pz_sopa')), [])
        self.assertEqual(len(hecho.premios), 2)

    def test_de_un_premio_se_sabe_que_clase_de_cosa_es_aunque_no_se_venda(self):
        hecho = reparto(accesorio('Capa de estreno', 'isla', fuente='p', precio=0), accesorio('Cosa rara', 'isla', fuente='p', precio=0))
        self.assertEqual(hecho.giro_de(('acc', 'capa_de_estreno')), 'ropa')
        self.assertEqual(hecho.giro_de(('acc', 'cosa_rara')), '')


class SurtidoDeUnaTienda(unittest.TestCase):
    def test_una_tienda_lista_lo_suyo_del_mas_barato_al_mas_caro(self):
        hecho = reparto(comida('baya', precio=30), comida('manzana', precio=10), accesorio('Varita', 'isla'))
        self.assertEqual([producto.id for producto in hecho.surtido('mercado')], ['manzana', 'baya'])

    def test_dice_que_tiendas_se_quedan_sin_nada_que_vender(self):
        self.assertEqual(reparto(comida('manzana'), accesorio('Escudo', 'draco')).vacias(),
                         ['magia', 'puesto-isla', 'caravana'])


if __name__ == '__main__':
    unittest.main()
