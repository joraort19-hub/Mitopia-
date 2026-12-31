"""Lo que debe coincidir entre archivos: qué módulos pide cada página, qué páginas existen, qué dicen sus entradas y qué versión se
cierra. Se revisa contra los archivos de verdad."""
import os
import re
import unittest

from comun import hojas, parches, portal
from comun.sitio import Sitio
from pasos import cierre

import cambios
from cambios import modulos

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(cambios.CARPETA))
SITIO = Sitio(RAIZ_DEL_SITIO)
# Las páginas y las hojas que pintan los módulos de los tesoros.
LAS_SUYAS = ('tesoros.html', 'tesoros.html?hoja=prestamos', 'tesoros.html?hoja=botellas', 'tesoros.html?hoja=orquesta', 'album.html?hoja=resonancias',
             'expediciones.html?hoja=flota', 'duelo.html', 'subastas.html')
CON_LOS_TESOROS = ('expediciones.html', 'criatura.html', 'jardin.html')      # tienen otro quehacer y además los usan


def modulos_que_pide_el_portal() -> dict[str, list[str]]:
    """Lo que dice ``DE_LA_PAGINA`` en la fuente del portal: { tipo de página: [módulos] }, con las listas que se comparten."""
    fuente = portal.lee_el_modulo('tesoros/tesoros.js')
    compartidas = dict(re.findall(r'const ([A-Z_]+) = \[([^\]]*)\];', fuente))

    def modulos_de(lista: str) -> list[str]:
        for nombre in re.findall(r'\.\.\.([A-Z_]+)', lista):
            lista = lista.replace('...' + nombre, ', '.join("'%s'" % modulo for modulo in modulos_de(compartidas[nombre])))
        return re.findall(r"'(\w+)'", lista)

    tabla = re.search(r'const DE_LA_PAGINA = \{(.*?)\};', fuente, re.S).group(1)
    return {tipo: modulos_de(lista) for tipo, lista in re.findall(r'(\w+): \[([^\]]*)\]', tabla)}


def enlaces_de(texto: str) -> set[str]:
    """Las páginas a las que lleva un trozo de HTML, sin el ancla."""
    return {enlace.split('#')[0] for enlace in re.findall(r'href="([^"#][^"]*)"', texto)}


class LosModulos(unittest.TestCase):
    def setUp(self):
        self.archivos = set(modulos._los_modulos())
        self.pedidos = modulos_que_pide_el_portal()

    def test_van_la_base_y_la_hoja_de_estilos(self):
        self.assertLessEqual({'base.js', 'tesoros.css'}, self.archivos)

    def test_cada_modulo_que_pide_una_pagina_existe(self):
        self.assertTrue(self.pedidos)
        for tipo, nombres in self.pedidos.items():
            for nombre in nombres:
                self.assertIn(nombre + '.js', self.archivos, 'la página «%s» pide un módulo que no está' % tipo)

    def test_ningun_modulo_se_queda_sin_que_alguien_lo_pida(self):
        pedidos = {nombre + '.js' for nombres in self.pedidos.values() for nombre in nombres}
        self.assertEqual(self.archivos - pedidos, {'base.js', 'tesoros.css', 'duelo.css'})


class LasPaginas(unittest.TestCase):
    def test_cada_una_tiene_el_hueco_que_llena_su_modulo(self):
        pedidos = modulos_que_pide_el_portal()
        for direccion in LAS_SUYAS:
            with self.subTest(direccion):
                pagina = hojas.vista(SITIO, direccion)
                self.assertIn(pagina.pagina, pedidos)
                self.assertEqual(pagina.contenido.count('<div id="%s-dyn">' % pagina.pagina), 1)

    def test_traen_los_estilos_de_los_tesoros_y_el_catalogo_antes_del_portal(self):
        catalogo, portal_js = '<script src="%s"></script>' % SITIO.unico(modulos.PATRON_DEL_CATALOGO), '<script src="portal.js"></script>'
        for archivo in {direccion.split('?')[0] for direccion in LAS_SUYAS} | set(CON_LOS_TESOROS):
            with self.subTest(archivo):
                pagina = SITIO.lee(archivo)
                self.assertEqual(pagina.count('href="%s/tesoros.css"' % modulos.CARPETA_EN_EL_SITIO), 1)
                self.assertLess(pagina.index(catalogo), pagina.index(portal_js))

    def test_la_ayuda_dice_para_que_sirven_los_objetos_y_que_llena_el_medidor(self):
        ayuda = SITIO.lee('ayuda.html')
        self.assertEqual(ayuda.count('id="objetos-de-coleccion"'), 1)
        self.assertIn('la Escalada del Gran Árbol y las victorias repetidas del Duelo de tesoros. Lo ves', ayuda)

    def test_el_salon_dice_de_cuantas_cartas_es_el_mazo(self):
        """El texto se escribe a mano: si el mazo cambia de tamaño en cartas.js, tiene que cambiar con él."""
        mazo = int(re.search(r'const MAZO = (\d+)', modulos._los_modulos()['cartas.js']).group(1))
        self.assertEqual(mazo, 6)
        self.assertIn('Arma un mazo de seis', SITIO.lee('juegos.html'))


class ElCierre(unittest.TestCase):
    def setUp(self):
        self.de_la_version = cambios.dato('version')
        self.noticia = cambios.recurso('noticia.html')

    def test_cierra_la_26_9(self):
        self.assertEqual(self.de_la_version['version'], '26.9')

    def test_las_reglas_del_servidor_llevan_el_numero_de_la_version(self):
        self.assertTrue(os.path.isfile(os.path.join(RAIZ_DEL_SITIO, 'supabase', 'v%s-botellas.sql' % self.de_la_version['version'])))

    def test_la_copia_sin_conexion_guarda_los_modulos_y_las_paginas(self):
        copia = parches.lee_tabla(SITIO.lee('sw.js'), 'const MAN=')
        for archivo in {direccion.split('?')[0] for direccion in LAS_SUYAS} | set(SITIO.archivos(modulos.CARPETA_EN_EL_SITIO + '/*.js')):
            self.assertIn(archivo, copia)

    def test_la_noticia_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, self.de_la_version['version'], '2026-12-28', '09:30')
        self.assertIn('id="n26-9"', llena)
        self.assertIn('<time data-fecha="2026-12-28">2026-12-28</time> a las 09:30 HM', llena)
        self.assertIsNone(re.search(r'\{\w+\}', llena), 'quedó un hueco sin llenar')

    def test_la_noticia_cuenta_los_seis_usos_y_lleva_a_paginas_que_existen(self):
        for uso in ('La maleta de expedición', 'Los sueños de tu Mitpet', 'Cada objeto despierta en un lugar', 'Duelo de tesoros',
                    'Botellas al mar y cápsulas del tiempo', 'Objetos con historia'):
            self.assertIn('<b>%s.</b>' % uso, self.noticia)
        for enlace in enlaces_de(self.noticia):
            self.assertTrue(hojas.existe(SITIO, enlace), 'la noticia lleva a %s, que no existe' % enlace)

    def test_el_retrato_de_la_noticia_existe(self):
        retrato = re.search(r'--hoja:url\(([^)]+)\)', self.noticia).group(1)
        self.assertTrue(os.path.isfile(os.path.join(RAIZ_DEL_SITIO, retrato)), retrato)


if __name__ == '__main__':
    unittest.main()
