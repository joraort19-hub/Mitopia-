"""El buscador, con los nombres de hoy.

El catálogo (``catalogo.*.js``) va comprimido y guarda su propia copia de los nombres, así que un cambio hecho en las páginas y en
las tablas de objetos no llega solo. Este paso los compara y pone al día:
 1. Los objetos, con el nombre que tienen en ``datos-obj.*.js``.
 2. Las comidas y los pinceles, con el de ``datos.*.js``.
 3. Las páginas, con su ``<title>``. Se siguen encontrando también con las palabras de antes, menos las que se retiraron
    (``datos/paginas.json``, «sin_buscador»).
"""
import html
import json
import re

from comun import catalogo, parches
from comun.sitio import Sitio
from comun.texto import sin_acentos

from cambios import dato, sin_opciones

configura = sin_opciones

PORTADA = 'index.html'                       # su título es más largo que su nombre
_TITULO = re.compile(r'<title>(.*?)</title>')
_TABLA_DE_OBJETOS = re.compile(r'MDAT\.mete\("\w+",(\[\[.*?\]\])\)', re.S)
_DEL_SITIO = ' · Mitopía'


def nombres_de_los_objetos(tablas: str) -> dict[str, str]:
    """``{id: nombre}`` de lo que traen los ``MDAT.mete(…)`` de datos-obj."""
    return {objeto[0]: objeto[1] for tabla in _TABLA_DE_OBJETOS.findall(tablas) for objeto in json.loads(tabla)}


def _palabras_al_dia(renglones: list, nombres: dict[str, str]) -> None:
    for renglon in renglones:
        nombre = sin_acentos(nombres.get(renglon[0], ''))
        if nombre and not sin_acentos(renglon[1]).startswith(nombre):
            renglon[1] = nombre


def al_dia(guion: str, objetos: dict, otros: dict, titulos: dict, sin_buscador: list) -> str:
    """``otros``: ``{"com": {id: nombre}, "pin": {…}}``; ``titulos``: ``{página: título}``."""
    for archivo in sin_buscador:
        guion = catalogo.sin_pagina(guion, archivo)
    todo = catalogo.lee(guion)
    for familia in todo['acc'].values():
        for objeto in familia:
            objeto[1] = objetos.get(objeto[0], objeto[1])
    for clase, nombres in {'acc': objetos, **otros}.items():
        _palabras_al_dia(todo['idx'][clase], nombres)
    for numero, pagina in enumerate(todo['pags']):
        titulo = titulos.get(pagina[0], pagina[1])
        if sin_acentos(titulo) in sin_acentos(pagina[1]):            # «Librería y Biblioteca» dice más que el título, a propósito
            continue
        pagina[1] = titulo
        for renglon in todo['idx']['pag']:
            if renglon[0] == numero and not renglon[1].startswith(sin_acentos(titulo)):
                renglon[1] = '%s %s' % (sin_acentos(titulo), renglon[1])
    return catalogo.escribe(todo)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    datos = parches.lee_tabla(sitio.lee(sitio.unico('datos.[0-9a-f]*.js')), 'window.MDAT=')
    otros = {clase: {clave: ficha[0] for clave, ficha in datos[clase].items()} for clase in ('com', 'pin')}
    objetos = nombres_de_los_objetos(sitio.lee(sitio.unico('datos-obj.*.js')))
    nombre_del_catalogo = sitio.unico('catalogo.*.js')
    titulos = {archivo: html.unescape(_TITULO.search(sitio.lee(archivo)).group(1)).removesuffix(_DEL_SITIO)
               for archivo, _ in catalogo.lee(sitio.lee(nombre_del_catalogo))['pags'] if archivo != PORTADA}
    cambio = sitio.cambia(nombre_del_catalogo, lambda guion: al_dia(guion, objetos, otros, titulos, dato('paginas')['sin_buscador']))
    print('buscador: %s' % ('puesto al día' if cambio else 'ya decía los nombres de hoy'))
