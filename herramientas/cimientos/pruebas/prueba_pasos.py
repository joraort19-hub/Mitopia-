"""Los pasos «carta» y «noche»: lo que dejan es lo publicado, y correrlos otra vez no cambia nada."""
import os
import re
import unittest

from comun import catalogo, hojas, parches
from comun.sitio import Sitio

from cambios import CARPETA, carta, dato, recurso

_IR_A = re.compile(r'<nav class="ir-a.*?</nav>', re.S)
SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))


class LaCarta(unittest.TestCase):
    def test_la_publicada_es_la_de_esta_carpeta(self):
        """Todo menos el renglón «IR A»: en su lugar van las pestañas de Acerca de."""
        publicada, propia = (_IR_A.sub('', texto) for texto in (hojas.vista(SITIO, carta.PAGINA).contenido, carta.la_carta(dato('carta')['vigente_desde'])))
        self.assertTrue(publicada.endswith(propia.strip()))
        self.assertNotIn('{{', publicada)

    def test_la_portada_anuncia_el_cambio_que_viene_y_nada_mas(self):
        portada = SITIO.lee(carta.PORTADA)
        self.assertEqual(carta.en_la_portada(portada, dato('carta').get('cambio')), portada)
        cambio = {'desde': '2027-01-07', 'por_que': 'Porque sí.', 'antes': 'Lo de antes.', 'ahora': 'Lo nuevo.'}
        anunciada = carta.en_la_portada(portada, cambio)
        for dicho in ('cambia el 7 de enero', 'Porque sí.', '«Lo de antes.»', '«Lo nuevo.»'):
            self.assertEqual(anunciada.count(dicho), 1)
        self.assertNotIn('cambio-de-la-carta', carta.en_la_portada(anunciada, None))

    def test_en_acerca_no_se_repite(self):
        acerca = SITIO.lee(carta.ACERCA)
        self.assertEqual(carta.en_acerca(acerca), acerca)
        self.assertEqual(acerca.count('id=carta'), 1)

    def test_el_resumen_dice_las_mismas_tres_promesas(self):
        promesas = re.findall(r'<li id="([\w-]+)">.*?<h2>(.*?)</h2>', recurso('carta.html'))
        self.assertEqual(len(promesas), 3)
        self.assertEqual(re.findall(r'href="acerca\.html\?hoja=carta#([\w-]+)">(.*?)\.</a>', recurso('acerca-carta.html')), promesas)

    def test_los_enlaces_llevan_a_algo_que_existe(self):
        for pagina, ancla in set(re.findall(r'href="([\w-]+\.html[^"#]*)(?:#([\w-]+))?"', recurso('carta.html') + recurso('acerca-carta.html') + recurso('noticia.html'))):
            with self.subTest(pagina=pagina, ancla=ancla):
                self.assertTrue(hojas.existe(SITIO, pagina))
                if ancla:
                    self.assertRegex(hojas.vista(SITIO, pagina).contenido, r'\bid="?%s\b' % ancla)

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
