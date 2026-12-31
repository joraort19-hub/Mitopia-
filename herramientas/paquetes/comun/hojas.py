"""Las páginas del sitio y sus hojas.

Desde la v32.0 varias páginas viven en un solo archivo, cada una en su hoja: «comedor.html» trae el Comedor y los cuatro
platillos, y «comedor.html?hoja=sopa» abre el de la sopa. Qué hojas tiene cada página está en
``herramientas/hojas/datos/paginas.json``; cómo se arman, en ``herramientas/hojas``.

Aquí se leen, para que ninguna herramienta tenga que saber si algo está en un archivo propio o en una hoja: ``vistas`` da todo lo
que se puede visitar, con su dirección, su nombre y su contenido.
"""
import html as escapes
import json
import os
import re
from typing import Iterator, NamedTuple

from comun import parches
from comun.sitio import Sitio

_TABLA = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'hojas', 'datos', 'paginas.json')
MAIN = re.compile(r'(<main id="contenido" tabindex="-1">)(.*?)(</main>)', re.S)
_META = re.compile(r'<meta name="hoja" [^>]*>\n?')
_PLANTILLA = re.compile(r'<template data-hoja="([\w-]+)">\n?(.*?)\n?</template>\n?', re.S)
_ATRIBUTO = re.compile(r'([\w-]+)="([^"]*)"')
_CUERPO = re.compile(r'<body ([^>]*)>')
_TITULO = re.compile(r'<title>(.*?)</title>')
_DE_MITOPIA = ' · Mitopía'
PONE_LA_HOJA = '<script src="hojas.js"></script>'


def tabla() -> dict:
    with open(_TABLA, encoding='utf-8') as archivo:
        return json.load(archivo)


class Vista(NamedTuple):
    """Algo que se puede visitar: una página que está sola o una hoja de una página."""
    direccion: str            # «comedor.html?hoja=sopa»
    archivo: str              # «comedor.html»
    hoja: str                 # «sopa»; vacía si la página no tiene hojas
    titulo: str               # lo que dice su pestaña, sin « · Mitopía»
    cuerpo: dict[str, str]    # los atributos de su <body>: class, data-pagina, data-id, data-clima
    contenido: str            # lo que lleva dentro de <main>

    @property
    def pagina(self) -> str:
        return self.cuerpo.get('data-pagina', '')


def atributos(etiqueta: str) -> dict[str, str]:
    return {nombre: escapes.unescape(valor) for nombre, valor in _ATRIBUTO.findall(etiqueta)}


def direccion(archivo: str, hoja: str, es_la_portada: bool) -> str:
    """La primera hoja de una página es su portada: se abre con el puro nombre del archivo."""
    return archivo if es_la_portada else '%s?hoja=%s' % (archivo, hoja)


def con_el_lugar(direccion_: str, lugar: str) -> str:
    """La misma página, vista desde un lugar de los mapas: «comedor.html?hoja=pan&en=cempasuchil-panaderia-calabaza»."""
    return '%s%sen=%s' % (direccion_, '&' if '?' in direccion_ else '?', lugar)


def sin_lugar(direccion_: str) -> str:
    """La página y su hoja, sin el lugar desde donde se mira ni la acción que se pide."""
    archivo, _, pedido = direccion_.partition('?')
    hoja = next((parte for parte in pedido.split('&') if parte.startswith('hoja=')), '')
    return '%s?%s' % (archivo, hoja) if hoja else archivo


def clave_de(direccion_: str) -> str:
    """El nombre corto de una página: el de su hoja («gelatina») o el de su archivo («comedor»)."""
    archivo, _, hoja = sin_lugar(direccion_).partition('?hoja=')
    return hoja or archivo.removesuffix('.html')


def tiene_hojas(html: str) -> bool:
    return '<template data-hoja=' in html


def hojas_de(html: str) -> dict[str, str]:
    """El contenido de cada hoja de una página, por su clave y en su orden."""
    return dict(_PLANTILLA.findall(MAIN.search(html).group(2)))


def vistas_de(archivo: str, html: str) -> Iterator[Vista]:
    principal = MAIN.search(html)
    cuerpo = _CUERPO.search(html)
    if not principal or not cuerpo:
        return
    if not tiene_hojas(html):
        titulo = escapes.unescape(_TITULO.search(html).group(1)).removesuffix(_DE_MITOPIA)
        yield Vista(archivo, archivo, '', titulo, atributos(cuerpo.group(1)), principal.group(2))
        return
    contenidos = hojas_de(html)
    sin_portada = '<meta name="sin-portada"' in html
    for lugar, etiqueta in enumerate(_META.findall(html)):
        dice = atributos(etiqueta)
        clave = dice['content']
        suyo = {'class': dice['data-cuerpo'], 'data-pagina': dice['data-pagina'], 'data-id': dice.get('data-id', '')}
        if dice.get('data-clima'):
            suyo['data-clima'] = dice['data-clima']
        yield Vista(direccion(archivo, clave, not lugar and not sin_portada), archivo, clave, dice['data-titulo'], suyo, contenidos[clave])


def vistas(sitio: Sitio, patron: str = '*.html') -> Iterator[Vista]:
    """Todo lo que se puede visitar en el sitio, en orden de archivo y, dentro de cada uno, de hoja."""
    for archivo in sitio.archivos(patron):
        yield from vistas_de(archivo, sitio.lee(archivo))


def vista(sitio: Sitio, cual: str) -> Vista:
    """La que tiene esa dirección («comedor.html?hoja=sopa»)."""
    for una in vistas(sitio, cual.split('?')[0]):
        if una.direccion == cual:
            return una
    raise parches.ParcheNoAplica('no hay ninguna página en %s' % cual)


def existe(sitio: Sitio, cual: str) -> bool:
    """Si una dirección abre algo: su archivo está y, si pide una hoja, la tiene."""
    archivo = cual.split('?')[0]
    return sitio.existe(archivo) and any(una.direccion == sin_lugar(cual) for una in vistas(sitio, archivo))


def cambia_la_hoja(html: str, clave: str, cambio) -> str:
    """El html de la página con ``cambio(contenido) → contenido`` aplicado a una de sus hojas."""
    hechas = 0

    def con_el_cambio(plantilla: re.Match) -> str:
        nonlocal hechas
        if plantilla.group(1) != clave:
            return plantilla.group(0)
        hechas += 1
        return plantilla_de(clave, cambio(plantilla.group(2)))

    cambiado = _PLANTILLA.sub(con_el_cambio, html)
    if hechas != 1:
        raise parches.ParcheNoAplica('la hoja «%s» está %d veces y se esperaba 1' % (clave, hechas))
    return cambiado


def cambia(sitio: Sitio, cual: str, cambio) -> bool:
    """Aplica ``cambio(texto) → texto`` a lo que se abre en esa dirección: la página entera o solo su hoja. Dice si cambió algo."""
    una = vista(sitio, cual)
    return sitio.cambia(una.archivo, lambda html: cambia_la_hoja(html, una.hoja, cambio) if una.hoja else cambio(html))


def sola(html: str, clave: str) -> str:
    """La página como si solo tuviera esa hoja: sirve de molde para una página que no lleva pestañas."""
    contenido = hojas_de(html)[clave]
    html = MAIN.sub(lambda main: '%s\n%s\n%s' % (main.group(1), contenido, main.group(3)), sin_metas(html), count=1)
    return parches.quita(html, PONE_LA_HOJA + '\n')


def plantilla_de(clave: str, contenido: str) -> str:
    return '<template data-hoja="%s">\n%s\n</template>\n' % (clave, contenido.strip('\n'))


def sin_metas(html: str) -> str:
    return _META.sub('', html)
