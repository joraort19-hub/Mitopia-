"""Lo que de la Copa se ve en cualquier página: el anuncio, el listón, la cuenta regresiva y el emblema de los mapas. Es un bloque de
``portal.*.css``. Los estilos de las páginas propias van con sus módulos (``recursos/copa/copa.css``)."""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

configura = sin_opciones


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    cual = sitio.unico('portal.[0-9a-f]*.css')
    print('estilos: %s' % cual if sitio.cambia(cual, lambda hoja: parches.pon_bloque(hoja, 'copa', recurso('en-todas.css'))) else 'estilos: sin cambios')
