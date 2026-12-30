"""Los estilos de «Hoy por aquí», de lo más raro de cada tienda y de los sucesos sorpresa: un bloque en la hoja principal."""
from comun.parches import pon_bloque
from comun.sitio import Sitio

from cambios import HOJA, recurso, sin_opciones

configura = sin_opciones

BLOQUES = (('hoy por aquí', 'por-aqui.css'), ('sucesos sorpresa', 'sucesos.css'))


def ponlos(hoja: str) -> str:
    for nombre, archivo in BLOQUES:
        hoja = pon_bloque(hoja, nombre, recurso(archivo))
    return hoja


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hoja = sitio.unico(HOJA)
    print('estilos: %s %s' % (hoja, 'puesta al día' if sitio.cambia(hoja, ponlos) else 'ya estaba al día'))
