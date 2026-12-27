import unittest

from pasos import lugares

FICHA = {'nombre': 'Sastrería de Tuercas',
         'desc': 'Taller de costura con engranes. Tendero: Maestro Puntada · especie sugerida: Kipo · frase: «¿Le tomo medidas?»'}


class SitioConRetratos:
    """Un sitio en el que existe el retrato de cualquier especie."""

    def existe(self, archivo: str) -> bool:
        return True


class SitioSinRetratos:
    def existe(self, archivo: str) -> bool:
        return False


class Anfitrion(unittest.TestCase):
    def test_recibe_con_la_frase_de_su_ficha(self):
        self.assertEqual(lugares._anfitrion(SitioConRetratos(), FICHA), ['Maestro Puntada', 'kipo', '¿Le tomo medidas?'])

    def test_un_lugar_puede_tener_su_propia_frase(self):
        anfitrion = lugares._anfitrion(SitioConRetratos(), FICHA, 'Telas finas y piezas de colección: mira sin prisa.')
        self.assertEqual(anfitrion, ['Maestro Puntada', 'kipo', 'Telas finas y piezas de colección: mira sin prisa.'])

    def test_una_ficha_sin_tendero_no_tiene_anfitrion(self):
        self.assertEqual(lugares._anfitrion(SitioConRetratos(), {'nombre': 'Río', 'desc': 'Un río tranquilo.'}), 0)

    def test_falla_si_la_especie_no_tiene_retrato(self):
        with self.assertRaises(FileNotFoundError):
            lugares._anfitrion(SitioSinRetratos(), FICHA)


class Descripcion(unittest.TestCase):
    FICHA = {'desc': 'Interior. Qué se ve: Plaza nevada con una cuerda (el juego dibuja la piñata). | Ambiente: día'}

    def test_dice_lo_que_se_ve_en_la_escena(self):
        self.assertEqual(lugares._descripcion('Piñata', self.FICHA), 'Piñata: plaza nevada con una cuerda (el juego dibuja la piñata)')

    def test_un_lugar_puede_describirse_sin_las_notas_para_quien_dibuja(self):
        self.assertEqual(lugares._descripcion('Piñata', self.FICHA, 'Plaza nevada con una cuerda.'), 'Piñata: plaza nevada con una cuerda')


if __name__ == '__main__':
    unittest.main()
