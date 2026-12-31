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
    'pags': [['isla.html', 'Centro de Mitopía']],
    'idx': {'acc': [['vara', 'vara vieja'], ['pala', 'pala']], 'com': [['pan', 'pan']], 'pin': [['oro', 'pincel dorado']], 'pag': [[0, 'centro']]}})


class ElBuscador(unittest.TestCase):
    def setUp(self):
        self.hoy = catalogo.lee(buscador.al_dia(CATALOGO, {'vara': 'Vara de luz', 'pala': 'Pala'}, {'com': {'pan': 'Pan'}, 'pin': {'oro': 'Pincel Áureo'}}))

    def test_los_objetos_y_los_pinceles_llevan_su_nombre_de_hoy(self):
        self.assertEqual([objeto[1] for objeto in self.hoy['acc']['mano']], ['Vara de luz', 'Pala'])
        self.assertEqual((self.hoy['idx']['acc'], self.hoy['idx']['pin']), ([['vara', 'vara de luz'], ['pala', 'pala']], [['oro', 'pincel aureo']]))

    def test_lo_demas_se_queda_como_estaba(self):
        self.assertEqual((self.hoy['pags'], self.hoy['idx']['pag'], self.hoy['idx']['com']), ([['isla.html', 'Centro de Mitopía']], [[0, 'centro']], [['pan', 'pan']]))


if __name__ == '__main__':
    unittest.main()
