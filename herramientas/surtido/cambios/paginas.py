"""Las páginas de las tiendas, sus letreros y los enlaces que llevan a ellas.

 1. Las tiendas del Centro (``enteras``) y las páginas que además venden (``mostradores``) llevan un hueco,
    ``#surtido-dyn``, debajo de quien atiende: ahí pinta el portal lo que hay hoy. Las que venden objetos cargan el
    catálogo de objetos.
 2. Páginas nuevas o rehechas (``nuevas``): la Farmacia, que ya no comparte página con las curiosidades; el Baúl de las
    Curiosidades, que es la tienda del Capitán Ancla en Ciudad Coralina; y ``puesto.html``, donde abren las tiendas de
    las tierras que no tienen otra página.
 3. Las páginas que ya no hacen falta (los pasillos del mercado y de la boutique) llevan a la de hoy (``mudadas``).
 4. Mapas y noticias: cada letrero, botón o enlace de una tienda abre su dirección y dice lo que vende (la Farmacia
    abría las curiosidades, y la Juguetería del Dragón, un juego).
 5. Menú, buscador, Primeros pasos, Mapa del sitio, Guía de reabastecimiento y Guía de estilo.

Después de este paso se corren, en este orden, los que leen los mapas: ``paquetes/integra.py lugares`` (las escenas de
cada lugar) y ``primera-pantalla/aplica.py moverse`` (las tiras «Ir a» y la lista de lugares del Mapa del sitio).
Se puede volver a correr: no duplica nada.
"""
import html
import re

from comun import catalogo, parches
from comun.sitio import Sitio
from comun.texto import sin_acentos
from pasos import paginas

from cambios import dato, recurso, reparto_de_hoy
from reglas.catalogo import ACCESORIO
from reglas.tabla import tabla_del_sitio

HUECO = '<div id="surtido-dyn"></div>'
HUECO_DE_LAS_RAREZAS = '<div class="tarjetas" id="rarezas-dyn"></div>'
FIN_DE_QUIEN_ATIENDE = '</span>»</p></div>'
FIN_DEL_CONTENIDO = '\n</main>'
GUION_DEL_PORTAL = '<script src="portal.js"></script>'
MAPAS = ('isla.html', 'ciudad-*.html')
MENU = 'marco.*.js'

_ENCARGO = re.compile(r'<div class="encargo" id="encargo">.*?</p></div>', re.S)
_LETRERO = re.compile(r'<area\b[^>]*>')
_DIRECCION = re.compile(r'href="([^"]*)"')
_NOMBRE = re.compile(r'alt="([^"·]*?)(?: · [^"]*)?"')      # el texto de un letrero es «Nombre · qué hay ahí»
_BOTON_DEL_PUESTO = re.compile(r'(<p class="puesto243"><a class="btn verde-b" href=")[^"]*("><span><i class="ic ic-tienda" aria-hidden="true"></i> )[^<]*(</span><small>)[^<]*(</small></a></p>)')
_ENLACE_A_UN_PUESTO = re.compile(r'puesto\.html\?t=([a-z]+)')
_ENLACE_A_UN_LUGAR = re.compile(r'[a-z0-9-]+\.html\?en=([a-z]+-[a-z0-9-]+)')

SECCION_DE_LA_BOUTIQUE = ('<section><h4><i class=\\"ic ic-percha g\\" aria-hidden=\\"true\\"></i>Boutique</h4>', '</section>')
SECCION_DE_LAS_TIERRAS = (
    '<section><h4><i class=\\"ic ic-mapa g\\" aria-hidden=\\"true\\"></i>Por las tierras</h4>'
    '<a href=\\"biblia.html?ver=tiendas\\"><i class=\\"ic ic-tienda\\" aria-hidden=\\"true\\"></i>Todas las tiendas</a>'
    '<a href=\\"farmacia.html\\"><i class=\\"ic ic-gota\\" aria-hidden=\\"true\\"></i>Farmacia</a>'
    '<a href=\\"biblia.html\\"><i class=\\"ic ic-libro\\" aria-hidden=\\"true\\"></i>Biblia de Mitopía</a></section>')

EN_EL_MENU: tuple[parches.Cambio, ...] = (
    ('el Supermercado con su nombre', 'aria-hidden=\\"true\\"></i>Mercado</a>', 'aria-hidden=\\"true\\"></i>Supermercado</a>'),
    ('la Tienda de Magia con su nombre', 'aria-hidden=\\"true\\"></i>Boutique</a>', 'aria-hidden=\\"true\\"></i>Tienda de Magia</a>'),
    ('el Centro de Arte con su nombre', 'ic-pincel\\" aria-hidden=\\"true\\"></i>Pinceles</a><a href=\\"banco', 'ic-pincel\\" aria-hidden=\\"true\\"></i>Centro de Arte</a><a href=\\"banco'),
)

EN_PRIMEROS_PASOS: tuple[parches.Cambio, ...] = (
    ('dónde se compra la comida', 'Compra comida en el <a href="mercado.html">Mercado</a> y dásela desde tu',
     'Compra comida: la fruta está en el <a href="mercado.html">Supermercado</a>, el pan en la <a href="pastel.html">Panadería</a> '
     'y lo demás en <a href="biblia.html?ver=tiendas">la tienda que lo prepara</a>. Dásela desde tu'),
)
# El Supermercado tenía tres renglones en el Mapa del sitio, uno por pasillo.
PASILLOS_DEL_SUPERMERCADO = '<li><a href="mercado-2.html">Supermercado de Nutro</a></li><li><a href="mercado-3.html">Supermercado de Nutro</a></li>'
EN_EL_MAPA_DEL_SITIO: tuple[parches.Cambio, ...] = (
    ('la Tienda de Magia con su nombre', '<li><a href="boutique.html">Boutique de Pelusi</a></li>', '<li><a href="boutique.html">Tienda de Magia de Pelusi</a></li>'),
    ('el Centro de Arte con su nombre', '<li><a href="pinceles.html">Pinceles de Pincelito</a></li>', '<li><a href="pinceles.html">Centro de Arte de Pincelito</a></li>'),
    ('la Biblia de Mitopía', '<li><a href="biblioteca.html">Biblioteca</a></li><li><a href="boutique.html">',
     '<li><a href="biblia.html">Biblia de Mitopía</a></li><li><a href="biblioteca.html">Biblioteca</a></li><li><a href="boutique.html">'),
    ('la Farmacia y el Baúl', '<li><a href="hallazgos.html">Libro de hallazgos</a></li>',
     '<li><a href="farmacia.html">Farmacia del Dr. Herbita</a></li>\n<li><a href="curiosidades.html">El Baúl de las Curiosidades</a></li>\n<li><a href="hallazgos.html">Libro de hallazgos</a></li>'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


# ---------------------------------------------------------------- las direcciones de las tiendas

class Direcciones:
    """A dónde lleva cada tienda y qué dice su letrero. Es lo mismo que ``direccion`` en recursos/surtido.reglas.js."""

    def __init__(self, tiendas: dict):
        self.tiendas = tiendas
        self.puestos = {tienda['tierra']: clave for clave, tienda in tiendas.items() if tienda.get('puesto')}

    def de(self, clave: str) -> str:
        pagina = self.tiendas[clave]['pagina']
        return pagina if pagina == clave + '.html' else '%s?en=%s' % (pagina, clave)

    def del_puesto(self, tierra: str) -> str:
        return self.de(self.puestos[tierra])

    def al_dia(self, texto: str) -> str:
        """El texto con cada enlace a una tienda llevando a su dirección de hoy."""
        texto = _ENLACE_A_UN_PUESTO.sub(lambda hallado: self.del_puesto(hallado.group(1)), texto)
        return _ENLACE_A_UN_LUGAR.sub(lambda hallado: self.de(hallado.group(1)) if hallado.group(1) in self.tiendas else hallado.group(0), texto)

    def clave_de(self, direccion: str) -> str:
        return next((clave for clave in self.tiendas if self.de(clave) == direccion), '')

    def del_letrero(self, nombre: str, tierra: str) -> str:
        """La tienda de esa tierra que se llama como el letrero, abra lo que abra hoy."""
        return next((clave for clave, tienda in self.tiendas.items() if tienda['tierra'] == tierra and tienda['nombre'] == nombre), '')


# ---------------------------------------------------------------- las páginas

def con_hueco(pagina: str, es_entera: bool) -> str:
    """La página con el hueco de la tienda debajo de quien atiende (y de su encargo). Si es entera, no queda nada más."""
    if HUECO in pagina:
        return pagina
    if pagina.count(FIN_DE_QUIEN_ATIENDE) != 1:
        raise parches.ParcheNoAplica('la página debe tener a una sola persona atendiendo')
    donde = pagina.index(FIN_DE_QUIEN_ATIENDE) + len(FIN_DE_QUIEN_ATIENDE)
    encargo = _ENCARGO.match(pagina, donde)
    donde = encargo.end() if encargo else donde
    return pagina[:donde] + '\n' + HUECO + (pagina[pagina.index(FIN_DEL_CONTENIDO, donde):] if es_entera else pagina[donde:])


def con_las_rarezas(pagina: str) -> str:
    """La Guía de estilo con el hueco donde el portal pinta una tarjeta de cada rareza.

    Traía cinco tarjetas escritas a mano, de objetos que ya no existen: salían sin dibujo.
    """
    return parches.sustituye_entre(pagina, '<span class="rz rz4">Legendario</span></p>', '</div></div><div class="caja"><h2>Avisos</h2>', HUECO_DE_LAS_RAREZAS)


def con_catalogo(pagina: str, guion: str) -> str:
    """La página con el catálogo de objetos, que el portal necesita antes de empezar."""
    etiqueta = '<script src="%s"></script>' % guion
    return pagina if etiqueta in pagina else parches.reemplaza(pagina, GUION_DEL_PORTAL, etiqueta + '\n' + GUION_DEL_PORTAL)


def paginas_con_objetos(tiendas: dict, giros: dict) -> list[str]:
    """Las páginas donde alguna tienda vende objetos de colección."""
    return sorted({tienda['pagina'] for tienda in tiendas.values()
                   if tienda['forma'] != 'propia' and any(giros[giro][0] == ACCESORIO for giro in tienda['vende'])})


def pagina_nueva(sitio: Sitio, de_la_pagina: dict, molde: str) -> str:
    pagina = paginas.con_titulo(sitio.lee(de_la_pagina.get('molde', molde)), de_la_pagina['titulo'], de_la_pagina['descripcion'])
    return paginas.con_contenido(paginas.con_identidad(pagina, de_la_pagina['tipo'], ''), recurso(de_la_pagina['archivo']))


def pagina_mudada(destino: str, nombre: str) -> str:
    return recurso('mudada.html').format(destino=destino, nombre=html.escape(nombre))


def sin_mudadas(pagina: str, mudadas: dict) -> str:
    """La página con sus enlaces a páginas mudadas llevando directo a la de hoy."""
    for archivo, (destino, _) in mudadas.items():
        pagina = pagina.replace('href="%s' % archivo, 'href="%s' % destino)
    return pagina


# ---------------------------------------------------------------- mapas, menú y textos

def con_letreros(mapa: str, direcciones: Direcciones, tierra: str) -> str:
    """El mapa de una tierra: cada letrero de tienda abre su tienda y dice qué vende, y el botón grande abre su puesto."""
    def letrero(hallado: re.Match) -> str:
        etiqueta = hallado.group(0)
        direccion, nombre = _DIRECCION.search(etiqueta), _NOMBRE.search(etiqueta)
        clave = nombre and direcciones.del_letrero(html.unescape(nombre.group(1)), tierra) or direccion and direcciones.clave_de(direccion.group(1))
        if not clave:
            return etiqueta
        etiqueta = _DIRECCION.sub('href="%s"' % direcciones.de(clave), etiqueta)
        return re.sub(r'alt="([^"·]*?)(?: · [^"]*)?"', lambda rotulo: 'alt="%s · %s"' % (rotulo.group(1), html.escape(direcciones.tiendas[clave]['lema'])), etiqueta)

    puesto = direcciones.tiendas[direcciones.puestos[tierra]]
    mapa, botones = _BOTON_DEL_PUESTO.subn(
        lambda boton: '%s%s%s%s%s%s%s' % (boton.group(1), direcciones.del_puesto(tierra), boton.group(2), html.escape(puesto['nombre']), boton.group(3), html.escape(puesto['lema']), boton.group(4)), mapa)
    if botones != 1:
        raise parches.ParcheNoAplica('el mapa de %s tiene %d botones de su puesto y se esperaba 1' % (tierra, botones))
    return _LETRERO.sub(letrero, mapa)


def con_menu(marco: str) -> str:
    marco = parches.aplica_cambios(marco, EN_EL_MENU)
    if SECCION_DE_LAS_TIERRAS in marco:
        return marco
    abre, cierra = SECCION_DE_LA_BOUTIQUE
    desde = marco.index(abre)
    return marco[:desde] + SECCION_DE_LAS_TIERRAS + marco[marco.index(cierra, desde) + len(cierra):]


def con_buscador(guion: str, nombres: dict, mudadas: dict) -> str:
    """``nombres``: ``{página: [título, otras palabras con las que alguien la buscaría]}``."""
    for archivo, (titulo, otras) in nombres.items():
        guion = catalogo.con_pagina(guion, archivo, titulo, sin_acentos('%s %s' % (titulo, otras)))
    for archivo in mudadas:
        guion = catalogo.sin_pagina(guion, archivo)
    return guion


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    de_las_paginas, version = dato('paginas'), dato('version')['version']
    tabla = tabla_del_sitio(reparto_de_hoy(sitio))
    direcciones = Direcciones(tabla['tiendas'])

    for archivo in de_las_paginas['enteras'] + de_las_paginas['mostradores']:
        sitio.cambia(archivo, lambda pagina, entera=archivo in de_las_paginas['enteras']: con_hueco(pagina, entera))
    for archivo, (antes, ahora) in de_las_paginas['renombradas'].items():
        sitio.cambia(archivo, lambda pagina: pagina.replace(antes, ahora))
    for pagina in de_las_paginas['nuevas']:
        sitio.escribe(pagina['archivo'], pagina_nueva(sitio, pagina, de_las_paginas['molde']))
    for archivo in paginas_con_objetos(tabla['tiendas'], tabla['giros']):
        sitio.cambia(archivo, lambda pagina: con_catalogo(pagina, sitio.unico('datos-obj.*.js')))
    sitio.escribe('mudada.js', recurso('mudada.js'))
    for archivo, (destino, nombre) in de_las_paginas['mudadas'].items():
        sitio.escribe(archivo, pagina_mudada(destino, nombre))

    for patron in MAPAS:
        for archivo in sitio.archivos(patron):
            tierra = archivo.removesuffix('.html').removeprefix('ciudad-')
            sitio.cambia(archivo, lambda mapa: con_letreros(direcciones.al_dia(mapa), direcciones, tierra))
    for con_noticias in ('noticias.html', *sitio.archivos('heraldo-*.html')):
        sitio.cambia(con_noticias, lambda pagina: sin_mudadas(direcciones.al_dia(pagina), de_las_paginas['mudadas']))

    sitio.cambia(sitio.unico(MENU), con_menu)
    sitio.cambia('guia.html', lambda pagina: parches.aplica_cambios(pagina, EN_PRIMEROS_PASOS))
    sitio.cambia('estilo.html', con_las_rarezas)
    sitio.cambia('reabastecimiento.html', lambda pagina: parches.sustituye_entre(pagina, '<h2>¿Cuándo llegan objetos nuevos?</h2><div class="in">', '<p>Los reabastecimientos', recurso('reabastecimiento.html').strip()))
    sitio.cambia('sitio.html', lambda pagina: parches.aplica_cambios(parches.quita(pagina, PASILLOS_DEL_SUPERMERCADO), EN_EL_MAPA_DEL_SITIO))
    sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: con_buscador(guion, de_las_paginas['buscador'], de_las_paginas['mudadas']))
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda datos: catalogo.con_la_clave_de_la_copia(datos, version))
    print('paginas: %d tiendas en %d páginas, %d páginas mudadas' % (len(tabla['tiendas']), len({t['pagina'] for t in tabla['tiendas'].values()}), len(de_las_paginas['mudadas'])))
