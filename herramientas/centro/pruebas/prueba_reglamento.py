"""La hoja del Reglamento y cómo se llega a ella, sobre una copia del sitio."""
import re
import unittest

from comun import catalogo, hojas

from cambios.reglamento import PAGINA

from pruebas.copia_del_sitio import ConLosPasos


class ElReglamento(ConLosPasos):
    def setUp(self):
        self.contenido = hojas.vista(self.sitio, PAGINA).contenido

    def test_su_pagina_lleva_lo_que_necesita(self):
        self.assertEqual(self.contenido.count('<h1>'), 1)
        ayuda = self.sitio.lee(PAGINA.split('?')[0])
        for guion in ('social-config.js', 'en-linea.js', 'reglamento.js'):
            self.assertEqual(ayuda.count('<script src="%s">' % guion), 1)

    def test_son_diez_reglas_con_un_icono_cada_una(self):
        reglas = re.search(r'<section class="regl-tronco".*?</section>', self.contenido, re.S).group(0)
        self.assertEqual(reglas.count('<li>'), 10)
        self.assertEqual(len(set(re.findall(r'class="ic (ic-\w+)"', reglas))), 10, 'hay un icono repetido')

    def test_sus_enlaces_existen(self):
        for destino in set(re.findall(r'href="([\w-]+\.html[^"#]*)', self.contenido)):
            self.assertTrue(hojas.existe(self.sitio, destino), destino)
        for ancla in set(re.findall(r'href="#([\w-]+)"', self.contenido)):
            self.assertIn('id="%s"' % ancla, self.contenido)

    def test_se_llega_desde_donde_hace_falta(self):
        for archivo in ('arbol.html', 'entrar.html', 'sitio.html', 'plaza.js', 'jugadores.js', 'portal.js', self.sitio.unico('marco.*.js')):
            self.assertTrue(PAGINA in self.sitio.lee(archivo), archivo)

    def test_el_buscador_lo_encuentra(self):
        self.assertIn(PAGINA, str(catalogo.lee(self.sitio.lee(self.sitio.unico('catalogo.*.js')))['pags']))


if __name__ == '__main__':
    unittest.main()
