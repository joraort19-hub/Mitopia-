"""Los pasos sobre textos de muestra, y lo que el sitio ya cambiado no puede volver a perder.

Cada paso debe poderse correr dos veces sin duplicar nada y, si el sitio ya no trae el texto de partida, fallar diciendo
qué cambio no encontró su lugar.
"""
import json
import os
import re
import unittest

from comun import parches
from comun.sitio import Sitio

from cambios import ANCLA_EN_EL_PORTAL, CARPETA, avisos, dato, errores_mundo, errores_paginas, errores_portal, recurso

RAIZ = os.path.dirname(os.path.dirname(CARPETA))
SITIO = Sitio(RAIZ)
ESTADOS = ('cuenta', 'espera', 'falla', 'perdida', 'sin-senal')


def lo_de_antes(cambios: tuple[parches.Cambio, ...]) -> str:
    """El texto que cada cambio exacto espera encontrar, uno por renglón."""
    return '\n'.join(viejo for _, viejo, _ in cambios)


class CambiosExactos(unittest.TestCase):
    """Los cambios de cada archivo: caen donde se esperaba, dos veces dejan lo mismo y, si falta el texto, se dice cuál."""
    TABLAS = {
        'en-linea.js (avisos)': avisos.CAMBIOS_EN_LINEA,
        'mando-nube.js (avisos)': avisos.CAMBIOS_EN_EL_MANDO,
        'tesoros/maleta.js': avisos.CAMBIOS_EN_LA_MALETA,
        'tesoros/resonancias.js': avisos.CAMBIOS_EN_RESONANCIAS,
        'jugadores.js': errores_mundo.CAMBIOS_EN_JUGADORES,
        'plaza.js': errores_mundo.CAMBIOS_EN_LA_PLAZA,
        'reglamento.js': errores_mundo.CAMBIOS_EN_EL_REGLAMENTO,
        'mando-nube.js (errores)': errores_mundo.CAMBIOS_EN_EL_MANDO,
    }

    def test_se_pueden_correr_dos_veces(self):
        for archivo, cambios in self.TABLAS.items():
            with self.subTest(archivo):
                una_vez = parches.aplica_cambios(lo_de_antes(cambios), cambios)
                self.assertEqual(parches.aplica_cambios(una_vez, cambios), una_vez)
                for _, _, nuevo in cambios:
                    self.assertIn(nuevo, una_vez)

    def test_si_falta_el_texto_de_partida_dice_que_cambio_fue(self):
        for archivo, cambios in self.TABLAS.items():
            with self.subTest(archivo), self.assertRaisesRegex(parches.ParcheNoAplica, re.escape(cambios[0][0])):
                parches.aplica_cambios('otra cosa', cambios)


class Paginas(unittest.TestCase):
    def test_las_que_decian_cargando_se_reconocen_solas(self):
        class SitioDeMuestra:
            PAGINAS = {'torneo.html': '<div>%s</div>' % errores_paginas.CARGANDO, 'mapa.html': '<h1>Mapa</h1>',
                       'clubes.html': '<div>%s</div>' % errores_paginas.HUECO}

            def archivos(self, _patron):
                return sorted(self.PAGINAS)

            def lee(self, pagina):
                return self.PAGINAS[pagina]
        self.assertEqual(errores_paginas.que_se_dibujan_solas(SitioDeMuestra()), ['clubes.html', 'torneo.html'])

    def test_lo_esencial_sin_conexion_no_se_repite(self):
        trabajador = 'const ESENCIAL=["index.html","sin-conexion.html"];\n'
        una_vez = errores_paginas.cambia_lo_esencial(trabajador)
        self.assertEqual(una_vez.count('sin-conexion.html'), 1)
        self.assertEqual(errores_paginas.cambia_lo_esencial(una_vez), una_vez)

    def test_pref_cambia_la_espera_de_antes_por_la_nueva(self):
        pref = errores_paginas.ESPERA_DE_ANTES + errores_paginas.ANTES_DE_LAS_PREFERENCIAS + ' … */\n'
        una_vez = errores_paginas.cambia_pref(pref)
        self.assertNotIn(errores_paginas.ESPERA_DE_ANTES, una_vez)
        self.assertEqual(una_vez.count('window.MITOPIA_ESTADO = '), 1)
        self.assertEqual(errores_paginas.cambia_pref(una_vez), una_vez)

    def test_si_aparecen_mas_paginas_que_piden_cuenta_se_avisa(self):
        una = 'e.innerHTML=\'<p><a href="entrar.html">Entra</a> para volar.</p>\';return}'
        portal = errores_portal.PIDE_ENTRAR * 3 + una + ANCLA_EN_EL_PORTAL
        with self.assertRaises(parches.ParcheNoAplica):
            errores_portal.cambia_el_portal(portal)


class ElSitioYaCambiado(unittest.TestCase):
    """Lo que otra versión podría deshacer sin darse cuenta. Se lee el sitio de este repositorio."""

    def test_correr_los_pasos_otra_vez_no_cambia_nada(self):
        for archivo, paso in {
            'portal.js': lambda texto: errores_portal.cambia_el_portal(avisos.cambia_el_portal(texto)),
            'en-linea.js': lambda texto: parches.aplica_cambios(avisos.cambia_en_linea(texto), errores_mundo.CAMBIOS_EN_LA_CONEXION),
            'en-linea.css': avisos.cambia_la_hoja_en_linea,
            'pref.js': errores_paginas.cambia_pref,
            'sw.js': errores_paginas.cambia_lo_esencial,
        }.items():
            with self.subTest(archivo):
                texto = SITIO.lee(archivo)
                self.assertTrue(paso(texto) == texto, 'el paso todavía cambia %s' % archivo)

    def test_ninguna_pagina_se_queda_en_cargando(self):
        for pagina in SITIO.archivos('*.html'):
            self.assertFalse(errores_paginas.CARGANDO in SITIO.lee(pagina), pagina)

    def test_cada_estado_tiene_su_dibujo_y_su_original(self):
        self.assertEqual(tuple(SITIO.archivos('img/estados/*')), tuple('img/estados/%s.webp' % estado for estado in ESTADOS))
        for estado in ESTADOS:
            self.assertTrue(os.path.exists(os.path.join(CARPETA, 'dibujos', estado + '.svg')), estado)

    def test_los_dibujos_y_los_juegos_entran_a_la_copia_sin_conexion(self):
        manifiesto = parches.lee_tabla(SITIO.lee('sw.js'), 'const MAN=')
        deben_entrar = [archivo for patron in dato('version')['al_manifiesto'] for archivo in SITIO.archivos(patron)]
        self.assertEqual([archivo for archivo in deben_entrar if archivo not in manifiesto], [])
        self.assertEqual([archivo for archivo in manifiesto if not SITIO.existe(archivo)], [])

    def test_lo_que_se_guarda_en_la_primera_visita_existe(self):
        esencial = parches.lee_tabla(SITIO.lee('sw.js'), 'const ESENCIAL=')
        for archivo in errores_paginas.DESDE_LA_PRIMERA_VISITA:
            self.assertIn(archivo, esencial)
            self.assertTrue(SITIO.existe(archivo), archivo)

    def test_nada_flota_por_su_cuenta(self):
        for hoja in ('en-linea.css', 'pieles.css', SITIO.unico('portal.*.css')):
            avisos.revisa_que_no_queden(SITIO.lee(hoja))


class Noticia(unittest.TestCase):
    def test_se_llena_con_su_version_y_su_fecha(self):
        from pasos import cierre
        noticia = cierre.llena_la_noticia(recurso('noticia.html'), '27.4', '2026-12-27', '12:00')
        self.assertIn('id="n27-4"', noticia)
        self.assertNotRegex(noticia, r'\{\w+\}')

    def test_la_version_publicada_es_esta_o_una_posterior(self):
        publicada = json.loads(SITIO.lee('version.json'))['version']
        self.assertGreaterEqual(tuple(map(int, publicada.split('.'))), tuple(map(int, dato('version')['version'].split('.'))))


if __name__ == '__main__':
    unittest.main()
