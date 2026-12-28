"""El revisor de los textos: cada cosa que dejaría un misterio sin solución tiene que detenerlo."""
import copy
import unittest

from cambios import dato, revisa


class LosDeVerdad(unittest.TestCase):
    def test_todo_cuadra(self):
        self.assertEqual(revisa.revisa(), [])

    def test_cada_capitulo_deja_un_cabo_y_da_una_comida(self):
        for capitulo in dato('misterios'):
            with self.subTest(capitulo['id']):
                self.assertTrue(capitulo['cabo'] and capitulo['comida'] and capitulo['gancho'])

    def test_lo_escrito_en_ramas_se_puede_aprender_con_las_leyendas(self):
        ensenan = set(''.join(leyenda.get('letras', '') for leyenda in dato('leyendas')))
        for pieza in dato('misterios') + dato('leyendas'):
            with self.subTest(pieza['id']):
                self.assertLessEqual(set(pieza.get('inscripcion', {}).get('texto', '')) - {' '}, ensenan)


class LoQueSePuedeRomper(unittest.TestCase):
    def setUp(self):
        self.capitulos, self.leyendas, self.paquetes = (copy.deepcopy(dato(nombre)) for nombre in ('misterios', 'leyendas', 'rumores'))

    def dice(self, males, que):
        self.assertTrue(any(que in mal for mal in males), 'no avisó de «%s»: %s' % (que, males))

    def test_una_respuesta_que_nadie_dejo_dicha(self):
        self.capitulos[0]['frase']['respuestas'][0] = 'un submarino'
        self.dice(revisa._del_misterio(self.capitulos), 'no hay de dónde sacar «un submarino»')

    def test_una_huella_fuera_del_dibujo(self):
        self.capitulos[0]['pistas'][0]['x'] = 140
        self.dice(revisa._del_misterio(self.capitulos), 'se sale de la ilustración')

    def test_una_frase_sin_nada_que_pensar(self):
        frase = self.capitulos[0]['frase']
        for pista in self.capitulos[0]['pistas']:
            pista['texto'] = ''
        frase['de_mas'] = list(frase['respuestas'])
        self.dice(revisa._del_misterio(self.capitulos), 'no sobra ninguna palabra')

    def test_dos_leyendas_que_ensenan_la_misma_letra(self):
        self.leyendas[1]['letras'] = self.leyendas[0]['letras']
        self.dice(revisa._de_las_letras(self.capitulos, self.leyendas), 'no reparten las 27 letras')

    def test_un_rumor_que_corre_dos_veces_por_la_misma_tierra(self):
        versiones = self.paquetes[0]['rumores'][0]['versiones']
        versiones[1]['tierra'] = versiones[0]['tierra']
        self.dice(revisa._de_los_rumores(self.paquetes), 'no corre por cuatro tierras')

    def test_un_rumor_que_no_lleva_a_ninguna_parte(self):
        rumor = self.paquetes[0]['rumores'][0]
        rumor.pop('lugar', None)
        rumor.pop('enlace', None)
        self.dice(revisa._de_los_rumores(self.paquetes), 'tiene que llevar a un lugar')


if __name__ == '__main__':
    unittest.main()
