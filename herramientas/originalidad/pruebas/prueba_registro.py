"""El control de originalidad: cada cosa que se puede romper se rompe en un sitio de mentiras, y el revisor la dice."""
import json
import os
import tempfile
import unittest
from unittest import mock

from comun.hojas import plantilla_de
from comun.sitio import Sitio

import cambios
from cambios import registro, revisa
from cambios.hilos import LAS_TIERRAS, pagina_de

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))
REGISTRO = {
    'porRetocar': [{'nombre': 'Un mapa', 'archivos': ['img/mapa*.webp'], 'conEl': ['img/fondo/*']}],
    'revisados': {},
    'carpetas': {'img': {'de': ['jrov']}, 'img/fondo': {'de': ['deriva']}},
}


class ElControl(unittest.TestCase):
    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.sitio = Sitio(carpeta.name)
        self.sitio.carpeta('img/fondo')
        self.sitio.escribe_bytes('img/mapa.webp', b'uno')
        self.sitio.escribe_bytes('img/fondo/mapa.webp', b'dos')
        self.sitio.escribe('acerca.html', 'Los mapas se están retocando.')
        self.registro = json.loads(json.dumps(REGISTRO))
        parches = (mock.patch.object(registro, 'COMPARADOS', self.sitio.ruta('comparados.json')),
                   mock.patch.object(registro, 'dato', lambda nombre: self.registro), mock.patch.object(revisa, 'dato', lambda nombre: self.registro))
        for parche in parches:
            parche.start()
            self.addCleanup(parche.stop)
        registro.anota(self.sitio, registro.imagenes(self.sitio))

    def test_todo_en_orden(self):
        self.assertEqual(revisa.de_los_dibujos(self.sitio) + revisa.de_los_textos(self.sitio), [])

    def test_un_dibujo_nuevo_y_uno_cambiado_piden_comparacion(self):
        self.sitio.escribe_bytes('img/otro.webp', b'tres')
        self.sitio.escribe_bytes('img/mapa.webp', b'cambio')
        self.assertEqual(registro.sin_comparar(self.sitio), ['img/mapa.webp', 'img/otro.webp'])
        self.assertIn('2 dibujos entraron o cambiaron', revisa.de_los_dibujos(self.sitio)[0])

    def test_uno_que_se_borra_no_pide_nada_y_se_olvida(self):
        os.remove(self.sitio.ruta('img/fondo/mapa.webp'))
        self.assertEqual(registro.sin_comparar(self.sitio), [])
        registro.anota(self.sitio, [])
        self.assertEqual(set(registro.comparados()), {'img/mapa.webp'})

    def test_una_carpeta_sin_origen_o_con_uno_que_no_existe(self):
        del self.registro['carpetas']['img/fondo']
        self.registro['carpetas']['img']['de'] = ['internet']
        fallas = '\n'.join(revisa.de_los_dibujos(self.sitio))
        self.assertIn('no dice de dónde salieron los dibujos de img/fondo', fallas)
        self.assertIn('«internet»', fallas)

    def test_no_se_dice_que_todo_es_original_mientras_algo_se_retoca(self):
        self.sitio.escribe('terminos.html', 'Mitopía es un proyecto original.')
        self.assertEqual(len(revisa.de_los_textos(self.sitio)), 1)
        self.registro['porRetocar'] = []
        self.assertEqual(revisa.de_los_textos(self.sitio), ['acerca.html todavía dice que los mapas se están retocando'])

    def test_lo_que_sale_de_un_dibujo_tambien_se_rehace(self):
        uno, = registro.por_retocar()
        self.assertTrue(uno.incluye('img/mapa-480.webp') and uno.incluye('img/fondo/mapa.webp'))
        self.assertFalse(uno.incluye('img/otro.webp'))


def pagina(*hojas: str) -> str:
    """Una página vacía, con esas hojas si se piden."""
    metas = ''.join('<meta name="hoja" content="%s" data-titulo="%s" data-cuerpo="" data-pagina="%s">' % (hoja, hoja, hoja) for hoja in hojas)
    contenido = ''.join(plantilla_de(hoja, '<h1>%s</h1>' % hoja) for hoja in hojas)
    return '<title>Página · Mitopía</title>%s<body data-pagina=""><main id="contenido" tabindex="-1">\n%s</main></body>' % (metas, contenido)


class LasTierras(unittest.TestCase):
    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.sitio = Sitio(carpeta.name)
        self.sitio.carpeta(os.path.dirname(LAS_TIERRAS))
        self.sitio.escribe(LAS_TIERRAS, json.dumps({'isla': {'soloAqui': {'que': 'volar', 'enlace': 'volar.html?en=isla'}},
                                                    'draco': {'soloAqui': {'que': 'pintar', 'enlace': 'pintar.html'}}}))
        self.sitio.escribe('volar.html', pagina())
        self.sitio.escribe('pintar.html', pagina())
        self.sitio.escribe(pagina_de('isla'), '<area href="volar.html?en=isla">')
        self.sitio.escribe(pagina_de('draco'), '<area href="pintar.html">')

    def test_cada_una_con_lo_suyo(self):
        self.assertEqual(revisa.de_las_tierras(self.sitio), [])

    def test_si_otra_tambien_lleva_ahi_ya_no_es_solo_de_ahi(self):
        self.sitio.escribe(pagina_de('draco'), '<area href="volar.html?en=otra-puerta">')
        self.assertEqual(revisa.de_las_tierras(self.sitio), ['isla: «volar» ya no es solo de ahí, ciudad-draco.html también lleva a volar.html'])

    def test_otra_hoja_de_la_misma_pagina_es_otro_lugar(self):
        self.sitio.escribe('volar.html', pagina('alto', 'bajo'))
        self.sitio.escribe(pagina_de('draco'), '<area href="volar.html?hoja=bajo&amp;en=otra-puerta">')
        self.assertEqual(revisa.de_las_tierras(self.sitio), [])
        self.sitio.escribe(pagina_de('draco'), '<area href="volar.html?accion=sube">')
        self.assertEqual(revisa.de_las_tierras(self.sitio), ['isla: «volar» ya no es solo de ahí, ciudad-draco.html también lleva a volar.html'])

    def test_si_la_pagina_no_existe(self):
        os.remove(self.sitio.ruta('pintar.html'))
        self.assertEqual(revisa.de_las_tierras(self.sitio), ['draco: «pintar» lleva a pintar.html, que no existe'])


class EsteSitio(unittest.TestCase):
    def test_pasa_el_control(self):
        self.assertEqual(revisa.fallas_de(SITIO), [])

    def test_los_diez_mapas_estan_por_retocar_y_existen(self):
        por_retocar = registro.por_retocar()
        self.assertEqual(len(por_retocar), 10)
        for uno in por_retocar:
            for patron in (*uno.archivos, *uno.con_el):
                with self.subTest(patron):
                    self.assertTrue(SITIO.archivos(patron))


if __name__ == '__main__':
    unittest.main()
