"""Los estilos de lo que la Trenza pone fuera de su página: un bloque en la hoja principal.

Es lo que se ve desde el primer momento (en un lugar, en la lupa, con un personaje, en el Códice), así que no puede llegar después
con la hoja de la página, ``trenza/trenza.css``.
"""
from comun.parches import pon_bloque
from comun.sitio import Sitio

from cambios import recurso

HOJA = 'portal.*.css'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico(HOJA)
    cambio = sitio.cambia(hoja, lambda estilos: pon_bloque(estilos, 'la Trenza', recurso('en-las-paginas.css')))
    print('estilos: %s %s' % (hoja, 'puesta al día' if cambio else 'ya estaba al día'))
