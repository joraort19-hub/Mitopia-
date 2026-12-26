"""Lee de la página de un mapa las zonas que se pueden tocar (los ``<area>`` del mapa de imagen) y sus letreros."""
from __future__ import annotations

from html.parser import HTMLParser


class _LectorDeZonas(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.zonas: list[dict] = []

    def handle_starttag(self, etiqueta: str, atributos: list[tuple[str, str | None]]) -> None:
        if etiqueta != 'area':
            return
        datos = dict(atributos)
        if datos.get('shape', 'rect') != 'rect' or not datos.get('coords'):
            return
        zona = {'destino': datos.get('href', ''), 'caja': [float(n) for n in datos['coords'].split(',')]}
        if datos.get('data-etq'):
            # El letrero pintado en la ilustración: «x|y|ancho|alto|tamaño de letra».
            x, y, ancho, alto = (float(n) for n in datos['data-etq'].split('|')[:4])
            zona['letrero'] = [x, y, x + ancho, y + alto]
        self.zonas.append(zona)


def zonas_de_la_pagina(html: str) -> list[dict]:
    """Las zonas rectangulares de la página: ``[{'destino': href, 'caja': [x0, y0, x1, y1]}, ...]``.

    Las que tienen su letrero pintado en la ilustración traen además ``'letrero': [x0, y0, x1, y1]``.
    """
    lector = _LectorDeZonas()
    lector.feed(html)
    return lector.zonas
