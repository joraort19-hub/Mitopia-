"""El Mirador de la copa, por capas: la vista, las nueve tierras y el barandal.

Qué deja este paso en el sitio:
 1. ``img/mirador/``: la vista acostada (computadora) y de pie (celular), y el barandal. Son dibujos de código mientras llegan
    los de JROV; sus archivos se llaman como los pide la guía, así que el dibujo nuevo solo cambia el archivo.
 2. En la hoja de estilo, el acomodo de las capas (``recursos/mirador.css``) en lugar del de antes.

Lo que se ve en la página lo arma ``portal/src/mundo/mirador.js``.
"""
import os

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, recurso, sin_opciones

configura = sin_opciones

CAPAS = ('cielo-ancho.svg', 'cielo-alto.svg', 'baranda.svg')
REGLAS_DE_ANTES = ('.mirador{', '.mir-sol{', '.mir-islas{', '.mir-isla{', '.mir-isla ', '.mir-isla.', '.mir-baranda{')


def con_el_acomodo_nuevo(hoja: str) -> str:
    return parches.pon_bloque(parches.sin_lineas(hoja, REGLAS_DE_ANTES), 'mirador', recurso('mirador.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.carpeta('img/mirador')
    for capa in CAPAS:
        with open(os.path.join(CARPETA, 'recursos', 'mirador', capa), 'rb') as archivo:
            sitio.escribe_bytes('img/mirador/' + capa, archivo.read())
    sitio.cambia(sitio.unico('nuevo.[0-9a-f]*.css'), con_el_acomodo_nuevo)
    print('mirador: %d capas' % len(CAPAS))
