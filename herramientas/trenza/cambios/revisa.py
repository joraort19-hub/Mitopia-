"""Revisa la historia de datos/ antes de llevarla al sitio.

Que cada nudo se pueda abrir y resolver: tres versiones, una pregunta para cada hilo y objetos de sobra de los tres. Y que nada de
Mitopía se quede sin historia: cada objeto se acuerda de un nudo y solo de uno, y cada lugar y cada personaje sale en alguno.
No escribe nada; si algo no cuadra, termina mal y dice qué es.
"""
import collections
import sys

from comun.sitio import Sitio

from cambios import dato, historia
from cambios.historia import HILOS

PARA_EL_DOBLE = 3                        # objetos de cada hilo que pide un nudo doble (PARA_EL_DOBLE, en recursos/trenza/reglas.js)
_TEXTOS = ('titulo', 'cuando', 'gancho', 'ley', 'secreto')
_VERSIONES = (*HILOS, 'manos')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _de_los_nudos(nudos: list[dict]) -> list[str]:
    ids, tramos = [nudo['id'] for nudo in nudos], len(dato('hilos')['tramos'])
    males = ['%s: hay dos nudos con ese id' % id_ for id_, veces in collections.Counter(ids).items() if veces > 1]
    for nudo in nudos:
        cual = nudo['id']
        males += ['%s: le falta «%s»' % (cual, texto) for texto in _TEXTOS if not nudo.get(texto)]
        males += ['%s: la versión «%s» no dice quién habla o qué cuenta' % (cual, version) for version in _VERSIONES if len(list(filter(None, nudo.get(version, ())))) != 2]
        if not 1 <= nudo['tramo'] <= tramos:
            males.append('%s: su tramo no existe' % cual)
        if sorted(respuesta for _, respuesta in nudo['preguntas']) != sorted(HILOS):
            males.append('%s: las preguntas no son una por hilo' % cual)
        if nudo['cabo'][0] not in ids or nudo['cabo'][0] == cual:
            males.append('%s: su cabo no lleva a otro nudo' % cual)
    if [nudo['id'] for nudo in nudos if nudo.get('ultimo')] != ids[-1:]:
        males.append('la punta tiene que ser una y la última')
    return males


def _de_los_objetos(ids: list[str], papeles: list[tuple[str, str, str, str]], catalogo: list[str]) -> list[str]:
    cuantos, por_hilo = collections.Counter(objeto for _, objeto, _, _ in papeles), collections.Counter((nudo, hilo) for nudo, _, hilo, _ in papeles)
    males = ['%s: el objeto no tiene su papel en la Trenza (datos/objetos)' % objeto for objeto in catalogo if not cuantos[objeto]]
    males += ['%s: tiene papel, pero no está en el catálogo' % objeto for objeto in cuantos if objeto not in set(catalogo)]
    males += ['%s: se acuerda de %d nudos' % (objeto, veces) for objeto, veces in cuantos.items() if veces > 1]
    males += ['%s: su papel es de un nudo o de un hilo que no existe' % objeto for nudo, objeto, hilo, _ in papeles if nudo not in ids or hilo not in HILOS]
    males += ['%s: su papel está vacío' % objeto for _, objeto, _, papel in papeles if not papel.strip()]
    males += ['%s: tiene %d objetos de %s, y un nudo doble pide %d' % (nudo, por_hilo[nudo, hilo], hilo, PARA_EL_DOBLE)
              for nudo in ids for hilo in HILOS if por_hilo[nudo, hilo] < PARA_EL_DOBLE]
    return males


def _de_quien_y_donde(nudos: list[dict], lugares: dict, personajes: dict) -> list[str]:
    males = []
    for que, campo, conocidos in (('el lugar', 'lugares', lugares), ('el personaje', 'quienes', personajes)):
        nombrados = {clave for nudo in nudos for clave in nudo[campo]}
        males += ['%s: %s no sale en ningún nudo' % (clave, que) for clave in conocidos if clave not in nombrados]
        males += ['%s: un nudo nombra %s, y no existe' % (clave, que) for clave in nombrados if clave not in conocidos]
    return males


def revisa(sitio: Sitio) -> list[str]:
    """Todo lo que no cuadra, en frases. Vacía si está bien."""
    nudos = historia.los_nudos()
    return (_de_los_nudos(nudos) + _de_los_objetos([nudo['id'] for nudo in nudos], historia.los_papeles(), historia.los_objetos(sitio)) +
            _de_quien_y_donde(nudos, historia.los_lugares(sitio), historia.los_personajes()))


def ejecuta(opciones) -> None:
    males = revisa(Sitio(opciones.sitio))
    if males:
        sys.exit('revisa: ' + '\n        '.join(males))
    print('revisa: la historia cuadra')
