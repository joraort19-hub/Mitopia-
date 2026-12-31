"""El contenido de una página o de una hoja: cambiarlo no toca su marco, sus avisos ni sus pestañas."""
import tempfile
import unittest

from comun import hojas, parches
from comun.sitio import Sitio
from pasos import paginas

ABRE, AVISO = '<main id="contenido" tabindex="-1">', '<div id="aviso" class="aviso" role="status" hidden></div>\n'
SOLA = '<title>Privacidad · Mitopía</title><body data-pagina="privacidad">' + ABRE + '\n' + AVISO + '<h1>Antes</h1>\n</main><footer></footer>'
PESTANAS = '<nav class="ir-a hojas" aria-label="Ayuda"><a href="ayuda.html">Preguntas</a></nav>'
CON_HOJAS = ('<title>Ayuda · Mitopía</title>\n<meta name="hoja" content="ayuda" data-titulo="Ayuda" data-cuerpo="" data-pagina="ayuda">\n'
             '<meta name="hoja" content="guia" data-titulo="Guía" data-cuerpo="" data-pagina="guia">\n<body data-pagina="ayuda">' + ABRE + '\n'
             + hojas.plantilla_de('ayuda', AVISO + '<h1>Ayuda</h1>') + hojas.plantilla_de('guia', AVISO + PESTANAS + '<h1>Antes</h1>') + '</main>')


class PonElContenido(unittest.TestCase):
    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.sitio = Sitio(carpeta.name)
        self.sitio.escribe('privacidad.html', SOLA)
        self.sitio.escribe('ayuda.html', CON_HOJAS)

    def test_en_una_pagina_sola(self):
        self.assertTrue(paginas.pon(self.sitio, 'privacidad.html', '<h1>Ahora</h1>\n'))
        self.assertEqual(self.sitio.lee('privacidad.html'), SOLA.replace('Antes', 'Ahora'))
        self.assertFalse(paginas.pon(self.sitio, 'privacidad.html', '<h1>Ahora</h1>'))

    def test_en_una_hoja_las_pestanas_ocupan_el_lugar_de_su_barra(self):
        contenido = '<nav class="ir-a" aria-label="Ir a"><a href="otra.html">Otra</a></nav><h1>Ahora</h1>'
        self.assertTrue(paginas.pon(self.sitio, 'ayuda.html?hoja=guia', contenido))
        self.assertEqual(self.sitio.lee('ayuda.html'), CON_HOJAS.replace('Antes', 'Ahora'))
        self.assertFalse(paginas.pon(self.sitio, 'ayuda.html?hoja=guia', contenido))

    def test_donde_no_hay_pagina_lo_dice(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'hoja=no-esta'):
            paginas.pon(self.sitio, 'ayuda.html?hoja=no-esta', '')


class CambiaUnaDireccion(PonElContenido):
    def test_solo_cambia_la_suya(self):
        hojas.cambia(self.sitio, 'ayuda.html', lambda contenido: contenido.replace('Ayuda', 'Preguntas'))
        self.assertEqual(hojas.vista(self.sitio, 'ayuda.html').contenido, AVISO + '<h1>Preguntas</h1>')
        self.assertIn('Antes', hojas.vista(self.sitio, 'ayuda.html?hoja=guia').contenido)


if __name__ == '__main__':
    unittest.main()
