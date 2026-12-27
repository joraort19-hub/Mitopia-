"""Los pasos sobre textos de muestra, y lo que el sitio ya cambiado no puede volver a tener."""
import os
import re
import unittest

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, dato, recurso, temas

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
CLAVES = re.findall(r'^    \["([a-z]+)", "', recurso('temas.pref.js'), re.M)
PRINCIPAL = re.search(r'var PRINCIPAL = "([a-z]+)";', recurso('temas.pref.js')).group(1)


def lo_de_antes(cambios: tuple[parches.Cambio, ...]) -> str:
    """El texto que cada cambio exacto espera encontrar, uno por renglón."""
    return '\n'.join(viejo for _, viejo, _ in cambios)


class Pasos(unittest.TestCase):
    PREF = '/* antes */\n/* v23.0 · tema del portal antes de dibujar */\n(function(){try{x}catch(e){y}})();\n/* lugares */\nz\n'
    PORTAL = ('var PIELES=[["principal","Principal","x"]];\nvar HT=1;\n'
              + lo_de_antes(temas.CAMBIOS_EN_EL_PORTAL))

    def test_cada_cambio_se_puede_correr_dos_veces(self):
        for archivo, cambia, texto in (('pref.js', temas.cambia_pref, self.PREF), ('portal.js', temas.cambia_portal, self.PORTAL),
                                       ('pieles.css', temas.cambia_pieles, 'a{}\nhtml[data-piel=principal]{--p-r:7;\n --p-b1:#fff}\nb{}\n')):
            with self.subTest(archivo):
                una_vez = cambia(texto)
                self.assertNotEqual(una_vez, texto)
                self.assertEqual(cambia(una_vez), una_vez)
                self.assertNotIn(temas.RETIRADO + '"', una_vez.replace('.principal', ''))

    def test_en_pref_se_quita_lo_de_antes_y_nada_mas(self):
        nuevo = temas.cambia_pref(self.PREF)
        self.assertTrue(nuevo.startswith('/* antes */\n/* temas */\n'))
        self.assertTrue(nuevo.endswith('/* fin temas */\n/* lugares */\nz\n'))
        self.assertNotIn('v23.0', nuevo)

    def test_de_la_hoja_solo_salen_los_colores_del_retirado(self):
        self.assertEqual(temas.cambia_pieles('a{}\nhtml[data-piel=principal]{--p-r:7}\nb{}\n'), 'a{}\nb{}\n')

    def test_si_falta_el_texto_de_partida_dice_que_cambio_fue(self):
        for cambios in (temas.CAMBIOS_EN_EL_PORTAL, temas.CAMBIOS_EN_EL_MANDO):
            with self.assertRaisesRegex(parches.ParcheNoAplica, re.escape(cambios[0][0])):
                parches.aplica_cambios('otra cosa', cambios)


class EnElSitio(unittest.TestCase):
    """Cada tema de la lista está completo, y del retirado no queda nada que algo pueda pedir."""

    def test_cada_tema_tiene_sus_colores(self):
        hoja = SITIO.lee('pieles.css')
        for clave in CLAVES:
            with self.subTest(clave):
                self.assertIn('html[data-piel=%s]' % clave, hoja)

    def test_cada_dibujo_que_pide_la_hoja_existe(self):
        for dibujo in re.findall(r'url\((img/[^)]+)\)', SITIO.lee('pieles.css')):
            with self.subTest(dibujo):
                self.assertTrue(SITIO.existe(dibujo))

    def test_cada_tema_tiene_su_vista_en_el_selector(self):
        for clave in CLAVES:
            if clave != 'clasico':                    # su vista es el mapa de Mitopía Central, puesto en pieles.css
                for vista in ('img/pieles/vista-%s.webp', 'img/pieles/vista-%s-2x.webp'):
                    self.assertTrue(SITIO.existe(vista % clave), vista % clave)

    def test_no_queda_nada_del_retirado(self):
        self.assertNotIn(temas.RETIRADO, CLAVES)
        self.assertEqual(SITIO.archivos('img/pieles/*%s*' % temas.RETIRADO), [])
        self.assertNotIn('data-piel=' + temas.RETIRADO, SITIO.lee('pieles.css'))
        for archivo in ('pref.js', 'portal.js', 'mando-nube.js', 'sw.js'):
            with self.subTest(archivo):
                self.assertEqual(re.findall(r'["\']%s["\']|pieles/(?:vista-)?%s' % ((temas.RETIRADO,) * 2), SITIO.lee(archivo)), [])

    def test_la_copia_sin_conexion_lleva_el_estandarte_del_principal(self):
        manifiesto = parches.lee_tabla(SITIO.lee('sw.js'), 'const MAN=')
        self.assertEqual(dato('version')['al_manifiesto'], ['img/pieles/%s-*.webp' % PRINCIPAL])
        self.assertEqual([dibujo for dibujo in SITIO.archivos('img/pieles/%s-*.webp' % PRINCIPAL) if dibujo not in manifiesto], [])


if __name__ == '__main__':
    unittest.main()
