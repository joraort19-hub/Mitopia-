"""El Heraldo ordenado: las noticias repartidas por meses y las novedades de cada versión en una lista.

 · ``noticias.html`` enseña en su primera hoja solo las noticias más nuevas, y lleva a cada mes. La otra, «Qué hay de nuevo»,
   dice qué trajo cada versión, en un renglón, con enlace a su noticia.
 · ``heraldo-AAAA-MM.html`` guarda las de un mes, por día y plegadas: es el archivo, y nada se borra de ahí.

``al_dia`` deja las tres al corriente a partir de lo que haya en el sitio, y dice las fechas como en todo Mitopía
(«27 de diciembre, 2:55 p. m.»). La corre el cierre de cada versión, después de
poner su noticia, así que nadie tiene que ordenar nada a mano. Se puede correr varias veces.

El título y el resumen de cada versión salen de su noticia (el titular y la entrada). Los que se entienden mejor con otras
palabras, y el nombre de cada etapa, están en ``datos/novedades.json``. Lo anterior a la 22.1 no tuvo noticia por versión:
está en ``datos/versiones-anteriores.json``.
"""
import itertools
import re
from typing import NamedTuple

from comun import anuncios, datos, fechas, hojas, parches
from comun.sitio import Sitio
from pasos import paginas

NOTICIAS, PORTADA = 'noticias.html', 'index.html'
LO_MAS_NUEVO, LAS_NOVEDADES = 'noticias', 'novedades'    # las dos hojas de noticias.html
NOVEDADES = hojas.direccion(NOTICIAS, LAS_NOVEDADES, es_la_portada=False)
MESES = 'heraldo-*.html'
AL_MANIFIESTO = (MESES,)
EN_NOTICIAS = 6                                     # las que se leen completas en noticias.html
PRIMERA_CON_NOTICIA = (22, 1)                       # desde esta versión, cada una tiene su noticia
ETAPAS_JUNTAS = 17                                  # hasta esta, las versiones van juntas en un solo grupo

# Cuándo salió una noticia: como la escribe su plantilla («2026-12-27</time> a las 14:55 HM») y como se lee («27 de diciembre, 2:55 p. m.»).
_CUANDO_DE_LA_PLANTILLA = re.compile(r'<time data-fecha="([\d-]+)">[^<]*</time> a las ([\d:]+) HM')
_CUANDO_SE_LEE = '<time data-fecha="%s" datetime="%sT%s">%s, %s</time>'

# Una noticia como la pone el cierre, y la misma ya archivada en la página de su mes.
_NOTICIA = re.compile(
    r'<article class="noticia (?P<tema>[\w-]+)" id="(?P<id>n\d+-\d+)"><div class="noticia-cab">(?P<cara>.*?)'
    r'<div><h3>(?P<titulo>.*?)</h3><small>Publicado por <b>(?P<firma>.*?)</b> el <time data-fecha="(?P<fecha>[\d-]+)" '
    r'datetime="[\d-]+T(?P<hora>[\d:]+)">[^<]*</time></small></div><button class="meg".*?</button></div>'
    r'<div class="noticia-cuerpo">(?P<cuerpo>.*?)</div></article>', re.S)
_ARCHIVADA = re.compile(
    r'<article class="archivada (?P<tema>[\w-]+)" id="(?P<id>n\d+-\d+)"><details><summary>(?P<cara>.*?)'
    r'<h3>(?P<titulo>.*?)</h3><small><b>(?P<firma>.*?)</b> · <time datetime="(?P<fecha>[\d-]+)T(?P<hora>[\d:]+)">[^<]*</time>'
    r'</small></summary><div class="archivada-cuerpo">(?P<cuerpo>.*?)<p class="archivada-gusta"><button class="meg".*?</article>', re.S)
_UN_ARTICULO = re.compile(r'<article class="(?:noticia|archivada) .*?</article>\n?', re.S)
_ENTRADA = re.compile(r'<div class="verde">(.*?)</div>|<p>(.*?)</p>', re.S)
_SALUDO = re.compile(r'^¡Novedad!\s*')
_ETIQUETA = re.compile(r'<[^>]+>')

_ABRE_LOS_MESES, _CIERRA_LOS_MESES = '<!--heraldo-por-meses-->', '<!--/heraldo-por-meses-->'
_LAS_FIESTAS = '<div class="caja" id=fiestas>'
_ABRE_LAS_VERSIONES = '<section class="de-hoy"'


class Noticia(NamedTuple):
    id: str
    tema: str
    cara: str
    titulo: str
    firma: str
    fecha: str                # AAAA-MM-DD
    hora: str                 # HH:MM, hora de Mitopía
    cuerpo: str

    @property
    def mes(self) -> str:
        return self.fecha[:7]

    @property
    def version(self) -> tuple[int, int]:
        mayor, menor = self.id[1:].split('-')
        return int(mayor), int(menor)

    @property
    def resumen(self) -> str:
        """La entrada de la noticia, o su primer párrafo, sin etiquetas y sin el «¡Novedad!»."""
        entrada = _ENTRADA.search(self.cuerpo)
        return _SALUDO.sub('', sin_etiquetas(next(filter(None, entrada.groups())))) if entrada else ''


class Entrega(NamedTuple):
    """Un renglón de «Qué hay de nuevo». Las que tienen noticia llevan resumen y enlace; las anteriores, su lista de cambios."""
    version: tuple[int, int]
    titulo: str
    resumen: str = ''
    enlace: str = ''
    cambios: tuple[str, ...] = ()

    @property
    def numero(self) -> str:
        return '%d.%d' % self.version


def sin_etiquetas(texto: str) -> str:
    return _ETIQUETA.sub('', texto).strip()


def archivo_del_mes(mes: str) -> str:
    return 'heraldo-%s.html' % mes


def nombre_del_mes(mes: str) -> str:
    anio, numero = mes.split('-')
    return '%s de %s' % (fechas.MESES[int(numero) - 1].capitalize(), anio)


def _cuantas(numero: int, una: str, varias: str) -> str:
    return '1 ' + una if numero == 1 else '%d %s' % (numero, varias)


def con_las_fechas_dichas(pagina: str) -> str:
    """La página con la fecha de cada noticia como se lee. Las que ya estaban así no cambian."""
    return _CUANDO_DE_LA_PLANTILLA.sub(
        lambda cuando: _CUANDO_SE_LEE % (cuando[1], cuando[1], cuando[2], fechas.dia(cuando[1]), fechas.hora(cuando[2])), pagina)


# ---------- leer lo que hay ----------
def las_noticias(pagina: str) -> list[Noticia]:
    """Las noticias de una página, archivadas o no. Si alguna no tiene la forma esperada, falla: no se pierde en silencio."""
    leidas = []
    for articulo in _UN_ARTICULO.finditer(con_las_fechas_dichas(pagina)):
        partes = _NOTICIA.match(articulo.group(0)) or _ARCHIVADA.match(articulo.group(0))
        if not partes:
            raise parches.ParcheNoAplica('una noticia no tiene la forma esperada: %s…' % articulo.group(0)[:120])
        leidas.append(Noticia(**partes.groupdict()))
    return leidas


def todas(sitio: Sitio) -> list[Noticia]:
    """Las de noticias.html y las de los meses, de la más nueva a la más vieja. Si una está en los dos lados, vale la primera."""
    juntas: dict[str, Noticia] = {}
    for pagina in [NOTICIAS, *sitio.archivos(MESES)]:
        for noticia in las_noticias(sitio.lee(pagina)):
            juntas.setdefault(noticia.id, noticia)
    return sorted(juntas.values(), key=lambda noticia: (noticia.fecha, noticia.hora), reverse=True)


# ---------- la página de un mes ----------
def _archivada(noticia: Noticia) -> str:
    return ('<article class="archivada %(tema)s" id="%(id)s"><details><summary>%(cara)s<h3>%(titulo)s</h3><small><b>%(firma)s</b> · '
            '<time datetime="%(fecha)sT%(hora)s">%(se_dice)s</time></small></summary><div class="archivada-cuerpo">%(cuerpo)s'
            '<p class="archivada-gusta"><button class="meg" data-post="%(id)s" aria-label="Me gusta"><i class="ic ic-corazon" '
            'aria-hidden="true"></i><span>0</span></button></p></div></details></article>'
            % {**noticia._asdict(), 'se_dice': fechas.hora(noticia.hora)})


def _los_dias(noticias: list[Noticia]) -> str:
    dias = []
    for fecha, del_dia in itertools.groupby(noticias, key=lambda noticia: noticia.fecha):
        dias.append('<h2 class="dia"><span>%s</span></h2>\n%s'
                    % (fechas.dia_de_la_semana(fecha), '\n'.join(_archivada(noticia) for noticia in del_dia)))
    return '\n'.join(dias)


def pagina_del_mes(molde: str, mes: str, noticias: list[Noticia], meses: list[str]) -> str:
    """La página de un mes, con las noticias más nuevas de molde."""
    titulo = 'El Heraldo · ' + nombre_del_mes(mes)
    cuantas = _cuantas(len(noticias), 'noticia', 'noticias')
    enlaces = ''.join('<a href="%s"%s>%s</a>' % (archivo_del_mes(uno), ' aria-current="page"' if uno == mes else '', nombre_del_mes(uno))
                      for uno in meses)
    contenido = datos.recurso('heraldo-mes.html').format(mes=nombre_del_mes(mes), cuantas=cuantas, meses=enlaces,
                                                         dias=_los_dias(noticias))
    pagina = paginas.con_titulo(molde, titulo, '%s de Mitopía, día por día' % cuantas.capitalize())
    pagina = paginas.con_identidad(pagina, 'heraldo', mes)
    # La encuesta, el buzón y las noticias de JROV solo van en noticias.html.
    return anuncios.al_dia(parches.quita(paginas.con_contenido(pagina, contenido), '<script src="heraldo.js"></script>\n'))


# ---------- noticias.html ----------
def _caja_de_los_meses(por_mes: dict[str, list[Noticia]]) -> str:
    """Los enlaces a cada mes. «data-notas» dice qué noticias tiene, para que un enlace viejo (#n26-5) encuentre la suya."""
    renglones = ''.join(
        '<li><a href="%s" data-notas="%s"><b>%s</b><small>%s</small></a></li>'
        % (archivo_del_mes(mes), ' '.join(noticia.id for noticia in noticias), nombre_del_mes(mes),
           _cuantas(len(noticias), 'noticia', 'noticias')) for mes, noticias in por_mes.items())
    return ('%s<div class="caja" id="meses"><h2>Todas las noticias, mes por mes</h2><div class="in"><ul class="meses">%s'
            '<li><a class="meses-novedades" href="%s"><b>Qué hay de nuevo</b><small>cada versión, en un renglón</small></a></li></ul>'
            '</div></div>%s' % (_ABRE_LOS_MESES, renglones, NOVEDADES, _CIERRA_LOS_MESES))


def con_las_mas_nuevas(pagina: str, nuevas: set[str], por_mes: dict[str, list[Noticia]]) -> str:
    """noticias.html con esas noticias y la caja de los meses, que va antes del calendario de fiestas."""
    pagina = _UN_ARTICULO.sub(
        lambda articulo: articulo.group(0) if las_noticias(articulo.group(0))[0].id in nuevas else '', pagina)
    if _ABRE_LOS_MESES in pagina:
        pagina = parches.quita_entre(pagina, _ABRE_LOS_MESES, _CIERRA_LOS_MESES)
    return parches.reemplaza(pagina, _LAS_FIESTAS, _caja_de_los_meses(por_mes) + _LAS_FIESTAS)


# ---------- «Qué hay de nuevo» ----------
def las_entregas(noticias: list[Noticia]) -> list[Entrega]:
    """Todas las versiones, de la más nueva a la primera."""
    escritas = datos.lee('novedades')
    entregas = []
    for noticia in noticias:
        if noticia.version >= PRIMERA_CON_NOTICIA:
            numero = '%d.%d' % noticia.version
            entregas.append(Entrega(noticia.version, noticia.titulo, escritas['resumenes'].get(numero, noticia.resumen),
                                    '%s#%s' % (archivo_del_mes(noticia.mes), noticia.id)))
    for numero, cambios in datos.lee('versiones-anteriores').items():
        mayor, menor = map(int, numero.split('.'))
        entregas.append(Entrega((mayor, menor), escritas['epocas'][str(mayor)] if mayor <= ETAPAS_JUNTAS else '',
                                cambios=tuple(cambios)))
    return sorted(entregas, key=lambda entrega: entrega.version, reverse=True)


def _renglon(entrega: Entrega) -> str:
    version = '<b class="version">%s</b>' % entrega.numero
    if entrega.enlace:
        return '<li>%s<div><a href="%s">%s</a><p>%s</p></div></li>' % (version, entrega.enlace, entrega.titulo, entrega.resumen)
    titulo = '<strong>%s</strong>' % entrega.titulo if entrega.titulo else ''
    return '<li>%s<div>%s<ul>%s</ul></div></li>' % (version, titulo, ''.join('<li>%s</li>' % cambio for cambio in entrega.cambios))


def _las_etapas(entregas: list[Entrega]) -> str:
    """Un grupo que se abre por cada número entero de versión; los primeros, todos juntos. El más nuevo ya viene abierto."""
    nombres = datos.lee('novedades')['epocas']
    grupos = []
    for etapa, de_la_etapa in itertools.groupby(entregas, key=lambda entrega: max(entrega.version[0], ETAPAS_JUNTAS)):
        juntas = list(de_la_etapa)
        if etapa == ETAPAS_JUNTAS:
            titulo, nombre = 'Versiones %d a %d' % (juntas[-1].version[0], etapa), 'Los primeros pasos'
        else:
            titulo, nombre = 'Versión %d' % etapa, nombres.get(str(etapa), '')
        grupos.append('<details%s><summary><b>%s</b><span>%s</span><small>%s</small></summary><ol>%s</ol></details>'
                      % ('' if grupos else ' open', titulo, nombre, _cuantas(len(juntas), 'entrega', 'entregas'),
                         ''.join(map(_renglon, juntas))))
    return '\n'.join(grupos)


def con_las_entregas(hoja: str, entregas: list[Entrega]) -> str:
    """«Qué hay de nuevo» con esas versiones. Lo de arriba (el título y las pestañas) se queda como está."""
    arriba, abre, _ = hoja.partition(_ABRE_LAS_VERSIONES)
    if not abre:
        raise parches.ParcheNoAplica('«Qué hay de nuevo» no tiene dónde poner las versiones')
    ultima = entregas[0]
    return arriba + datos.recurso('novedades.html').format(version=ultima.numero, titulo=ultima.titulo, resumen=ultima.resumen,
                                                           enlace=ultima.enlace, epocas=_las_etapas(entregas))


# ---------- lo que corre el cierre ----------
def lo_tiene(sitio: Sitio) -> bool:
    """Si el sitio ya tiene El Heraldo por meses."""
    return sitio.existe(NOTICIAS) and hojas.tiene_hojas(sitio.lee(NOTICIAS))


def al_dia(sitio: Sitio) -> int:
    """Reparte las noticias en sus meses y rehace «Qué hay de nuevo». Devuelve cuántas noticias hay en total."""
    for pagina in filter(sitio.existe, (NOTICIAS, PORTADA)):
        sitio.cambia(pagina, con_las_fechas_dichas)
    noticias = todas(sitio)
    por_mes = {mes: list(del_mes) for mes, del_mes in itertools.groupby(noticias, key=lambda noticia: noticia.mes)}
    sitio.cambia(NOTICIAS, lambda pagina: con_las_mas_nuevas(pagina, {una.id for una in noticias[:EN_NOTICIAS]}, por_mes))
    sitio.cambia(NOTICIAS, lambda pagina: hojas.cambia_la_hoja(
        pagina, LAS_NOVEDADES, lambda hoja: con_las_entregas(hoja, las_entregas(noticias))))
    molde = hojas.sola(sitio.lee(NOTICIAS), LO_MAS_NUEVO)
    for mes, del_mes in por_mes.items():
        sitio.escribe(archivo_del_mes(mes), pagina_del_mes(molde, mes, del_mes, list(por_mes)))
    return len(noticias)
