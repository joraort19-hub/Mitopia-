"""El paso `paisaje` sobre un portal y una hoja de muestra, y sobre los del sitio."""
import os
import unittest

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, paisaje

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))

# Un portal como el de la v26.4, con lo justo: el bloque de la música, los dos ambientes de antes y todo lo que los nombra.
AMBIENTE_SIN_BOTON = paisaje.AMBIENTE_SIN_BOTON[0] + ';return""},amb:function(){' + paisaje.AMBIENTE_SIN_BOTON[1]
PORTAL = ''.join((
    'function azar(a){return a[0]}',
    'var Ye={', AMBIENTE_SIN_BOTON, 'nota:function(){return 1}};',
    'var TI={isla:{c:"#7ed957",snd:"bosque"},aurora:{c:"#bfe9ff",snd:"viento"}};\n',
    paisaje.AMBIENTE_DE_LOS_MAPAS[0], 'var AMB={on:!1};function botonAmbiente(){return AMB.on}\n', paisaje.AMBIENTE_DE_LOS_MAPAS[1], '\n',
    ''.join(antes + '\n' for _, antes, _ in paisaje.CAMBIOS_EN_EL_PORTAL),
    '/* paisaje263 */\nfunction $paisaje(){return "solo la musica"}\n/* fin paisaje263 */\n',
    paisaje.ARRANQUE_DE_ANTES, paisaje.ANCLA_EN_EL_PORTAL, 'ico:K};',
))
DE_ANTES = ('AMB.on', 'AMB=', 'botonAmbiente', 'Ye.amb', 'a.amb()', 'snd:', 'bajo-mapa256', 'paisaje263')
HOJA = '.migas{display:flex}\n' + ''.join(paisaje.ESTILOS_DE_ANTES) + '/* paisaje263 */\n.musica263{color:red}\n/* fin paisaje263 */\n.pie{color:blue}\n'


class ElPortal(unittest.TestCase):
    def setUp(self):
        self.cambiado = paisaje.cambia_el_portal(PORTAL)

    def test_los_dos_bloques_quedan_antes_del_arranque_y_dicen_de_donde_salen(self):
        arranque = self.cambiado.index(paisaje.ARRANQUE + paisaje.ANCLA_EN_EL_PORTAL)
        for nombre, funcion in (('paisaje', 'function $paisaje('), ('discos', 'function $discos(')):
            abre, cierra = self.cambiado.index('/* %s */' % nombre), self.cambiado.index('/* fin %s */' % nombre)
            self.assertLess(abre, cierra)
            self.assertLess(cierra, arranque)
            self.assertIn(funcion, self.cambiado[abre:cierra])
            self.assertIn('Fuente: herramientas/paisaje-sonoro/portal/%s.portal.js' % nombre, self.cambiado[abre:cierra])

    def test_empieza_una_vez_por_pagina(self):
        self.assertEqual(self.cambiado.count('$discos(paisaje).empieza()'), 1)
        self.assertNotIn('$paisaje().empieza()', self.cambiado, 'el arranque de la música sola se reemplaza, no se suma')

    def test_no_queda_nada_de_los_ambientes_de_antes(self):
        for resto in DE_ANTES:
            self.assertNotIn(resto, self.cambiado)

    def test_lo_de_alrededor_queda_entero(self):
        self.assertIn('function azar(a){return a[0]}var Ye={nota:function(){return 1}};', self.cambiado)
        self.assertIn('var TI={isla:{c:"#7ed957"},aurora:{c:"#bfe9ff"}};', self.cambiado)
        self.assertIn(paisaje.AMBIENTE_DE_LOS_MAPAS[1], self.cambiado)

    def test_se_puede_volver_a_correr(self):
        self.assertEqual(paisaje.cambia_el_portal(self.cambiado), self.cambiado)

    def test_si_el_portal_cambio_de_forma_avisa_en_vez_de_adivinar(self):
        with self.assertRaises(parches.ParcheNoAplica):
            paisaje.cambia_el_portal(PORTAL.replace(paisaje.ANCLA_EN_EL_PORTAL, 'window.OTRA={'))
        for que, antes, _ in paisaje.CAMBIOS_EN_EL_PORTAL:
            with self.subTest(que), self.assertRaises(parches.ParcheNoAplica):
                paisaje.cambia_el_portal(PORTAL.replace(antes, 'otra cosa'))

    def test_el_portal_del_sitio_acepta_el_cambio(self):
        """Sirve antes de aplicar el paso (trae lo de partida) y después (ya trae lo nuevo)."""
        cambiado = paisaje.cambia_el_portal(SITIO.lee('portal.js'))
        self.assertEqual(cambiado.count(paisaje.ARRANQUE), 1)
        for resto in ('botonAmbiente', 'Ye.amb', 'bajo-mapa256', 'paisaje263'):
            self.assertNotIn(resto, cambiado)
        self.assertEqual(paisaje.cambia_el_portal(cambiado), cambiado)


class LaHoja(unittest.TestCase):
    def test_entran_los_botones_y_los_discos_y_salen_los_de_antes(self):
        hoja = paisaje.cambia_la_hoja(HOJA)
        self.assertEqual(hoja.count('/* paisaje */'), 1)
        for clase in ('.sonidos{', '.disco{'):
            self.assertIn(clase, hoja)
        for clase in ('.musica263', '.amb238', '.bajo-mapa256'):
            self.assertNotIn(clase, hoja)
        self.assertTrue(hoja.startswith('.migas{display:flex}\n'))
        self.assertIn('.pie{color:blue}\n', hoja)

    def test_se_puede_volver_a_correr(self):
        hoja = paisaje.cambia_la_hoja(HOJA)
        self.assertEqual(paisaje.cambia_la_hoja(hoja), hoja)


if __name__ == '__main__':
    unittest.main()
