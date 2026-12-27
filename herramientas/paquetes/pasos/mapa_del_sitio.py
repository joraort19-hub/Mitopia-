"""El Mapa del sitio (sitio.html): sumar un renglón a la lista «Principal» y contar las páginas que de verdad hay."""
import html as escapes
import re

from comun import parches
from comun.sitio import Sitio

PAGINA = 'sitio.html'
_CUANTAS_PAGINAS = re.compile(r'(Todas las páginas de Mitopía \()\d+(\)\.)')
# Las de error, la de «sin conexión» y el Centro de mando no son lugares a los que se vaya.
_NO_SE_VISITAN = {'404.html', 'sin-conexion.html', 'mando.html'}
# Una dirección vieja que solo lleva a la de hoy tampoco cuenta (herramientas/surtido, «mudadas»).
_SOLO_LLEVA_A_OTRA = '<script src="mudada.js">'


def con_pagina(mapa: str, archivo: str, titulo: str, tras: str) -> str:
    """El mapa con esa página en la lista, justo después del renglón de ``tras``. Si ya estaba, queda igual."""
    renglon = '<li><a href="%s">%s</a></li>' % (archivo, escapes.escape(titulo))
    if renglon in mapa:
        return mapa
    anterior = re.search(r'<li><a href="%s">[^<]*</a></li>' % re.escape(tras), mapa)
    if not anterior:
        raise parches.ParcheNoAplica('el Mapa del sitio no tiene el renglón de %s' % tras)
    return mapa[:anterior.end()] + renglon + mapa[anterior.end():]


def con_la_cuenta(mapa: str, sitio: Sitio) -> str:
    """El mapa con el número de páginas que se pueden visitar."""
    cuantas = sum(archivo not in _NO_SE_VISITAN and _SOLO_LLEVA_A_OTRA not in sitio.lee(archivo) for archivo in sitio.archivos('*.html'))
    mapa, veces = _CUANTAS_PAGINAS.subn(lambda cuenta: '%s%d%s' % (cuenta.group(1), cuantas, cuenta.group(2)), mapa)
    if veces != 1:
        raise parches.ParcheNoAplica('la cuenta de páginas del Mapa del sitio aparece %d veces y se esperaba 1' % veces)
    return mapa
