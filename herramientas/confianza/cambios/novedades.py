"""Las novedades ordenadas (P17): El Heraldo repartido por meses y una lista con lo que trajo cada versión.

Qué deja este paso en el sitio:
 1. ``noticias.html`` con las noticias más nuevas y la puerta a cada mes; ``heraldo-AAAA-MM.html``, una página por mes, y
    ``novedades.html``. Las tres las arma ``pasos/heraldo.py`` (herramientas/paquetes), que también corre el cierre de
    cada versión: de aquí en adelante se ordenan solas.
 2. ``heraldo.css`` y ``heraldo-archivo.js``, que lleva los enlaces viejos (noticias.html#n26-5) a su mes.
 3. portal.js: las páginas nuevas se leen sin cuenta. marco.*.js: el menú Comunidad y el «Historia» del pie, que llevaba a
    las noticias.
 4. El Mapa del sitio, el buscador y la portada.
"""
from comun import catalogo, parches
from comun.sitio import Sitio
from pasos import heraldo, mapa_del_sitio

from cambios import dato, recurso

HOJA, GUION = 'heraldo.css', 'heraldo-archivo.js'
TITULO = 'Qué hay de nuevo'
PALABRAS = 'que hay de nuevo novedades versiones historia cambios archivo'

_HOJA_DEL_PORTAL = '<link rel="stylesheet" href="pieles.css">'
_GUION_DEL_PORTAL = '<script src="portal.js"></script>\n'
_ABRE_EL_ARCHIVO, _CIERRA_EL_ARCHIVO = '<div class="caja"><h2>Archivo de versiones</h2>', '</details></div></div>'
# La tira «Ir a» tiene cinco lugares (herramientas/primera-pantalla/datos/tiras.json): entran las novedades y salen los Vecinos.
_TIRA = ('<a href="noticias.html" aria-current="page">El Heraldo</a>%s<a href="jugadores.html">Mundo en línea</a>'
         '<a href="plaza.html">Plaza en vivo</a>')

EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('páginas que se ven sin cuenta', 'especies:1,noticias:1,', 'especies:1,noticias:1,heraldo:1,novedades:1,'),
)
EN_EL_MARCO: tuple[parches.Cambio, ...] = (
    ('el pie', r'<a href=\"noticias.html\">Historia</a><br>', r'<a href=\"novedades.html\">Qué hay de nuevo</a><br>'),
    ('el menú Comunidad', r'El Heraldo</a><a href=\"visitas.html\">',
     r'El Heraldo</a><a href=\"novedades.html\"><i class=\"ic ic-periodico\" aria-hidden=\"true\"></i>Qué hay de nuevo</a>'
     r'<a href=\"visitas.html\">'),
)
EN_LAS_NOTICIAS: tuple[parches.Cambio, ...] = (
    ('la hoja de estilo', _HOJA_DEL_PORTAL, _HOJA_DEL_PORTAL + '<link rel="stylesheet" href="%s">' % HOJA),
    ('el guion del archivo', _GUION_DEL_PORTAL, _GUION_DEL_PORTAL + '<script src="%s"></script>\n' % GUION),
    ('«Ir a» lleva a las novedades', _TIRA % '' + '<a href="vecinos.html">Vecinos</a>', _TIRA % '<a href="novedades.html">Qué hay de nuevo</a>'),
)
EN_LA_PORTADA: tuple[parches.Cambio, ...] = (
    ('a dónde ir por lo anterior', '¿Buscas noticias anteriores? Visita el <a href="noticias.html">archivo de El Heraldo</a>.',
     '¿Buscas noticias anteriores? Visita <a href="noticias.html#meses">El Heraldo, mes por mes</a>, o mira '
     '<a href="novedades.html">qué trajo cada versión</a>.'),
)
# La noticia de la 24.1 abría con la entrada de la 24.0, copiada por error: el titular hablaba de una cosa y ella, de otra.
_LA_DE_LOS_CLUBES = '<article class="noticia tema-isla" id="n24-1">'
_ENTRADA_REPETIDA = ('<b>¡Novedad!</b> Cada día pasan viajeros por los mapas con un regalo, cada tierra tiene su hora dorada y ahora '
                     'ganas fama en ellas. Hay fiestas en el año y noches especiales con estrellas fugaces. Todo está en '
                     '<a href="mundo.html">Mundo vivo</a>.')
_ENTRADA_DE_LOS_CLUBES = ('<b>¡Novedad!</b> Cada club tiene su propio chat, y la estatua que ganas en la '
                          '<a href="coleccion.html">Gran Colección</a> ahora la ve todo el mundo en la <a href="plaza.html">Plaza</a>.')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def en_las_noticias(pagina: str) -> str:
    """noticias.html sin el archivo de versiones (ya está en novedades.html) y con la entrada de la 24.1 corregida."""
    pagina = parches.quita_entre(pagina, _ABRE_EL_ARCHIVO, _CIERRA_EL_ARCHIVO)
    antes, la_de_los_clubes, despues = pagina.partition(_LA_DE_LOS_CLUBES)
    pagina = antes + la_de_los_clubes + despues.replace(_ENTRADA_REPETIDA, _ENTRADA_DE_LOS_CLUBES, 1)
    return parches.aplica_cambios(pagina, EN_LAS_NOTICIAS)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    for archivo in (HOJA, GUION):
        sitio.escribe(archivo, recurso(archivo))
    sitio.cambia(heraldo.NOTICIAS, en_las_noticias)
    cuantas = heraldo.al_dia(sitio)
    sitio.cambia('index.html', lambda texto: parches.aplica_cambios(texto, EN_LA_PORTADA))
    sitio.cambia('portal.js', lambda texto: parches.aplica_cambios(texto, EN_EL_PORTAL))
    sitio.cambia(sitio.unico('marco.*.js'), lambda texto: parches.aplica_cambios(texto, EN_EL_MARCO))
    sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: catalogo.con_pagina(guion, heraldo.NOVEDADES, TITULO, PALABRAS))
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'),
                 lambda datos: catalogo.con_la_clave_de_la_copia(datos, dato('version')['version']))
    sitio.cambia(mapa_del_sitio.PAGINA, lambda mapa: mapa_del_sitio.con_la_cuenta(
        mapa_del_sitio.con_pagina(mapa, heraldo.NOVEDADES, TITULO, heraldo.NOTICIAS), sitio))
    print('novedades: %d noticias en %d meses, y %s' % (cuantas, len(sitio.archivos(heraldo.MESES)), heraldo.NOVEDADES))
