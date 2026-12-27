"""Los datos del responsable, la cuenta de páginas y lo que prometen los textos legales."""
import re
import unittest

import cambios
from cambios import mapa_del_sitio, responsable
from cambios.paginas import PAGINAS

COMPLETO = {'nombre': 'Persona de Prueba', 'correo': 'contacto@ejemplo.invalid', 'domicilio': 'Calle <Uno> 1'}


SIN_NADA = {'nombre': '', 'correo': ' ', 'domicilio': ''}


class ElResponsable(unittest.TestCase):
    TEXTO = ('{{con nombre}}Responde {{nombre}}{{con domicilio}}, con domicilio en {{domicilio}}{{fin}}.{{fin}}'
             '{{sin nombre}}La cuida JROV.{{fin}}{{con correo}} Escribe a {{correo}}.{{fin}} Desde el {{vigente}}.')

    def dice(self, **datos):
        return responsable.con_sus_datos(self.TEXTO, {**SIN_NADA, **datos}, '2026-12-27')

    def test_con_todo_se_llena_y_se_escapa(self):
        self.assertEqual(self.dice(**COMPLETO), 'Responde Persona de Prueba, con domicilio en Calle &lt;Uno&gt; 1. '
                                                'Escribe a contacto@ejemplo.invalid. Desde el 27 de diciembre de 2026.')

    def test_sin_nada_se_lee_completo(self):
        self.assertEqual(self.dice(), 'La cuida JROV. Desde el 27 de diciembre de 2026.')
        self.assertEqual(responsable.lo_que_falta(SIN_NADA), ['nombre', 'correo', 'domicilio'])

    def test_cada_dato_se_puede_sumar_por_su_cuenta(self):
        self.assertEqual(self.dice(correo='a@b.invalid'), 'La cuida JROV. Escribe a a@b.invalid. Desde el 27 de diciembre de 2026.')
        self.assertEqual(self.dice(nombre='Ana'), 'Responde Ana. Desde el 27 de diciembre de 2026.')

    def test_una_pregunta_mal_escrita_es_un_error(self):
        with self.assertRaisesRegex(ValueError, 'telefono'):
            responsable.con_sus_datos('{{con telefono}}x{{fin}}', COMPLETO, '2026-12-27')


class LosTextos(unittest.TestCase):
    def test_se_leen_completos_con_y_sin_los_datos(self):
        for pagina in PAGINAS:
            for datos in (COMPLETO, SIN_NADA):
                texto = responsable.con_sus_datos(cambios.recurso(pagina.archivo), datos, '2026-12-27')
                self.assertNotRegex(texto, r'\{\{|\}\}|mailto:"|<b></b>|<p>\s*</p>| \.|\.\.', pagina.archivo)

    def test_sin_correo_nadie_promete_contestar(self):
        for pagina in PAGINAS:
            texto = responsable.con_sus_datos(cambios.recurso(pagina.archivo), SIN_NADA, '2026-12-27')
            self.assertNotRegex(texto, r'(?i)mailto|escr[ií]be(nos)? a|escríbenos|contestamos en', pagina.archivo)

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
