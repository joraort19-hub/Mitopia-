"""En qué orden pide cada página lo que necesita.

El navegador no adelanta lo que viene más abajo en una página con política de seguridad (la etiqueta Content-Security-Policy): pide cada
guion cuando llega a él, uno detrás de otro y después de las imágenes. Como nada se enseña hasta que el portal dibuja, en un celular con mala
señal la página pasaba de cuatro segundos vacía. Por eso la cabeza de cada página los anuncia todos desde el principio, en el orden en que
se usan y antes de que empiecen a bajar las imágenes.

También cambia lo que toda página espera (la hoja del portal, la de los temas y pref.js) por su copia ligera, que arma
herramientas/portal. Se corre de nuevo cuando una página nueva entra o cambia de guiones; el cierre lo revisa.
"""
import re

from comun import parches
from comun.sitio import Sitio

PREFERENCIAS = '<script src="pref-min.js"></script>'
LIGERAS = (                                              # lo que se edita y la copia que se carga
    (re.compile(r'(?<=<link rel="stylesheet" href=")portal\.[0-9a-f]+\.css(?=">)'), 'portal-min.css'),
    (re.compile(r'(?<=<link rel="stylesheet" href=")pieles\.css(?=">)'), 'pieles-min.css'),
    (re.compile(r'(?<=<script src=")pref\.js(?="></script>)'), 'pref-min.js'),
)
_ANUNCIOS = re.compile(r'(?:<link rel="preload" href="[^"]+\.js" as="script">)+\n')
_GUION = re.compile(r'<script src="([^":]+\.js)"[^>]*></script>')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_lo_ligero(pagina: str) -> str:
    for original, copia in LIGERAS:
        pagina = original.sub(copia, pagina)
    return pagina


def con_los_anuncios(pagina: str) -> str:
    """La página con un anuncio por guion, justo antes del primero. Las que no usan el portal se quedan igual."""
    pagina = _ANUNCIOS.sub('', pagina)
    if PREFERENCIAS not in pagina:
        return pagina
    guiones = list(dict.fromkeys(_GUION.findall(pagina)))
    anuncios = ''.join('<link rel="preload" href="%s" as="script">' % guion for guion in guiones)
    return parches.reemplaza(pagina, PREFERENCIAS, anuncios + '\n' + PREFERENCIAS)


def pon(pagina: str) -> str:
    return con_los_anuncios(con_lo_ligero(pagina))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    paginas = sitio.archivos('*.html')
    print('orden: %d de %d páginas cambiaron' % (sum(sitio.cambia(pagina, pon) for pagina in paginas), len(paginas)))
