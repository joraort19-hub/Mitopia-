"""Lo que se halló al revisar la versión y venía de antes.

 - Base de datos, en celular: cada renglón de la tabla se vuelve una ficha, pero sus casillas conservaban el fondo rayado y, de
   noche, la tabla seguía blanca. Ahora la ficha tiene un solo fondo.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import sin_opciones

configura = sin_opciones

CASILLA_DE_FICHA = 'table.fichas td{display:block;border:0;padding:0}'
UN_SOLO_FONDO = 'table.fichas td{display:block;border:0;padding:0;background:none!important}html.noche table.tabla.fichas{background:var(--papel)}'


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia(sitio.unico('portal.[0-9a-f]*.css'), lambda hoja: parches.reemplaza(hoja, CASILLA_DE_FICHA, UN_SOLO_FONDO))
    print('arreglos: las fichas de Base de datos, de un solo fondo')
