"""Lo que se halló al revisar la versión y venía de antes.

 - Base de datos, en celular: cada renglón de la tabla se vuelve una ficha, pero sus casillas conservaban el fondo rayado y, de
   noche, la tabla seguía blanca. Ahora la ficha tiene un solo fondo.
 - Mundo, de noche: el renglón de la tierra que vive su hora dorada llevaba letra clara sobre amarillo claro.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import sin_opciones

configura = sin_opciones

CASILLA_DE_FICHA = 'table.fichas td{display:block;border:0;padding:0}'
UN_SOLO_FONDO = 'table.fichas td{display:block;border:0;padding:0;background:none!important}html.noche table.tabla.fichas{background:var(--papel)}'

HORA_DORADA = '.dorada240{background:#fff3c4;font-weight:700}'
HORA_DORADA_DE_NOCHE = HORA_DORADA + 'html.noche .dorada240{background:#4a3a12}'


def arregla(hoja: str) -> str:
    hoja = parches.reemplaza(hoja, CASILLA_DE_FICHA, UN_SOLO_FONDO)
    return parches.reemplaza(hoja, HORA_DORADA, HORA_DORADA_DE_NOCHE)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia(sitio.unico('portal.[0-9a-f]*.css'), arregla)
    print('arreglos: las fichas de Base de datos y la hora dorada, legibles de noche')
