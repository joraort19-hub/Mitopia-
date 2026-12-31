"""Lo que dejan los pasos, sobre una copia del sitio."""
import argparse
import re
import unicodedata
import unittest
from unittest import mock

from comun import catalogo, hojas, parches, portal
from comun.sitio import Sitio
from pasos import cierre as cierre_de_todas, heraldo, mapa_del_sitio

from cambios import cierre, dato
from cambios.paginas import PAGINAS

from pruebas.copia_del_sitio import RAIZ_DEL_SITIO, ConLosPasos

LAS_SUYAS = [*PAGINAS, heraldo.NOVEDADES]
TITULOS = {'privacidad.html': 'Aviso de privacidad', 'terminos.html': 'Términos de uso', 'ayuda.html?hoja=familias': 'Mitopía para familias', heraldo.NOVEDADES: 'Qué hay de nuevo'}


def sin_acentos(texto: str) -> str:
    return ''.join(letra for letra in unicodedata.normalize('NFD', texto.lower()) if not unicodedata.combining(letra))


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

    def test_sus_enlaces_existen(self):
        lo_que_pinta_el_portal = self.sitio.lee('portal.js')
        for direccion in LAS_SUYAS + self.sitio.archivos(heraldo.MESES) + [heraldo.NOTICIAS]:
            contenido = hojas.vista(self.sitio, direccion).contenido
            for destino, ancla in set(re.findall(r'href="([\w-]+\.html[^"#]*)?(?:#([\w-]+))?"', contenido)):
                self.assertTrue(not destino or hojas.existe(self.sitio, destino), '%s lleva a %s' % (direccion, destino))
                if ancla:
                    donde = (hojas.vista(self.sitio, destino).contenido if destino else contenido) + lo_que_pinta_el_portal
                    self.assertTrue(re.search(r'\bid="?%s\b' % re.escape(ancla), donde), '%s lleva a %s#%s' % (direccion, destino, ancla))

    def test_cada_una_dice_su_titulo_y_no_deja_ningun_hueco(self):
        for direccion, titulo in TITULOS.items():
            pagina = hojas.vista(self.sitio, direccion)
            self.assertEqual(pagina.titulo, titulo)
            self.assertEqual(pagina.contenido.count('<h1>'), 1, direccion)
            self.assertNotRegex(pagina.contenido, r'\{\{?\w+\}?\}', direccion)

    def test_se_leen_sin_cuenta(self):
        sin_cuenta = re.search(r'const PAGINAS_SIN_CUENTA = \{(.*?)\};', portal.lee_el_modulo('nucleo/registro.js'), re.S).group(1)
        for tipo in ('privacidad', 'terminos', 'familias', 'heraldo', 'novedades'):
            self.assertRegex(sin_cuenta, r'\b%s: 1' % tipo)

    def test_el_buscador_y_el_mapa_del_sitio_las_tienen(self):
        busca = catalogo.lee(self.sitio.lee(self.sitio.unico('catalogo.*.js')))
        mapa = self.sitio.lee(mapa_del_sitio.PAGINA)
        for archivo in LAS_SUYAS:
            numero, titulo = next((numero, pagina[1]) for numero, pagina in enumerate(busca['pags']) if pagina[0] == archivo)
            palabras = next(palabras for de_la_pagina, palabras in busca['idx']['pag'] if de_la_pagina == numero)
            self.assertTrue(palabras.startswith(sin_acentos(titulo)), 'el buscador espera primero el título: ' + palabras)
            self.assertEqual(mapa.count('href="%s"' % archivo), 1, archivo)

    def test_ninguna_pagina_sigue_diciendo_que_todo_vive_en_el_dispositivo(self):
        for archivo in self.sitio.archivos('*.html') + ['portal.js', self.sitio.unico('marco.*.js')]:
            texto = self.sitio.lee(archivo)
            for ya_no in ('se guardan solo en este', 'Tu cuenta vive en este dispositivo', 'ni servidores obligatorios'):
                self.assertNotIn(ya_no, texto, archivo)


class LaTiraDeCadaPagina(ConLosPasos):
    def test_ninguna_pasa_de_seis_lugares(self):
        for direccion in LAS_SUYAS + ['noticias.html', 'ayuda.html', 'ajustes.html?hoja=familia']:
            tira = re.search(r'<nav class="ir-a.*?</nav>', hojas.vista(self.sitio, direccion).contenido, re.S).group(0)
            self.assertLessEqual(tira.count('<a '), 6, direccion)


class YaCerrada(ConLosPasos):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        with mock.patch.object(cierre_de_todas, 'pasa_por_los_revisores'):    # la copia no trae los dibujos que miran
            cierre.ejecuta(argparse.Namespace(sitio=cls.carpeta.name, fecha='2099-12-28', hora='10:00'))        # la más nueva, pasen las que pasen

    def test_la_noticia_queda_en_la_portada_en_las_noticias_en_su_mes_y_en_las_novedades(self):
        numero = dato('version')['version']
        id_ = 'n' + numero.replace('.', '-')
        for archivo in ('index.html', heraldo.NOTICIAS, 'heraldo-2099-12.html'):
            self.assertEqual(self.sitio.lee(archivo).count('id="%s"' % id_), 1, archivo)
        novedades = hojas.vista(self.sitio, heraldo.NOVEDADES).contenido
        self.assertIn('<b class="version">%s</b>' % numero, novedades)            # la de arriba puede ser una versión posterior
        self.assertIn('href="heraldo-2099-12.html#%s"' % id_, novedades)

    def test_todo_lo_nuevo_se_puede_leer_sin_conexion(self):
        copia = parches.lee_tabla(self.sitio.lee('sw.js'), 'const MAN=')
        for archivo in {direccion.split('?')[0] for direccion in LAS_SUYAS} | {*self.sitio.archivos(heraldo.MESES), *dato('version')['al_manifiesto']}:
            self.assertIn(archivo, copia)


if __name__ == '__main__':
    unittest.main()
