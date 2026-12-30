"""Los textos que cambian porque cambió a dónde llevan o lo que hay: ``datos/textos.json``, archivo por archivo.

Cada cambio es exacto y dice cuántas veces está (una, si no lo dice): si no encuentra su texto de partida ni el nuevo, falla. Se puede correr varias veces.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import dato


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambiado(texto: str, cambios: list[list]) -> str:
    """``cambios``: [antes, ahora] o [antes, ahora, cuántas veces está]."""
    for antes, ahora, *veces in cambios:
        texto = parches.reemplaza(texto, antes, ahora, *veces) if ahora else parches.quita(texto, antes)
    return texto


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    tabla = dato('textos')
    for archivo, cambios in tabla.items():
        sitio.cambia(archivo, lambda texto, cambios=cambios: cambiado(texto, cambios))
    print('textos: %d cambios en %d archivos' % (sum(map(len, tabla.values())), len(tabla)))
