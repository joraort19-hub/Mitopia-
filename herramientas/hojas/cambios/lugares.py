"""Los lugares que cambian de oficio: abren otra página porque la suya ya no está.

``datos/lugares.json`` dice, de cada uno, qué página abre y qué se lee de ella en el mapa de su tierra. Cambia el letrero del mapa y
su renglón en la lista de zonas, la tabla de ``lugares.js`` y todo enlace que lleve a ese lugar, en el sitio y en las herramientas.

Se puede correr varias veces.
"""
import re

from comun.sitio import Sitio

from cambios import dato
from cambios.direcciones import de_las_herramientas, del_sitio

# «rueda.html?en=dulce»: las dos ruedas que se quitaron decían su tierra, no su lugar.
_DE_LAS_RUEDAS = {'rueda.html?en=dulce': 'dulce-torre-dona', 'rueda.html?en=aurora': 'aurora-carrito-de-la-suerte'}


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_el_lugar(direccion: str, lugar: str) -> str:
    return '%s%sen=%s' % (direccion, '&' if '?' in direccion else '?', lugar)


class Mudanza:
    """Cambia en un texto a dónde lleva cada lugar y qué dice su letrero."""

    def __init__(self, tabla: dict[str, list[str]]):
        self.tabla = tabla
        lugares = '|'.join(map(re.escape, tabla))
        self._enlace = re.compile(r'[\w-]+\.html\?(?:hoja=[\w-]+&(?:amp;)?)?en=(%s)(?![\w-])' % lugares)
        self._de_las_ruedas = re.compile(r'(%s)(?![\w-])' % '|'.join(map(re.escape, _DE_LAS_RUEDAS)))
        self._letrero = re.compile(r'(<area[^>]*?\ben=(%s)" alt="[^"·]*?)(?: · [^"]*)?"' % lugares)
        self._zona = re.compile(r'(<a href="[^"]*\ben=(%s)">[^<·]*?)(?: <small>\([^<]*\)</small>| · [^<]*)?</a>' % lugares)
        self._en_la_tabla = re.compile(r'"(%s)":\["[^"]*"' % lugares)

    def _oficio(self, lugar: str) -> str:
        return self.tabla[lugar][1]

    def __call__(self, texto: str) -> str:
        texto = self._de_las_ruedas.sub(lambda h: con_el_lugar('rueda.html', _DE_LAS_RUEDAS[h.group(1)]), texto)
        return self._enlace.sub(lambda h: con_el_lugar(self.tabla[h.group(1)][0], h.group(1)), texto)

    def en_el_mapa(self, texto: str) -> str:
        texto = self._letrero.sub(lambda h: '%s · %s"' % (h.group(1), self._oficio(h.group(2))), self(texto))
        return self._zona.sub(lambda h: '%s <small>(%s)</small></a>' % (h.group(1), self._oficio(h.group(2))), texto)

    def en_la_tabla(self, texto: str) -> str:
        return self._en_la_tabla.sub(lambda h: '"%s":["%s"' % (h.group(1), self.tabla[h.group(1)][0]), texto)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    muda = Mudanza(dato('lugares'))
    cuantas = sum(sitio.cambia(archivo, muda) for archivo in del_sitio(sitio))
    for archivo in ('isla.html', *sitio.archivos('ciudad-*.html')):
        cuantas += sitio.cambia(archivo, muda.en_el_mapa)
    sitio.cambia('lugares.js', muda.en_la_tabla)
    print('lugares: %d cambian de página; %d archivos del sitio y %d de las herramientas' % (len(muda.tabla), cuantas, de_las_herramientas(muda)))
