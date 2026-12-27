import re
import tempfile
import unittest

from comun import parches
from comun.sitio import Sitio
from pasos import cierre


def noticia(id_):
    return '<article class="noticia tema-isla" id="%s"><h3>%s</h3></article>' % (id_, id_)


PAGINA = '<main><div id="hoy"></div>' + noticia('n25-4') + noticia('n25-3') + noticia('n25-2') + '</main>'


class Noticia(unittest.TestCase):
    def test_la_nueva_queda_primera(self):
        html = cierre.pon_la_noticia(PAGINA, noticia('n25-5'))
        self.assertLess(html.index('id="n25-5"'), html.index('id="n25-4"'))
        self.assertTrue(html.startswith('<main><div id="hoy"></div><article'))

    def test_la_portada_conserva_solo_las_mas_nuevas(self):
        html = cierre.pon_la_noticia(PAGINA, noticia('n25-5'), 3)
        self.assertEqual(html.count('<article'), 3)
        self.assertNotIn('id="n25-2"', html)

    def test_correr_dos_veces_no_la_duplica(self):
        una_vez = cierre.pon_la_noticia(PAGINA, noticia('n25-5'), 3)
        self.assertEqual(cierre.pon_la_noticia(una_vez, noticia('n25-5'), 3), una_vez)

    def test_el_texto_de_la_noticia_se_puede_corregir(self):
        html = cierre.pon_la_noticia(PAGINA, noticia('n25-5'))
        corregida = noticia('n25-5').replace('<h3>n25-5</h3>', '<h3>Escudos</h3>')
        html = cierre.pon_la_noticia(html, corregida)
        self.assertEqual(html.count('id="n25-5"'), 1)
        self.assertIn('<h3>Escudos</h3>', html)


class Version(unittest.TestCase):
    PORTAL = (r'function aa(a,e){return De(["a191",a.species])}x.replace(/v2(?:4\.[0-9]|5\.[0123])/,"v25.4");'
              r'aa=function(a,e){var t=a.needs||{};return De(["a254",a.species,a.c1])}')

    @staticmethod
    def con_version_y_retratos(portal: str, version: str) -> str:
        return cierre.pon_la_clave_de_los_retratos(cierre.pon_la_version_en_el_pie(portal, version), version)

    def test_el_pie_y_la_clave_de_retratos_pasan_a_la_version_nueva(self):
        portal = self.con_version_y_retratos(self.PORTAL, '25.5')
        self.assertIn(r'5\.[01234])/,"v25.5")', portal)
        self.assertIn('return De(["a255",a.species,a.c1])', portal)
        self.assertIn('return De(["a191",a.species])', portal)          # la función antigua no se toca
        self.assertEqual(self.con_version_y_retratos(portal, '25.5'), portal)

    def test_una_version_sin_dibujos_nuevos_cambia_el_pie_y_conserva_los_retratos_guardados(self):
        portal = cierre.pon_la_version_en_el_pie(self.PORTAL, '25.5')
        self.assertIn(r'5\.[01234])/,"v25.5")', portal)
        self.assertIn('return De(["a254",a.species,a.c1])', portal)
        self.assertEqual(cierre.pon_la_version_en_el_pie(portal, '25.5'), portal)

    def test_la_noticia_lleva_el_identificador_de_su_version(self):
        plantilla = '\n<article id="{id}"><time data-fecha="{fecha}">{fecha}</time> a las {hora}</article>\n'
        self.assertEqual(cierre.llena_la_noticia(plantilla, '25.6', '2026-12-25', '15:00'),
                         '<article id="n25-6"><time data-fecha="2026-12-25">2026-12-25</time> a las 15:00</article>')

    def test_al_pasar_a_la_26_el_pie_sigue_reconociendo_todas_las_25(self):
        portal = cierre.pon_la_version_en_el_pie(self.PORTAL, '26.0')
        self.assertIn(r'x.replace(/v2(?:4\.[0-9]|5\.[0123456789])/,"v26.0");', portal)
        self.assertEqual(cierre.pon_la_version_en_el_pie(portal, '26.0'), portal)

    def test_cada_version_reconoce_a_las_anteriores_de_su_decena_y_de_las_pasadas(self):
        portal = cierre.pon_la_version_en_el_pie(cierre.pon_la_version_en_el_pie(self.PORTAL, '26.0'), '26.1')
        self.assertIn(r'x.replace(/v2(?:4\.[0-9]|5\.[0123456789]|6\.[0])/,"v26.1");', portal)
        portal = cierre.pon_la_version_en_el_pie(portal, '27.3')
        self.assertIn(r'x.replace(/v2(?:4\.[0-9]|5\.[0123456789]|6\.[0123456789]|7\.[012])/,"v27.3");', portal)
        self.assertEqual(cierre.pon_la_version_en_el_pie(portal, '27.3'), portal)

    def test_el_patron_que_queda_en_el_portal_reconoce_las_versiones_anteriores_y_no_la_nueva(self):
        portal = cierre.pon_la_version_en_el_pie(self.PORTAL, '26.1')
        del_portal = re.compile(re.search(r'x\.replace\(/(.+?)/,', portal).group(1))
        for anterior in ('v24.7', 'v25.0', 'v25.9', 'v26.0'):
            self.assertTrue(del_portal.fullmatch(anterior), anterior)
        self.assertIsNone(del_portal.fullmatch('v26.1'))

    def test_una_version_que_el_pie_no_reconoce_es_un_error(self):
        for fuera_del_pie in ('24.9', '25.0', '30.0', '26.10'):
            with self.assertRaises(ValueError, msg=fuera_del_pie):
                cierre.pon_la_version_en_el_pie(self.PORTAL, fuera_del_pie)

    def test_falla_si_el_portal_no_trae_el_pie(self):
        with self.assertRaises(parches.ParcheNoAplica):
            cierre.pon_la_version_en_el_pie('nada', '25.5')


class LaMasAlta(unittest.TestCase):
    """El número que ve la gente nunca baja, aunque una versión se publique después de otra mayor."""

    def dice(self, ya_dice: str | None, se_cierra: str) -> str:
        with tempfile.TemporaryDirectory() as carpeta:
            sitio = Sitio(carpeta)
            if ya_dice:
                sitio.escribe('version.json', '{"version": "%s", "huella": "x"}' % ya_dice)
            return cierre.la_mas_alta(sitio, se_cierra)

    def test_sube_si_la_que_se_cierra_es_mayor_y_se_queda_si_es_menor(self):
        self.assertEqual(self.dice('27.3', '27.5'), '27.5')
        self.assertEqual(self.dice('27.5', '27.4'), '27.5')
        self.assertEqual(self.dice('27.9', '28.0'), '28.0')

    def test_un_sitio_sin_version_dice_la_que_se_cierra(self):
        self.assertEqual(self.dice(None, '27.4'), '27.4')


class LosRevisores(unittest.TestCase):
    """Ninguna versión se cierra si un revisor (REVISORES: coherencia y voz) encuentra algo mal."""

    def setUp(self):
        carpeta = tempfile.TemporaryDirectory()
        self.addCleanup(carpeta.cleanup)
        self.sitio = Sitio(carpeta.name)
        self.sitio.escribe('noticias.html', PAGINA)

    def revisor(self, nombre: str, guion: str) -> list[str]:
        self.sitio.escribe(nombre, guion)
        return [self.sitio.ruta(nombre)]

    def test_con_una_falla_no_se_cierra_ni_se_escribe_nada(self):
        with self.assertRaises(cierre.NoSePuedeCerrar):                       # un sitio sin tiendas ni catálogo no puede pasar
            cierre.cierra(self.sitio, {'version': '27.2', 'noticias_en_la_portada': 3, 'al_manifiesto': []}, noticia('n27-2'), retratos_nuevos=False)
        self.assertEqual(self.sitio.lee('noticias.html'), PAGINA)

    def test_lo_que_encuentra_cada_uno_se_lee_en_el_error(self):
        dibujos = self.revisor('dibujos.py', 'print("✗ dibujo · Farol: no tiene dibujo")\nraise SystemExit("1 falla")')
        voz = self.revisor('voz.py', 'raise SystemExit("✗ portada: dice «aparato»")')
        with self.assertRaisesRegex(cierre.NoSePuedeCerrar, '(?s)Farol: no tiene dibujo.*1 falla.*dice «aparato»'):
            cierre.pasa_por_los_revisores(self.sitio, '', [dibujos, voz])

    def test_revisan_tambien_la_noticia_que_va_a_entrar(self):
        lee_la_noticia = self.revisor('voz.py', 'import sys\nraise SystemExit(1 if "criatura" in sys.stdin.read() else 0)')
        cierre.pasa_por_los_revisores(self.sitio, 'Tu Mitpet estrena casa', [lee_la_noticia])
        with self.assertRaises(cierre.NoSePuedeCerrar):
            cierre.pasa_por_los_revisores(self.sitio, 'Tu criatura estrena casa', [lee_la_noticia])

    def test_si_todo_esta_en_su_lugar_sigue(self):
        cierre.pasa_por_los_revisores(self.sitio, '', [self.revisor('conforme.py', '')])


if __name__ == '__main__':
    unittest.main()
