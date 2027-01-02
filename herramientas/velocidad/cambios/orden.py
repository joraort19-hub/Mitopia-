"""En qué orden pide cada página lo que necesita.

El navegador no adelanta lo que viene más abajo en una página con política de seguridad (la etiqueta Content-Security-Policy): pide cada
guion cuando llega a él, uno detrás de otro y después de las imágenes. Como casi nada se enseña hasta que el portal dibuja, en un celular con
mala señal la página pasaba de cuatro segundos vacía. Por eso la cabeza de cada página los anuncia todos desde el principio, en el orden en
que se usan. Entre pref.js y los demás va lo único que se ve sin esperarlos: el encabezado y, en la portada, el dibujo de la bienvenida.

También cambia lo que toda página espera (la hoja del portal, la de los temas y pref.js) por su copia ligera, que arma
herramientas/portal. Se corre de nuevo cuando una página nueva entra o cambia de guiones; el cierre lo revisa.
"""
import re

from comun import parches
from comun.sitio import Sitio

PREFERENCIAS = '<script src="pref-min.js"></script>'
_DE_PREFERENCIAS = '<link rel="preload" href="pref-min.js" as="script">'
LIGERAS = (                                              # lo que se edita y la copia que se carga
    (re.compile(r'(?<=<link rel="stylesheet" href=")portal\.[0-9a-f]+\.css(?=">)'), 'portal-min.css'),
    (re.compile(r'(?<=<link rel="stylesheet" href=")pieles\.css(?=">)'), 'pieles-min.css'),
    (re.compile(r'(?<=<script src=")pref\.js(?="></script>)'), 'pref-min.js'),
)
_ANUNCIOS = re.compile(r'^<link rel="preload" .*as="script">.*\n', re.M)
_GUION = re.compile(r'<script src="([^":]+\.js)"[^>]*></script>')

# El encabezado del tema con que abre Mitopía: quien eligió otro baja este una vez, y se le queda guardado.
# El de 880 px alcanza para casi todas las pantallas (ver el paso «imagenes»).
PANTALLA_DOBLE = '(min-width:821px) and (min-resolution:1.5dppx)'
_DIBUJO = '<link rel="preload" href="%s" as="image" type="image/avif" media="%s" fetchpriority="high">'
ENCABEZADO = (_DIBUJO % ('img/pieles/bosque-880.avif', 'not all and ' + PANTALLA_DOBLE)
              + _DIBUJO % ('img/pieles/bosque-1320.avif', PANTALLA_DOBLE))
# La fuente de la bienvenida que le toca a esta pantalla, tal como la dice su <picture>.
_BIENVENIDA = re.compile(r'<picture class="llegada-mundo"><source media="([^"]+)" type="image/avif" srcset="([^"]+)" sizes="([^"]+)">'
                         r'.*?<source type="image/avif" srcset="([^"]+)" sizes="([^"]+)">', re.S)
_DIBUJO_A_LA_MEDIDA = '<link rel="preload" as="image" type="image/avif" media="%s" imagesrcset="%s" imagesizes="%s" fetchpriority="high">'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_lo_ligero(pagina: str) -> str:
    for original, copia in LIGERAS:
        pagina = original.sub(copia, pagina)
    return pagina


def _lo_que_se_ve_primero(pagina: str) -> str:
    bienvenida = _BIENVENIDA.search(pagina)
    if not bienvenida:
        return ENCABEZADO
    en_celular, suyas, su_ancho, las_demas, otro_ancho = bienvenida.groups()
    return (ENCABEZADO + _DIBUJO_A_LA_MEDIDA % (en_celular, suyas, su_ancho)
            + _DIBUJO_A_LA_MEDIDA % ('not all and ' + en_celular, las_demas, otro_ancho))


def con_los_anuncios(pagina: str) -> str:
    """La página con sus anuncios, justo antes del primer guion. Las que no usan el portal se quedan igual."""
    pagina = _ANUNCIOS.sub('', pagina)
    if PREFERENCIAS not in pagina:
        return pagina
    anuncios = ''.join('<link rel="preload" href="%s" as="script">' % guion for guion in dict.fromkeys(_GUION.findall(pagina)))
    anuncios = parches.reemplaza(anuncios, _DE_PREFERENCIAS, _DE_PREFERENCIAS + _lo_que_se_ve_primero(pagina))
    return parches.reemplaza(pagina, PREFERENCIAS, anuncios + '\n' + PREFERENCIAS)


def pon(pagina: str) -> str:
    return con_los_anuncios(con_lo_ligero(pagina))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    paginas = sitio.archivos('*.html')
    print('orden: %d de %d páginas cambiaron' % (sum(sitio.cambia(pagina, pon) for pagina in paginas), len(paginas)))
