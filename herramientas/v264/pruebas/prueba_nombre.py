"""Las reglas del nombre nuevo, el paso `nombre` sobre un sitio de muestra y sobre el del repositorio, la noticia y la versión de la v26.4."""
import argparse
import collections
import glob
import hashlib
import os
import shutil
import tempfile
import unittest
from unittest import mock

import numpy as np
from PIL import Image

from comun import parches
from comun.sitio import Sitio
from pasos import cierre

import cambios
from cambios import nombre
from placa import INTERIOR

_HERRAMIENTAS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITIO = Sitio(os.path.dirname(_HERRAMIENTAS))

# Las fuentes de las que vuelve a salir texto del sitio: tampoco deben traer el nombre viejo.
FUENTES_VIVAS = (
    'juegos3d/src/**/*.js', 'juegos3d/src/**/*.json', 'juegos3d/web/*', 'juegos3d/portal/*.py',
    'paisaje-sonoro/src/*.js', 'paquetes/datos/tierras.json', 'paquetes/recursos/lugares.*',
    'v266/datos/*.json', 'v26[0-6]/recursos/*',
)
HUELLA_DE_MUESTRA = 'abc123'


class LasReglas(unittest.TestCase):
    def cambia(self, antes: str, despues: str) -> None:
        self.assertEqual(nombre.renombra(antes), despues)
        self.assertEqual(nombre.renombra(despues), despues, 'lo ya cambiado no se vuelve a tocar')

    def test_el_nombre_solo(self):
        self.cambia('<a href="isla.html">Isla del Gran Árbol</a>', '<a href="isla.html">Centro de Mitopía</a>')
        self.cambia('title="Estilo de Isla del Gran Árbol"', 'title="Estilo de Centro de Mitopía"')

    def test_el_articulo_sigue_al_nombre(self):
        self.cambia('La Isla del Gran Árbol tiene una flauta', 'El Centro de Mitopía tiene una flauta')
        self.cambia('los juegos de la Isla del Gran Árbol', 'los juegos del Centro de Mitopía')
        self.cambia('En la Isla del Gran Árbol están el Mercado', 'En el Centro de Mitopía están el Mercado')
        self.cambia('viaja a la Isla del Gran Árbol', 'viaja al Centro de Mitopía')
        self.cambia('De la Isla del Gran Árbol y A la Isla del Gran Árbol', 'Del Centro de Mitopía y Al Centro de Mitopía')

    def test_una_palabra_que_termina_como_un_articulo_no_confunde(self):
        self.cambia('desde la Isla del Gran Árbol', 'desde el Centro de Mitopía')
        self.cambia('hacia la Isla del Gran Árbol', 'hacia el Centro de Mitopía')
        self.cambia('para la Isla del Gran Árbol', 'para el Centro de Mitopía')

    def test_la_forma_corta_pasa_al_nombre_entero(self):
        self.cambia('<h1>Aventura de la Isla</h1>', '<h1>Aventura del Centro de Mitopía</h1>')
        self.cambia('<small>en la Isla</small>', '<small>en el Centro de Mitopía</small>')
        self.cambia('Lleva la semilla dorada a la Isla y plántala', 'Lleva la semilla dorada al Centro de Mitopía y plántala')
        self.cambia('["bosque","#3ecf8e","isla","de la Isla"]', '["bosque","#3ecf8e","isla","del Centro de Mitopía"]')

    def test_no_toca_las_otras_islas_ni_los_objetos_ni_los_identificadores(self):
        for se_queda in ('alrededor la Isla Draco flotando', 'la Isla Errante', 'de la Isla del Puerto Blanco',
                         'el Tren de juguete Expreso Isla', '"isla.html"', 'puesto.html?t=isla', 'class="ic ic-isla"',
                         'toda la isla cupo debajo', 'Toca una isla para viajar'):
            self.assertEqual(nombre.renombra(se_queda), se_queda)

    def test_el_nombre_viejo_citado_se_queda(self):
        anuncio = 'donde antes decía «Isla del Gran Árbol» ahora verás <b>Centro de Mitopía</b>'
        self.assertEqual(nombre.renombra(anuncio), anuncio)
        self.assertEqual(nombre.pendientes(anuncio), [])


class LoQueQueda(unittest.TestCase):
    def test_encuentra_el_nombre_entero_y_la_forma_corta_suelta(self):
        self.assertEqual(len(nombre.pendientes('a Isla del Gran Árbol b')), 1)
        self.assertEqual(len(nombre.pendientes('{nombre:"Isla del Gran \\xC1rbol"}')), 1, 'como lo escribe el compilador')
        self.assertEqual(len(nombre.pendientes('"isla.html":"Isla"')), 1)

    def test_no_se_queja_de_lo_que_si_se_llama_isla(self):
        self.assertEqual(nombre.pendientes('Isla Draco, Isla Errante, Isla del Puerto Blanco y el Tren de juguete Expreso Isla'), [])
        self.assertEqual(nombre.pendientes('isla.html, ?t=isla, la isla flota'), [])


MAPA_DE_ANTES = b'el mapa de antes'


def sitio_de_muestra(carpeta: str) -> Sitio:
    """Un sitio con lo justo: lo que cada cambio a mano espera encontrar, el nombre viejo, el mapa y una hoja."""
    textos = collections.defaultdict(str)
    for patron, _que_es, viejo, _nuevo, veces in nombre.CAMBIOS_A_MANO:
        textos[patron.replace('*', HUELLA_DE_MUESTRA)] += (viejo + '\n') * veces
    textos['isla.html'] += '<title>Isla del Gran Árbol · Mitopía</title><a href="aventura-isla.html">★ Aventura de la Isla</a>\n'
    textos['mapa.html'] += '<a href="ciudad-draco.html">Isla Draco</a>\n'
    textos['portal.%s.css' % HUELLA_DE_MUESTRA] = '.titulo-pag{display:grid}\n'
    sitio = Sitio(carpeta)
    shutil.copy(SITIO.ruta('portal.js'), carpeta)                  # el portal llega ya compilado: el paso solo lo revisa
    for archivo, texto in textos.items():
        sitio.escribe(archivo, texto)
    sitio.carpeta('img')
    for mapa in nombre.MAPA_SIN_ROTULAR:
        with open(sitio.ruta('img/' + mapa), 'wb') as imagen:
            imagen.write(MAPA_DE_ANTES)
    return sitio


def contenido(sitio: Sitio) -> dict[str, bytes]:
    """Todos los archivos del sitio con su contenido, para comparar un antes y un después."""
    todo = {}
    for ruta in glob.glob(os.path.join(sitio.raiz, '**', '*'), recursive=True):
        if os.path.isfile(ruta):
            with open(ruta, 'rb') as archivo:
                todo[os.path.relpath(ruta, sitio.raiz)] = archivo.read()
    return todo


class ElPaso(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.carpeta = tempfile.TemporaryDirectory()
        cls.sitio = sitio_de_muestra(cls.carpeta.name)
        cls.opciones = argparse.Namespace(sitio=cls.carpeta.name)
        huella = hashlib.sha256(MAPA_DE_ANTES).hexdigest()
        with mock.patch.dict(nombre.MAPA_SIN_ROTULAR, dict.fromkeys(nombre.MAPA_SIN_ROTULAR, huella)):
            nombre.ejecuta(cls.opciones)

    @classmethod
    def tearDownClass(cls):
        cls.carpeta.cleanup()

    def test_cambia_el_nombre_y_deja_a_las_otras_islas(self):
        pagina = self.sitio.lee('isla.html')
        self.assertIn('<title>Centro de Mitopía · Mitopía</title>', pagina)
        self.assertIn('★ Aventura del Centro de Mitopía</a>', pagina)
        self.assertIn('>Isla Draco</a>', self.sitio.lee('mapa.html'))

    def test_hace_cada_cambio_a_mano(self):
        for patron, que_es, _viejo, nuevo, veces in nombre.CAMBIOS_A_MANO:
            self.assertEqual(self.sitio.lee(self.sitio.unico(patron)).count(nuevo), veces, que_es)

    def test_el_subtitulo_va_en_dos_mitades_que_no_se_parten(self):
        self.assertIn('<span class="junto">Lugar del Gran Árbol ·</span> <span class="junto">toca un edificio para entrar</span>',
                      self.sitio.lee('isla.html'))
        self.assertIn('.titulo-pag .junto{white-space:nowrap}', self.sitio.lee(self.sitio.unico('portal.*.css')))

    def test_copia_el_mapa_rotulado(self):
        for mapa in nombre.MAPA_SIN_ROTULAR:
            with open(self.sitio.ruta('img/' + mapa), 'rb') as copiado, open(os.path.join(nombre.CARPETA, 'recursos', 'mapa', mapa), 'rb') as rotulado:
                self.assertEqual(copiado.read(), rotulado.read(), mapa)

    def test_compila_la_musica_con_el_nombre_nuevo(self):
        guion = self.sitio.lee('paisaje-sonoro.js')
        self.assertIn('Centro de Mitop', guion)
        self.assertEqual(nombre.pendientes(guion), [])

    def test_el_bloque_de_la_hoja_entra_una_sola_vez_y_dice_de_donde_sale(self):
        hoja = self.sitio.lee(self.sitio.unico('portal.*.css'))
        self.assertEqual(hoja.count('/* %s */' % nombre.BLOQUE_DE_LA_HOJA), 1)
        self.assertIn('Fuente: herramientas/v264/recursos/textos.css', hoja)

    def test_se_puede_volver_a_correr(self):
        antes = contenido(self.sitio)
        nombre.ejecuta(self.opciones)
        self.assertEqual(contenido(self.sitio), antes)

    def test_si_una_pagina_cambio_de_forma_avisa_en_vez_de_adivinar(self):
        with tempfile.TemporaryDirectory() as carpeta:
            sitio = sitio_de_muestra(carpeta)
            sitio.cambia('arbol.html', lambda pagina: pagina.replace('Salir a la isla', 'Salir'))
            with self.assertRaisesRegex(parches.ParcheNoAplica, 'arbol.html, la puerta del árbol'):
                nombre.ejecuta(argparse.Namespace(sitio=carpeta))

    def test_si_queda_el_nombre_viejo_dice_donde(self):
        with tempfile.TemporaryDirectory() as carpeta:
            sitio = sitio_de_muestra(carpeta)
            sitio.escribe('otra.html', '<nav>"isla.html":"Isla"</nav>')
            with self.assertRaisesRegex(parches.ParcheNoAplica, 'otra.html'):
                nombre.revisa(sitio, nombre.textos_del_sitio(sitio))


class ElSitio(unittest.TestCase):
    """El sitio del repositorio, ya con la versión aplicada."""

    def test_no_queda_el_nombre_viejo_en_los_textos_ni_en_lo_compilado(self):
        compilados = SITIO.archivos('juegos3d/*.js') + SITIO.archivos('juegos3d/*.html') + list(nombre.COMPILADOS)
        nombre.revisa(SITIO, nombre.textos_del_sitio(SITIO) + compilados)

    def test_los_cambios_a_mano_estan_hechos(self):
        for patron, que_es, viejo, nuevo, veces in nombre.CAMBIOS_A_MANO:
            texto = SITIO.lee(SITIO.unico(patron))
            self.assertEqual(texto.count(nuevo), veces, que_es)
            if viejo not in nuevo:
                self.assertNotIn(viejo, texto, que_es)

    def test_el_mapa_del_mundo_lleva_la_placa_rotulada(self):
        """El resto del mapa se ha retocado después; la placa del centro sigue siendo la misma."""
        for mapa in nombre.MAPA_SIN_ROTULAR:
            with Image.open(SITIO.ruta('img/' + mapa)) as del_sitio, Image.open(os.path.join(nombre.CARPETA, 'recursos', 'mapa', mapa)) as rotulado:
                caja = tuple(lado * del_sitio.width // 1920 for lado in INTERIOR)
                puesta, esperada = (np.asarray(imagen.convert('RGB').crop(caja)).astype(float) for imagen in (del_sitio, rotulado))
            self.assertLess(np.abs(puesta - esperada).mean(), 10, mapa)

    def test_las_fuentes_de_las_herramientas_tampoco_lo_traen(self):
        herramientas = Sitio(_HERRAMIENTAS)
        fuentes = sorted({archivo for patron in FUENTES_VIVAS for archivo in glob.glob(patron, root_dir=_HERRAMIENTAS, recursive=True)
                          if os.path.isfile(os.path.join(_HERRAMIENTAS, archivo))})
        self.assertGreater(len(fuentes), 100, 'los patrones ya no encuentran las fuentes')
        nombre.revisa(herramientas, fuentes)

    def test_el_nombre_del_sitio_es_el_nuevo(self):
        self.assertEqual(parches.lee_tabla(SITIO.lee(SITIO.unico('datos.*.js')), '"tierras":')['isla'], nombre.NUEVO)


class LaNoticia(unittest.TestCase):
    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')

    def test_dice_el_nombre_nuevo_y_cita_el_de_antes(self):
        self.assertIn('ahora se llama Centro de Mitopía', self.noticia)
        self.assertIn('«Isla del Gran Árbol»', self.noticia)
        self.assertEqual(nombre.renombra(self.noticia), self.noticia, 'el paso `nombre` no debe tocar el anuncio')
        self.assertEqual(nombre.pendientes(self.noticia), [])

    def test_cuenta_lo_del_gran_tablero(self):
        self.assertIn('El Gran Tablero', self.noticia)
        self.assertIn('href="juego-tablero.html"', self.noticia)

    def test_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, cambios.dato('version')['version'], '2026-12-27', '09:30')
        self.assertIn('id="n26-4"', llena)
        self.assertIn('data-post="n26-4"', llena)
        self.assertIn('<time data-fecha="2026-12-27">2026-12-27</time> a las 09:30 HM', llena)
        self.assertNotRegex(llena, r'\{\w+\}', 'quedó un hueco sin llenar')


class LaVersion(unittest.TestCase):
    def test_cierra_la_26_4_y_la_copia_sin_conexion_guarda_los_juegos_nuevos(self):
        de_la_version = cambios.dato('version')
        self.assertEqual(de_la_version['version'], '26.4')
        self.assertEqual(de_la_version['al_manifiesto'], ['juegos3d/*'])


if __name__ == '__main__':
    unittest.main()
