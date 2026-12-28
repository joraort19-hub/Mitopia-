"""Lo que el Códice sabe de cada cosa: con un mapa chico y, al final, con el sitio de verdad."""
import os
import unittest

from comun.sitio import Sitio

import cambios
from cambios.codice import datos_del_codice
from pruebas.prueba_reparto import accesorio, comida, reparto
from reglas import codice

RAIZ = os.path.dirname(os.path.dirname(cambios.CARPETA))
MAPA = ('<area shape="rect" href="puesto.html?en=draco-forja" alt="Forja · escudos y espadas">'
        '<area shape="rect" href="puesto.html?en=draco-forja" alt="Forja · escudos y espadas">'
        '<area shape="rect" href="juego-ascenso.html" alt="Torre · Torre del castillo">'
        '<area shape="rect" href="casa.html?en=draco-casitas" alt="Casitas de piedra">')


class Letreros(unittest.TestCase):
    def test_cada_letrero_cuenta_una_vez_con_su_nombre_y_su_direccion(self):
        self.assertEqual(codice.letreros(MAPA), {
            'Forja': 'puesto.html?en=draco-forja', 'Torre': 'juego-ascenso.html', 'Casitas de piedra': 'casa.html?en=draco-casitas'})


class ParaQueSirveUnaTienda(unittest.TestCase):
    def test_el_lema_de_un_mostrador_sin_el_otro_quehacer_de_su_pagina(self):
        self.assertEqual(codice.lo_que_vende('chocolates, tés, galletas y la cocina de recetas'), 'chocolates, tés y galletas')
        self.assertEqual(codice.lo_que_vende('dulces y caramelos, y la cocina de recetas'), 'dulces y caramelos')
        self.assertEqual(codice.lo_que_vende('instrumentos y el salón de juegos'), 'instrumentos')


class PorQueDeCadaProducto(unittest.TestCase):
    def test_un_motivo_por_tienda_en_el_mismo_orden_y_sus_tierras(self):
        hecho = reparto(comida('manzana'), accesorio('Escudo de dragón', 'draco'))
        self.assertEqual(codice.productos(hecho), {'com:manzana': ['comun comun', ''], 'acc:escudo_de_dragón': ['tierra', 'draco']})

    def test_los_premios_no_tienen_motivo(self):
        self.assertEqual(codice.productos(reparto(accesorio('Corona', 'draco', fuente='p'))), {})


class LaDelSitio(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sitio = Sitio(RAIZ)
        cls.datos = datos_del_codice(cls.sitio)
        cls.lugares = cls.datos['lugares']

    def test_cada_letrero_de_los_nueve_mapas_tiene_su_ficha(self):
        fichas = {(lugar['tierra'], lugar['enlace']) for lugar in self.lugares.values()}
        for tierra in self.datos['tierras']:
            mapa = self.sitio.lee('isla.html' if tierra == 'isla' else 'ciudad-%s.html' % tierra)
            for nombre, direccion in codice.letreros(mapa).items():
                with self.subTest(nombre):
                    self.assertIn((tierra, direccion.split('?accion=')[0]), fichas)

    def test_un_lugar_que_cambio_de_nombre_conserva_su_clave(self):
        self.assertEqual(self.lugares['draco-capilla-de-los-vitrales']['nombre'], 'Sala de los Vitrales')

    def test_la_direccion_de_antes_lleva_al_codice_con_lo_que_pedia(self):
        self.assertIn('data-va="codice.html" data-tal-cual', self.sitio.lee('biblia.html'))

    def test_cada_tienda_tiene_su_ficha_y_dice_que_se_compra(self):
        for clave in cambios.dato('tiendas')['tiendas']:
            self.assertRegex(self.lugares[clave['clave']]['para'], '^Compras ', clave['clave'])

    def test_cada_ficha_dice_que_es_y_para_que_sirve(self):
        for clave, lugar in self.lugares.items():
            with self.subTest(clave):
                self.assertTrue(lugar['nombre'] and len(lugar['que']) > 15 and len(lugar['para']) > 15, lugar)
                self.assertRegex(lugar['que'], r'^[A-ZÁÉÍÓÚÑ¡].*\.$')
                self.assertTrue(self.sitio.existe(lugar['imagen']), lugar['imagen'])
                self.assertTrue(self.sitio.existe(lugar['enlace'].split('?')[0]), lugar['enlace'])

    def test_quien_atiende_tiene_nombre_retrato_y_frase(self):
        con_anfitrion = {clave: lugar['anfitrion'] for clave, lugar in self.lugares.items() if 'anfitrion' in lugar}
        self.assertGreater(len(con_anfitrion), 60)
        for clave, (nombre, retrato, frase) in con_anfitrion.items():
            with self.subTest(clave):
                self.assertTrue(nombre and frase)
                self.assertTrue(self.sitio.existe(retrato), retrato)

    def test_ningun_texto_trae_notas_para_quien_dibuja(self):
        for clave, lugar in self.lugares.items():
            self.assertNotRegex(lugar['que'], r'el juego|sin dibujar|sin letras|decorativ|nunca de miedo|nada tétrico', clave)

    def test_ningun_texto_escrito_se_queda_sin_usar(self):
        textos, usadas = cambios.dato('codice'), {lugar['enlace'].split('?')[0] for lugar in self.lugares.values()}
        self.assertEqual([pagina for pagina in textos['paginas'] if pagina not in usadas], [])


if __name__ == '__main__':
    unittest.main()
