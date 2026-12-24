import unittest

from comun import parches


class Reemplaza(unittest.TestCase):
    def test_cambia_una_sola_aparicion(self):
        self.assertEqual(parches.reemplaza('a=1;b=2;', 'b=2;', 'b=3;'), 'a=1;b=3;')

    def test_correr_dos_veces_da_lo_mismo(self):
        una_vez = parches.reemplaza('f();', 'f();', 'f();g();')
        self.assertEqual(parches.reemplaza(una_vez, 'f();', 'f();g();'), una_vez)

    def test_falla_si_el_texto_de_partida_no_esta(self):
        with self.assertRaises(parches.ParcheNoAplica):
            parches.reemplaza('a=1;', 'b=2;', 'b=3;')

    def test_falla_si_aparece_mas_veces_de_las_esperadas(self):
        with self.assertRaises(parches.ParcheNoAplica):
            parches.reemplaza('x;x;', 'x;', 'y;')


class Bloques(unittest.TestCase):
    def test_el_bloque_queda_al_final_con_sus_marcas(self):
        texto = parches.pon_bloque('a{}\n', 'escudos', '.escudo{}')
        self.assertEqual(texto, 'a{}\n/* escudos */\n.escudo{}\n/* fin escudos */\n')

    def test_poner_el_bloque_otra_vez_lo_sustituye(self):
        texto = parches.pon_bloque('a{}\n', 'escudos', '.escudo{}')
        texto = parches.pon_bloque(texto, 'escudos', '.escudo{width:1em}')
        self.assertEqual(texto.count('/* escudos */'), 1)
        self.assertIn('.escudo{width:1em}', texto)
        self.assertNotIn('.escudo{}', texto)

    def test_bloque_antes_de_un_ancla(self):
        texto = parches.pon_bloque_antes('uno();dos();', 'dos();', 'nuevo', 'function f(){}')
        self.assertEqual(texto, 'uno();/* nuevo */\nfunction f(){}\n/* fin nuevo */\ndos();')
        self.assertEqual(parches.pon_bloque_antes(texto, 'dos();', 'nuevo', 'function f(){}'), texto)

    def test_bloque_antes_falla_sin_su_ancla(self):
        with self.assertRaises(parches.ParcheNoAplica):
            parches.pon_bloque_antes('uno();', 'dos();', 'nuevo', 'x')


class Tablas(unittest.TestCase):
    CODIGO = 'var a=1,FX={"lampara":[1,2]};function f(){}'

    def test_lee_la_tabla_que_sigue_a_la_marca(self):
        self.assertEqual(parches.lee_tabla(self.CODIGO, 'FX='), {'lampara': [1, 2]})

    def test_cambia_la_tabla_y_deja_el_resto_igual(self):
        nuevo = parches.cambia_tabla(self.CODIGO, 'FX=', lambda tabla: tabla.update({'sofá': [3]}))
        self.assertEqual(nuevo, 'var a=1,FX={"lampara":[1,2],"sofá":[3]};function f(){}')

    def test_una_marca_repetida_no_se_adivina(self):
        with self.assertRaises(parches.ParcheNoAplica):
            parches.lee_tabla('T=[1];T=[2];', 'T=')


if __name__ == '__main__':
    unittest.main()
