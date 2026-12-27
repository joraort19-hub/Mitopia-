"""El Mapa del sitio completo y por temas, y los juegos del menú con el nombre que dice su página.

 1. sitio.html: lo arma ``pasos/mapa_del_sitio.py`` (herramientas/paquetes), que desde esta versión corre en cada cierre.
    Faltaban las nueve Aventuras, El Heraldo de cada mes, tres juegos y otras páginas, y el Supermercado salía dos veces.
 2. marco.*.js: catorce juegos conservaban en el menú el nombre de antes, y cuatro no estaban.

Se puede volver a correr: los nombres se leen de cada página.
"""
import re

from comun import parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio

_JUEGO_EN_EL_MENU = re.compile(r'(<a href=\\"(juego-\w+\.html)\\"><i class=\\"ic ic-control\\" aria-hidden=\\"true\\"></i>)[^<]*(?=</a>)')
_RENGLON = r'<a href=\"%s\"><i class=\"ic ic-control\" aria-hidden=\"true\"></i>%s</a>'
# (el que falta, junto a cuál va). Los tres paneles de juegos quedan de nueve; los dos que se juegan distinto van con el Salón.
FALTABAN = (('juego-dunas.html', 'juego-vuelohada.html'), ('juego-torre.html', 'juego-guardianes.html'),
            ('juego-tablero.html', 'juegos.html'), ('juego-escalada.html', 'juego-tablero.html'))


def con_los_juegos(marco: str, nombre_de) -> str:
    """El menú con los juegos que faltaban y cada uno con su nombre de hoy. ``nombre_de(archivo)`` lo dice."""
    for falta, junto_a in FALTABAN:
        if r'<a href=\"%s\">' % falta in marco:
            continue
        vecino = re.search(re.escape(_RENGLON % (junto_a, '\0')).replace('\0', '[^<]*'), marco)
        if not vecino:
            raise parches.ParcheNoAplica('el menú no tiene el renglón de %s' % junto_a)
        marco = marco[:vecino.end()] + _RENGLON % (falta, nombre_de(falta)) + marco[vecino.end():]
    return _JUEGO_EN_EL_MENU.sub(lambda renglon: renglon.group(1) + nombre_de(renglon.group(2)), marco)


def configura(argumentos) -> None:
    """No necesita opciones."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    mapa_del_sitio.al_dia(sitio)
    sitio.cambia(sitio.unico('marco.*.js'), lambda marco: con_los_juegos(marco, lambda archivo: mapa_del_sitio.nombre_de(sitio, archivo)))
    print('sitio: %d páginas en el Mapa del sitio y los juegos del menú con su nombre' % len(mapa_del_sitio.las_que_se_visitan(sitio)))
