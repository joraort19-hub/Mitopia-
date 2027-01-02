"""Quien llega por primera vez ve la bienvenida de la portada en cuanto la página la trae, sin esperar al portal."""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

_DESPUES_VA = '/* mundo */\n'       # un bloque de pref.js


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('pref.js', lambda pref: parches.pon_bloque_antes(pref, _DESPUES_VA, 'llegada', recurso('llegada.pref.js')))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'llegada-sin-espera', recurso('llegada.css')))
    print('llegada: listo')
