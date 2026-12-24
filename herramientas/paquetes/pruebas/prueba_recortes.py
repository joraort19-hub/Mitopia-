import unittest

from PIL import Image, ImageDraw

from comun import recortes

TRANSPARENTE = (0, 0, 0, 0)


def lienzo(ancho=200, alto=200):
    imagen = Image.new('RGBA', (ancho, alto), TRANSPARENTE)
    return imagen, ImageDraw.Draw(imagen)


class Recortes(unittest.TestCase):
    def test_pieza_mayor_se_queda_con_el_pedazo_mas_grande(self):
        imagen, pincel = lienzo()
        pincel.rectangle([20, 20, 119, 99], fill=(200, 60, 60, 255))        # grande
        pincel.rectangle([160, 160, 179, 179], fill=(60, 60, 200, 255))     # chico, suelto
        pieza = recortes.pieza_mayor(imagen)
        self.assertLessEqual(abs(pieza.width - 100), 4)
        self.assertLessEqual(abs(pieza.height - 80), 4)

    def test_sin_zonas_borra_solo_lo_que_cae_dentro(self):
        imagen, pincel = lienzo()
        pincel.rectangle([0, 0, 199, 199], fill=(200, 60, 60, 255))
        cortada = recortes.sin_zonas(imagen, [(0, 0, 1, 0.5)])
        self.assertEqual(cortada.getpixel((100, 50))[3], 0)
        self.assertEqual(cortada.getpixel((100, 150))[3], 255)

    def test_un_dije_es_el_dibujo_sin_su_cordon(self):
        imagen, pincel = lienzo(200, 300)
        pincel.line([(100, 0), (100, 160)], fill=(120, 90, 30, 255), width=6)     # cordón
        pincel.ellipse([50, 150, 149, 249], fill=(30, 30, 90, 255))               # dije
        dije = recortes.pieza_mayor(recortes.sin_zonas(imagen, [(0, 0, 1, 0.5)]))
        self.assertLessEqual(abs(dije.width - 100), 4)
        self.assertLessEqual(abs(dije.height - 100), 4)

    def test_pieza_de_enfrente_separa_dos_piezas_que_se_tocan(self):
        imagen, pincel = lienzo(400, 300)
        contorno = (20, 20, 40, 255)
        pincel.rectangle([40, 40, 219, 259], fill=(230, 200, 60, 255), outline=contorno, width=8)     # atrás
        pincel.rectangle([180, 80, 359, 259], fill=(60, 180, 170, 255), outline=contorno, width=8)    # enfrente, la tapa
        pieza = recortes.pieza_de_enfrente(imagen, enfrente=[(0.7, 0.6)], atras=[(0.25, 0.5)])
        self.assertLessEqual(abs(pieza.width - 180), 8)
        self.assertLessEqual(abs(pieza.height - 180), 8)
        self.assertEqual(pieza.getpixel((pieza.width // 2, pieza.height // 2))[:3], (60, 180, 170))


if __name__ == '__main__':
    unittest.main()
