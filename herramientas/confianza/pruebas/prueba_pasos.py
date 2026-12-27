"""Lo que dejan los pasos, sobre una copia del sitio."""
import os
import re
import unittest

from comun import catalogo, parches
from comun.sitio import Sitio
from pasos import heraldo

from cambios import cierre, dato, mapa_del_sitio
from cambios.paginas import PAGINAS

from pruebas.copia_del_sitio import RAIZ_DEL_SITIO, ConLosPasos

RESPONSABLE = {'nombre': 'Persona de Prueba', 'correo': 'contacto@ejemplo.invalid', 'domicilio': ''}
LAS_NUEVAS = [pagina.archivo for pagina in PAGINAS] + [heraldo.NOVEDADES]


class LosPasos(ConLosPasos):
    def test_correrlos_otra_vez_no_cambia_nada(self):
        antes = self.archivos()
        self.aplica()
        despues = self.archivos()
        self.assertEqual([nombre for nombre in despues if despues[nombre] != antes.get(nombre)], [])

    def test_el_sitio_del_repositorio_ya_los_tiene(self):
        repositorio = Sitio(RAIZ_DEL_SITIO)
        distintos = [nombre for nombre, texto in self.archivos().items() if repositorio.lee(nombre) != texto]
        self.assertEqual(distintos, [], 'falta correr los pasos en el repositorio')

    def test_los_enlaces_de_las_paginas_nuevas_existen(self):
        lo_que_pinta_el_portal = self.sitio.lee('portal.js')
        for archivo in LAS_NUEVAS + self.sitio.archivos(heraldo.MESES) + [heraldo.NOTICIAS]:
            pagina = self.sitio.lee(archivo)
            for destino, ancla in set(re.findall(r'href="([\w-]+\.html)?(?:#([\w-]+))?"', pagina)):
                self.assertTrue(not destino or self.sitio.existe(destino), '%s lleva a %s' % (archivo, destino))
                if ancla:
                    donde = (self.sitio.lee(destino) if destino else pagina) + lo_que_pinta_el_portal
                    self.assertTrue(re.search(r'\bid="?%s\b' % re.escape(ancla), donde), '%s lleva a %s#%s' % (archivo, destino, ancla))

    def test_cada_pagina_nueva_tiene_un_titulo_y_no_deja_nada_del_molde(self):
        for archivo in LAS_NUEVAS:
            pagina = self.sitio.lee(archivo)
            self.assertEqual(pagina.count('<h1>'), 1, archivo)
            self.assertIn('data-pagina="%s"' % archivo.removesuffix('.html'), pagina)
            self.assertNotRegex(pagina, r'\{\{?\w+\}?\}', archivo)
        self.assertEqual(len({re.search('<title>(.*?)</title>', self.sitio.lee(archivo)).group(1) for archivo in LAS_NUEVAS}),
                         len(LAS_NUEVAS))

    def test_se_leen_sin_cuenta(self):
        sin_cuenta = re.search(r'Ca=\{(portada:1[^}]*)\}', self.sitio.lee('portal.js')).group(1).split(',')
        for tipo in ('privacidad', 'terminos', 'familias', 'heraldo', 'novedades'):
            self.assertIn(tipo + ':1', sin_cuenta)

    def test_el_buscador_y_el_mapa_del_sitio_las_tienen(self):
        busca = catalogo.lee(self.sitio.lee(self.sitio.unico('catalogo.*.js')))
        mapa = self.sitio.lee(mapa_del_sitio.PAGINA)
        for archivo in LAS_NUEVAS:
            self.assertIn(archivo, [pagina[0] for pagina in busca['pags']])
            self.assertEqual(mapa.count('<li><a href="%s">' % archivo), 1, archivo)

    def test_ninguna_pagina_sigue_diciendo_que_todo_vive_en_el_dispositivo(self):
        for archivo in self.sitio.archivos('*.html') + ['portal.js', self.sitio.unico('marco.*.js')]:
            texto = self.sitio.lee(archivo)
            for ya_no in ('se guardan solo en este', 'Tu cuenta vive en este dispositivo', 'ni servidores obligatorios'):
                self.assertNotIn(ya_no, texto, archivo)


class LaTiraDeCadaPagina(ConLosPasos):
    def test_ninguna_pasa_de_seis_lugares(self):
        for archivo in LAS_NUEVAS + ['noticias.html', 'ayuda.html', 'familia.html']:
            tira = re.search(r'<nav class="ir-a".*?</nav>', self.sitio.lee(archivo), re.S).group(0)
            self.assertLessEqual(tira.count('<a '), 6, archivo)


class ElCierre(ConLosPasos):
    def test_sin_responsable_no_se_cierra(self):
        with self.assertRaisesRegex(cierre.FaltaElResponsable, 'nombre y correo'):
            cierre.cierra(self.sitio, {'nombre': ' ', 'correo': '', 'domicilio': ''}, '2026-12-28', '10:00')

    def test_con_los_datos_dados_pero_las_paginas_sin_llenar_tampoco(self):
        self.sitio.cambia('terminos.html', lambda texto: texto + '<!--[falta: correo]-->')
        self.addCleanup(self.sitio.cambia, 'terminos.html', lambda texto: texto.replace('<!--[falta: correo]-->', ''))
        with self.assertRaisesRegex(cierre.FaltaElResponsable, 'terminos.html'):
            cierre.cierra(self.sitio, RESPONSABLE, '2026-12-28', '10:00')


class YaCerrada(ConLosPasos):
    """El cierre completo, con un responsable inventado."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        for pagina in PAGINAS:
            cls.sitio.cambia(pagina.archivo, lambda texto: re.sub(r'\[falta: \w+\]', 'dato de prueba', texto))
        cierre.cierra(cls.sitio, RESPONSABLE, '2026-12-28', '10:00')

    def test_la_noticia_queda_en_la_portada_en_las_noticias_en_su_mes_y_en_las_novedades(self):
        numero = dato('version')['version']
        id_ = 'n' + numero.replace('.', '-')
        for archivo in ('index.html', heraldo.NOTICIAS, 'heraldo-2026-12.html'):
            self.assertEqual(self.sitio.lee(archivo).count('id="%s"' % id_), 1, archivo)
        novedades = self.sitio.lee(heraldo.NOVEDADES)
        self.assertIn('La versión más nueva<b class="version">%s</b>' % numero, novedades)
        self.assertIn('href="heraldo-2026-12.html#%s"' % id_, novedades)

    def test_todo_lo_nuevo_se_puede_leer_sin_conexion(self):
        copia = parches.lee_tabla(self.sitio.lee('sw.js'), 'const MAN=')
        for archivo in LAS_NUEVAS + self.sitio.archivos(heraldo.MESES) + dato('version')['al_manifiesto']:
            self.assertIn(archivo, copia)


if __name__ == '__main__':
    unittest.main()
