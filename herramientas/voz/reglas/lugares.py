"""El artículo de una tierra cuando su nombre va dentro de un enlace: «Juego 3D del <a …>Oasis Espejismo</a>».

La tabla de correcciones ve cada texto por separado y no alcanza a la preposición que quedó del otro lado de la etiqueta.
"""
import re

from comun.lugares import ARTICULOS, con_articulo

_ETIQUETAS_Y_LUGAR = r'(?P<etiquetas>(?:<(?:a|b|strong|em)\b[^>]*>)+)(?P<lugar>%s)\b' % '|'.join(ARTICULOS)
_CON_PREPOSICION = re.compile(r'\b(?P<preposicion>de|a|en|por|[Dd]esde|hacia)(?: la| el)? ' + _ETIQUETAS_Y_LUGAR)
_CON_ARTICULO = re.compile(r'\b(?P<articulo>[Ll]a|[Ee]l) ' + _ETIQUETAS_Y_LUGAR)


def _con_su_preposicion(hallado: re.Match) -> str:
    return con_articulo(hallado['preposicion'], hallado['lugar']).removesuffix(hallado['lugar']) + hallado['etiquetas'] + hallado['lugar']


def _con_su_articulo(hallado: re.Match) -> str:
    articulo = ARTICULOS[hallado['lugar']]
    return '%s %s%s' % (articulo.capitalize() if hallado['articulo'][0].isupper() else articulo, hallado['etiquetas'], hallado['lugar'])


def con_articulos(pagina: str) -> str:
    """La página con el artículo que le toca a cada nombre que va dentro de una etiqueta. Lo que ya estaba bien queda igual."""
    return _CON_ARTICULO.sub(_con_su_articulo, _CON_PREPOSICION.sub(_con_su_preposicion, pagina))
