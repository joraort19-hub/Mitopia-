"""``img/foto/familia-*.svg``: los marcos del retrato de familia, dibujados con código (``dibujos/cuadros.py``)."""
from comun.sitio import Sitio

from cambios import sin_opciones
from dibujos import cuadros

configura = sin_opciones


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    for cuadro in cuadros.CUADROS:
        sitio.escribe('img/foto/familia-%s.svg' % cuadro.__name__, cuadros.dibuja(cuadro))
    print('cuadros: %d' % len(cuadros.CUADROS))
