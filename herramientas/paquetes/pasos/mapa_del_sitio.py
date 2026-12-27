"""El Mapa del sitio (sitio.html): todas las páginas que se pueden visitar, por temas y con el nombre que dice cada una.

Los temas y su orden viven en ``datos/mapa-del-sitio.json``. El mapa se arma completo cada vez, así que ninguna herramienta
le suma renglones: quien crea una página la anota en la tabla y llama a ``al_dia``. También lo llama el cierre de cada
versión. Una página que no está en ningún tema lo detiene, para que el mapa nunca se quede corto.
"""
import html as escapes
import re

from comun import datos, parches
from comun.sitio import Sitio
from comun.texto import sin_acentos

PAGINA = 'sitio.html'
_CUANTAS_PAGINAS = re.compile(r'(?<=Todas las páginas de Mitopía \()\d+(?=\)\.)')
_TERMINA_LA_CUENTA = ').</p>'
# Los lugares de cada tierra los pone herramientas/primera-pantalla (paso «moverse»), entre los temas y los juegos.
_ABRE_LOS_LUGARES, _CIERRA_LOS_LUGARES = '<!--lugares-de-las-tierras-->', '<!--/lugares-de-las-tierras-->'
_TERMINA_EL_MAPA = '\n</main>'
_TITULO = re.compile(r'<title>(.*?) · Mitopía</title>')
# Las de error, la de «sin conexión» y el Centro de mando no son lugares a los que se vaya.
_NO_SE_VISITAN = {'404.html', 'sin-conexion.html', 'mando.html'}
# Una dirección vieja que solo lleva a la de hoy tampoco cuenta (herramientas/surtido, «mudadas»).
_SOLO_LLEVA_A_OTRA = '<script src="mudada.js">'


class PaginaSinTema(Exception):
    """Hay páginas que se visitan y que la tabla no nombra, o que nombra dos veces."""


def las_que_se_visitan(sitio: Sitio) -> list[str]:
    return [archivo for archivo in sitio.archivos('*.html') if archivo not in _NO_SE_VISITAN and _SOLO_LLEVA_A_OTRA not in sitio.lee(archivo)]


def nombre_de(sitio: Sitio, archivo: str) -> str:
    """Cómo se llama una página: lo que dice su pestaña, sin « · Mitopía»."""
    titulo = _TITULO.search(sitio.lee(archivo))
    if not titulo:
        raise parches.ParcheNoAplica('%s no dice su nombre en <title>' % archivo)
    return escapes.unescape(titulo.group(1))


def _del_tema(sitio: Sitio, tema: dict, nombres: dict[str, str]) -> list[str]:
    """Las páginas de un tema: las que nombra la tabla, en su orden, y después las que comparten nombre de archivo."""
    primero = [pagina for pagina in tema['paginas'] if pagina in nombres]
    if 'y_los_demas' not in tema:
        return primero
    demas = [pagina for pagina in sitio.archivos(tema['y_los_demas']) if pagina in nombres and pagina not in primero]
    if tema['por'] == 'fecha':
        return primero + sorted(demas, reverse=True)
    return primero + sorted(demas, key=lambda pagina: sin_acentos(nombres[pagina]))


def _la_caja(titulo: str, paginas: list[str], nombres: dict[str, str]) -> str:
    renglones = ''.join('<li><a href="%s">%s</a></li>' % (pagina, escapes.escape(nombres[pagina])) for pagina in paginas)
    return '<div class="caja"><h2>%s</h2><div class="in"><ul style="columns:3">%s</ul></div></div>' % (escapes.escape(titulo), renglones)


def con_los_temas(mapa: str, sitio: Sitio, tabla: dict) -> str:
    """El mapa con cada página en su tema y la cuenta de cuántas hay."""
    paginas = las_que_se_visitan(sitio)
    nombres = {pagina: tabla['nombres'].get(pagina) or nombre_de(sitio, pagina) for pagina in paginas}
    antes, despues = ([(tema['titulo'], _del_tema(sitio, tema, nombres)) for tema in tabla[lugar]]
                      for lugar in ('antes_de_los_lugares', 'despues_de_los_lugares'))
    puestas = [pagina for _, del_tema in antes + despues for pagina in del_tema]
    mal_puestas = sorted(pagina for pagina in paginas if puestas.count(pagina) != 1)
    if mal_puestas:
        raise PaginaSinTema('en datos/mapa-del-sitio.json debe haber un tema, y solo uno, para: ' + ', '.join(mal_puestas))
    cajas_antes, cajas_despues = ('\n'.join(_la_caja(*tema, nombres) for tema in temas if tema[1]) for temas in (antes, despues))
    mapa, cuentas = _CUANTAS_PAGINAS.subn(str(len(paginas)), mapa)
    if cuentas != 1:
        raise parches.ParcheNoAplica('la cuenta de páginas del Mapa del sitio aparece %d veces y se esperaba 1' % cuentas)
    mapa = parches.sustituye_entre(mapa, _TERMINA_LA_CUENTA, _ABRE_LOS_LUGARES, cajas_antes)
    return parches.sustituye_entre(mapa, _CIERRA_LOS_LUGARES, _TERMINA_EL_MAPA, cajas_despues)


def al_dia(sitio: Sitio) -> bool:
    """Vuelve a armar el Mapa del sitio. Dice si cambió."""
    return sitio.cambia(PAGINA, lambda mapa: con_los_temas(mapa, sitio, datos.lee('mapa-del-sitio')))
