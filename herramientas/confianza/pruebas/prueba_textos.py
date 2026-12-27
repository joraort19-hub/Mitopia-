"""Los datos del responsable, la cuenta de páginas y lo que prometen los textos legales."""
import re
import unittest

import cambios
from cambios import mapa_del_sitio, responsable
from cambios.paginas import PAGINAS

COMPLETO = {'nombre': 'Persona de Prueba', 'correo': 'contacto@ejemplo.invalid', 'domicilio': 'Calle <Uno> 1'}


class ElResponsable(unittest.TestCase):
    TEXTO = 'Responde {{nombre}}{{domicilio}}. Escribe a {{correo}}. Vigente desde el {{vigente}}.'

    def test_los_huecos_se_llenan_y_se_escapan(self):
        self.assertEqual(responsable.con_sus_datos(self.TEXTO, COMPLETO, '2026-12-27'),
                         'Responde Persona de Prueba, con domicilio en Calle &lt;Uno&gt; 1. Escribe a contacto@ejemplo.invalid. '
                         'Vigente desde el 27 de diciembre de 2026.')

    def test_lo_que_falta_se_ve(self):
        sin_nada = {'nombre': '', 'correo': ' ', 'domicilio': ''}
        self.assertEqual(responsable.lo_que_falta(sin_nada), ['nombre', 'correo'])
        self.assertIn('Responde [falta: nombre]. Escribe a [falta: correo].', responsable.con_sus_datos(self.TEXTO, sin_nada, '2026-12-27'))

    def test_el_domicilio_es_opcional(self):
        self.assertEqual(responsable.lo_que_falta({**COMPLETO, 'domicilio': ''}), [])

    def test_a_las_paginas_no_les_queda_ningun_hueco_sin_llenar(self):
        for pagina in PAGINAS:
            texto = responsable.con_sus_datos(cambios.recurso(pagina.archivo), COMPLETO, '2026-12-27')
            self.assertNotRegex(texto, r'\{\{|\[falta', pagina.archivo)


class LosTextos(unittest.TestCase):
    def test_ninguno_nombra_a_jrov_como_responsable_con_datos_que_no_dio(self):
        """El correo de su cuenta es privado: en los textos solo puede ir el que escriba en responsable.json."""
        for pagina in PAGINAS:
            self.assertEqual(re.findall(r'[\w.+-]+@[\w-]+\.\w+', cambios.recurso(pagina.archivo)), [], pagina.archivo)

    def test_las_casillas_enlazan_a_los_mismos_textos(self):
        from cambios.cuenta import EN_ENTRAR
        for archivo in ('terminos.html', 'privacidad.html'):
            self.assertIn('href="%s"' % archivo, EN_ENTRAR[0][2])


class ElMapaDelSitio(unittest.TestCase):
    MAPA = 'Todas las páginas de Mitopía (10). <li><a href="reglamento.html">Reglamento</a></li>'

    def test_suma_un_renglon_una_sola_vez(self):
        una = mapa_del_sitio.con_pagina(self.MAPA, 'privacidad.html', 'Aviso', 'reglamento.html')
        self.assertIn('</li><li><a href="privacidad.html">Aviso</a></li>', una)
        self.assertEqual(mapa_del_sitio.con_pagina(una, 'privacidad.html', 'Aviso', 'reglamento.html'), una)


if __name__ == '__main__':
    unittest.main()
