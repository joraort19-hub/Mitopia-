"""El Mirador de la copa, por capas: el acomodo de la vista, las nueve tierras y el barandal (``recursos/mirador.css``).

Los dibujos son de JROV y los deja en ``img/mirador/`` el paso ``dibujos`` de ``herramientas/ilustraciones``. Lo que se ve en
la página lo arma ``portal/src/mundo/mirador.js``.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

configura = sin_opciones

REGLAS_DE_ANTES = ('.mirador{', '.mir-sol{', '.mir-islas{', '.mir-isla{', '.mir-isla ', '.mir-isla.', '.mir-baranda{')


def con_el_acomodo_nuevo(hoja: str) -> str:
    return parches.pon_bloque(parches.sin_lineas(hoja, REGLAS_DE_ANTES), 'mirador', recurso('mirador.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia(sitio.unico('nuevo.[0-9a-f]*.css'), con_el_acomodo_nuevo)
    print('mirador: acomodo al día')
