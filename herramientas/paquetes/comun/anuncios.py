"""Los guiones de una página, anunciados en su cabeza.

El navegador no adelanta lo que viene más abajo en una página con política de seguridad (la etiqueta Content-Security-Policy): pide cada
guion cuando llega a él, uno detrás de otro y después de las imágenes. Por eso la cabeza los anuncia todos desde el principio, en el orden
en que se usan, y entre las preferencias y los demás va lo único que se ve sin esperarlos: el encabezado y, en la portada, el dibujo de la
bienvenida. Lo pone en todo el sitio el paso «orden» de herramientas/velocidad; quien arma una página a partir de otra, también.
"""
import re

from comun import parches

PREFERENCIAS = '<script src="pref-min.js"></script>'
_DE_PREFERENCIAS = '<link rel="preload" href="pref-min.js" as="script">'
_ANUNCIOS = re.compile(r'^<link rel="preload" .*as="script">.*\n', re.M)
_GUION = re.compile(r'<script src="([^":]+\.js)"[^>]*></script>')

# El encabezado del tema con que abre Mitopía: quien eligió otro baja este una vez, y se le queda guardado.
# El de 880 px alcanza para casi todas las pantallas (ver el paso «imagenes» de herramientas/velocidad).
PANTALLA_DOBLE = '(min-width:821px) and (min-resolution:1.5dppx)'
_DIBUJO = '<link rel="preload" href="%s" as="image" type="image/avif" media="%s" fetchpriority="high">'
ENCABEZADO = (_DIBUJO % ('img/pieles/bosque-880.avif', 'not all and ' + PANTALLA_DOBLE)
              + _DIBUJO % ('img/pieles/bosque-1320.avif', PANTALLA_DOBLE))
# La fuente de la bienvenida que le toca a esta pantalla, tal como la dice su <picture>.
_BIENVENIDA = re.compile(r'<picture class="llegada-mundo"><source media="([^"]+)" type="image/avif" srcset="([^"]+)" sizes="([^"]+)">'
                         r'.*?<source type="image/avif" srcset="([^"]+)" sizes="([^"]+)">', re.S)
_DIBUJO_A_LA_MEDIDA = '<link rel="preload" as="image" type="image/avif" media="%s" imagesrcset="%s" imagesizes="%s" fetchpriority="high">'


def _lo_que_se_ve_primero(pagina: str) -> str:
    bienvenida = _BIENVENIDA.search(pagina)
    if not bienvenida:
        return ENCABEZADO
    en_celular, suyas, su_ancho, las_demas, otro_ancho = bienvenida.groups()
    return (ENCABEZADO + _DIBUJO_A_LA_MEDIDA % (en_celular, suyas, su_ancho)
            + _DIBUJO_A_LA_MEDIDA % ('not all and ' + en_celular, las_demas, otro_ancho))


def al_dia(pagina: str) -> str:
    """La página con sus anuncios, justo antes del primer guion. Las que no usan el portal se quedan igual."""
    pagina = _ANUNCIOS.sub('', pagina)
    if PREFERENCIAS not in pagina:
        return pagina
    anuncios = ''.join('<link rel="preload" href="%s" as="script">' % guion for guion in dict.fromkeys(_GUION.findall(pagina)))
    anuncios = parches.reemplaza(anuncios, _DE_PREFERENCIAS, _DE_PREFERENCIAS + _lo_que_se_ve_primero(pagina))
    return parches.reemplaza(pagina, PREFERENCIAS, anuncios + '\n' + PREFERENCIAS)
