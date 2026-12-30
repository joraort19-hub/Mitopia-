"""Las páginas en el buscador: cada una con el nombre de hoy y con lo que alguien escribiría para encontrarla.

La lista sale de las páginas y de sus hojas (``pasos/mapa_del_sitio.py``), así que ninguna herramienta le suma renglones: quien
crea una página, si hace falta, anota en ``datos/buscador.json`` otras palabras con las que se la buscaría. Lo corre el cierre
de cada versión. Se puede correr varias veces.

 · ``titulos``: las que en los resultados se llaman distinto que en su pestaña («Librería y Biblioteca»).
 · ``palabras``: además de su nombre, con qué se encuentra.
 · ``tambien``: las que se buscan aunque no estén en el Mapa del sitio.
"""
from comun import catalogo, datos, parches
from comun.sitio import Sitio
from comun.texto import sin_acentos
from pasos import mapa_del_sitio


class PaginaQueNoEsta(Exception):
    """La tabla habla de páginas que ya no existen."""


def con_las_paginas(guion: str, nombres: dict[str, str], tabla: dict) -> str:
    """El catálogo con esas páginas en el buscador. ``nombres``: ``{dirección: nombre}``, en el orden en que salen."""
    todas = {**nombres, **tabla['tambien']}
    perdidas = sorted((tabla['titulos'].keys() | tabla['palabras'].keys()) - todas.keys())
    if perdidas:
        raise PaginaQueNoEsta('datos/buscador.json nombra páginas que ya no están: ' + ', '.join(perdidas))
    titulos = {**todas, **tabla['titulos']}
    todo = catalogo.lee(guion)
    todo['pags'] = [[direccion, titulos[direccion]] for direccion in todas]
    todo['idx']['pag'] = [[numero, sin_acentos(' '.join(dict.fromkeys((titulos[direccion], nombre, tabla['palabras'].get(direccion, '')))).strip())]
                          for numero, (direccion, nombre) in enumerate(todas.items())]
    return catalogo.escribe(todo)


def al_dia(sitio: Sitio) -> bool:
    """Pone al día las páginas del buscador. Dice si algo cambió."""
    tabla, nombres = datos.lee('buscador'), mapa_del_sitio.nombres_de_todas(sitio)
    return sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: con_las_paginas(guion, nombres, tabla))
