"""Lo que la Ayuda dice de las ruedas: ``datos/textos.json``, archivo por archivo, cada cambio con su antes y su ahora.

Se puede correr varias veces.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import dato


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    for archivo, cambios in dato('textos').items():
        cambio = sitio.cambia(archivo, lambda texto, cambios=cambios: parches.aplica_cambios(texto, cambios))
        print('textos: %s %s' % (archivo, 'al día' if cambio else 'ya estaba'))
