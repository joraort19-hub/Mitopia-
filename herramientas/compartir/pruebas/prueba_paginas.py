"""Las etiquetas de la imagen: una sola vez, completas y con la huella de hoy."""
import os
import unittest

from cambios import CARPETA, dato, paginas
from comun import parches
from comun.sitio import Sitio

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
RECETA = dato('tarjeta')
DE_ANTES = '<meta property="og:title" content="a"><meta property="og:image" content="compartir.jpg"><meta property="og:type" content="website">'


class LasEtiquetas(unittest.TestCase):
    def setUp(self):
        self.nuevas = paginas.etiquetas(RECETA, b'una imagen')

    def test_reemplazan_a_la_de_antes_y_no_se_repiten(self):
        una_vez = paginas.pon(DE_ANTES, self.nuevas)
        self.assertEqual(una_vez, DE_ANTES.replace('<meta property="og:image" content="compartir.jpg">', self.nuevas))
        self.assertEqual(paginas.pon(una_vez, self.nuevas), una_vez)

    def test_otra_imagen_tiene_otra_direccion(self):
        self.assertNotEqual(self.nuevas, paginas.etiquetas(RECETA, b'otra imagen'))

    def test_sin_etiqueta_que_cambiar_avisa(self):
        with self.assertRaises(parches.ParcheNoAplica):
            paginas.pon('<title>Mitopía</title>', self.nuevas)


class ElSitio(unittest.TestCase):
    def test_cada_pagina_da_la_imagen_de_hoy(self):
        with open(SITIO.ruta(RECETA['archivo']), 'rb') as imagen:
            de_hoy = paginas.etiquetas(RECETA, imagen.read())
        self.assertIn('content="https://', de_hoy)
        for pagina in SITIO.archivos('*.html'):
            texto = SITIO.lee(pagina)
            if 'property="og:' in texto:
                with self.subTest(pagina):
                    self.assertEqual(texto.count(de_hoy), 1)
                    self.assertEqual(texto.count('property="og:image"'), 1)


if __name__ == '__main__':
    unittest.main()
