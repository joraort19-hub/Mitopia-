"""El paisaje sonoro en el portal: la música de cada tierra, el ambiente de cada lugar y los discos del Cuarto.

 1. Compila ``herramientas/paisaje-sonoro`` y deja ``paisaje-sonoro.js`` en la raíz del sitio. El portal lo pide
    solo cuando la música o el ambiente están encendidos.
 2. Pone en portal.js los bloques ``paisaje`` (qué suena en cada página, las preferencias y los botones) y ``discos``
    (los discos del Cuarto), que viven en ``herramientas/paisaje-sonoro/portal``, y los hace empezar al cargar cada
    página. Reemplazan al bloque ``paisaje263``, que solo llevaba la música.
 3. Quita los dos ambientes de antes. Uno sonaba solo en tres páginas, sin botón (Ye.tipo y Ye.amb, de la v21); el otro
    era el del botón «Ambiente» bajo los mapas (AMB, de la v23.8). Usaban la misma preferencia con valores de inicio
    contrarios: el botón decía «apagado» mientras los pájaros sonaban.
 4. Pone en la hoja de estilos los botones y los discos (``portal/paisaje.css``).

Los juegos tocan la misma partitura; eso llega con el paso ``juegos``, que los compila.
Se puede volver a correr: no duplica nada.
"""
import os
import sys

from comun import parches
from comun.sitio import Sitio

_PAISAJE_SONORO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paisaje-sonoro')
sys.path.insert(0, _PAISAJE_SONORO)

import arma  # noqa: E402  (herramientas/paisaje-sonoro/arma.py)

# Los bloques van al nivel principal de portal.js, justo antes de esta línea (igual que $aventura).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'
BLOQUES = ('paisaje', 'discos')
BLOQUE_DE_LA_MUSICA_SOLA = 'paisaje263'

_AL_CARGAR = '(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})(function(){try{%s}catch(e){console.error(e)}});'
ARRANQUE_DE_ANTES = _AL_CARGAR % '$paisaje().empieza()'
ARRANQUE = _AL_CARGAR % 'var paisaje=$paisaje();paisaje.empieza();$discos(paisaje).empieza()'

# El ambiente de la v21: de la función que decía cuál tocaba al siguiente método del mismo objeto.
AMBIENTE_SIN_BOTON = ('tipo:function(){if(_==="mapa")return"olas"', 'v*.11,.09,"sine",.03)},1500)}},')
# El de la v23.8, con su botón: de su título al título del módulo que sigue.
AMBIENTE_DE_LOS_MAPAS = ('/* ---------- ambiente sonoro por tierra ---------- */\n', '/* ---------- mochila en cuadrícula ---------- */')

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('el primer toque ya no enciende el ambiente de antes', 'if(a.amb(),a.ok())if(', 'if(a.ok())if('),
    ('los mapas ya no ponen su botón «Ambiente»: va en las migas, con el de la música', 'mp&&(vida(mp,k),botonAmbiente(mp,k));', 'mp&&vida(mp,k);'),
    ('la caja de la tierra va justo bajo su mapa', '(p(".bajo-mapa256")||mp).insertAdjacentHTML("afterend",hh)', 'mp.insertAdjacentHTML("afterend",hh)'),
    ('la tabla de las tierras ya no dice su sonido',
     '/* color de cada tierra, partículas de su ambiente y su sonido (desde la v25.6 ya no hay clima del día) */',
     '/* color de cada tierra y partículas de su ambiente (desde la v25.6 ya no hay clima del día) */'),
    ('ya nadie pregunta si suena el ambiente de los mapas', '{rareza:rareza,tierra:tierra,amb:function(){return AMB.on}}', '{rareza:rareza,tierra:tierra}'),
    ('la casilla del ambiente en Ajustes dice la verdad: viene apagado hasta que alguien lo enciende',
     'value="1"\'+(n[o]!==!1?" checked":"")+"> "+i+"</label>"};t.insertAdjacentHTML("afterbegin",\'<fieldset><legend>Sonido y compañía',
     'value="1"\'+((o==="ambiente"?n[o]===!0:n[o]!==!1)?" checked":"")+"> "+i+"</label>"};t.insertAdjacentHTML("afterbegin",\'<fieldset><legend>Sonido y compañía'),
    ('y dice lo que ahora enciende', '"Sonido ambiente en el Centro de Mitopía y en las tierras"', '"Ambiente de cada lugar"'),
)
SONIDOS_DE_LAS_TIERRAS = ('bosque', 'viento', 'forja', 'mar', 'campanas', 'caja', 'plaza')

ESTILOS_DE_ANTES = (
    '/* ambiente */\n'
    '.amb238{font-size:13px;padding:6px 12px;border-radius:999px;border:2px solid var(--borde,#3077b0);background:#fffdf6;color:#2b2340;box-shadow:3px 3px 0 rgba(0,0,0,.18)}\n'
    '.amb238.on{background:#e7f9ec;border-color:#2fae5f}\n'
    '.noche .amb238{background:#2a2540;color:#f1ecff}\n',
    '/* Renglón bajo el mapa de cada tierra: ahí queda el botón del sonido de ambiente (antes flotaba sobre la página). */\n'
    '.bajo-mapa256{display:flex;justify-content:center;margin:-4px 0 10px}\n'
    '.amb238{min-height:40px;cursor:pointer}\n',
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _de_la_fuente(archivo: str) -> str:
    with open(os.path.join(_PAISAJE_SONORO, 'portal', archivo), encoding='utf-8') as fuente:
        return fuente.read()


def _quita_bloque(texto: str, nombre: str) -> str:
    return parches.quita_entre(texto, '/* %s */\n' % nombre, '/* fin %s */\n' % nombre)


def cambia_el_portal(portal: str) -> str:
    portal = _quita_bloque(portal, BLOQUE_DE_LA_MUSICA_SOLA)
    portal = portal if ARRANQUE in portal else parches.reemplaza(portal, ARRANQUE_DE_ANTES + ANCLA_EN_EL_PORTAL, ARRANQUE + ANCLA_EN_EL_PORTAL)
    for bloque in BLOQUES:
        portal = parches.pon_bloque_antes(portal, ARRANQUE, bloque, _de_la_fuente(bloque + '.portal.js'))
    portal = parches.quita_entre(portal, *AMBIENTE_SIN_BOTON)
    if AMBIENTE_DE_LOS_MAPAS[0] in portal:
        portal = parches.sustituye_entre(portal, *AMBIENTE_DE_LOS_MAPAS, '').replace(AMBIENTE_DE_LOS_MAPAS[0], '')
    portal = parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)
    for sonido in SONIDOS_DE_LAS_TIERRAS:
        portal = portal.replace(',snd:"%s"}' % sonido, '}')
    return portal


def cambia_la_hoja(hoja: str) -> str:
    for regla in ESTILOS_DE_ANTES:
        hoja = parches.quita(hoja, regla)
    return parches.pon_bloque(_quita_bloque(hoja, BLOQUE_DE_LA_MUSICA_SOLA), 'paisaje', _de_la_fuente('paisaje.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico('portal.*.css')
    cambiados = [archivo for archivo, cambio in (
        (arma.GUION, sitio.escribe(arma.GUION, arma.compila())),
        ('portal.js', sitio.cambia('portal.js', cambia_el_portal)),
        (hoja, sitio.cambia(hoja, cambia_la_hoja)),
    ) if cambio]
    print('paisaje: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
