"""Los Anillos del Gran Árbol: lo que cada cierre abre, y que lo ya abierto nunca cambie."""
import unittest
from unittest import mock

from pasos import anillos, heraldo
from pasos.anillos import Serie

CAPITULOS = Serie('capítulos', ['c1', 'c2', 'c3'], 1, 3, 7)
LEYENDAS = Serie('leyendas', ['l1', 'l2', 'l3', 'l4', 'l5'], 3, 2, 4)
RUMORES = Serie('rumores', ['p1', 'p2', 'p3'], 1, 3, 5)
SERIES = (CAPITULOS, LEYENDAS, RUMORES)
ESTRENO = '2026-12-28'


def agenda(hoy=ESTRENO, abre=None):
    return anillos.reparte_la_reserva(abre or anillos.estrena(SERIES, ESTRENO), SERIES, hoy)


class LaAgenda(unittest.TestCase):
    def test_el_primer_dia_hay_de_todo(self):
        abre = agenda()
        self.assertEqual({una for una, dia in abre.items() if dia <= ESTRENO}, {'c1', 'l1', 'l2', 'l3', 'p1'})
        self.assertEqual(abre['p1'], '2026-12-25', 'los rumores ya tienen que venir corriendo')

    def test_lo_que_falta_tiene_fecha_y_va_en_orden(self):
        abre = agenda()
        self.assertEqual((abre['c2'], abre['c3']), ('2027-01-04', '2027-01-11'))
        self.assertEqual((abre['l4'], abre['l5']), ('2027-01-01', '2027-01-05'))

    def test_una_version_nueva_adelanta_un_solo_tema(self):
        abre = agenda()
        self.assertEqual(abre['p2'], '2026-12-30')
        self.assertEqual(anillos.abre_lo_que_sigue(abre, SERIES, '2026-12-29'), ['p2'], 'los rumores son los que más esperaron')
        self.assertEqual(abre['p2'], '2026-12-29')

    def test_muchas_versiones_el_mismo_dia_no_gastan_la_reserva(self):
        abre = agenda()
        abiertos = [anillos.abre_lo_que_sigue(abre, SERIES, '2026-12-29') for _ in range(5)]
        self.assertEqual(abiertos, [['p2'], [], [], [], []], 'a un día del estreno, lo demás descansa')

    def test_lo_ya_abierto_no_cambia_de_fecha(self):
        abre = agenda()
        anillos.abre_lo_que_sigue(abre, SERIES, '2027-01-03')
        despues = agenda('2027-01-03', abre)
        for una, dia in abre.items():
            if dia <= '2027-01-03':
                self.assertEqual(despues[una], dia)

    def test_si_se_atrasa_todo_nada_abre_en_el_pasado(self):
        """Lo que nadie había podido ver no aparece como si llevara días abierto."""
        abre = {'c1': ESTRENO, 'l1': ESTRENO, 'l2': ESTRENO, 'l3': ESTRENO, 'p1': ESTRENO}
        self.assertTrue(all(dia > '2027-03-01' for una, dia in agenda('2027-03-01', abre).items() if una not in abre))

    def test_repartir_dos_veces_da_lo_mismo(self):
        una = agenda()
        self.assertEqual(agenda(abre=una), una)

    def test_con_todo_abierto_no_hay_nada_que_abrir(self):
        self.assertEqual(anillos.abre_lo_que_sigue(dict.fromkeys(['c1', 'c2', 'c3', 'l1', 'l2', 'l3', 'l4', 'l5', 'p1', 'p2', 'p3'], ESTRENO), SERIES, '2027-05-01'), [])


class LosAnillos(unittest.TestCase):
    def test_un_anillo_conserva_su_palabra_cuando_llega_otro(self):
        entregas = [mock.Mock(numero=numero, titulo='Versión ' + numero, enlace='', cambios=['algo']) for numero in ('3.0', '2.0', '1.0')]
        with mock.patch.object(heraldo, 'las_entregas', return_value=entregas[1:]):
            antes = anillos.con_los_nuevos([], [])
        with mock.patch.object(heraldo, 'las_entregas', return_value=entregas):
            despues = anillos.con_los_nuevos(antes, [])
        self.assertEqual([anillo['v'] for anillo in despues], ['1.0', '2.0', '3.0'])
        self.assertEqual(despues[:2], antes)
        self.assertTrue(despues[2]['p'])

    def test_el_grueso_va_del_uno_al_cinco(self):
        self.assertEqual([anillos._grueso(palabras) for palabras in (0, 20, 60, 200, 5000)], [1, 1, 3, 4, 5])

    def test_la_cronica_de_una_version_es_siempre_la_misma(self):
        cronicas = {'sin_contar': ['a', 'b', 'c']}
        self.assertEqual(anillos._lo_que_se_cuenta('30.1', cronicas, set()), anillos._lo_que_se_cuenta('30.1', cronicas, set()))
        self.assertEqual(anillos._lo_que_se_cuenta('30.1', cronicas, {'a', 'b'}), 'c')


class ElAviso(unittest.TestCase):
    def test_avisa_cuando_se_acaba_la_reserva(self):
        self.assertIn('OJO', anillos.dilo(anillos.Corte(1, ['c3'], {'capítulos': 0, 'leyendas': 2}, 40)))
        self.assertNotIn('OJO', anillos.dilo(anillos.Corte(1, ['c3'], {'capítulos': 1, 'leyendas': 2}, 40)))


if __name__ == '__main__':
    unittest.main()
