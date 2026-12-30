"""El revisor de la historia: cada cosa que dejaría un nudo sin solución, o algo de Mitopía sin historia, tiene que detenerlo."""
import copy
import os
import re
import unittest

from comun.sitio import Sitio

import cambios
from cambios import historia, revisa
from cambios.historia import HILOS

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))


class LosDeVerdad(unittest.TestCase):
    def test_todo_cuadra(self):
        self.assertEqual(revisa.revisa(SITIO), [])

    def test_cada_nudo_se_entiende_de_un_vistazo(self):
        for nudo in historia.los_nudos():
            with self.subTest(nudo['id']):
                self.assertLessEqual(len(nudo['titulo']), 45)
                self.assertLessEqual(len(nudo['gancho']), 120)

    def test_ninguna_memoria_se_repite(self):
        papeles = [papel for _, _, _, papel in historia.los_papeles()]
        self.assertEqual(len(papeles), len(set(papeles)))

    def test_solo_la_escena_de_quien_amarra_nombra_al_mitpet(self):
        for nudo in historia.los_nudos():
            textos = [nudo['titulo'], nudo['gancho'], nudo['secreto'], *(texto for hilo in HILOS for texto in nudo[hilo]), *(pregunta for pregunta, _ in nudo['preguntas'])]
            with self.subTest(nudo['id']):
                self.assertFalse([texto for texto in textos if re.search(r'[{}]', texto)])


class LoQueSePuedeRomper(unittest.TestCase):
    def setUp(self):
        self.nudos, self.papeles = copy.deepcopy(historia.los_nudos()), historia.los_papeles()
        self.catalogo, self.ids = historia.los_objetos(SITIO), [nudo['id'] for nudo in self.nudos]

    def dice(self, males, que):
        self.assertTrue(any(que in mal for mal in males), 'no avisó de «%s»: %s' % (que, males))

    def test_una_version_sin_quien_la_cuente(self):
        self.nudos[0]['raiz'][0] = ''
        self.dice(revisa._de_los_nudos(self.nudos), 'la versión «raiz» no dice quién habla')

    def test_dos_preguntas_del_mismo_hilo(self):
        self.nudos[0]['preguntas'][0][1] = self.nudos[0]['preguntas'][1][1]
        self.dice(revisa._de_los_nudos(self.nudos), 'las preguntas no son una por hilo')

    def test_un_cabo_que_no_lleva_a_ninguna_parte(self):
        self.nudos[0]['cabo'][0] = self.nudos[0]['id']
        self.dice(revisa._de_los_nudos(self.nudos), 'su cabo no lleva a otro nudo')

    def test_dos_puntas(self):
        self.nudos[0]['ultimo'] = True
        self.dice(revisa._de_los_nudos(self.nudos), 'la punta tiene que ser una')

    def test_un_objeto_nuevo_sin_historia(self):
        self.dice(revisa._de_los_objetos(self.ids, self.papeles, [*self.catalogo, 'n999_objeto_nuevo']), 'n999_objeto_nuevo: el objeto no tiene su papel')

    def test_un_objeto_que_se_acuerda_de_dos_nudos(self):
        _, objeto, hilo, papel = self.papeles[0]
        self.dice(revisa._de_los_objetos(self.ids, [*self.papeles, (self.ids[-1], objeto, hilo, papel)], self.catalogo), 'se acuerda de 2 nudos')

    def test_un_nudo_que_nunca_se_haria_doble(self):
        nudo, _, hilo, _ = self.papeles[0]
        suyos = [papel for papel in self.papeles if (papel[0], papel[2]) == (nudo, hilo)]
        self.dice(revisa._de_los_objetos(self.ids, [papel for papel in self.papeles if papel not in suyos[2:]], self.catalogo), 'un nudo doble pide 3')

    def test_un_lugar_y_un_personaje_sin_historia(self):
        lugares, personajes = {**historia.los_lugares(SITIO), 'isla-nueva': {}}, {**historia.los_personajes(), 'r-nadie': 'Nadie'}
        males = revisa._de_quien_y_donde(self.nudos, lugares, personajes)
        self.dice(males, 'isla-nueva: el lugar no sale en ningún nudo')
        self.dice(males, 'r-nadie: el personaje no sale en ningún nudo')


if __name__ == '__main__':
    unittest.main()
