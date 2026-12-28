"""Las páginas de los tesoros y las entradas a ellas.

 1. Crea las páginas nuevas (``datos/paginas.json``) a partir de una que ya existe, que hace de molde. Cada una trae la
    hoja de estilos de los tesoros y el catálogo de objetos; su contenido lo pinta su módulo de la carpeta ``tesoros/``.
    ``antes`` es un recurso que va arriba de ese contenido (la escena de una tienda) y ``ademas``, los huecos que
    llena el portal (el mostrador de la Casa de Subastas, el estante de discos de la Orquesta).
 2. Pone esa hoja y el catálogo en las páginas que ya existían y ahora los usan (Expediciones, la criatura, el Jardín).
 3. Pone las entradas: en el Salón de juegos (el duelo), en Ciudad Coralina (las botellas), en la Ayuda (para qué
    sirven los objetos), en «Ir a» de Expediciones y en el mapa del sitio. La de la mochila la pone el paso
    ``modulos``, porque la pinta el portal.
 4. Las Tiendas de jugadores le devuelven a la Casa de Subastas su sala, que ahora está en ``subastas.html``: se quedan con
    Barnaby, que atiende las dos, y con el enlace.
 5. Pone al día lo que la Ayuda dice del medidor de hoy (v26.8): las victorias repetidas del Duelo también lo llenan.

El menú principal no se toca: vive en marco.*.js y lo lleva otro trabajo.
Se puede volver a correr: no duplica nada, y lo que ya estaba queda con el texto de hoy.
"""
import html
import re

from comun import parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio, paginas

from cambios import dato, recurso
from cambios.modulos import CARPETA_EN_EL_SITIO, PATRON_DEL_CATALOGO

HOJA = '<link rel="stylesheet" href="%s/tesoros.css">' % CARPETA_EN_EL_SITIO
ANTES_DE_LA_HOJA = '<link rel="stylesheet" href="pieles.css">'              # la de los tesoros va después de esta
GUION_DEL_PORTAL = '<script src="portal.js"></script>'                      # el catálogo va antes de este
# El catálogo lleva su huella en el nombre: si cambió desde la última corrida, el guion viejo se renueva.
_GUION_DEL_CATALOGO = re.compile(r'<script src="%s"></script>' % re.escape(PATRON_DEL_CATALOGO).replace(r'\*', '[0-9a-z]+'))

ANTES, DESPUES = 'antes', 'despues'
# Las entradas en páginas que ya existen: (página, qué es, dónde va respecto a su ancla, el ancla (texto que ya está
# en la página), el recurso con la entrada, cómo empieza la entrada y cómo termina). Con el principio y el final se
# encuentra la entrada de una corrida anterior para renovarla.
ENTRADAS = (
    ('juegos.html', 'el recuadro del Duelo de tesoros en el Salón de juegos', ANTES,
     '<div class="caja destacado-aventura" id="aventuras">', 'entrada-juegos.html',
     '<div class="caja ts-destacado" id="duelo-de-tesoros">', '<!--/tesoros-duelo-->'),
    ('ciudad-coralina.html', 'el botón de las Botellas al mar en Ciudad Coralina', ANTES,
     '<div class="mapa ciudad-m" data-vivo="coralina"', 'entrada-coralina.html',
     '<p class="puesto243 ts-entrada">', '<!--/tesoros-botellas-->'),
    ('ayuda.html', 'para qué sirven los objetos de colección, en la Ayuda', ANTES,
     '<div class="caja"><h2>¿Por qué la página se recarga en cada clic?</h2>', 'entrada-ayuda.html',
     '<div class="caja" id="objetos-de-coleccion">', '<!--/tesoros-ayuda-->'),
)
ENLACES = (
    ('expediciones.html', '«Tus tesoros» en el «Ir a» de Expediciones', DESPUES,
     '<a href="expediciones.html" aria-current="page">Expediciones</a>', '<a href="tesoros.html">Tus tesoros</a>'),
)

# Lo que la Ayuda dice del medidor de hoy: el premio diario del Duelo entra a él; el de la primera vez, no.
PAGINA_DE_AYUDA = 'ayuda.html'
EN_LA_AYUDA_DEL_MEDIDOR: tuple[parches.Cambio, ...] = (
    ('las victorias repetidas del Duelo de tesoros llenan el medidor de hoy',
     'entre los 27 juegos del Salón y la Escalada del Gran Árbol. Lo ves',
     'entre los 27 juegos del Salón, la Escalada del Gran Árbol y las victorias repetidas del Duelo de tesoros. Lo ves'),
    ('el premio por vencer por primera vez a un rival del Duelo se paga aparte',
     'El Cofre del Gran Tablero y las estrellas de las Aventuras se premian aparte: no lo llenan.',
     'El Cofre del Gran Tablero, las estrellas de las Aventuras y el premio por vencer por primera vez a cada rival del '
     'Duelo de tesoros se premian aparte: no lo llenan.'),
)

# La sala de la Casa de Subastas, en la página de las Tiendas de jugadores (la dirección que abría antes su letrero).
TIENDAS_DE_JUGADORES = 'tiendas.html'
ABRE_LA_SALA, CIERRA_LA_SALA = '<figure class="escena22">', '</figure>'
SU_LETRERO: parches.Cambio = ('el letrero de arriba lleva a la Casa de Subastas', '</i>Casa de Subastas · ', '</i><a href="subastas.html">Casa de Subastas</a> · ')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _pon_junto(pagina: str, donde: str, ancla: str, nuevo: str) -> str:
    """Deja ``nuevo`` pegado a ``ancla`` (antes o después de ella). Si ya está, no toca nada."""
    if nuevo in pagina:
        return pagina
    return parches.reemplaza(pagina, ancla, nuevo + ancla if donde == ANTES else ancla + nuevo)


def con_hoja(pagina: str) -> str:
    """La página con la hoja de estilos de los tesoros."""
    return _pon_junto(pagina, DESPUES, ANTES_DE_LA_HOJA, HOJA)


def con_catalogo(pagina: str, catalogo: str) -> str:
    """La página con el catálogo de objetos de hoy, que el portal necesita antes de empezar."""
    guion = '<script src="%s"></script>' % catalogo
    if _GUION_DEL_CATALOGO.search(pagina):
        return _GUION_DEL_CATALOGO.sub(lambda _: guion, pagina)
    return _pon_junto(pagina, ANTES, GUION_DEL_PORTAL, guion + '\n')


def con_entrada(pagina: str, donde: str, ancla: str, entrada: str, abre: str, cierra: str) -> str:
    """La página con la entrada pegada a su ancla. Si ya tenía una, la renueva: queda una sola, con el texto de hoy."""
    if not (entrada.startswith(abre) and entrada.endswith(cierra)):
        raise parches.ParcheNoAplica('la entrada debe empezar con «%s» y terminar con «%s»' % (abre, cierra))
    return _pon_junto(parches.quita_entre(pagina, abre, cierra), donde, ancla, entrada)


def sin_la_sala(pagina: str) -> str:
    """Las Tiendas de jugadores sin la ilustración de la Casa de Subastas, y con el enlace a ella."""
    return parches.aplica_cambios(parches.quita_entre(pagina, ABRE_LA_SALA, CIERRA_LA_SALA), (SU_LETRERO,))


def _ir_a(enlaces: list, la_actual: str) -> str:
    return ''.join('<a href="%s"%s>%s</a>' % (archivo, ' aria-current="page"' if archivo == la_actual else '', html.escape(nombre))
                   for archivo, nombre in enlaces)


def arma_la_pagina(molde: str, plantilla: str, de_la_pagina: dict, ir_a: list, catalogo: str) -> str:
    """Una página de los tesoros: el molde con su título, su tipo y su contenido."""
    vuelve, vuelve_nombre = de_la_pagina['vuelve']
    contenido = plantilla.format(
        titulo=html.escape(de_la_pagina['titulo']), descripcion=html.escape(de_la_pagina['descripcion']),
        vuelve=vuelve, vuelve_nombre=html.escape(vuelve_nombre), tipo=de_la_pagina['tipo'],
        ir_a=_ir_a(ir_a, de_la_pagina['archivo']),
        antes=recurso(de_la_pagina['antes']).strip('\n') if 'antes' in de_la_pagina else '',
        ademas=''.join('<div id="%s"></div>' % hueco for hueco in de_la_pagina.get('ademas', ())))
    pagina = paginas.con_titulo(molde, de_la_pagina['titulo'], de_la_pagina['descripcion'])
    pagina = paginas.con_contenido(paginas.con_identidad(pagina, de_la_pagina['tipo'], ''), contenido)
    return con_catalogo(con_hoja(pagina), catalogo)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    de_las_paginas = dato('paginas')
    catalogo = sitio.unico(PATRON_DEL_CATALOGO)
    molde, plantilla = sitio.lee(de_las_paginas['molde']), recurso('pagina.html')
    cambios = [(pagina['archivo'], sitio.escribe(pagina['archivo'], arma_la_pagina(molde, plantilla, pagina, de_las_paginas['ir_a'], catalogo)))
               for pagina in de_las_paginas['paginas']]
    cambios += [(archivo, sitio.cambia(archivo, con_hoja)) for archivo in de_las_paginas['con_hoja']]
    cambios += [(archivo, sitio.cambia(archivo, lambda pagina: con_catalogo(pagina, catalogo))) for archivo in de_las_paginas['con_catalogo']]
    cambios += [(archivo, sitio.cambia(archivo, lambda pagina, entrada=entrada: con_entrada(pagina, *entrada)))
                for archivo, entrada in ((archivo, (donde, ancla, recurso(de_recurso).strip('\n'), abre, cierra))
                                         for archivo, _, donde, ancla, de_recurso, abre, cierra in ENTRADAS)]
    cambios += [(archivo, sitio.cambia(archivo, lambda pagina, d=donde, a=ancla, n=nuevo: _pon_junto(pagina, d, a, n)))
                for archivo, _, donde, ancla, nuevo in ENLACES]
    cambios.append((TIENDAS_DE_JUGADORES, sitio.cambia(TIENDAS_DE_JUGADORES, sin_la_sala)))
    cambios.append((PAGINA_DE_AYUDA, sitio.cambia(PAGINA_DE_AYUDA, lambda pagina: parches.aplica_cambios(pagina, EN_LA_AYUDA_DEL_MEDIDOR))))
    cambios.append((mapa_del_sitio.PAGINA, mapa_del_sitio.al_dia(sitio)))
    cambiados = sorted({archivo for archivo, cambio in cambios if cambio})
    print('paginas: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
