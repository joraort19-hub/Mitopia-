"""El sitio de hoy: nada habla ya del Cuarto y ninguna de sus piezas se perdió en el camino."""
import json
import os
import re
import unittest

from comun import catalogo, parches
from comun.sitio import Sitio

import cambios
from cambios import estilos

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))
# Las noticias de antes cuentan lo que pasó entonces, y así se quedan.
NOTICIAS_DE_ANTES = re.compile(r'heraldo-|novedades\.html|noticias\.html|index\.html')
_CUARTO = re.compile(r'\b(?:el|del|al|tu|su|un) cuarto\b(?! de )|Mueblería', re.I)
EL_PRECIO_VA_EN = 100                # el catálogo guarda los precios en cientos de Mitopuntos
_ETIQUETA = re.compile(r'<[^>]+>')


class SinRastro(unittest.TestCase):
    def test_ninguna_pagina_invita_a_un_cuarto(self):
        for archivo in SITIO.archivos('*.html'):
            if not NOTICIAS_DE_ANTES.match(archivo):
                with self.subTest(archivo):
                    self.assertEqual(_CUARTO.findall(_ETIQUETA.sub(' ', SITIO.lee(archivo))), [])

    def test_su_direccion_lleva_a_tus_tesoros_y_nadie_la_enlaza(self):
        self.assertIn('"cuarto.html": "tesoros.html"', SITIO.lee('direcciones.js'))
        for archivo in (*SITIO.archivos('*.html'), *SITIO.archivos('*.js'), *SITIO.archivos('tesoros/*.js'), *SITIO.archivos('secretos/*.js')):
            if archivo not in ('sw.js', 'direcciones.js'):
                with self.subTest(archivo):
                    self.assertNotIn('cuarto.html', SITIO.lee(archivo))

    def test_las_hojas_de_estilo_no_lo_pintan(self):
        for hoja in ('portal.*.css', 'extras.*.css', 'pieles.css'):
            with self.subTest(hoja):
                texto = SITIO.lee(SITIO.unico(hoja))
                self.assertEqual(estilos.sin_reglas(texto), texto)


class LasPiezas(unittest.TestCase):
    def setUp(self):
        self.piezas = {id_: ficha for suyas in cambios.los_objetos().values() for id_, ficha in suyas.items()}
        self.filas = {fila[0]: fila for _, filas in re.findall(r'MDAT\.mete\("(\w+)",(\[\[.*?\]\])\)', SITIO.lee(SITIO.unico('datos-obj.*.js'))) for fila in json.loads(filas)}

    def test_estan_todas_con_su_nombre_y_su_precio(self):
        for id_, ficha in self.piezas.items():
            with self.subTest(id_):
                _, nombre, precio, *_ = self.filas[id_]
                self.assertEqual((nombre, precio * EL_PRECIO_VA_EN), (ficha['nombre'], ficha['precio']))

    def test_todas_tienen_su_dibujo(self):
        for id_ in self.piezas:
            self.assertTrue(SITIO.existe('img/objetos/arte/%s.webp' % id_), id_)

    def test_el_catalogo_sabe_de_cada_familia(self):
        nombres = dict(parches.lee_tabla(SITIO.lee(SITIO.unico('datos.[0-9a-f]*.js')), 'window.MDAT=')['ran'])
        for familia, nombre in cambios.dato('familias').items():
            self.assertEqual(nombres[familia], nombre)
        self.assertTrue(catalogo.lee(SITIO.lee(SITIO.unico('catalogo.*.js'))))


if __name__ == '__main__':
    unittest.main()
