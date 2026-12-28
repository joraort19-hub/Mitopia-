"""Revisa los textos de datos/ antes de llevarlos al sitio.

Que se puedan resolver: las palabras de cada frase salen de sus huellas, las veintisiete letras se aprenden en las leyendas y
alcanzan para leer todo lo que está escrito en ramas, y cada rumor corre por tierras distintas. No escribe nada; si algo
no cuadra, termina mal y dice qué es.
"""
import re
import string
import sys

from cambios import dato

LETRAS = set(string.ascii_uppercase) | {'Ñ'}
TIERRAS = ('isla', 'aurora', 'dulce', 'heroes', 'caldera', 'coralina', 'cempasuchil', 'draco', 'oasis')
VERSIONES_DE_UN_RUMOR = 4
_PALABRA = re.compile(r'\[\[(.+?)\]\]')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def palabras_de(texto: str) -> list[str]:
    return _PALABRA.findall(texto)


def _del_misterio(capitulos: list[dict]) -> list[str]:
    males = []
    for capitulo in capitulos:
        cual = capitulo['id']
        dejan = {palabra for pista in capitulo['pistas'] for palabra in palabras_de(pista['texto'])}
        if len({pista['id'] for pista in capitulo['pistas']}) != len(capitulo['pistas']):
            males.append('%s: dos huellas se llaman igual' % cual)
        males += ['%s.%s: la huella se sale de la ilustración' % (cual, pista['id']) for pista in capitulo['pistas']
                  if 'ancla' not in pista and not (0 < pista['x'] < 100 and 0 < pista['y'] < 100)]
        if 'frase' in capitulo:
            frase = capitulo['frase']
            if len(frase['partes']) != len(frase['respuestas']) + 1:
                males.append('%s: a la frase le sobran o le faltan huecos' % cual)
            a_la_mano = dejan | set(frase['de_mas'])
            males += ['%s: no hay de dónde sacar «%s»' % (cual, respuesta) for respuesta in frase['respuestas'] if respuesta not in a_la_mano]
            if len(a_la_mano) <= len(frase['respuestas']):
                males.append('%s: no sobra ninguna palabra, así que no hay nada que pensar' % cual)
        elif 'orden' not in capitulo:
            males.append('%s: no tiene cómo resolverse' % cual)
    return males


def _de_las_letras(capitulos: list[dict], leyendas: list[dict]) -> list[str]:
    con_letras = [leyenda for leyenda in leyendas if not leyenda.get('oculta')]
    ensenan = ''.join(leyenda['letras'] for leyenda in con_letras)
    males = []
    if sorted(ensenan) != sorted(LETRAS):
        males.append('las leyendas no reparten las 27 letras, una vez cada una')
    if tuple(leyenda['tierra'] for leyenda in con_letras) != TIERRAS:
        males.append('las leyendas no van una por tierra y en orden')
    males += ['%s: hay algo escrito en ramas que no son letras ni espacios' % pieza['id'] for pieza in [*capitulos, *leyendas]
              if 'inscripcion' in pieza and not set(pieza['inscripcion']['texto']) <= LETRAS | {' '}]
    return males


def _de_los_rumores(paquetes: list[dict]) -> list[str]:
    males, vistos = [], set()
    for rumor in (rumor for paquete in paquetes for rumor in paquete['rumores']):
        cual, tierras = rumor['id'], {version['tierra'] for version in rumor['versiones']}
        if cual in vistos:
            males.append('%s: dos rumores se llaman igual' % cual)
        vistos.add(cual)
        if len(rumor['versiones']) != VERSIONES_DE_UN_RUMOR or len(tierras) != VERSIONES_DE_UN_RUMOR or not tierras <= set(TIERRAS):
            males.append('%s: no corre por cuatro tierras distintas' % cual)
        if not 0 <= rumor['cierta'] < len(rumor['opciones']):
            males.append('%s: su verdad no está entre las opciones' % cual)
        if ('lugar' in rumor) == ('enlace' in rumor):
            males.append('%s: tiene que llevar a un lugar o a una página, y solo a uno' % cual)
    return males


def revisa() -> list[str]:
    """Todo lo que no cuadra, en frases. Vacía si está bien."""
    capitulos, leyendas, paquetes = dato('misterios'), dato('leyendas'), dato('rumores')
    males = _del_misterio(capitulos) + _de_las_letras(capitulos, leyendas) + _de_los_rumores(paquetes)
    if tuple(dato('corrillos')) != TIERRAS:
        males.append('falta el corrillo de alguna tierra')
    return males


def ejecuta(opciones) -> None:
    males = revisa()
    if males:
        sys.exit('revisa: ' + '\n        '.join(males))
    print('revisa: los textos cuadran')
