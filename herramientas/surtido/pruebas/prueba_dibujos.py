"""El paso «dibujos», sobre un sitio chico: una hoja con dos dibujos, uno de ellos borrado."""
import argparse
import os
import tempfile
import unittest

from PIL import Image

from cambios import dibujos

CELDA = 256


class DibujosReparados(unittest.TestCase):
    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.raiz = carpeta.name
        os.makedirs(self.ruta('img/objetos/arte'))
        with open(self.ruta('datos-obj.x.js'), 'w', encoding='utf8') as datos:
            datos.write('MDAT.mete("espalda",[["libelula_pixel","Alas de libélula pixeladas",65,5,["caldera"],0,"z",0,1,0],'
                        '["u_alas_aurora","Alas de la Aurora Boreal",250,10,["aurora"],0,"z",0,2,0],["hada","Alas de hada",65,5,0,0,"z",0,0,0]]);')
        hoja = Image.new('RGBA', (16 * CELDA, CELDA))
        hoja.paste((200, 40, 40, 255), (30, 30, 220, 220))                       # las de hada, sanas
        hoja.save(self.ruta('img/objetos/accesorios-espalda-0.webp'), 'WEBP', quality=90)

    def ruta(self, archivo):
        return os.path.join(self.raiz, archivo)

    def corre(self):
        dibujos.ejecuta(argparse.Namespace(sitio=self.raiz))
        contenido = {}
        for archivo in ('accesorios-espalda-0.webp', 'arte/libelula_pixel.webp', 'arte/u_alas_aurora.webp'):
            with open(self.ruta('img/objetos/' + archivo), 'rb') as imagen:
                contenido[archivo] = imagen.read()
        return contenido

    def celda(self, columna):
        hoja = Image.open(self.ruta('img/objetos/accesorios-espalda-0.webp')).convert('RGBA')
        return hoja.crop((columna * CELDA, 0, (columna + 1) * CELDA, CELDA))

    def test_cada_dibujo_queda_en_su_cuadro_y_en_grande(self):
        self.corre()
        for columna in (1, 2):
            opacos = sum(self.celda(columna).getchannel('A').histogram()[200:])
            self.assertGreater(opacos / CELDA ** 2, .15)

    def test_los_dibujos_vecinos_quedan_igual(self):
        self.corre()
        self.assertEqual([round(valor / 12) for valor in self.celda(0).getpixel((120, 120))], [round(valor / 12) for valor in (200, 40, 40, 255)])

    def test_volver_a_correrlo_no_cambia_nada(self):
        self.assertEqual(self.corre(), self.corre())


if __name__ == '__main__':
    unittest.main()
