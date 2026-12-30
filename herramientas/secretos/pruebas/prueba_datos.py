"""Las historias: que no falte ningún interior y que cada una esté completa y bien puesta sobre su ilustración."""
import json
import math
import os
import unittest

from comun import hojas, parches
from comun.sitio import Sitio

from cambios import CARPETA, dato, las_historias
from cambios.dibujos import INTERIORES, el_recorte
from cambios.modulos import POSTALES, nombre_de, paginas_de_los_lugares

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
TODAS = {lugar: historia for historias in las_historias().values() for lugar, historia in historias.items()}
PAGINAS = paginas_de_los_lugares(SITIO)
ALTO_ENTRE_ANCHO = 9 / 16


def separacion(uno: dict, otro: dict) -> float:
    """La distancia entre dos puntos, en % del ancho de la escena."""
    return math.hypot(uno['x'] - otro['x'], (uno['y'] - otro['y']) * ALTO_ENTRE_ANCHO)


def las_comidas() -> dict:
    """La tabla de comidas del sitio (la primera «com» de datos.*.js; la otra es la de sus hojas de dibujos)."""
    datos, marca = SITIO.lee(SITIO.unico('datos.[0-9a-f]*.js')), '"com":'
    return json.JSONDecoder().raw_decode(datos, datos.index(marca) + len(marca))[0]


class LosLugares(unittest.TestCase):
    def test_cada_lugar_de_las_tierras_tiene_su_historia(self):
        lugares = set(parches.lee_tabla(SITIO.lee('lugares.js'), '  var LUGARES = '))
        con_historia = {lugar for lugar in TODAS if '-' in lugar}
        self.assertEqual(lugares | set(POSTALES), con_historia)

    def test_cada_ilustracion_de_un_interior_tiene_su_historia(self):
        ilustraciones = {os.path.basename(ruta).rsplit('-', 1)[0] for ruta in SITIO.archivos(INTERIORES + '/*-1280.webp')}
        self.assertEqual(ilustraciones, {historia['escena'] for historia in TODAS.values()})

    def test_cada_edificio_del_centro_tiene_su_pagina(self):
        for lugar in TODAS:
            if '-' not in lugar:
                pagina = hojas.vista(SITIO, PAGINAS[lugar])
                self.assertEqual(pagina.pagina, hojas.clave_de(PAGINAS[lugar]))
                self.assertIn('img/interiores/%s-' % TODAS[lugar]['escena'], pagina.contenido)

    def test_la_cuenta_que_dicen_los_textos_es_la_real(self):
        self.assertEqual(len(TODAS), 89)
        self.assertIn('Ochenta y nueve lugares', dato('epilogo')['relato'])

    def test_el_nombre_pierde_su_articulo_y_empieza_con_mayuscula(self):
        self.assertEqual([nombre_de(nombre) for nombre in ('el Banco', 'las Casitas de los vecinos', 'El Heraldo')],
                         ['Banco', 'Casitas de los vecinos', 'El Heraldo'])


class CadaHistoria(unittest.TestCase):
    def test_esta_completa(self):
        for lugar, historia in TODAS.items():
            with self.subTest(lugar):
                self.assertEqual(len(historia['acertijo']), 4)
                self.assertEqual(len(historia['curiosidades']), 2)
                textos = [historia['lugar'], historia['leyenda'], historia['pista'], historia['secreto']['recuerdo'], historia['secreto']['relato'],
                          historia['obsequio']['porque'], *historia['acertijo'], *(curiosidad['texto'] for curiosidad in historia['curiosidades'])]
                self.assertTrue(all(texto == texto.strip() and len(texto) > 3 for texto in textos))

    def test_no_se_repite_ningun_recuerdo_ni_ningun_relato(self):
        for parte in ('recuerdo', 'relato'):
            self.assertEqual(len({historia['secreto'][parte] for historia in TODAS.values()}), len(TODAS))

    def test_los_puntos_caen_dentro_de_la_ilustracion(self):
        for lugar, historia in TODAS.items():
            for zona in (historia['secreto'], *historia['secreto'].get('gemelos', []), *historia['curiosidades']):
                with self.subTest(lugar, zona=zona):
                    self.assertTrue(0 < zona['x'] < 100 and 0 < zona['y'] < 100 and 2 <= zona['r'] <= 12)

    def test_ninguna_zona_tapa_el_centro_de_otra(self):
        """Donde dos se enciman gana la más cercana (reglas.js): basta con que cada centro sea de su propia zona."""
        for lugar, historia in TODAS.items():
            secreto, (primera, segunda) = historia['secreto'], historia['curiosidades']
            for una, otra in ((secreto, primera), (secreto, segunda), (primera, segunda)):
                with self.subTest(lugar):
                    self.assertGreater(separacion(una, otra), 2.5)

    def test_lo_que_regala_existe_y_no_es_de_leyenda(self):
        comidas = las_comidas()
        for lugar, historia in TODAS.items():
            with self.subTest(lugar):
                self.assertIn(historia['obsequio']['comida'], comidas)
                self.assertNotIn(historia['obsequio']['comida'], ('ambrosia', 'nectar'))


class LasTierras(unittest.TestCase):
    def test_cada_una_tiene_su_final_su_tesoro_y_su_titulo(self):
        tierras = dato('tierras')
        self.assertEqual(len(tierras), 9)
        self.assertEqual(len({tierra['titulo'] for tierra in tierras.values()} | {dato('epilogo')['tituloDelJugador']}), 10)
        for clave, tierra in tierras.items():
            with self.subTest(clave):
                self.assertTrue(tierra['final']['titulo'] and tierra['final']['relato'] and tierra['hilo'] and tierra['enFrase'])
                self.assertIn(tierra['tesoro']['necesidad'], 'hefl')
                self.assertIn('{mitpet}', tierra['tesoro']['gesto'])
                self.assertTrue(SITIO.existe('img/secretos/tesoro-%s.webp' % clave))


class LosRecuerdos(unittest.TestCase):
    def test_el_recorte_nunca_se_sale_de_la_ilustracion(self):
        for lugar, historia in TODAS.items():
            izquierda, arriba, derecha, abajo = el_recorte(2688, 1512, historia['secreto'])
            with self.subTest(lugar):
                self.assertTrue(izquierda >= 0 and arriba >= 0 and derecha <= 2688 and abajo <= 1512)
                self.assertEqual(derecha - izquierda, abajo - arriba)

    def test_cada_lugar_tiene_el_suyo_en_el_sitio(self):
        en_el_sitio = {os.path.basename(ruta)[:-len('.webp')] for ruta in SITIO.archivos('img/secretos/*.webp')}
        self.assertEqual({nombre for nombre in en_el_sitio if not nombre.startswith('tesoro-')}, set(TODAS))

