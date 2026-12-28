"""Los nombres de las tierras con su artículo: «en la Caldera de Engranes», «del Centro de Mitopía», «al Oasis Espejismo».

Las frases que se arman solas pegaban el nombre tal cual («Fama en Caldera de Engranes»). Ahora lo piden con su preposición
a ``MITOPIA_VOZ.lugar`` (pref.js, paso «fechas»); en el portal, por la clave de la tierra, a ``$conLugar``
(``portal/src/nucleo/pagina.js``). Los títulos ganados («Leyenda de Centro de Mitopía») se guardan como están, porque el
servidor los compara letra por letra, y se corrigen al enseñarlos.

En las páginas ya escritas, corrige el artículo que quedó separado del nombre por la etiqueta de un enlace
(``reglas/lugares.py``); el resto lo hace la tabla del paso «textos».
"""
from comun import parches
from comun.sitio import Sitio

from reglas.lugares import con_articulos

CAMBIO_EN_LOS_LUGARES = ('volver a la tierra', '"Volver a " + tierra.nombre', 'MITOPIA_VOZ.lugar("Volver a", tierra.nombre)')


def configura(argumentos) -> None:
    """No necesita opciones."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('lugares.js', lambda lugares: parches.aplica_cambios(lugares, (CAMBIO_EN_LOS_LUGARES,)))
    corregidas = [pagina for pagina in sitio.archivos('*.html') if sitio.cambia(pagina, con_articulos)]
    print('lugares: el nombre de cada tierra, con su artículo; %d páginas cambiadas' % len(corregidas))
