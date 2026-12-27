"""El catálogo del buscador: agregar una página y cuidar la clave con la que cada navegador guarda su copia."""
import unittest

from comun import catalogo, parches

GUION = catalogo.escribe({'pags': [['a.html', 'A'], ['b.html', 'B']], 'idx': {'pag': [[0, 'uno'], [1, 'dos']]}})


class LaPagina(unittest.TestCase):
    def test_una_nueva_va_al_final(self):
        nuevo = catalogo.lee(catalogo.con_pagina(GUION, 'c.html', 'C', 'tres'))
        self.assertEqual(nuevo['pags'][-1], ['c.html', 'C'])
        self.assertEqual(nuevo['idx']['pag'][-1], [2, 'tres'])

    def test_una_que_ya_estaba_no_se_mueve(self):
        self.assertEqual(catalogo.con_pagina(GUION, 'a.html', 'A', 'uno'), GUION)
        cambiada = catalogo.lee(catalogo.con_pagina(GUION, 'a.html', 'Otra A', 'otro'))
        self.assertEqual(cambiada['pags'][0], ['a.html', 'Otra A'])
        self.assertEqual(cambiada['idx']['pag'], [[0, 'otro'], [1, 'dos']])


class LaClaveDeLaCopia(unittest.TestCase):
    def test_sube_con_la_version_y_no_retrocede(self):
        self.assertEqual(catalogo.con_la_clave_de_la_copia('{"ver":"27.1"}', '27.10'), '{"ver":"27.10"}')
        self.assertEqual(catalogo.con_la_clave_de_la_copia('{"ver":"27.10"}', '27.3'), '{"ver":"27.10"}')

    def test_avisa_si_no_hay_una_sola(self):
        with self.assertRaises(parches.ParcheNoAplica):
            catalogo.con_la_clave_de_la_copia('{}', '27.3')


if __name__ == '__main__':
    unittest.main()
