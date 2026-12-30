"""Los pasos juntos: se pueden repetir, dejan el sitio como está en el repositorio y lo que arreglan queda arreglado."""
import argparse
import re
import subprocess
import unittest
from unittest import mock

from PIL import Image

from comun import parches
from pasos import cierre as cierre_de_todas, heraldo, mapa_del_sitio

from cambios import cierre, dato, fallas, letrero, sitio as paso_sitio
from cambios.revisa import APARTE
from cambios.textos import DEL_SITIO

from pruebas.copia_del_sitio import ConLosPasos

ENLACE = re.compile(r'href=\\?"([\w-]+\.html)(?:\?[^"#\\]*)?(?:#([\w-]+))?\\?"')


class LosPasos(ConLosPasos):
    def test_el_sitio_ya_los_tiene_puestos_y_correrlos_otra_vez_no_cambia_nada(self):
        self.assertEqual(self.distintos(), [], 'alguien cambió un archivo a mano, o falta correr un paso')

    def test_todo_el_javascript_se_puede_leer(self):
        for archivo in sorted({archivo for patron in DEL_SITIO if patron.endswith('.js') for archivo in self.sitio.archivos(patron)} - set(APARTE)):
            with self.subTest(archivo):
                revision = subprocess.run(['node', '--check', self.sitio.ruta(archivo)], capture_output=True, text=True)
                self.assertEqual(revision.returncode, 0, revision.stderr[:400])

    def test_ningun_enlace_lleva_a_una_pagina_que_no_existe(self):
        for archivo in [*self.sitio.archivos('*.html'), 'portal.js', self.sitio.unico('marco.*.js')]:
            for destino, _ in set(ENLACE.findall(self.sitio.lee(archivo))):
                self.assertTrue(self.sitio.existe(destino), '%s enlaza a %s' % (archivo, destino))

    def test_los_enlaces_a_una_parte_de_otra_pagina_la_encuentran(self):
        lo_que_se_pinta = ''.join(self.sitio.lee(guion) for guion in ('portal.js', *self.sitio.archivos('secretos/*.js'), *self.sitio.archivos('tesoros/*.js')))
        for archivo in self.sitio.archivos('*.html'):
            for destino, ancla in set(ENLACE.findall(self.sitio.lee(archivo))):
                if ancla and not destino.startswith(('noticias', 'heraldo')):       # esas las reparte heraldo-archivo.js
                    self.assertTrue(re.search(r'\bid ?= ?\\?["\']?%s\b' % re.escape(ancla), self.sitio.lee(destino) + lo_que_se_pinta),
                                    '%s lleva a %s#%s' % (archivo, destino, ancla))


class ElMapaDelSitio(ConLosPasos):
    def test_en_los_temas_estan_todas_y_cada_una_una_sola_vez(self):
        mapa = self.sitio.lee(mapa_del_sitio.PAGINA)
        cuerpo = mapa[mapa.index('Todas las páginas de Mitopía ('):mapa.index('</main>')]
        temas = re.sub('<!--lugares-de-las-tierras-->.*<!--/lugares-de-las-tierras-->', '', cuerpo, flags=re.S)      # esos repiten los letreros de cada mapa
        self.assertEqual(sorted(re.findall('<li><a href="([^"]+)">', temas)), sorted(mapa_del_sitio.las_que_se_visitan(self.sitio)))

    def test_los_juegos_del_menu_se_llaman_como_su_pagina(self):
        marco = self.sitio.lee(self.sitio.unico('marco.*.js'))
        juegos = dict(re.findall(r'<a href=\\"(juego-\w+\.html)\\"><i class=\\"ic ic-control\\" aria-hidden=\\"true\\"></i>([^<]*)</a>', marco))
        self.assertEqual(set(juegos), set(self.sitio.archivos('juego-*.html')))
        for archivo, nombre in juegos.items():
            self.assertEqual(nombre, mapa_del_sitio.nombre_de(self.sitio, archivo))

    def test_sin_el_vecino_no_adivina_donde_va_un_juego(self):
        with self.assertRaises(parches.ParcheNoAplica):
            paso_sitio.con_los_juegos('<nav></nav>', lambda archivo: 'Dunas')


class LasFallas(ConLosPasos):
    def test_la_enciclopedia_cuenta_sus_fichas(self):
        ficha = '<a class="mp245" data-tipo="%s">'
        pagina = ('Las <b>43 Mitpets</b> de Mitopía. <button type="button" class="chico" data-f="magico">Mágicos (20)</button>'
                  + ficha % 'magico' + ficha % 'real')
        self.assertIn('Los <b>2 Mitpets</b> de Mitopía. <button type="button" class="chico" data-f="magico">Mágicos (1)</button>',
                      fallas.con_la_cuenta_de_fichas(pagina))
        with self.assertRaises(parches.ParcheNoAplica):
            fallas.con_la_cuenta_de_fichas(ficha % 'real')

    def test_la_guia_de_estilo_ensena_como_se_habla_antes_de_como_se_ve(self):
        pagina = self.sitio.lee('estilo.html')
        self.assertEqual(pagina.count('id="como-habla"'), 1)
        self.assertLess(pagina.index('id="como-habla"'), pagina.index('Paleta maestra'))
        self.assertNotIn('<span title=', pagina)

    def test_cada_rareza_se_llama_igual_en_la_tarjeta_y_en_la_mochila(self):
        del_portal = self.sitio.lee('portal.js')
        self.assertNotIn('"Común"', del_portal)
        self.assertIn('["Normal","Poco común","Raro","Muy raro","Legendario"]', del_portal)


class ElLetrero(unittest.TestCase):
    def test_encuadra_igual_que_como_se_recorto_el_mapa(self):
        self.assertEqual(letrero.encuadre(1360, 765), (0, 0.5))
        parado = letrero.encuadre(1080, 1920)
        x, _ = parado.punto(letrero.ANCHO_DEL_MAPA / 2, 0)
        self.assertAlmostEqual(x, 540)

    def test_cambia_solo_el_letrero(self):
        import numpy as np
        from pruebas.copia_del_sitio import RAIZ_DEL_SITIO
        papel = Image.new('RGB', (1360, 765), (240, 220, 180))
        antes, ahora = np.asarray(papel), np.asarray(letrero.rotulada(papel, '%s/%s' % (RAIZ_DEL_SITIO, letrero.FUENTE)))
        filas, columnas = np.nonzero((antes != ahora).any(axis=2))
        medio, alto = 1366.5 / 2, 961 / 2
        self.assertTrue(abs(columnas - medio).max() <= 326 / 4 + 1 and abs(filas - alto).max() <= 50 / 4 + 1)


class YaCerrada(ConLosPasos):
    FECHA = '2099-12-28'      # muy adelante: noticias.html solo guarda completas las seis más nuevas, y esta tiene que quedar entre ellas

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        with mock.patch.object(cierre_de_todas, 'pasa_por_los_revisores') as revisores:     # la copia no trae los dibujos que miran
            cierre.ejecuta(argparse.Namespace(sitio=cls.raiz, fecha=cls.FECHA, hora='14:05'))
        cls.noticia_revisada = revisores.call_args.args[1]

    def test_la_noticia_queda_con_su_fecha_dicha_en_todas_partes(self):
        id_ = 'n' + dato('version')['version'].replace('.', '-')
        for archivo in ('index.html', heraldo.NOTICIAS, heraldo.archivo_del_mes(self.FECHA[:7])):
            self.assertEqual(self.sitio.lee(archivo).count('id="%s"' % id_), 1, archivo)
        self.assertIn('28 de diciembre, 2:05\u00a0p.\u00a0m.</time>', self.sitio.lee('index.html'))
        self.assertIn('id="%s"' % id_, self.noticia_revisada)

    def test_el_mapa_del_sitio_sigue_completo_y_la_version_es_la_nueva(self):
        self.assertEqual(self.sitio.lee(mapa_del_sitio.PAGINA).count('<a href="heraldo-2026-12.html">'), 1)
        # Sobre un sitio de una versión posterior, cerrar esta no baja su número.
        queda = cierre_de_todas.la_mas_alta(self.sitio, dato('version')['version'])
        self.assertIn('"version": "%s"' % queda, self.sitio.lee('version.json'))


if __name__ == '__main__':
    unittest.main()
