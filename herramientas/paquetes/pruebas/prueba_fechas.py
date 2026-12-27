import unittest

from comun import fechas


class ComoSeDicen(unittest.TestCase):
    def test_el_dia_va_con_su_mes_en_letra(self):
        self.assertEqual(fechas.dia('2026-12-07'), '7 de diciembre')
        self.assertEqual(fechas.dia_de_la_semana('2026-12-27'), 'Domingo 27 de diciembre')

    def test_la_hora_es_de_doce_y_no_se_parte_entre_renglones(self):
        horas = {'00:05': '12:05 a. m.', '07:12': '7:12 a. m.', '12:00': '12:00 p. m.', '23:59': '11:59 p. m.'}
        for de_24, dicha in horas.items():
            self.assertEqual(fechas.hora(de_24).replace('\u00a0', ' '), dicha)
            self.assertNotIn(' ', fechas.hora(de_24))


if __name__ == '__main__':
    unittest.main()
