"""«Cómo habla Mitopía» en la página Guía de estilo (estilo.html): la guía de voz, contada para quien juega.

Es la versión corta de GUIA.md y enseña solo cómo se dice; lo que no se dice, y por qué, está allá. De paso, la página deja de
contradecirse: los iconos ya no son de línea, sus nombres por dentro («jasteroides») no se leen al pasar el cursor, y la tinta
se enseña en una muestra, porque de noche su nombre no se veía.
"""
import re

from comun import parches
from comun.sitio import Sitio

from cambios import recurso

PAGINA = 'estilo.html'
_ABRE, _CIERRA = '<!--como-habla-->', '<!--/como-habla-->'
_LA_PALETA = '<div class="caja"><h2>Paleta maestra'
_ICONO_CON_NOMBRE = re.compile(r'<span title="\w+"(?= style="display:inline-grid;)')

EN_LA_PAGINA: tuple[parches.Cambio, ...] = (
    ('de qué trata', '<p>Colores, letras, iconos y componentes de Mitopía</p>', '<p>Cómo habla y cómo se ve Mitopía</p>'),
    ('la tinta se ve de noche', 'Tinta de todo el sitio: <b style="color:#3b2416">#3b2416</b>.', 'Tinta de todo el sitio: <i class="tinta-de-mitopia"></i> <b>#3b2416</b>.'),
)


def con_como_habla(pagina: str, caja: str) -> str:
    """La página con la caja «Cómo habla Mitopía» antes de lo que se ve. Si ya la tenía, se cambia por esta."""
    if _ABRE in pagina:
        pagina = parches.quita_entre(pagina, _ABRE, _CIERRA)
    return parches.reemplaza(pagina, _LA_PALETA, _ABRE + caja.strip() + _CIERRA + _LA_PALETA)


def configura(argumentos) -> None:
    """No necesita opciones."""


def ejecuta(opciones) -> None:
    caja = recurso('como-habla.html')
    Sitio(opciones.sitio).cambia(PAGINA, lambda pagina: _ICONO_CON_NOMBRE.sub(
        '<span', con_como_habla(parches.aplica_cambios(pagina, EN_LA_PAGINA), caja)))
    print('estilo: «Cómo habla Mitopía», %d reglas' % caja.count('<li>'))
