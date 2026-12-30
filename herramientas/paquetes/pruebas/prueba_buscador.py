"""El buscador ofrece cada página y cada hoja que se visita, con su nombre de hoy y las palabras con las que se la buscaría."""
import os
import unittest

from comun import catalogo, datos, hojas
from comun.sitio import Sitio
from comun.texto import sin_acentos
from pasos import buscador, mapa_del_sitio

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
ANTES = catalogo.escribe({'pags': [['calculadora.html', 'Calculadora']], 'idx': {'pag': [[0, 'calculadora']], 'com': [['pan', 'pan']]}})
TABLA = {'titulos': {'biblioteca.html': 'Librería y Biblioteca'}, 'palabras': {'comedor.html?hoja=sopa': 'plato gigante'}, 'tambien': {'mando.html': 'Centro de mando'}}
NOMBRES = {'biblioteca.html': 'Biblioteca', 'comedor.html?hoja=sopa': 'Valle de la Sopa'}


class LasPaginas(unittest.TestCase):
    def test_quedan_las_de_hoy_con_su_nombre_y_sus_palabras(self):
        hoy = catalogo.lee(buscador.con_las_paginas(ANTES, NOMBRES, TABLA))
        self.assertEqual(hoy['pags'], [['biblioteca.html', 'Librería y Biblioteca'], ['comedor.html?hoja=sopa', 'Valle de la Sopa'], ['mando.html', 'Centro de mando']])
        self.assertEqual(hoy['idx'], {'pag': [[0, 'libreria y biblioteca biblioteca'], [1, 'valle de la sopa plato gigante'], [2, 'centro de mando']],
                                      'com': [['pan', 'pan']]})

    def test_una_palabra_para_una_pagina_que_ya_no_esta_lo_detiene(self):
        with self.assertRaisesRegex(buscador.PaginaQueNoEsta, 'comedor.html'):
            buscador.con_las_paginas(ANTES, {'biblioteca.html': 'Biblioteca'}, TABLA)


class EnElSitio(unittest.TestCase):
    def test_estan_todas_y_todas_abren(self):
        sitio = Sitio(RAIZ_DEL_SITIO)
        hoy = catalogo.lee(sitio.lee(sitio.unico('catalogo.*.js')))
        ofrece = [direccion for direccion, _ in hoy['pags']]
        self.assertEqual(ofrece, list({**mapa_del_sitio.nombres_de_todas(sitio), **datos.lee('buscador')['tambien']}), 'falta correr pasos/buscador.py')
        self.assertEqual([direccion for direccion in ofrece if not hojas.existe(sitio, direccion)], [])
        for numero, palabras in hoy['idx']['pag']:
            self.assertTrue(palabras.startswith(sin_acentos(hoy['pags'][numero][1])), hoy['pags'][numero])


if __name__ == '__main__':
    unittest.main()
