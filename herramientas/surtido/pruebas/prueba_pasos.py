"""Los pasos juntos: se pueden repetir, dejan el sitio como está en el repositorio y ningún enlace se queda atrás."""
import os
import re
import subprocess
import unittest

from comun import catalogo, hojas
from comun.texto import sin_acentos

from pruebas.copia_del_sitio import RAIZ_DEL_SITIO, ConLosPasos

ENLACE = re.compile(r'href=\\?"([\w-]+\.html(?:\?hoja=[\w-]+)?)')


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
        for nombre in ('portal.js', 'pref.js', 'lugares.js', self.sitio.unico('marco.*.js'), self.sitio.unico('datos.[0-9a-f]*.js')):
            with self.subTest(nombre):
                revision = subprocess.run(['node', '--check', self.sitio.ruta(nombre)], capture_output=True, text=True)
                self.assertEqual(revision.returncode, 0, revision.stderr[:400])

    def test_el_buscador_encuentra_cada_pagina_por_su_titulo_completo(self):
        del_buscador = catalogo.lee(self.sitio.lee(self.sitio.unico('catalogo.*.js')))
        perdidas = [del_buscador['pags'][numero][1] for numero, palabras in del_buscador['idx']['pag'] if not palabras.startswith(sin_acentos(del_buscador['pags'][numero][1]))]
        self.assertEqual(perdidas, [])

    def test_ningun_enlace_lleva_a_una_pagina_que_no_existe(self):
        hay = {vista.direccion for vista in hojas.vistas(self.sitio)}
        for nombre, texto in self.archivos().items():
            perdidos = {destino for destino in ENLACE.findall(texto) if destino not in hay and not self.sitio.existe(destino)}
            self.assertEqual(perdidos, set(), nombre)


if __name__ == '__main__':
    unittest.main()
