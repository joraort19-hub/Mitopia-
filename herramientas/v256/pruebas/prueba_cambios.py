import unittest

from comun import parches

import cambios

PORTAL = 'var a=1;function viste(){poner()}function pinta(){}S.vestir=1;S.pintar=2;'


class CambiosExactos(unittest.TestCase):
    CAMBIOS = (('la variable vale 2', 'var a=1;', 'var a=2;'), ('pintar vale 3', 'S.pintar=2;', 'S.pintar=3;'))

    def test_se_aplican_en_orden(self):
        self.assertEqual(cambios.aplica(PORTAL, self.CAMBIOS), 'var a=2;function viste(){poner()}function pinta(){}S.vestir=1;S.pintar=3;')

    def test_correr_dos_veces_deja_lo_mismo(self):
        una_vez = cambios.aplica(PORTAL, self.CAMBIOS)
        self.assertEqual(cambios.aplica(una_vez, self.CAMBIOS), una_vez)

    def test_si_un_cambio_no_encuentra_su_texto_el_error_dice_cual(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'pintar vale 3'):
            cambios.aplica('var a=1;', self.CAMBIOS)


class LoQueSobra(unittest.TestCase):
    def test_un_tramo_se_quita_de_su_inicio_a_su_fin(self):
        tramos = (('función que vestía', 'function viste(){', 'poner()}'),)
        self.assertEqual(cambios.quita_tramos(PORTAL, tramos), 'var a=1;function pinta(){}S.vestir=1;S.pintar=2;')

    def test_un_tramo_que_ya_no_esta_se_salta(self):
        tramos = (('función que vestía', 'function viste(){', 'poner()}'),)
        sin_el = cambios.quita_tramos(PORTAL, tramos)
        self.assertEqual(cambios.quita_tramos(sin_el, tramos), sin_el)

    def test_un_tramo_sin_fin_es_un_error_que_dice_cual(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'función que vestía'):
            cambios.quita_tramos(PORTAL, (('función que vestía', 'function viste(){', 'no está'),))

    def test_los_textos_sueltos_se_quitan_y_los_que_ya_no_estan_se_saltan(self):
        sobras = ['S.vestir=1;', 'esto nunca estuvo']
        self.assertEqual(cambios.quita_lo_que_sobra(PORTAL, sobras), 'var a=1;function viste(){poner()}function pinta(){}S.pintar=2;')


class DatosYRecursos(unittest.TestCase):
    def test_la_version_que_se_cierra_esta_en_los_datos(self):
        self.assertRegex(cambios.dato('version')['version'], r'^\d+\.\d+$')

    def test_la_noticia_trae_los_huecos_que_llena_el_cierre(self):
        noticia = cambios.recurso('noticia.html')
        for hueco in ('{id}', '{fecha}', '{hora}'):
            self.assertIn(hueco, noticia)


if __name__ == '__main__':
    unittest.main()
