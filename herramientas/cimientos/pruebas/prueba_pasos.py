"""Los pasos «carta» y «noche»: lo que dejan es lo publicado, y correrlos otra vez no cambia nada."""
import os
import re
import unittest

from comun import catalogo, parches
from comun.sitio import Sitio

from cambios import CARPETA, carta, dato, recurso

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))


class LaCarta(unittest.TestCase):
    def test_la_pagina_publicada_es_la_de_la_plantilla(self):
        publicada = SITIO.lee(carta.PAGINA)
        self.assertEqual(publicada, carta.la_carta(SITIO.lee(carta.MOLDE), dato('carta')['vigente_desde']))
        self.assertNotIn('{{', publicada)

    def test_en_acerca_no_se_repite(self):
        acerca = SITIO.lee(carta.MOLDE)
        self.assertEqual(carta.en_acerca(acerca), acerca)
        self.assertEqual(acerca.count('id=carta'), 1)

    def test_el_resumen_dice_las_mismas_tres_promesas(self):
        promesas = re.findall(r'<li id="([\w-]+)">.*?<h2>(.*?)</h2>', recurso('carta.html'))
        self.assertEqual(len(promesas), 3)
        self.assertEqual(re.findall(r'href="carta\.html#([\w-]+)">(.*?)\.</a>', recurso('acerca-carta.html')), promesas)

    def test_los_enlaces_llevan_a_algo_que_existe(self):
        for direccion in set(re.findall(r'href="([\w-]+\.html)(?:#([\w-]+))?"', recurso('carta.html') + recurso('acerca-carta.html') + recurso('noticia.html'))):
            pagina, ancla = direccion
            with self.subTest(pagina=pagina, ancla=ancla):
                self.assertTrue(SITIO.existe(pagina))
                if ancla:
                    self.assertRegex(SITIO.lee(pagina), r'\bid="?%s\b' % ancla)

    def test_se_llega_desde_el_pie_el_mapa_y_el_buscador(self):
        for archivo in (SITIO.unico('marco.*.js'), 'sitio.html'):
            with self.subTest(archivo=archivo):
                self.assertTrue(carta.PAGINA in SITIO.lee(archivo))
        self.assertIn([carta.PAGINA, carta.TITULO], catalogo.lee(SITIO.lee(SITIO.unico('catalogo.*.js')))['pags'])


class LosEstilos(unittest.TestCase):
    def test_las_hojas_estan_al_dia(self):
        self.assertEqual(SITIO.lee(carta.HOJA), recurso(carta.HOJA))
        pieles = SITIO.lee('pieles.css')
        self.assertEqual(parches.pon_bloque(pieles, 'noche legible', recurso('noche.pieles.css')), pieles)


if __name__ == '__main__':
    unittest.main()
