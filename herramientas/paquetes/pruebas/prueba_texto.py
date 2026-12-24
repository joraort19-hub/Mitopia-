import unittest

from comun.texto import clave, comparable, sin_acentos


class Texto(unittest.TestCase):
    def test_sin_acentos_quita_marcas_y_mayusculas(self):
        self.assertEqual(sin_acentos('Árbol de CEMPASÚCHIL'), 'arbol de cempasuchil')

    def test_comparable_trata_los_signos_como_espacio(self):
        self.assertEqual(comparable('Bolas de nieve (Aldea Aurora)'), 'bolas de nieve aldea aurora')

    def test_comparable_ignora_el_parentesis_de_uso_privado_del_pdf(self):
        copiado_del_pdf = 'Bolas de nieve \ue081Aldea Aurora)'
        self.assertEqual(comparable(copiado_del_pdf), comparable('Bolas de nieve (Aldea Aurora)'))

    def test_clave_sirve_para_direcciones(self):
        self.assertEqual(clave('Templo de las Musas'), 'templo-de-las-musas')
        self.assertEqual(clave('  ¡Ñandú, a volar!  '), 'nandu-a-volar')


if __name__ == '__main__':
    unittest.main()
