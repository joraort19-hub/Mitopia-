"""Lo que de las pociones se ve en cualquier página: el frasquito de los mapas, la tira y la animación al tomar una. Es un
bloque de ``portal.*.css``. Los estilos de las cuatro páginas propias van con sus módulos (``recursos/pociones/pociones.css``)."""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

configura = sin_opciones


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    cual = sitio.unico('portal.[0-9a-f]*.css')
    print('estilos: %s' % cual if sitio.cambia(cual, lambda hoja: parches.pon_bloque(hoja, 'pociones', recurso('en-todas.css'))) else 'estilos: sin cambios')
