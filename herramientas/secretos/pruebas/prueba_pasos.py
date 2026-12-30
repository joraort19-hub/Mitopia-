"""Los pasos de la herramienta de los secretos: las tablas y el álbum. Lo que debe
coincidir entre archivos se revisa contra los archivos de verdad."""
import os
import re
import unittest

from comun import hojas, parches
from comun.sitio import Sitio

import cambios
from cambios import modulos

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))


class LasTablas(unittest.TestCase):
    def setUp(self):
        self.paginas = modulos.paginas_de_los_lugares(SITIO)

    def test_cada_lugar_lleva_a_una_pagina_que_existe(self):
        lugares = parches.lee_tabla(modulos.las_tablas(self.paginas), 'export const LUGARES = ')
        self.assertEqual(len(lugares), 89)
        for clave, lugar in lugares.items():
            with self.subTest(clave):
                self.assertTrue(hojas.existe(SITIO, lugar['pagina']))
                self.assertIn(lugar['tierra'], cambios.dato('tierras'))

    def test_las_postales_se_abren_con_su_accion_del_mapa(self):
        self.assertEqual(self.paginas['isla-rio'], 'isla.html?accion=manantial')
        self.assertIn('"manantial":"isla-rio"', SITIO.lee('pref.js'))
        self.assertIn('"playa":"isla-orilla-del-rio"', SITIO.lee('pref.js'))

    def test_los_modulos_solo_piden_archivos_que_van_al_sitio(self):
        van = set(os.listdir(modulos.FUENTE_DE_LOS_MODULOS)) | {'tablas.js'}
        for nombre in van - {'tablas.js', 'secretos.css'}:
            for pedido in re.findall(r"""(?:from|import\()\s*['"]\./([\w-]+\.js)['"]""", cambios.recurso('secretos/' + nombre)):
                with self.subTest(nombre):
                    self.assertIn(pedido, van)


class LaPagina(unittest.TestCase):
    def test_el_album_es_una_hoja_del_cuaderno_con_su_hueco_y_su_hoja_de_estilos(self):
        album = hojas.vista(SITIO, 'cuaderno.html?hoja=secretos')
        self.assertEqual((album.titulo, album.pagina), ('Libro de secretos', 'secretos'))
        self.assertIn('<div id="secretos-dyn">', album.contenido)
        self.assertIn('href="%s/secretos.css"' % cambios.CARPETA_EN_EL_SITIO, SITIO.lee(album.archivo))
        self.assertEqual(SITIO.lee('ayuda.html').count('id="secretos-de-los-interiores"'), 1)


class ElSitio(unittest.TestCase):
    """El sitio de esta rama tiene aplicado lo que dice la herramienta."""

    def test_los_archivos_del_sitio_estan_al_dia(self):
        for nombre, contenido in modulos._los_archivos(SITIO).items():
            with self.subTest(nombre):
                self.assertEqual(SITIO.lee('%s/%s' % (cambios.CARPETA_EN_EL_SITIO, nombre)), contenido)

    def test_la_copia_sin_conexion_trae_los_modulos(self):
        manifiesto = parches.lee_tabla(SITIO.lee('sw.js'), 'const MAN=')
        for archivo in ('secretos/mirador.js', 'secretos/historias/oasis.js', 'img/secretos/tesoro-isla.webp'):
            self.assertIn(archivo, manifiesto)


if __name__ == '__main__':
    unittest.main()
