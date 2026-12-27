"""El paisaje sonoro en el portal: la música de cada tierra, por capas (propuesta 9, con música hecha por código).

 1. Compila ``herramientas/paisaje-sonoro`` y deja ``paisaje-sonoro.js`` en la raíz del sitio. El portal lo pide
    solo cuando la música está encendida.
 2. Pone en portal.js el bloque ``paisaje263`` (recursos/paisaje.portal.js): qué tema y cuántas capas le tocan a
    cada página, la preferencia y el botón «Música». Y lo hace empezar al cargar cada página.
 3. Quita la «música de caja» de antes: usaba la misma preferencia (``musica``) y sonaría encima. Su casilla de
    Ajustes se queda, con el nombre nuevo: mueve la misma preferencia que el botón.
 4. Pone en la hoja de estilos el botón (recursos/paisaje.css).

Los juegos tocan la misma partitura; eso llega con el paso ``juegos``, que los compila.
Se puede volver a correr: no duplica nada.
"""
import os
import sys

from comun import parches
from comun.sitio import Sitio

from cambios import recurso

_PAISAJE_SONORO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paisaje-sonoro')
sys.path.insert(0, _PAISAJE_SONORO)

import arma  # noqa: E402  (herramientas/paisaje-sonoro/arma.py)

BLOQUE = 'paisaje263'

# El bloque con $paisaje va al nivel principal de portal.js, justo antes de esta línea (igual que $aventura).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'

# La «música de caja»: una melodía por página, de Ye.mel a su último temporizador. La reemplaza el paisaje sonoro.
MUSICA_DE_CAJA = ('Ye.mel=function(){', 'setTimeout(function(){u(),a._mi=setInterval(u,i*1e3)},d)}},')

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('ya nadie enciende la música de caja, y su casilla de Ajustes toma el nombre de la música nueva',
     '"> Música de caja</label>"),z.addEventListener("pointerdown",function(){Ye.mel()},{once:!0,passive:!0}),Nr(),Ir()',
     '"> Música de cada tierra</label>"),Nr(),Ir()'),
    # El arranque del portal (ee) se anota al cargar más arriba: lo que se anota aquí corre después, con la página ya pintada.
    ('el paisaje sonoro empieza con cada página, después del arranque del portal',
     ANCLA_EN_EL_PORTAL,
     '(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})'
     '(function(){try{$paisaje().empieza()}catch(e){console.error(e)}});' + ANCLA_EN_EL_PORTAL),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, BLOQUE, recurso('paisaje.portal.js'))
    portal = parches.quita_entre(portal, *MUSICA_DE_CAJA)
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def cambia_la_hoja(hoja: str) -> str:
    return parches.pon_bloque(hoja, BLOQUE, recurso('paisaje.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico('portal.*.css')
    cambiados = [archivo for archivo, cambio in (
        (arma.GUION, sitio.escribe(arma.GUION, arma.compila())),
        ('portal.js', sitio.cambia('portal.js', cambia_el_portal)),
        (hoja, sitio.cambia(hoja, cambia_la_hoja)),
    ) if cambio]
    print('paisaje: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
