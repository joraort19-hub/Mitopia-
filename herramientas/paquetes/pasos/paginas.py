"""Páginas nuevas a partir de una que ya existe.

El sitio no tiene plantillas: una página nueva sale de otra del mismo tipo, que hace de molde. Del molde quedan el
marco, las hojas de estilo y los guiones, con sus huellas; cambian el título, la descripción y el contenido.
"""
import html
import re

from comun import parches

# El contenido de una página va entre el aviso y el cierre de <main>.
ANTES_DEL_CONTENIDO = '<div id="aviso" class="aviso" role="status" hidden></div>\n'
DESPUES_DEL_CONTENIDO = '\n</main>'
# Lo que <body> dice de la página: su tipo (el portal elige con él qué hacer) y de cuál se trata.
_IDENTIDAD = re.compile(r'data-pagina="[^"]*" data-id="[^"]*"')


def con_titulo(molde: str, titulo: str, descripcion: str) -> str:
    """El molde con el título y la descripción de la página nueva, en la pestaña y al compartirla."""
    titulo, descripcion = html.escape(titulo + ' · Mitopía'), html.escape(descripcion)
    pagina = parches.sustituye_entre(molde, '<title>', '</title>', titulo)
    pagina = parches.sustituye_entre(pagina, '<meta name="description" content="', '">', descripcion)
    pagina = parches.sustituye_entre(pagina, '<meta property="og:title" content="', '">', titulo)
    return parches.sustituye_entre(pagina, '<meta property="og:description" content="', '">', descripcion)


def con_identidad(pagina: str, tipo: str, cual: str) -> str:
    """La página con ese tipo («juego», «aventura») y ese identificador (el juego, la tierra) en su <body>."""
    identidad = 'data-pagina="%s" data-id="%s"' % (html.escape(tipo), html.escape(cual))
    pagina, veces = _IDENTIDAD.subn(identidad, pagina)
    if veces != 1:
        raise parches.ParcheNoAplica('la página dice su tipo %d veces y se esperaba 1' % veces)
    return pagina


def con_contenido(pagina: str, contenido: str) -> str:
    """La página con ese contenido en lugar del que traía."""
    return parches.sustituye_entre(pagina, ANTES_DEL_CONTENIDO, DESPUES_DEL_CONTENIDO, contenido.strip('\n'))
