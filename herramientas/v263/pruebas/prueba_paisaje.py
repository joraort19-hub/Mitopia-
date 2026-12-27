"""El paso `paisaje` sobre un portal de muestra y sobre el del sitio, la noticia y la versión de la v26.3."""
import os
import re
import unittest

from comun import parches
from comun.sitio import Sitio
from pasos import cierre

import cambios
from cambios import paisaje

_HERRAMIENTAS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITIO = Sitio(os.path.dirname(_HERRAMIENTAS))
TEMAS = os.path.join(_HERRAMIENTAS, 'paisaje-sonoro', 'src', 'temas.js')

# Lo que portal.js trae en los lugares que toca el paso, con lo justo alrededor.
MUSICA_DE_CAJA = ('Ye.mel=function(){if(!this._m){this._m=1;var a=this,i=.42,u=function(){a.nota(262,0,1.1,"sine",.045)},d=1;'
                  'setTimeout(function(){u(),a._mi=setInterval(u,i*1e3)},d)}},')
PORTAL = (
    'function azar(a){return a[0]}' + MUSICA_DE_CAJA + 'S.pescar=function(){return 1};'
    'var Fr=ee;ee=function(){Fr();p("button",a).insertAdjacentHTML("beforebegin",\'<input type="checkbox" name="musica" value="1"\'+'
    '(ae().musica===!0?" checked":"")+"> Música de caja</label>"),z.addEventListener("pointerdown",function(){Ye.mel()},{once:!0,passive:!0}),Nr(),Ir()};'
    'window.MITOPIA_CLASICA={retrato:be,ico:K};'
)
ARRANQUE = '$paisaje().empieza()'


class ElPortal(unittest.TestCase):
    def setUp(self):
        self.cambiado = paisaje.cambia_el_portal(PORTAL)

    def test_el_bloque_queda_antes_de_la_linea_del_portal_y_dice_de_donde_sale(self):
        abre, cierra, ancla = (self.cambiado.index(marca) for marca in ('/* paisaje263 */', '/* fin paisaje263 */', paisaje.ANCLA_EN_EL_PORTAL))
        self.assertLess(abre, cierra)
        self.assertLess(cierra, ancla)
        bloque = self.cambiado[abre:cierra]
        self.assertIn('function $paisaje()', bloque)
        self.assertIn('function $paisajeDe(', bloque)
        self.assertIn('Fuente: herramientas/v263/recursos/paisaje.portal.js', bloque)

    def test_empieza_una_vez_por_pagina_despues_del_bloque(self):
        self.assertEqual(self.cambiado.count(ARRANQUE), 1)
        self.assertLess(self.cambiado.index('/* fin paisaje263 */'), self.cambiado.index(ARRANQUE))
        self.assertLess(self.cambiado.index(ARRANQUE), self.cambiado.index(paisaje.ANCLA_EN_EL_PORTAL))
        self.assertIn('"DOMContentLoaded"', self.cambiado)

    def test_se_va_la_musica_de_caja_y_nadie_la_llama(self):
        self.assertNotIn('Ye.mel', self.cambiado)
        self.assertNotIn('_mi=setInterval', self.cambiado)
        self.assertIn('function azar(a){return a[0]}S.pescar=function(){return 1};', self.cambiado, 'lo de antes y lo de después quedan pegados y enteros')

    def test_la_casilla_de_ajustes_se_queda_con_el_nombre_nuevo(self):
        self.assertIn('name="musica"', self.cambiado)
        self.assertIn('"> Música de cada tierra</label>"),Nr(),Ir()', self.cambiado)
        self.assertNotIn('Música de caja', self.cambiado)

    def test_se_puede_volver_a_correr(self):
        self.assertEqual(paisaje.cambia_el_portal(self.cambiado), self.cambiado)

    def test_si_el_portal_cambio_de_forma_avisa_en_vez_de_adivinar(self):
        with self.assertRaises(parches.ParcheNoAplica):
            paisaje.cambia_el_portal(PORTAL.replace(paisaje.ANCLA_EN_EL_PORTAL, 'window.OTRA={'))
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'música de caja'):
            paisaje.cambia_el_portal(PORTAL.replace('Música de caja', 'Musiquita'))

    def test_el_portal_del_sitio_acepta_el_cambio(self):
        """Sirve antes de aplicar el paso (trae lo de partida) y después (ya trae lo nuevo)."""
        cambiado = paisaje.cambia_el_portal(SITIO.lee('portal.js'))
        self.assertEqual(cambiado.count(ARRANQUE), 1)
        self.assertNotIn('Ye.mel', cambiado)
        self.assertEqual(paisaje.cambia_el_portal(cambiado), cambiado)


class LaHoja(unittest.TestCase):
    def test_el_boton_entra_una_sola_vez(self):
        hoja = paisaje.cambia_la_hoja('.migas{display:flex}\n')
        self.assertEqual(hoja.count('/* paisaje263 */'), 1)
        self.assertIn('.musica263{', hoja)
        self.assertEqual(paisaje.cambia_la_hoja(hoja), hoja)

    def test_el_boton_no_hace_crecer_el_renglon_de_las_migas(self):
        """Mide lo que miden las migas (mismo tipo y mismo relleno) y el dedo alcanza más con una zona invisible."""
        boton = re.search(r'\.musica263\{([^}]*)\}', cambios.recurso('paisaje.css')).group(1)
        self.assertIn('font:600 .82rem var(--red)', boton)
        self.assertIn('padding:2px 12px', boton)
        self.assertIn('.musica263::after{content:"";position:absolute;inset:-8px -6px -12px}', cambios.recurso('paisaje.css'))


class LaNoticia(unittest.TestCase):
    def setUp(self):
        self.noticia = cambios.recurso('noticia.html')
        with open(TEMAS, encoding='utf8') as fuente:
            self.nombres = re.findall(r"nombre: '([^']+)'", fuente.read())

    def test_nombra_cada_tierra_con_tema(self):
        self.assertEqual(len(self.nombres), 10)
        self.assertIn('diez temas', self.noticia)
        for nombre in self.nombres:
            self.assertIn(nombre.lower(), self.noticia.lower(), 'la noticia no nombra «%s»' % nombre)

    def test_dice_que_viene_apagada_y_como_se_enciende(self):
        self.assertIn('Viene apagada', self.noticia)
        self.assertIn('♪ Música', self.noticia)

    def test_se_llena_con_la_version_la_fecha_y_la_hora(self):
        llena = cierre.llena_la_noticia(self.noticia, cambios.dato('version')['version'], '2026-12-27', '09:30')
        self.assertIn('id="n26-3"', llena)
        self.assertIn('data-post="n26-3"', llena)
        self.assertIn('<time data-fecha="2026-12-27">2026-12-27</time> a las 09:30 HM', llena)
        self.assertNotRegex(llena, r'\{\w+\}', 'quedó un hueco sin llenar')


class LaVersion(unittest.TestCase):
    def test_cierra_la_26_3_y_la_copia_sin_conexion_guarda_la_musica(self):
        de_la_version = cambios.dato('version')
        self.assertEqual(de_la_version['version'], '26.3')
        self.assertEqual(de_la_version['al_manifiesto'], ['juegos3d/*', 'paisaje-sonoro.js'])


if __name__ == '__main__':
    unittest.main()
