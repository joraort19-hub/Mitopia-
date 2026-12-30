"""Jubilar clases de una hoja de estilo: se va lo que era solo de ellas y nada más."""
import unittest

from comun.estilos import sin_animaciones, sin_clases


class SinClases(unittest.TestCase):
    def test_se_va_la_regla_que_solo_era_de_la_clase(self):
        self.assertEqual(sin_clases('.a{color:red}\n.barco{top:0}\n.b{color:blue}\n', ['barco']), '.a{color:red}\n.b{color:blue}\n')

    def test_de_una_lista_de_selectores_se_quita_solo_el_suyo(self):
        self.assertEqual(sin_clases('.p238,.papel{width:1px}', ['p238']), '.papel{width:1px}')

    def test_una_coma_dentro_de_is_no_parte_el_selector(self):
        self.assertEqual(sin_clases('.x:is(.a,.barco) b,.y{top:0}', ['barco']), '.y{top:0}')

    def test_una_clase_que_solo_se_parece_se_queda(self):
        hoja = '.barquito{top:0}.barco-grande{top:0}.mi-barco{top:0}'
        self.assertEqual(sin_clases(hoja, ['barco']), hoja)

    def test_se_quita_dentro_de_un_media_y_el_media_vacio_tambien_se_va(self):
        self.assertEqual(sin_clases('@media (max-width:600px){.barco{top:0}.a{top:1px}}\n@media print{.barco{top:0}}\n', ['barco']),
                         '@media (max-width:600px){.a{top:1px}}\n')

    def test_se_va_la_animacion_que_ya_nadie_usa_y_se_queda_la_compartida(self):
        hoja = '.barco{animation:navega 1s,brilla 1s}@keyframes navega{to{left:0}}@keyframes brilla{to{top:0}}.a{animation:brilla 2s}'
        self.assertEqual(sin_clases(hoja, ['barco']), '@keyframes brilla{to{top:0}}.a{animation:brilla 2s}')

    def test_los_comentarios_y_lo_demas_quedan_igual(self):
        hoja = '/* .barco{ */\n:root{--i:url("a{b}.svg")}\n@import "x.css";\n.a{\n  top:0;\n}\n'
        self.assertEqual(sin_clases(hoja, ['barco']), hoja)

    def test_correr_dos_veces_deja_lo_mismo(self):
        una = sin_clases('.barco,.a{top:0}\n.barco{left:0}\n', ['barco'])
        self.assertEqual(sin_clases(una, ['barco']), una)


class SinAnimaciones(unittest.TestCase):
    def test_se_van_las_nombradas_que_nadie_usa_en_la_hoja(self):
        hoja = '@keyframes vuela{to{top:0}}\n@keyframes anda{to{top:0}}\n.a{animation:anda 1s}\n'
        self.assertEqual(sin_animaciones(hoja, ['vuela', 'anda']), '@keyframes anda{to{top:0}}\n.a{animation:anda 1s}\n')

    def test_se_va_tambien_la_que_esta_dentro_de_un_supports_y_el_supports_si_quedo_vacio(self):
        hoja = '@keyframes cae{to{top:0}}\n@supports (width:1cqw){\n @keyframes cae{to{translate:0 1cqh}}\n}\n.a{top:0}\n'
        self.assertEqual(sin_animaciones(hoja, ['cae']), '.a{top:0}\n')

    def test_una_que_no_esta_no_cambia_nada(self):
        self.assertEqual(sin_animaciones('.a{top:0}', ['vuela']), '.a{top:0}')


if __name__ == '__main__':
    unittest.main()
