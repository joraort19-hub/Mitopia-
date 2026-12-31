"""Los datos del responsable, la cuenta de páginas y lo que prometen los textos legales."""
import re
import unittest

from comun.sitio import Sitio

import cambios
from cambios import responsable
from cambios.paginas import PAGINAS

from pruebas.copia_del_sitio import RAIZ_DEL_SITIO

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
        for archivo in PAGINAS.values():
            for datos in (COMPLETO, SIN_NADA):
                texto = responsable.con_sus_datos(cambios.recurso(archivo), datos, '2026-12-27')
                self.assertNotRegex(texto, r'\{\{|\}\}|mailto:"|<b></b>|<p>\s*</p>| \.|\.\.', archivo)

    def test_sin_correo_nadie_promete_contestar(self):
        for archivo in PAGINAS.values():
            texto = responsable.con_sus_datos(cambios.recurso(archivo), SIN_NADA, '2026-12-27')
            self.assertNotRegex(texto, r'(?i)mailto|escr[ií]be(nos)? a|escríbenos|contestamos en', archivo)

    def test_ninguno_nombra_a_jrov_como_responsable_con_datos_que_no_dio(self):
        """El correo de su cuenta es privado: en los textos solo puede ir el que escriba en responsable.json."""
        for archivo in PAGINAS.values():
            self.assertEqual(re.findall(r'[\w.+-]+@[\w-]+\.\w+', cambios.recurso(archivo)), [], archivo)

    def test_las_casillas_enlazan_a_los_mismos_textos(self):
        casilla = re.search(r'<input type="checkbox" name="permiso">.*?</p>', Sitio(RAIZ_DEL_SITIO).lee('entrar.html'), re.S).group(0)
        for archivo in ('terminos.html', 'privacidad.html'):
            self.assertIn('href="%s"' % archivo, casilla)


if __name__ == '__main__':
    unittest.main()
