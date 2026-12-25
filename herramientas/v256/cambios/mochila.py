"""Orden de los recuadros de la mochila: Tu comida, Tu mochila, Pinceles mágicos y Accesorios, de arriba a abajo.

Qué pasaba: el recuadro «Tu mochila» (la comida en cuadritos, v23.8) se ponía antes del recuadro «Comida»
(elegir un alimento y dárselo a la criatura). JROV pidió que la comida quede arriba.

Qué se cambia en portal.js:
 1. «Tu mochila» se pone después del recuadro de la comida en vez de antes. Los otros dos recuadros ya venían
    en el orden pedido.
 2. El recuadro «Comida» pasa a llamarse «Tu comida», como lo nombra JROV y a juego con «Tu mochila».
"""
from comun.sitio import Sitio

from cambios import Cambio, aplica

CAMBIOS_EN_EL_PORTAL: tuple[Cambio, ...] = (
    ('«Tu mochila» va después del recuadro «Comida»',
     'var caja=sel.closest(".caja");caja?caja.insertAdjacentHTML("beforebegin",grid):',
     'var caja=sel.closest(".caja");caja?caja.insertAdjacentHTML("afterend",grid):'),
    ('el recuadro de la comida se llama «Tu comida»',
     '<div class="caja"><h2>Comida</h2>',
     '<div class="caja"><h2>Tu comida</h2>'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    Sitio(opciones.sitio).cambia('portal.js', lambda portal: aplica(portal, CAMBIOS_EN_EL_PORTAL))
    print('mochila: listo')
