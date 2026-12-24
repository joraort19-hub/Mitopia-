import unittest

from comun.fichas import CruceIncompleto, Ficha, cruza


def ficha(id_, nombre):
    return Ficha(id_, nombre, 'bloque', 'detalle', 'descripción', 4)


FICHAS = [
    ficha('jue-calaveritas', 'Calaveritas traviesas (Pueblo Cempasúchil)'),
    ficha('jue-bolas', 'Bolas de nieve (Aldea Aurora)'),
    ficha('int-heroes-palacio', 'Palacio de los Héroes'),
]


class Cruce(unittest.TestCase):
    def test_nombre_exacto_sin_importar_acentos_ni_signos(self):
        cruce = cruza(['palacio de los heroes.jpeg'], FICHAS)
        self.assertEqual(cruce, {'int-heroes-palacio': 'palacio de los heroes.jpeg'})

    def test_nombre_copiado_del_pdf_con_su_parentesis_de_uso_privado(self):
        cruce = cruza(['Bolas de nieve \ue081Aldea Aurora).jpeg'], FICHAS)
        self.assertEqual(cruce, {'jue-bolas': 'Bolas de nieve \ue081Aldea Aurora).jpeg'})

    def test_nombre_cortado_en_el_salto_de_linea(self):
        cruce = cruza(['Calaveritas traviesas \ue081Pueblo.jpeg'], FICHAS)
        self.assertEqual(cruce, {'jue-calaveritas': 'Calaveritas traviesas \ue081Pueblo.jpeg'})

    def test_regla_manual_para_un_nombre_que_no_coincide(self):
        cruce = cruza(['palacio.png'], FICHAS, {'palacio': 'int-heroes-palacio'})
        self.assertEqual(cruce, {'int-heroes-palacio': 'palacio.png'})

    def test_archivo_sin_ficha_no_se_adivina(self):
        with self.assertRaises(CruceIncompleto):
            cruza(['otra cosa.png'], FICHAS)

    def test_dos_archivos_no_pueden_pedir_la_misma_ficha(self):
        with self.assertRaises(CruceIncompleto):
            cruza(['Palacio de los Héroes.png', 'palacio de los heroes.jpeg'], FICHAS)


if __name__ == '__main__':
    unittest.main()
