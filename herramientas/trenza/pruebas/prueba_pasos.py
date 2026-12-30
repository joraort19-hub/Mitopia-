"""Los pasos de la herramienta. Lo que debe coincidir entre archivos se revisa contra los archivos de verdad."""
import io
import json
import os
import re
import unittest

from PIL import Image

from comun import parches
from comun.sitio import Sitio

import cambios
from cambios import dibujos, historia, modulos, paginas, revisa

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))


class LosModulos(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.archivos = modulos.los_archivos(SITIO)

    def test_solo_piden_archivos_que_van_al_sitio(self):
        for nombre, texto in self.archivos.items():
            for pedido in re.findall(r"""(?:from|import\()\s*['"]\./([\w/-]+\.js)['"]""", texto):
                with self.subTest(nombre):
                    self.assertIn(pedido, self.archivos)

    def test_el_sitio_los_tiene_al_dia(self):
        for nombre, contenido in self.archivos.items():
            with self.subTest(nombre):
                self.assertEqual(SITIO.lee('trenza/' + nombre), contenido)
        self.assertEqual(set(SITIO.archivos('trenza/**/*.js')) | set(SITIO.archivos('trenza/*.css')), {'trenza/' + nombre for nombre in self.archivos})

    def test_el_indice_no_cuenta_lo_que_hay_que_abrir(self):
        for nudo in historia.los_nudos():
            with self.subTest(nudo['id']):
                self.assertNotIn(nudo['secreto'], self.archivos['indice.js'])
                self.assertNotIn(nudo['raiz'][1], self.archivos['indice.js'])

    def test_las_caras_y_las_escenas_existen(self):
        for nombre, texto in self.archivos.items():
            for cara in re.findall(r'"cara": "([^"]+)"', texto):
                with self.subTest(nombre):
                    self.assertTrue(SITIO.existe('img/' + cara))
        for clave, lugar in historia.los_lugares(SITIO).items():
            with self.subTest(clave):
                self.assertTrue(SITIO.existe(re.split('[?#]', lugar['pagina'])[0]))
                for medida in ('640.webp', '1280.webp', '640.avif', '1280.avif'):
                    self.assertTrue(SITIO.existe('img/interiores/%s-%s' % (lugar['escena'], medida)))

    def test_el_doble_pide_lo_mismo_aqui_y_en_las_reglas(self):
        self.assertIn('PARA_EL_DOBLE = %d;' % revisa.PARA_EL_DOBLE, self.archivos['reglas.js'])


class LosDibujos(unittest.TestCase):
    def test_el_sitio_los_tiene_y_miden_como_los_demas(self):
        for ruta, contenido in dibujos.los_dibujos(SITIO).items():
            with self.subTest(ruta):
                with open(SITIO.ruta(ruta), 'rb') as publicado:
                    self.assertEqual(publicado.read(), contenido)
                if '/ui/' in ruta:
                    self.assertEqual(Image.open(io.BytesIO(contenido)).height, dibujos.ALTO_DE_LA_MEDALLA)


class LasPaginas(unittest.TestCase):
    def test_la_pagina_esta_una_vez_en_cada_entrada(self):
        for pagina in paginas.ANTES_DE:
            with self.subTest(pagina):
                self.assertEqual(SITIO.lee(pagina).count(paginas._ENLACE), 1)
        self.assertEqual(SITIO.lee('ayuda.html').count('id="la-trenza-de-mitopia"'), 1)
        self.assertEqual(SITIO.lee('sitio.html').count('href="trenza.html"'), 1)
        self.assertEqual(SITIO.lee('codice.html').count('<script src="trenza/en-el-codice.js"></script>'), 1)

    def test_la_pagina_pide_los_nombres_de_los_objetos(self):
        self.assertIn('<script src="%s"></script>' % SITIO.unico('datos-obj.*.js'), SITIO.lee(paginas.PAGINA))

    def test_los_enlaces_de_los_textos_existen(self):
        for recurso in ('pagina.html', 'entrada-ayuda.html', 'noticia.html'):
            for enlace in re.findall(r'href="([^"#?]+)', cambios.recurso(recurso)):
                with self.subTest(recurso):
                    self.assertTrue(SITIO.existe(enlace))

    def test_el_portal_conoce_los_mismos_nudos(self):
        tabla = SITIO.lee('portal.js')
        for nudo in historia.los_nudos():
            with self.subTest(nudo['id']):
                self.assertIn(json.dumps(nudo['titulo'], ensure_ascii=False)[1:-1], tabla)


class LaCopiaSinConexion(unittest.TestCase):
    def test_todo_lo_que_se_descarga_va_en_ella(self):
        van = {archivo for patron in cambios.dato('version')['al_manifiesto'] for archivo in SITIO.archivos(patron)}
        self.assertEqual({archivo for archivo in SITIO.archivos('trenza/**/*.*')} - van, set())
        self.assertEqual({ruta for ruta in dibujos.los_dibujos(SITIO)} - van, set())


class ElMarco(unittest.TestCase):
    def test_el_menu_la_lleva_una_vez(self):
        for que, _, nuevo in paginas.EN_EL_MARCO:
            with self.subTest(que):
                self.assertEqual(SITIO.lee(SITIO.unico('marco.*.js')).count(nuevo), 1)

    def test_volver_a_correr_no_duplica(self):
        ayuda = SITIO.lee('ayuda.html')
        self.assertEqual(paginas.en_la_ayuda(ayuda), ayuda)
        self.assertEqual(paginas.la_pagina(SITIO.lee(paginas.MOLDE), SITIO.unico('datos-obj.*.js')).count(paginas.HOJA), 1)
        marco = SITIO.lee(SITIO.unico('marco.*.js'))
        self.assertEqual(parches.aplica_cambios(marco, paginas.EN_EL_MARCO), marco)


if __name__ == '__main__':
    unittest.main()
