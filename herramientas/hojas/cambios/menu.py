"""El menú de todas las páginas (``marco.*.js``), armado con ``datos/menu.json``.

Cada menú tiene columnas y cada columna, enlaces: [dirección, icono, nombre, {condiciones}]. Con ``{"mes": 12}`` el enlace solo sale
ese mes y con ``{"social": "clubes"}``, cuando esa parte de la comunidad está encendida: los esconde el portal
(``marco/de-temporada.js``) y, mientras, la hoja de estilo no los dibuja.

Revisa que cada enlace abra una página que existe.
"""
import html as escapes
import json
import re

from comun import hojas, parches
from comun.sitio import Sitio

from cambios import dato

_LISTON = re.compile(r'(if\(t\)t\.innerHTML=)"(?:[^"\\]|\\.)*"')
_EMBLEMA = '<i class="emblema" aria-hidden="true"></i>'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _icono(cual: str, clase: str = '') -> str:
    return '<i class="ic ic-%s%s" aria-hidden="true"></i>' % (cual, clase)


def _enlace(direccion: str, icono: str, nombre: str, condiciones: dict | None = None) -> str:
    cuando = ''.join(' data-%s="%s"' % par for par in (condiciones or {}).items())
    return '<a href="%s"%s>%s%s</a>' % (escapes.escape(direccion), cuando, _icono(icono), escapes.escape(nombre))


def _columna(columna: dict) -> str:
    enlaces = ''.join(_enlace(*enlace) for enlace in columna['enlaces'])
    return '<section><h4>%s%s</h4>%s</section>' % (_icono(columna['icono'], ' g'), escapes.escape(columna['titulo']), enlaces)


def el_menu(tabla: list[dict]) -> str:
    return ''.join('<div><button type="button" aria-haspopup="true" data-icono="%s">%s</button><div class="mega">%s</div></div>' % (
        menu['icono'], escapes.escape(menu['nombre']), ''.join(map(_columna, menu['columnas']))) for menu in tabla) + _EMBLEMA


def _revisa(sitio: Sitio, tabla: list[dict]) -> None:
    hay = {vista.direccion for vista in hojas.vistas(sitio)}
    perdidos = [enlace[0] for menu in tabla for columna in menu['columnas'] for enlace in columna['enlaces']
                if re.sub(r'#.*|\?(?!hoja=).*', '', enlace[0]) not in hay]
    if perdidos:
        raise parches.ParcheNoAplica('el menú lleva a páginas que no existen: ' + ', '.join(perdidos))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    tabla = dato('menu')
    _revisa(sitio, tabla)

    def cambio(marco: str) -> str:
        marco, cuantos = _LISTON.subn(lambda h: h.group(1) + json.dumps(el_menu(tabla), ensure_ascii=False), marco)
        if cuantos != 1:
            raise parches.ParcheNoAplica('se esperaba un listón en marco.js y hay %d' % cuantos)
        return marco
    sitio.cambia(sitio.unico('marco.*.js'), cambio)
    print('menú: %d enlaces en %d menús' % (sum(len(columna['enlaces']) for menu in tabla for columna in menu['columnas']), len(tabla)))
