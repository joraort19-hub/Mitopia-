"""Los detalles del mundo en sus páginas: el acomodo y el estilo de los dibujos de ``datos/detalles.json``.

Quién pone cada dibujo lo dice el código del portal (``portal/src``); aquí van sus estilos y se jubilan los de las figuras de CSS que
hacían su trabajo: el brillo de los secretos, la estrella fugaz, la base de las estatuas y el podio.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

configura = sin_opciones

JUBILADOS = (
    '.brillo237', '@keyframes b237', '.quieto .brillo237', '@media (prefers-reduced-motion:reduce){.brillo237', '.mapa.con-antifaz .brillo237:before',
    '.hz237 li{', '.vin237',
    '/* estrella fugaz de las noches', '.estrella240', '@keyframes v240-fugaz',
    '.est-base{', '.est241 .est-base{',
    '.podio',
)


def _viste(hoja: str) -> str:
    return parches.pon_bloque(parches.sin_lineas(hoja, JUBILADOS), 'detalles del mundo', recurso('detalles.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    print('detalles: %s' % ('estilos al día' if sitio.cambia(sitio.unico('portal.*.css'), _viste) else 'sin cambios'))
