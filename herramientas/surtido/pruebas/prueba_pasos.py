"""Los pasos juntos: se pueden repetir, dejan el sitio como está en el repositorio y ningún enlace se queda atrás."""
import os
import re
import subprocess
import unittest

from comun import catalogo
from comun.texto import sin_acentos

import cambios

from pruebas.copia_del_sitio import RAIZ_DEL_SITIO, ConLosPasos

ENLACE = re.compile(r'href=\\?"([\w-]+\.html)')


class LosPasos(ConLosPasos):
    def test_correrlos_otra_vez_no_cambia_nada(self):
        antes = self.archivos()
        self.aplica()
        self.assertEqual([nombre for nombre, texto in self.archivos().items() if texto != antes.get(nombre)], [])

    def test_el_sitio_ya_los_tiene_puestos(self):
        distintos = []
        for nombre, texto in self.archivos().items():
            with open(os.path.join(RAIZ_DEL_SITIO, nombre), encoding='utf8') as publicado:
                if publicado.read() != texto:
                    distintos.append(nombre)
        self.assertEqual(distintos, [], 'alguien cambió un archivo a mano, o falta correr un paso')

    def test_todo_el_javascript_que_queda_se_puede_leer(self):
        for nombre in ('portal.js', 'pref.js', 'lugares.js', 'mudada.js', self.sitio.unico('marco.*.js'), self.sitio.unico('datos.[0-9a-f]*.js')):
            with self.subTest(nombre):
                revision = subprocess.run(['node', '--check', self.sitio.ruta(nombre)], capture_output=True, text=True)
                self.assertEqual(revision.returncode, 0, revision.stderr[:400])

    def test_el_buscador_encuentra_cada_pagina_por_su_titulo_completo(self):
        del_buscador = catalogo.lee(self.sitio.lee(self.sitio.unico('catalogo.*.js')))
        perdidas = [del_buscador['pags'][numero][1] for numero, palabras in del_buscador['idx']['pag'] if not palabras.startswith(sin_acentos(del_buscador['pags'][numero][1]))]
        self.assertEqual(perdidas, [])

    def test_ningun_enlace_lleva_a_una_pagina_mudada_ni_a_una_que_no_existe(self):
        mudadas = cambios.dato('paginas')['mudadas']
        for nombre, texto in self.archivos().items():
            if nombre in mudadas:
                continue
            for destino in set(ENLACE.findall(texto)):
                self.assertNotIn(destino, mudadas, nombre)
                self.assertTrue(self.sitio.existe(destino), '%s enlaza a %s' % (nombre, destino))

    def test_la_copia_sin_conexion_guarda_lo_nuevo(self):
        for nombre in ('farmacia.html', 'mudada.js'):
            self.assertIn(nombre, cambios.dato('version')['al_manifiesto'])


if __name__ == '__main__':
    unittest.main()
