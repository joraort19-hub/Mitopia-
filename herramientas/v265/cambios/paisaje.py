"""El paisaje sonoro en el portal: la música de cada tierra, el ambiente de cada lugar y los discos del Cuarto.

 1. Compila ``herramientas/paisaje-sonoro`` y deja ``paisaje-sonoro.js`` en la raíz del sitio. El portal lo pide
    solo cuando la música o el ambiente están encendidos.
 2. Pone en la hoja de estilos los botones y los discos (``portal/paisaje.css``) y quita los del ambiente de antes.

Qué suena en cada página, los botones y los discos del Cuarto son del portal: ``herramientas/portal/src/sonido``.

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

BLOQUE_DE_LA_MUSICA_SOLA = 'paisaje263'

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


def _los_estilos() -> str:
    with open(os.path.join(_PAISAJE_SONORO, 'portal', 'paisaje.css'), encoding='utf-8') as hoja:
        return hoja.read()


def _quita_bloque(texto: str, nombre: str) -> str:
    return parches.quita_entre(texto, '/* %s */\n' % nombre, '/* fin %s */\n' % nombre)


def cambia_la_hoja(hoja: str) -> str:
    for regla in ESTILOS_DE_ANTES:
        hoja = parches.quita(hoja, regla)
    return parches.pon_bloque(_quita_bloque(hoja, BLOQUE_DE_LA_MUSICA_SOLA), 'paisaje', _los_estilos())


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico('portal.*.css')
    cambiados = [archivo for archivo, cambio in (
        (arma.GUION, sitio.escribe(arma.GUION, arma.compila())),
        (hoja, sitio.cambia(hoja, cambia_la_hoja)),
    ) if cambio]
    print('paisaje: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
