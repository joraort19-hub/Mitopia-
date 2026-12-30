"""Los pasos de la herramienta. Lo que debe coincidir entre archivos se revisa contra los archivos de verdad."""
import io
import json
import os
import re
import unittest

from PIL import Image

from comun import hojas
from comun.sitio import Sitio

import cambios
from cambios import dibujos, historia, modulos, revisa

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
                self.assertTrue(hojas.existe(SITIO, lugar['pagina'].split('#')[0]))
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


class LaPagina(unittest.TestCase):
    def test_es_una_hoja_del_cuaderno_con_sus_estilos_y_los_nombres_de_los_objetos(self):
        self.assertTrue(hojas.existe(SITIO, 'cuaderno.html?hoja=trenza'))
        cuaderno = SITIO.lee('cuaderno.html')
        self.assertIn('href="%s/trenza.css"' % cambios.CARPETA_EN_EL_SITIO, cuaderno)
        self.assertIn('<script src="%s"></script>' % SITIO.unico('datos-obj.*.js'), cuaderno)

    def test_se_llega_desde_la_ayuda_y_el_codice(self):
        self.assertEqual(SITIO.lee('ayuda.html').count('id="la-trenza-de-mitopia"'), 1)
        self.assertEqual(SITIO.lee('codice.html').count('<script src="trenza/en-el-codice.js"></script>'), 1)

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


if __name__ == '__main__':
    unittest.main()
