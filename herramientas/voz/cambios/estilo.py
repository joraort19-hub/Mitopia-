"""«Cómo habla Mitopía» en la Guía de estilo (``acerca.html?hoja=estilo``): la guía de voz, contada para quien juega.

Es la versión corta de GUIA.md y enseña solo cómo se dice; lo que no se dice, y por qué, está allá.
"""
from comun import hojas, parches
from comun.sitio import Sitio

from cambios import recurso

PAGINA = 'acerca.html?hoja=estilo'
_ABRE, _CIERRA = '<!--como-habla-->', '<!--/como-habla-->'
_LA_PALETA = '<div class="caja"><h2>Paleta maestra'


def con_como_habla(pagina: str, caja: str) -> str:
    """La página con la caja «Cómo habla Mitopía» antes de lo que se ve. Si ya la tenía, se cambia por esta."""
    if _ABRE in pagina:
        pagina = parches.quita_entre(pagina, _ABRE, _CIERRA)
    return parches.reemplaza(pagina, _LA_PALETA, _ABRE + caja.strip() + _CIERRA + _LA_PALETA)


def configura(argumentos) -> None:
    """No necesita opciones."""


def ejecuta(opciones) -> None:
    caja = recurso('como-habla.html')
    hojas.cambia(Sitio(opciones.sitio), PAGINA, lambda pagina: con_como_habla(pagina, caja))
    print('estilo: «Cómo habla Mitopía», %d reglas' % caja.count('<li>'))
