"""El paso «quita» sobre textos de muestra, y lo que el sitio ya cambiado no puede volver a tener."""
import os
import re
import unittest

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, RETIRADAS, SUCESORA, dato, quita

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
NOMBRES = '|'.join([*RETIRADAS, *(datos['nombre'] for datos in RETIRADAS.values())])
RASTRO = re.compile(r'(?<![^\W_])(?:%s)(?![^\W_])' % NOMBRES, re.I)
# Lo único que queda: la tabla que dice en qué especie se convierte un Mitpet guardado (con comillas en los JSON o sin ellas).
EQUIVALENCIA = re.compile(r'"?(?:%s)"?:"(?:%s)"' % ('|'.join(SUCESORA), '|'.join(SUCESORA.values())))
TEXTOS = ('*.html', '*.js', '*.css', '*.json', '*.txt', '*.md', 'juegos3d/**/*.*', 'motor/**/*.*', 'secretos/**/*.*', 'tesoros/**/*.*',
          'lib/**/*.*', 'img/**/*.svg')


def especies_del_sitio() -> dict:
    return parches.lee_tabla(SITIO.lee(SITIO.unico('datos.[0-9a-f]*.js')), '"esp":')


class LasTablas(unittest.TestCase):
    def test_las_medidas_de_las_retiradas_salen_tambien_con_pincel(self):
        tabla = {'pelusi': 1, 'pelusi|brujas': 2, **{vieja: 0 for vieja in SUCESORA}, **{vieja + '|faraon': 0 for vieja in SUCESORA}}
        quita.sin_retiradas(tabla)
        self.assertEqual(tabla, {'pelusi': 1, 'pelusi|brujas': 2})

    def test_quien_llegaba_a_una_retirada_llega_a_su_sucesora(self):
        tabla = {'conejo': 'pelusa', 'panda': 'brotin', 'gato': 'pelusi'}
        quita.equivalencias(tabla)
        self.assertEqual(tabla, {'conejo': 'chispita', 'panda': 'rulito', 'gato': 'pelusi', **SUCESORA})

    def test_en_una_lista_nadie_se_repite(self):
        self.assertEqual(quita.con_sucesoras(['chispita', 'pelusa', 'rino', 'zen']), ['chispita', 'jabato', 'zen'])


class LosTextos(unittest.TestCase):
    PORTAL = '\n'.join(viejo for _, viejo, _ in quita.CAMBIOS_EN_EL_PORTAL)
    ENLACE = '<a href="especies.html#%s">%s</a>'

    def test_el_portal_se_puede_cambiar_dos_veces(self):
        una_vez = quita.cambia_portal(self.PORTAL)
        self.assertEqual(quita.cambia_portal(una_vez), una_vez)
        self.assertNotRegex(EQUIVALENCIA.sub('', una_vez), RASTRO)

    def test_la_frase_de_talentos_se_vuelve_a_armar(self):
        kipo, peco, rino, ruge = (self.ENLACE % par for par in (('kipo', 'Kipo'), ('peco', 'Peco'), ('rino', 'Rino'), ('ruge', 'Ruge')))
        pagina = '<p>Nacen con este talento: %s.</p>'
        for antes, ahora in (('%s, %s y %s' % (kipo, peco, rino), '%s y %s' % (kipo, peco)), ('%s, %s y %s' % (kipo, rino, ruge), '%s y %s' % (kipo, ruge)),
                             ('%s y %s' % (rino, ruge), ruge)):
            with self.subTest(ahora):
                self.assertEqual(quita.cambia_los_talentos_de_un_juego(pagina % antes), pagina % ahora)

    def test_las_menciones_cambian_y_pelusi_se_queda(self):
        self.assertEqual(quita.cambia_las_menciones('<i style="url(img/criaturas/m-pelusa.webp)" aria-label="Pelusa"></i> Pelusa Hada y Pelusi, img/especies/pelusi.webp'),
                         '<i style="url(img/criaturas/m-chispita.webp)" aria-label="Chispita"></i> Pompón Dulce y Pelusi, img/especies/pelusi.webp')


class EnElSitio(unittest.TestCase):
    def test_no_queda_rastro_en_ningun_texto(self):
        for archivo in sorted({archivo for patron in TEXTOS for archivo in SITIO.archivos(patron)}):
            if os.path.splitext(archivo)[1] in ('.wasm', '.webp', '.png', '.woff2'):
                continue
            hallado = RASTRO.search(EQUIVALENCIA.sub('', SITIO.lee(archivo)))
            self.assertIsNone(hallado, '%s: %s' % (archivo, hallado and hallado.group()))

    def test_no_queda_ningun_archivo_suyo(self):
        self.assertEqual([archivo for archivo in SITIO.archivos('img/**/*.*') + SITIO.archivos('motor/**/*.*') if RASTRO.search(archivo)], [])

    def test_quedan_34_y_las_mismas_en_todas_partes(self):
        especies = set(especies_del_sitio())
        self.assertEqual(len(especies), 34)
        self.assertFalse(especies & set(SUCESORA))
        self.assertTrue(set(SUCESORA.values()) <= especies)
        self.assertEqual(set(re.findall(r'data-esp="(\w+)"', SITIO.lee('adoptar.html'))), especies)
        enciclopedia = SITIO.lee('especies.html')
        self.assertEqual(set(re.findall(r'class="mp245" id="(\w+)"', enciclopedia)), especies)
        self.assertEqual(re.findall(r'(\d+) Mitpets</', enciclopedia), ['34', '34'])
        self.assertEqual(sum(map(int, re.findall(r'data-f="\w+"[^>]*>[^<(]*\((\d+)\)', enciclopedia))), 34)
        self.assertEqual(set(parches.lee_tabla(SITIO.lee(SITIO.unico('datos.[0-9a-f]*.js')), '"dias":')), especies)

    def test_todo_id_viejo_lleva_a_una_especie_que_existe(self):
        especies = set(especies_del_sitio())
        tablas = [(SITIO.unico('datos.[0-9a-f]*.js'), quita.EQUIVALENCIAS_DE_DATOS), *((motor, quita.EQUIVALENCIAS_DEL_MOTOR) for motor in quita.MOTORES)]
        for archivo, marca in tablas:
            with self.subTest(archivo):
                equivalencias = parches.lee_tabla(SITIO.lee(archivo), marca)
                self.assertEqual({vieja: equivalencias[vieja] for vieja in SUCESORA}, SUCESORA)
                self.assertEqual(set(equivalencias.values()) - especies, set())

    def test_cada_especie_que_queda_conserva_sus_dibujos(self):
        for especie in especies_del_sitio():
            for dibujo in ('img/especies/%s.webp', 'img/especies/%s.svg', 'img/especies/%s-ojos.webp', 'img/criaturas/m-%s.webp',
                           'img/criaturas/b-%s.webp', 'img/colorear/%s.svg'):
                self.assertTrue(SITIO.existe(dibujo % especie), dibujo % especie)

    def test_nadie_pide_un_dibujo_que_ya_no_esta(self):
        for archivo in [archivo for patron in ('*.html', '*.js', '*.css') for archivo in SITIO.archivos(patron)]:
            for dibujo in set(re.findall(r'(?<![\w/.-])img/[\w./-]+\.(?:webp|avif|png|svg|jpg)', SITIO.lee(archivo))):
                self.assertTrue(SITIO.existe(dibujo), '%s pide %s' % (archivo, dibujo))

    def test_en_las_filas_van_cinco_especies_de_hoy_sin_repetirse(self):
        especies = set(especies_del_sitio())
        for tema, criaturas in dato('filas').items():
            with self.subTest(tema):
                self.assertTrue(SITIO.existe('img/criaturas/e-%s.webp' % tema))
                self.assertEqual(len(set(criaturas)), 5)
                self.assertEqual(set(criaturas) - especies, set())

    def test_la_copia_sin_conexion_trae_los_juegos_nuevos_y_nada_que_ya_no_este(self):
        manifiesto = parches.lee_tabla(SITIO.lee('sw.js'), 'const MAN=')
        self.assertEqual([juego for juego in SITIO.archivos('juegos3d/*') if juego not in manifiesto], [])
        self.assertEqual([archivo for archivo in manifiesto if not SITIO.existe(archivo)], [])


if __name__ == '__main__':
    unittest.main()
