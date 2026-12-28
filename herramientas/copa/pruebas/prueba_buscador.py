"""El buscador se pone al día sin perder lo que ya encontraba.

Uso:  cd herramientas/copa && python3 -m unittest pruebas.prueba_buscador
"""
import os
import sys
import unittest

COPA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [COPA, os.path.join(os.path.dirname(COPA), 'paquetes')]

from comun import catalogo  # noqa: E402  (va después de poner la ruta)

from cambios import buscador  # noqa: E402

CATALOGO = catalogo.escribe({
    'acc': {'mano': [['vara', 'Vara vieja', 10], ['pala', 'Pala', 5]]},
    'pags': [['isla.html', 'Isla vieja'], ['biblioteca.html', 'Librería y Biblioteca'], ['vieja.html', 'La que se fue']],
    'idx': {'acc': [['vara', 'vara vieja'], ['pala', 'pala']], 'com': [['pan', 'pan']], 'pin': [['oro', 'pincel dorado']],
            'pag': [[0, 'isla vieja arbol'], [1, 'libreria y biblioteca libros'], [2, 'la que se fue']]}})


class ElBuscador(unittest.TestCase):
    def setUp(self):
        self.guion = buscador.al_dia(CATALOGO, {'vara': 'Vara de luz', 'pala': 'Pala'}, {'com': {'pan': 'Pan'}, 'pin': {'oro': 'Pincel Áureo'}},
                                     {'isla.html': 'Centro de Mitopía', 'biblioteca.html': 'Biblioteca'}, ['vieja.html'])
        self.hoy = catalogo.lee(self.guion)

    def test_los_objetos_y_los_pinceles_llevan_su_nombre_de_hoy(self):
        self.assertEqual([objeto[1] for objeto in self.hoy['acc']['mano']], ['Vara de luz', 'Pala'])
        self.assertEqual((self.hoy['idx']['acc'], self.hoy['idx']['pin']), ([['vara', 'vara de luz'], ['pala', 'pala']], [['oro', 'pincel aureo']]))

    def test_una_pagina_que_cambio_de_nombre_se_encuentra_con_los_dos(self):
        self.assertEqual(self.hoy['pags'][0], ['isla.html', 'Centro de Mitopía'])
        self.assertEqual(self.hoy['idx']['pag'][0], [0, 'centro de mitopia isla vieja arbol'])

    def test_un_nombre_que_ya_dice_mas_no_se_recorta(self):
        self.assertEqual(self.hoy['pags'][1], ['biblioteca.html', 'Librería y Biblioteca'])

    def test_la_pagina_retirada_ya_no_sale(self):
        self.assertEqual((len(self.hoy['pags']), len(self.hoy['idx']['pag'])), (2, 2))


if __name__ == '__main__':
    unittest.main()
