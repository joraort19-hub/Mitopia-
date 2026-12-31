"""Las novedades ordenadas (P17): El Heraldo repartido por meses y una lista con lo que trajo cada versión.

Qué deja este paso en el sitio:
 1. ``noticias.html`` con las noticias más nuevas y la puerta a cada mes; ``heraldo-AAAA-MM.html``, una página por mes, y
    ``noticias.html?hoja=novedades``. Las tres las arma ``pasos/heraldo.py`` (herramientas/paquetes), que también corre el cierre de
    cada versión: de aquí en adelante se ordenan solas.
 2. ``heraldo.css`` y ``heraldo-archivo.js``, que lleva los enlaces viejos (noticias.html#n26-5) a su mes.
"""
from comun.sitio import Sitio
from pasos import heraldo

from cambios import recurso

HOJA, GUION = 'heraldo.css', 'heraldo-archivo.js'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    for archivo in (HOJA, GUION):
        sitio.escribe(archivo, recurso(archivo))
    cuantas = heraldo.al_dia(sitio)
    print('novedades: %d noticias en %d meses, y %s' % (cuantas, len(sitio.archivos(heraldo.MESES)), heraldo.NOVEDADES))
