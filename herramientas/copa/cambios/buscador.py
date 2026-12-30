"""El buscador, con los nombres de hoy.

El catálogo (``catalogo.*.js``) va comprimido y guarda su propia copia de los nombres, así que un cambio hecho en las tablas de
objetos no llega solo. Este paso los compara y pone al día:
 1. Los objetos, con el nombre que tienen en ``datos-obj.*.js``.
 2. Las comidas y los pinceles, con el de ``datos.*.js``.

De las páginas se encarga el cierre (``../paquetes/pasos/buscador.py``).
"""
import json
import re

from comun import catalogo, parches
from comun.sitio import Sitio
from comun.texto import sin_acentos

from cambios import sin_opciones

configura = sin_opciones

_TABLA_DE_OBJETOS = re.compile(r'MDAT\.mete\("\w+",(\[\[.*?\]\])\)', re.S)


def nombres_de_los_objetos(tablas: str) -> dict[str, str]:
    """``{id: nombre}`` de lo que traen los ``MDAT.mete(…)`` de datos-obj."""
    return {objeto[0]: objeto[1] for tabla in _TABLA_DE_OBJETOS.findall(tablas) for objeto in json.loads(tabla)}


def _palabras_al_dia(renglones: list, nombres: dict[str, str]) -> None:
    for renglon in renglones:
        nombre = sin_acentos(nombres.get(renglon[0], ''))
        if nombre and not sin_acentos(renglon[1]).startswith(nombre):
            renglon[1] = nombre


def al_dia(guion: str, objetos: dict, otros: dict) -> str:
    """``otros``: ``{"com": {id: nombre}, "pin": {…}}``."""
    todo = catalogo.lee(guion)
    for familia in todo['acc'].values():
        for objeto in familia:
            objeto[1] = objetos.get(objeto[0], objeto[1])
    for clase, nombres in {'acc': objetos, **otros}.items():
        _palabras_al_dia(todo['idx'][clase], nombres)
    return catalogo.escribe(todo)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    datos = parches.lee_tabla(sitio.lee(sitio.unico('datos.[0-9a-f]*.js')), 'window.MDAT=')
    otros = {clase: {clave: ficha[0] for clave, ficha in datos[clase].items()} for clase in ('com', 'pin')}
    objetos = nombres_de_los_objetos(sitio.lee(sitio.unico('datos-obj.*.js')))
    cambio = sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: al_dia(guion, objetos, otros))
    print('buscador: %s' % ('puesto al día' if cambio else 'ya decía los nombres de hoy'))
