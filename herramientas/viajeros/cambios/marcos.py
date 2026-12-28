"""``img/marcos/``: los marcos de avatar, dibujados con código (``dibujos/marcos.py``)."""
from comun.sitio import Sitio

from cambios import sin_opciones
from dibujos import marcos

configura = sin_opciones


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.carpeta('img/marcos')
    for marco in marcos.MARCOS:
        sitio.escribe('img/marcos/%s.svg' % marco.__name__, marcos.dibuja(marco))
    print('marcos: %d' % len(marcos.MARCOS))
