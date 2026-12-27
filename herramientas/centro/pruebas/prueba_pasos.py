"""Los pasos juntos: se pueden repetir, dejan el sitio como está en el repositorio y no se pisan entre sí."""
import os
import re
import subprocess
import unittest

import cambios

from pruebas.copia_del_sitio import RAIZ_DEL_SITIO, ConLosPasos

NUEVOS = ('mundo.js', 'heraldo.js', 'conteos.js', 'reglamento.js', 'mando-mundo.js', 'mando-heraldo.js', 'mando-economia.js', 'mando-salud.js', 'mando-celular.js')
# Lo que otra versión volvió a escribir después: la 27.5 (herramientas/confianza) cambió los textos de estas páginas.
REESCRITOS_DESPUES = {'acerca.html', 'ayuda.html', 'noticias.html', 'sitio.html'}
# Dependen de la versión que se cierre: el buscador (sus páginas) y la clave con la que cada navegador lo guarda.
DE_CADA_VERSION = ('catalogo.', 'datos.')


class LosPasos(ConLosPasos):
    def test_correrlos_otra_vez_no_cambia_nada(self):
        antes = self.archivos()
        self.aplica()
        self.assertEqual([nombre for nombre, texto in self.archivos().items() if texto != antes.get(nombre)], [])

    def test_el_sitio_ya_los_tiene_puestos(self):
        distintos = []
        for nombre, texto in self.archivos().items():
            if nombre in REESCRITOS_DESPUES or nombre.startswith(DE_CADA_VERSION):
                continue
            with open(os.path.join(RAIZ_DEL_SITIO, nombre), encoding='utf8') as publicado:
                if publicado.read() != texto:
                    distintos.append(nombre)
        self.assertEqual(distintos, [], 'alguien cambió un archivo a mano, o falta correr un paso')

    def test_ningun_paso_se_lleva_un_bloque_de_otra_version(self):
        """Dos bloques con el mismo nombre en un archivo son uno solo: el segundo borraría al primero sin avisar."""
        ajenos = {self.sitio.unico('portal.*.css'): ('v256/recursos/menus.css', 'primera-pantalla/recursos/cabecera.css'),
                  'pieles.css': ('primera-pantalla/recursos/cabecera.pieles.css',),
                  'portal.js': ('v256/recursos/menus.portal.js', 'primera-pantalla/recursos/cabecera.portal.js')}
        for nombre, recursos in ajenos.items():
            texto = self.sitio.lee(nombre)
            for recurso in recursos:
                with self.subTest(recurso), open(os.path.join(RAIZ_DEL_SITIO, 'herramientas', recurso), encoding='utf8') as fuente:
                    self.assertIn(fuente.read().strip('\n'), texto)

    def test_todo_el_javascript_que_queda_se_puede_leer(self):
        for nombre in ('portal.js', 'pref.js', 'en-linea.js', 'mando-nube.js', 'plaza.js', 'jugadores.js', 'sw.js', *NUEVOS):
            with self.subTest(nombre):
                revision = subprocess.run(['node', '--check', self.sitio.ruta(nombre)], capture_output=True, text=True)
                self.assertEqual(revision.returncode, 0, revision.stderr[:400])

    def test_el_centro_carga_sus_pestanas_antes_de_armarse(self):
        guiones = re.findall(r'<script src="(mando-[\w-]+\.js)"></script>', self.sitio.lee('mando.html'))
        self.assertEqual(guiones, ['mando-mundo.js', 'mando-heraldo.js', 'mando-economia.js', 'mando-celular.js', 'mando-salud.js', 'mando-nube.js'])

    def test_los_guiones_que_piden_las_paginas_existen(self):
        for pagina in (nombre for nombre in self.archivos() if nombre.endswith('.html')):
            for guion in re.findall(r'<script[^>]+src="([\w./-]+\.js)"', self.sitio.lee(pagina)):
                self.assertTrue(os.path.exists(os.path.join(RAIZ_DEL_SITIO, guion)), '%s pide %s' % (pagina, guion))

    def test_la_copia_sin_conexion_guarda_lo_que_cargan_los_jugadores(self):
        entran = cambios.dato('version')['al_manifiesto']
        for nombre in ('reglamento.html', 'reglamento.css', *(nuevo for nuevo in NUEVOS if not nuevo.startswith('mando-'))):
            self.assertIn(nombre, entran)

    def test_la_cola_sustituye_a_la_lista_de_antes(self):
        centro = self.sitio.lee('mando-nube.js')
        self.assertEqual(len(re.findall(r'function reportes\(', centro)), 1)
        self.assertFalse('"Atendido"' in centro)

    def test_el_aviso_general_solo_lo_lee_el_mundo(self):
        for nombre in ('portal.js', 'en-linea.js', 'pref.js', 'mando-nube.js'):
            self.assertFalse('mitopia_aviso_mundo' in self.sitio.lee(nombre), nombre + ' todavía guarda el aviso por su cuenta')


if __name__ == '__main__':
    unittest.main()
