"""La página del Reglamento y cómo se llega a ella, sobre una copia del sitio."""
import os
import re
import unittest

from comun import catalogo

import cambios
from cambios import reglamento

from pruebas.copia_del_sitio import RAIZ_DEL_SITIO, ConLosPasos


class LaPagina(ConLosPasos):
    def test_la_pagina_es_del_reglamento_y_no_le_queda_nada_del_molde(self):
        pagina = self.sitio.lee('reglamento.html')
        self.assertIn('<title>Reglamento de Mitopía', pagina)
        self.assertEqual(pagina.count('<h1>'), 1)
        self.assertNotIn('arbol-dyn', pagina)
        for guion in ('social-config.js', 'en-linea.js', 'reglamento.js'):
            self.assertEqual(pagina.count('<script src="%s">' % guion), 1)

    def test_son_diez_reglas_con_un_icono_cada_una(self):
        reglas = re.search(r'<section class="regl-tronco".*?</section>', self.sitio.lee('reglamento.html'), re.S).group(0)
        self.assertEqual(reglas.count('<li>'), 10)
        self.assertEqual(len(set(re.findall(r'class="ic (ic-\w+)"', reglas))), 10, 'hay un icono repetido')

    def test_los_enlaces_de_la_pagina_existen(self):
        pagina = self.sitio.lee('reglamento.html')
        for destino in set(re.findall(r'href="([\w-]+\.html)', pagina)):
            self.assertTrue(os.path.exists(os.path.join(RAIZ_DEL_SITIO, destino)), destino)
        for ancla in set(re.findall(r'href="#([\w-]+)"', cambios.recurso('reglamento.html'))):
            self.assertIn('id="%s"' % ancla, pagina)

    def test_se_llega_desde_donde_hace_falta(self):
        for archivo in ('arbol.html', 'ayuda.html', 'entrar.html', 'sitio.html', 'plaza.js', 'jugadores.js', 'portal.js',
                        self.sitio.unico('marco.*.js')):
            self.assertIn('reglamento.html', self.sitio.lee(archivo), archivo)

    def test_el_buscador_lo_encuentra(self):
        self.assertIn('reglamento.html', str(catalogo.lee(self.sitio.lee(self.sitio.unico('catalogo.*.js')))))


class LaCuentaDelMapaDelSitio(unittest.TestCase):
    def test_suma_una_pagina_una_sola_vez(self):
        antes = ('Todas las páginas de Mitopía (148). <li><a href="reabastecimiento.html">Guía de reabastecimiento</a></li>')
        una = reglamento.en_el_mapa_del_sitio(antes)
        self.assertIn('(149)', una)
        self.assertEqual(reglamento.en_el_mapa_del_sitio(una), una)


if __name__ == '__main__':
    unittest.main()
