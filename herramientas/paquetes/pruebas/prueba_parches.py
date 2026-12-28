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


class CambiosExactos(unittest.TestCase):
    CAMBIOS = (('la variable vale 2', 'var a=1;', 'var a=2;'), ('pintar vale 3', 'S.pintar=2;', 'S.pintar=3;'))

    def test_se_aplican_en_orden(self):
        self.assertEqual(parches.aplica_cambios('var a=1;S.pintar=2;', self.CAMBIOS), 'var a=2;S.pintar=3;')

    def test_correr_dos_veces_da_lo_mismo(self):
        una_vez = parches.aplica_cambios('var a=1;S.pintar=2;', self.CAMBIOS)
        self.assertEqual(parches.aplica_cambios(una_vez, self.CAMBIOS), una_vez)

    def test_si_un_cambio_no_encuentra_su_texto_el_error_dice_cual(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'pintar vale 3'):
            parches.aplica_cambios('var a=1;', self.CAMBIOS)


class Quita(unittest.TestCase):
    def test_quita_lo_que_sobra(self):
        self.assertEqual(parches.quita('a{}b{}c{}', 'b{}'), 'a{}c{}')

    def test_si_ya_no_esta_no_cambia_nada(self):
        self.assertEqual(parches.quita('a{}c{}', 'b{}'), 'a{}c{}')

    def test_no_adivina_si_esta_repetido(self):
        with self.assertRaises(parches.ParcheNoAplica):
            parches.quita('b{}a{}b{}', 'b{}')


class SinLineas(unittest.TestCase):
    def test_quita_las_reglas_que_empiezan_asi_y_deja_las_demas(self):
        hoja = '.puerta{color:red}\n.puerta b{color:blue}\n.casa .puerta{color:green}\n'
        self.assertEqual(parches.sin_lineas(hoja, ('.puerta{', '.puerta b{')), '.casa .puerta{color:green}\n')

    def test_correr_dos_veces_da_lo_mismo(self):
        una = parches.sin_lineas('.a{}\n.b{}\n', ('.a{',))
        self.assertEqual(parches.sin_lineas(una, ('.a{',)), una)


class SustituyeEntre(unittest.TestCase):
    def test_cambia_solo_lo_que_hay_entre_las_dos_marcas(self):
        self.assertEqual(parches.sustituye_entre('a;/*x*/viejo();/*y*/b;', '/*x*/', '/*y*/', 'nuevo();'), 'a;/*x*/nuevo();/*y*/b;')

    def test_correr_dos_veces_da_lo_mismo(self):
        una_vez = parches.sustituye_entre('/*x*/viejo();/*y*/', '/*x*/', '/*y*/', 'nuevo();')
        self.assertEqual(parches.sustituye_entre(una_vez, '/*x*/', '/*y*/', 'nuevo();'), una_vez)

    def test_el_fin_es_el_primero_que_sigue_al_inicio(self):
        self.assertEqual(parches.sustituye_entre('};/*x*/viejo();};otro();};', '/*x*/', '};', 'nuevo();'), '};/*x*/nuevo();};otro();};')

    def test_falla_si_falta_una_marca_o_estan_al_reves(self):
        with self.assertRaises(parches.ParcheNoAplica):
            parches.sustituye_entre('/*x*/viejo();', '/*x*/', '/*y*/', '')
        with self.assertRaises(parches.ParcheNoAplica):
            parches.sustituye_entre('/*y*/viejo();/*x*/', '/*x*/', '/*y*/', '')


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

    def test_un_bloque_que_ya_existe_se_renueva_sin_cambiar_de_lugar(self):
        texto = parches.pon_bloque(parches.pon_bloque('a{}\n', 'uno', '.uno{}'), 'dos', '.dos{}')
        renovado = parches.pon_bloque(texto, 'uno', '.uno{width:1em}')
        self.assertLess(renovado.index('/* uno */'), renovado.index('/* dos */'))
        self.assertIn('.uno{width:1em}', renovado)
        self.assertNotIn('.uno{}', renovado)
        self.assertEqual(parches.pon_bloque(texto, 'uno', '.uno{}'), texto)

    def test_un_bloque_puesto_antes_de_un_ancla_tampoco_cambia_de_lugar(self):
        texto = parches.pon_bloque_antes('uno();fin();', 'fin();', 'a', 'function a(){}')
        texto = parches.pon_bloque_antes(texto, 'fin();', 'b', 'function b(){}')
        renovado = parches.pon_bloque_antes(texto, 'fin();', 'a', 'function a(){return 1}')
        self.assertLess(renovado.index('/* a */'), renovado.index('/* b */'))
        self.assertIn('function a(){return 1}', renovado)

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
