"""Los pasos sobre textos de muestra: la calle de los vecinos y las hojas de estilo."""
import unittest

from cambios import estilos, paginas

CASAS = '<main><h1>Casas</h1><p>Visita su cuarto y déjales un recado</p>\n<div id="casa-dyn"></div>\n</main>'


class LasHojas(unittest.TestCase):
    def test_se_van_las_reglas_que_solo_pintaban_el_cuarto(self):
        hoja = '.uno{a:1}\n.cuarto .hab img{b:2}\n.mb.p1{left:5%}.dos{c:3}\n'
        self.assertEqual(estilos.sin_reglas(hoja), '.uno{a:1}\n.dos{c:3}\n')

    def test_una_regla_compartida_se_queda_con_la_otra(self):
        self.assertEqual(estilos.sin_reglas('.tarjeta b,.pz244 .rz244{d:4}'), '.tarjeta b{d:4}')

    def test_la_coma_de_un_parentesis_no_separa(self):
        self.assertEqual(estilos.sin_reglas(':is(.uno,.dos) .cuarto,.tres{e:5}'), '.tres{e:5}')

    def test_un_media_que_queda_sin_nada_se_va_y_el_que_no_se_queda(self):
        self.assertEqual(estilos.sin_reglas('@media (max-width:9px){.cuarto{f:6}}@media print{.cuarto{f:6}.uno{g:7}}'), '@media print{.uno{g:7}}')

    def test_no_se_lleva_a_quien_se_llama_parecido(self):
        for hoja in ('.habla{a:1}', '.cuartos-de-final{a:1}', '.mbox{a:1}', '/* un cuarto de vuelta */.uno{a:1}'):
            with self.subTest(hoja):
                self.assertEqual(estilos.sin_reglas(hoja), hoja)

    def test_el_bloque_de_los_muebles_se_va_entero_y_repetirlo_no_cambia_nada(self):
        una = paginas.sin_el_cuarto('.uno{a:1}\n/* muebles */\n.cuarto243{min-height:0}\n.otra{b:2}\n/* fin muebles */\n.dos{c:3}\n')
        self.assertEqual(una, '.uno{a:1}\n.dos{c:3}\n')
        self.assertEqual(paginas.sin_el_cuarto(una), una)


class LasCasas(unittest.TestCase):
    def test_la_calle_va_una_sola_vez_arriba_de_lo_que_pinta_el_portal(self):
        una = paginas.con_la_calle(CASAS)
        self.assertNotIn('cuarto', una)
        self.assertLess(una.index('calle-de-los-vecinos'), una.index('casa-dyn'))
        self.assertEqual(paginas.con_la_calle(una), una)


if __name__ == '__main__':
    unittest.main()
