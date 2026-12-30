"""Los pasos de la herramienta de los secretos: las tablas, el álbum y las entradas. Lo que debe
coincidir entre archivos se revisa contra los archivos de verdad."""
import os
import re
import unittest

from comun import parches
from comun.sitio import Sitio

import cambios
from cambios import modulos, paginas

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))


class LasTablas(unittest.TestCase):
    def setUp(self):
        self.paginas = modulos.paginas_de_los_lugares(SITIO.lee('lugares.js'))

    def test_cada_lugar_lleva_a_una_pagina_que_existe(self):
        lugares = parches.lee_tabla(modulos.las_tablas(self.paginas), 'export const LUGARES = ')
        self.assertEqual(len(lugares), 89)
        for clave, lugar in lugares.items():
            with self.subTest(clave):
                self.assertTrue(SITIO.existe(lugar['pagina'].split('?')[0]))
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


class LasPaginas(unittest.TestCase):
    def test_el_album_conserva_el_marco_del_molde(self):
        album = paginas.la_pagina(SITIO.lee(paginas.MOLDE))
        self.assertIn('<title>Álbum de secretos · Mitopía</title>', album)
        self.assertIn('data-pagina="secretos"', album)
        self.assertEqual(album.count(paginas.HOJA), 1)
        self.assertIn('<div id="secretos-dyn">', album)
        self.assertNotIn('hallazgos-dyn', album)

    def test_la_entrada_de_la_ayuda_no_se_duplica(self):
        una = paginas.en_la_ayuda(SITIO.lee('ayuda.html'))
        self.assertEqual(paginas.en_la_ayuda(una), una)
        self.assertIn('secretos.html', una)

    def test_el_menu_lleva_al_album(self):
        marco = SITIO.lee(SITIO.unico('marco.*.js'))
        self.assertEqual(parches.aplica_cambios(marco, paginas.EN_EL_MARCO).count('secretos.html'), 1)

    def test_los_enlaces_de_los_textos_existen(self):
        for recurso in ('pagina.html', 'entrada-ayuda.html', 'noticia.html'):
            for enlace in re.findall(r'href="([^"#?]+)', cambios.recurso(recurso)):
                with self.subTest(recurso):
                    self.assertTrue(enlace == paginas.PAGINA or SITIO.existe(enlace))


class ElSitio(unittest.TestCase):
    """El sitio de esta rama tiene aplicado lo que dice la herramienta."""

    def test_los_archivos_del_sitio_estan_al_dia(self):
        for nombre, contenido in modulos._los_archivos(SITIO).items():
            with self.subTest(nombre):
                self.assertEqual(SITIO.lee('%s/%s' % (cambios.CARPETA_EN_EL_SITIO, nombre)), contenido)

    def test_la_copia_sin_conexion_trae_los_modulos(self):
        manifiesto = parches.lee_tabla(SITIO.lee('sw.js'), 'const MAN=')
        for archivo in ('secretos.html', 'secretos/mirador.js', 'secretos/historias/oasis.js', 'img/secretos/tesoro-isla.webp'):
            self.assertIn(archivo, manifiesto)


if __name__ == '__main__':
    unittest.main()
