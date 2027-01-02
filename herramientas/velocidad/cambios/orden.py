"""En qué orden pide cada página lo que necesita.

Como casi nada se enseña hasta que el portal dibuja, en un celular con mala señal la página pasaba de cuatro segundos vacía. La cabeza de
cada página anuncia sus guiones desde el principio (el porqué, en comun/anuncios.py de herramientas/paquetes).

También cambia lo que toda página espera (la hoja del portal, la de los temas y pref.js) por su copia ligera, que arma
herramientas/portal. Se corre de nuevo cuando una página nueva entra o cambia de guiones; el cierre lo revisa.
"""
import re

from comun import anuncios
from comun.sitio import Sitio

LIGERAS = (                                              # lo que se edita y la copia que se carga
    (re.compile(r'(?<=<link rel="stylesheet" href=")portal\.[0-9a-f]+\.css(?=">)'), 'portal-min.css'),
    (re.compile(r'(?<=<link rel="stylesheet" href=")pieles\.css(?=">)'), 'pieles-min.css'),
    (re.compile(r'(?<=<script src=")pref\.js(?="></script>)'), 'pref-min.js'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_lo_ligero(pagina: str) -> str:
    for original, copia in LIGERAS:
        pagina = original.sub(copia, pagina)
    return pagina


def pon(pagina: str) -> str:
    return anuncios.al_dia(con_lo_ligero(pagina))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    paginas = sitio.archivos('*.html')
    print('orden: %d de %d páginas cambiaron' % (sum(sitio.cambia(pagina, pon) for pagina in paginas), len(paginas)))
