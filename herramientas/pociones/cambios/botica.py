"""Los caminos que llegan a las pociones: el menú de todas las páginas, la Ayuda y el buscador; y la medalla del logro.

 1. Menú: El Caldero junto al Álbum de secretos, Tu Botiquín junto a la Mochila y la Botica junto a la Farmacia.
 2. Ayuda: cómo se hacen las pociones, una sola vez y con el texto de hoy.
 3. Buscador: las cuatro páginas, con lo que alguien escribiría para encontrarlas (``busca`` en ``datos/paginas.json``). El
    Pocionario responde también al nombre de cada poción.
 4. El dibujo del logro «Mano de botica», que sale del frasco de una poción de JROV.

La entrada en la Botica la pinta ``recursos/pociones/trastienda.js``, y el apartado de la Biblia, ``recursos/pociones/en-la-biblia.js``.
"""
import unicodedata

from comun import catalogo, imagenes, parches
from comun.sitio import Sitio

from cambios import dato, recurso, sin_opciones

configura = sin_opciones

_AYUDA_ABRE, _AYUDA_CIERRA = '<div class="caja" id="pociones">', '<!--/pociones-ayuda-->'
_DONDE_VA_EN_LA_AYUDA = '<div class="caja"><h2>¿Por qué la página se recarga en cada clic?</h2>'

_GOTA = r'<i class=\"ic ic-gota\" aria-hidden=\"true\"></i>'
_NUEVO = '<span class=etiq>NUEVO</span>'
EN_EL_MARCO: tuple[parches.Cambio, ...] = (
    ('el menú Ayuda, después del Álbum de secretos', 'Álbum de secretos%s</a>' % _NUEVO,
     r'Álbum de secretos%s</a><a href=\"pociones.html\">%sEl Caldero%s</a>' % (_NUEVO, _GOTA, _NUEVO)),
    ('el menú Mitpets, después de la Mochila', r'Mochila</a></section><section><h4><i class=\"ic ic-corazon g\"',
     r'Mochila</a><a href=\"botiquin.html\">%sTu Botiquín%s</a></section><section><h4><i class=\"ic ic-corazon g\"' % (_GOTA, _NUEVO)),
    ('el menú Tiendas, después de la Farmacia', 'Farmacia</a>',
     r'Farmacia</a><a href=\"puesto.html?en=cempasuchil-botica-de-pociones\">%sBotica de pociones%s</a>' % (_GOTA, _NUEVO)),
)

FRASCO_DEL_LOGRO, MEDALLA = 'img/pociones/ofrenda.webp', 'img/ui/log-pociones.webp'
ALTO_DE_LA_MEDALLA, CALIDAD = 176, 88


def en_la_ayuda(html: str) -> str:
    sin_ella = parches.quita_entre(html, _AYUDA_ABRE, _AYUDA_CIERRA)
    return parches.reemplaza(sin_ella, _DONDE_VA_EN_LA_AYUDA, recurso('entrada-ayuda.html').strip('\n') + _DONDE_VA_EN_LA_AYUDA)


def _para_buscar(texto: str) -> str:
    """En minúsculas y sin acentos, como busca el sitio."""
    return ''.join(letra for letra in unicodedata.normalize('NFD', texto.lower()) if not unicodedata.combining(letra))


def en_el_buscador(guion: str) -> str:
    for pagina in dato('paginas')['paginas']:
        palabras = [pagina['titulo'], pagina['busca']]
        if pagina['tipo'] == 'pocionario':
            palabras += [pocion['nombre'] for pocion in dato('pociones')]
        guion = catalogo.con_pagina(guion, pagina['archivo'], pagina['titulo'], _para_buscar(' '.join(palabras)))
    return guion


def haz_la_medalla(sitio: Sitio) -> None:
    frasco = imagenes.que_quepa(imagenes.abre(sitio.ruta(FRASCO_DEL_LOGRO), 'RGBA'), ALTO_DE_LA_MEDALLA)
    imagenes.guarda_webp(frasco, sitio.ruta(MEDALLA), CALIDAD)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    cambios = {
        sitio.unico('marco.*.js'): lambda texto: parches.aplica_cambios(texto, EN_EL_MARCO),
        'ayuda.html': en_la_ayuda,
        sitio.unico('catalogo.*.js'): en_el_buscador,
        sitio.unico('datos.[0-9a-f]*.js'): lambda texto: catalogo.con_la_clave_de_la_copia(texto, dato('version')['version']),
    }
    cambiados = [archivo for archivo, cambio in cambios.items() if sitio.cambia(archivo, cambio)]
    haz_la_medalla(sitio)
    print('botica: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
