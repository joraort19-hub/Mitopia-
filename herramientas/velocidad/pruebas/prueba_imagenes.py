"""Las imágenes a la medida: la pose que toca, del tamaño en que se ve, y ninguna que se pida sin estar."""
import os
import re
import unittest

from cambios import CARPETA, imagenes
from comun import portal
from comun.sitio import Sitio
from PIL import Image

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
DE_ANTES = '<span class="mo" style="--hoja:url(img/criaturas/c-aullo.webp);--k:3;width:%dpx" role="img" aria-label="Aullo"></span>'


class ElMitpetEnSuPose(unittest.TestCase):
    def test_la_hoja_pasa_a_ser_una_imagen(self):
        self.assertEqual(imagenes.con_las_poses(DE_ANTES % 64), '<img class="mo" src="img/criaturas/cuadros/c-aullo-3.webp" width="64" height="64" '
                                                                'alt="Aullo" loading="lazy" decoding="async">')

    def test_en_grande_usa_la_talla_grande(self):
        self.assertIn('cuadros/m-aullo-3.webp', imagenes.con_las_poses(DE_ANTES % 150))

    def test_dentro_de_un_guion_conserva_las_comillas_escapadas(self):
        cambiado = imagenes.con_las_poses((DE_ANTES % 64).replace('"', '\\"'))
        self.assertEqual(cambiado.count('"'), cambiado.count('\\"'))

    def test_dos_veces_deja_lo_mismo(self):
        una_vez = imagenes.con_las_poses(DE_ANTES % 64)
        self.assertEqual(imagenes.con_las_poses(una_vez), una_vez)


class LaHojaDeEstilo(unittest.TestCase):
    def test_los_dos_bloques_se_ponen_una_vez(self):
        for cambio, regla in ((imagenes.encabezados_en_avif, 'html[data-piel=bosque]{--p-ban:url(img/pieles/bosque-1320.webp);--p-r:5}\n'),
                              (imagenes.la_hoja_del_portal, '.ic-pan{--ic247:url(img/ic/pan.webp)}\n')):
            una_vez = cambio(regla)
            self.assertIn('.avif)', una_vez)
            self.assertEqual(cambio(una_vez), una_vez)


class ElSitio(unittest.TestCase):
    def setUp(self):
        estilos = [SITIO.unico('portal.[0-9a-f]*.css'), 'pieles.css', 'portal-min.css', 'pieles-min.css']
        self.textos = {archivo: SITIO.lee(archivo) for archivo in [*SITIO.archivos('*.html'), SITIO.unico('marco.*.js'), 'portal.js', *estilos]}

    def test_no_queda_ninguna_hoja_completa(self):
        for archivo, texto in self.textos.items():
            with self.subTest(archivo):
                self.assertIsNone(re.search(r'img/criaturas/c-\w+\.webp|--hoja:url\(img/criaturas/[cm]-', texto))

    def test_cada_imagen_a_la_medida_existe(self):
        for archivo, texto in self.textos.items():
            for imagen in set(re.findall(r'img/(?:criaturas/cuadros|pieles|ic|estados)/[\w-]+\.(?:webp|avif)', texto)):
                with self.subTest(archivo, imagen=imagen):
                    self.assertTrue(SITIO.existe(imagen))

    def test_estan_todas_las_poses_que_pide_el_portal(self):
        grandes = set(re.findall(r"vacio\(\s*'(\w+)',\s*(\d)", ''.join(self._fuentes())))
        for especie, pose in grandes:
            with self.subTest(especie, pose=pose):
                self.assertTrue(SITIO.existe('img/criaturas/cuadros/m-%s-%s.webp' % (especie, pose)))
        for hoja in SITIO.archivos('img/criaturas/m-*.webp'):
            for pose in imagenes.POSES:
                with self.subTest(hoja, pose=pose):
                    self.assertTrue(SITIO.existe('img/criaturas/cuadros/c-%s-%d.webp' % (os.path.basename(hoja)[2:-5], pose)))

    def test_cada_una_mide_lo_que_debe(self):
        for talla, lado in (('c', imagenes.LADO_CHICO), ('m', imagenes.LADO_GRANDE)):
            for archivo in SITIO.archivos('img/criaturas/cuadros/%s-*.webp' % talla):
                with self.subTest(archivo), Image.open(SITIO.ruta(archivo)) as dibujo:
                    self.assertEqual(dibujo.size, (lado, lado))

    @staticmethod
    def _fuentes():
        for carpeta, _, archivos in os.walk(os.path.join(portal.CARPETA, 'src')):
            for archivo in archivos:
                if archivo.endswith('.js'):
                    with open(os.path.join(carpeta, archivo), encoding='utf-8') as modulo:
                        yield modulo.read()


if __name__ == '__main__':
    unittest.main()
