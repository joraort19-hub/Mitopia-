"""Junta páginas: cada una pasa a ser una hoja de otra, con su pestaña.

De cada página que se junta se toma lo que lleva dentro de ``<main>``, su nombre y lo que dice su ``<body>`` (de ahí sabe el
portal qué pintar), y el archivo que ya no hace falta se borra. La página que las reúne lleva, por cada hoja, un renglón
``<meta name="hoja">`` con sus datos y una ``<template data-hoja>`` con su contenido. pref.js (recursos/hojas.pref.js) decide cuál
toca con la dirección y ``hojas.js`` la pone antes de que nada se pinte.

En la barra «IR A» de cada hoja van las pestañas de su página y, después, las salidas que diga ``ademas``. Las que llevan
``sin_pestanas`` (los juegos y las aventuras, que ya se eligen en su salón) conservan la suya.

Las hojas que nacieron aquí, sin haber sido página (en la tabla no llevan archivo), salen de ``recursos/propias/<clave>.html``.

Se puede correr varias veces: si llega otra vez el archivo suelto de una hoja (al fusionar una rama que no las conocía), su
contenido entra a la hoja y el archivo se vuelve a borrar. ``--desde`` toma los archivos sueltos de otra copia del sitio.
"""
import html as escapes
import re

from comun import hojas, parches
from comun.sitio import Sitio

from cambios import dato, recurso

_IR_A = re.compile(r'<nav class="ir-a[^"]*"[^>]*>.*?</nav>', re.S)
_EXTRAS = re.compile(r'<link rel="stylesheet" href="(?!portal[.-]|pieles[.-])([^"]+)">')
_CSS_DEL_TEMA = re.compile(r'<link rel="stylesheet" id="css-tema" href="([^"]+)">')
_LA_DE_LOS_TEMAS = re.compile(r'<link rel="stylesheet" href="pieles(?:-min)?\.css">')      # o su copia ligera (herramientas/velocidad)
_GUION = re.compile(r'<script src="([^"]+)"></script>')
_CUERPO = re.compile(r'<body [^>]*>')
_TITULO = re.compile(r'<title>.*?</title>\n?')
_SIN_PORTADA = re.compile(r'<meta name="sin-portada"[^>]*>\n?')


def configura(argumentos) -> None:
    argumentos.add_argument('--desde', help='de dónde se toman las páginas sueltas (por omisión, del mismo sitio)')


class Suelta:
    """Una página que todavía tiene su propio archivo."""

    def __init__(self, archivo: str, html: str):
        self.vista = next(hojas.vistas_de(archivo, html))
        self.css_del_tema = _CSS_DEL_TEMA.search(html).group(1)
        self.estilos = _EXTRAS.findall(html)
        self.guiones = _GUION.findall(html)


def _las_sueltas(lista: list, desde: Sitio, sitio: Sitio) -> dict[str, Suelta]:
    """Lo que llega de fuera de la página: las que tienen su archivo suelto y las propias."""
    sueltas = {}
    for clave, _, archivo, *_ in lista:
        if not archivo:
            propia = recurso('propias/%s.html' % clave)
            css = _CSS_DEL_TEMA.search(propia).group(1)
            sueltas[clave] = Suelta(clave + '.html', propia.replace(css, sitio.unico(css)))
        elif desde.existe(archivo) and not hojas.tiene_hojas(desde.lee(archivo)):
            sueltas[clave] = Suelta(archivo, desde.lee(archivo))
    return sueltas


def _las_hojas(tabla: dict, desde: Sitio, sitio: Sitio, archivo: str) -> list[tuple]:
    """[(clave, nombre corto, archivo que tenía, {cuándo sale su pestaña})] de una página, en su orden."""
    if 'hojas' in tabla:
        return [tuple(hoja) for hoja in tabla['hojas']]
    prefijo, sufijo = tabla['hojas_de'].split('*')
    sueltas = {nombre[len(prefijo):-len(sufijo)] for nombre in desde.archivos(tabla['hojas_de'])}
    ya_juntas = set(hojas.hojas_de(sitio.lee(archivo))) if sitio.existe(archivo) else set()
    return [(clave, clave, prefijo + clave + sufijo) for clave in sorted(sueltas | ya_juntas)]


def _las_pestanas(pagina: str, tabla: dict, lista: list, clave: str) -> str:
    enlaces = ''.join('<a href="%s"%s%s>%s</a>' % (hojas.direccion(pagina, suya, not lugar), ' aria-current="page"' if suya == clave else '',
                                                   ''.join(' data-%s="%s"' % par for cuando in condiciones for par in cuando.items()), corto)
                      for lugar, (suya, corto, _, *condiciones) in enumerate(lista))
    salidas = ''.join('<a class="sale" href="%s">%s</a>' % tuple(salida) for salida in tabla.get('ademas', []))
    return '<nav class="ir-a hojas" aria-label="%s"><span>AQUÍ:</span>%s%s</nav>' % (escapes.escape(tabla['nombre']), enlaces, salidas)


def _el_meta(clave: str, vista: hojas.Vista, clase: str, css: str) -> str:
    datos = [('content', clave), ('data-titulo', vista.titulo), ('data-cuerpo', clase), ('data-pagina', vista.pagina)]
    datos += [(nombre, vista.cuerpo[nombre]) for nombre in ('data-id', 'data-clima') if vista.cuerpo.get(nombre)]
    if css:
        datos.append(('data-tema', css))
    return '<meta name="hoja" %s>\n' % ' '.join('%s="%s"' % (nombre, escapes.escape(valor)) for nombre, valor in datos)


def _en_orden(listas: list[list[str]]) -> list[str]:
    """Las listas en una sola, sin repetir y respetando el orden de todas (portal.js siempre después de los datos)."""
    juntas: list[str] = []
    for lista in listas:
        lugar = 0
        for uno in lista:
            if uno in juntas:
                lugar = juntas.index(uno) + 1
            else:
                juntas.insert(lugar, uno)
                lugar += 1
    return juntas


def junta(sitio: Sitio, desde: Sitio, pagina: str, tabla: dict) -> int:
    """Arma una página con sus hojas. Devuelve cuántas llegaron de fuera."""
    lista = _las_hojas(tabla, desde, sitio, pagina)
    actual = sitio.lee(pagina) if sitio.existe(pagina) else ''
    ya_juntas = {vista.hoja: vista for vista in hojas.vistas_de(pagina, actual) if vista.hoja}
    sueltas = _las_sueltas(lista, desde, sitio)
    molde = actual if ya_juntas else desde.lee(pagina if desde.existe(pagina) else sorted(archivo for _, _, archivo, *_ in lista if archivo)[0])
    un_solo_tema = not tabla.get('cada_quien_su_tema')
    clase = 'tema-%s tema-emb-%s' % (tabla['tema'], tabla['emblema'])
    css_de_ahora = dict(re.findall(r'content="([\w-]+)"[^>]*data-tema="([^"]+)"', actual))
    metas, plantillas = '', ''
    for clave, _, archivo, *_ in lista:
        suelta = sueltas.get(clave)
        vista = suelta.vista if suelta else ya_juntas[clave]
        css = '' if un_solo_tema else (suelta.css_del_tema if suelta else css_de_ahora[clave])
        metas += _el_meta(clave, vista, clase if un_solo_tema else vista.cuerpo['class'], css)
        contenido = vista.contenido.strip('\n')
        if not tabla.get('sin_pestanas'):
            contenido, cuantas = _IR_A.subn(lambda _: _las_pestanas(pagina, tabla, lista, clave), contenido)
            if cuantas != 1:
                raise parches.ParcheNoAplica('%s: se esperaba una barra «IR A» y hay %d' % (archivo, cuantas))
        plantillas += hojas.plantilla_de(clave, contenido)
    if tabla.get('sin_portada'):
        metas = '<meta name="sin-portada" content="%s">\n' % tabla['sin_portada'] + metas

    html = _SIN_PORTADA.sub('', hojas.sin_metas(molde))
    html = _TITULO.sub(lambda _: '<title>%s · Mitopía</title>\n%s' % (escapes.escape(tabla['nombre']), metas), html, count=1)
    primera = lista[0][0]
    primera_vista = sueltas[primera].vista if primera in sueltas else ya_juntas[primera]
    cuerpo = '<body class="%s" data-pagina="%s" data-id="%s">' % (clase, primera_vista.pagina, primera_vista.cuerpo.get('data-id', '') if not tabla.get('sin_portada') else '')
    html = _CUERPO.sub(lambda _: cuerpo, html, count=1)
    html = hojas.MAIN.sub(lambda main: main.group(1) + '\n' + plantillas + main.group(3), html, count=1)
    if hojas.PONE_LA_HOJA not in html:
        html = html.replace('</main>\n', '</main>\n%s\n' % hojas.PONE_LA_HOJA, 1)

    estilos = _en_orden([_EXTRAS.findall(molde), *(suelta.estilos for suelta in sueltas.values())])
    guiones = [guion for guion in _en_orden([_GUION.findall(molde), *(suelta.guiones for suelta in sueltas.values())]) if guion not in ('pref.js', 'pref-min.js', 'hojas.js')]
    html = _con_los_estilos(html, estilos, '' if not un_solo_tema else sitio.unico('t-%s.*.css' % tabla['tema']))
    html = _con_los_guiones(html, guiones)
    sitio.escribe(pagina, html)
    return len(sueltas)


def _con_los_estilos(html: str, estilos: list[str], css_del_tema: str) -> str:
    """Los estilos propios después de los del portal; el del tema, solo si es el mismo en todas (si no, lo pone pref.js)."""
    html = _EXTRAS.sub('', html)
    suyos = ''.join('<link rel="stylesheet" href="%s">' % hoja for hoja in estilos)
    tema = '<link rel="stylesheet" id="css-tema" href="%s">' % css_del_tema if css_del_tema else ''
    html = _CSS_DEL_TEMA.sub('', html)
    html, cuantas = _LA_DE_LOS_TEMAS.subn(lambda ancla: suyos + tema + ancla[0], html)
    if cuantas != 1:
        raise parches.ParcheNoAplica('la página no trae una vez la hoja de los temas')
    return html


def _con_los_guiones(html: str, guiones: list[str]) -> str:
    """Los guiones del pie, en su orden y uno por renglón."""
    inicio = html.index('<footer id="pie">')
    antes, pie = html[:inicio], html[inicio:]
    primero = _GUION.search(pie).start()
    limpio = re.sub(r'(?:%s\n?)' % _GUION.pattern, '', pie)
    return antes + limpio[:primero] + ''.join('<script src="%s"></script>\n' % guion for guion in guiones) + limpio[primero:]


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    desde = Sitio(opciones.desde) if opciones.desde else sitio
    tablas = dato('paginas')
    for pagina, tabla in tablas.items():
        lista = _las_hojas(tabla, desde, sitio, pagina)
        cuantas = junta(sitio, desde, pagina, tabla)
        for _, _, archivo, *_ in lista:
            if archivo and archivo != pagina and sitio.existe(archivo):
                sitio.borra(archivo)
        if cuantas:
            print('junta: %s, con %d hojas' % (pagina, len(lista)))
