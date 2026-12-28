"""La página de los Anillos y las entradas a ella.

 1. Crea ``anillos.html`` a partir del Libro de hallazgos, que hace de molde. Su contenido lo pinta ``anillos/pagina.js``.
 2. Pone las entradas: el menú Ayuda de cada página, «Ir a» de las páginas vecinas, el mapa del sitio, el buscador y la
    Ayuda, que explica cómo se siguen las huellas.

Se puede volver a correr: no duplica nada, y lo que ya estaba queda con el texto de hoy.
"""
from comun import catalogo, parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio, paginas

from cambios import CARPETA_EN_EL_SITIO, dato, recurso

PAGINA = 'anillos.html'
MOLDE = 'hallazgos.html'
TITULO = 'Los Anillos del Gran Árbol'
DESCRIPCION = 'Misterios, leyendas y rumores que se renuevan con cada actualización de Mitopía'
PALABRAS_DEL_BUSCADOR = ('anillos del gran arbol misterios leyendas rumores historias undecimo asiento oyentes '
                         'escritura de ramas rulito vaiven que pasa ahora')

HOJA_DEL_PORTAL = '<link rel="stylesheet" href="pieles.css">'
HOJA = '<link rel="stylesheet" href="%s/anillos.css">' % CARPETA_EN_EL_SITIO

_AYUDA_ABRE, _AYUDA_CIERRA = '<div class="caja" id="los-anillos-del-gran-arbol">', '<!--/anillos-ayuda-->'
_DONDE_VA_EN_LA_AYUDA = '<div class="caja"><h2>¿Por qué la página se recarga en cada clic?</h2>'

EN_EL_MARCO: tuple[parches.Cambio, ...] = (
    ('el menú Ayuda, antes del Álbum de secretos',
     r'<a href=\"secretos.html\"><i class=\"ic ic-estrella\" aria-hidden=\"true\"></i>Álbum de secretos<span class=etiq>NUEVO</span></a>',
     r'<a href=\"anillos.html\"><i class=\"ic ic-hoja\" aria-hidden=\"true\"></i>Los Anillos del Gran Árbol<span class=etiq>NUEVO</span></a>'
     r'<a href=\"secretos.html\"><i class=\"ic ic-estrella\" aria-hidden=\"true\"></i>Álbum de secretos</a>'),
)
# Dónde entra «Los Anillos» en el «Ir a» de cada página vecina: justo antes de este enlace.
_ENLACE = '<a href="anillos.html">Los Anillos</a>'
ANTES_DE: dict[str, str] = {
    'misterio.html': '<a href="coleccion.html">Gran Colección</a>',
    'mundo.html': '<a href="misterio.html">Misterio del Gran Árbol</a>',
    'secretos.html': '<a href="hallazgos.html">Libro de hallazgos</a>',
    'hallazgos.html': '<a href="secretos.html">Álbum de secretos</a>',
}


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def la_pagina(molde: str) -> str:
    """anillos.html, a partir del Libro de hallazgos."""
    pagina = paginas.con_identidad(paginas.con_titulo(molde, TITULO, DESCRIPCION), 'anillos', '')
    pagina = paginas.con_contenido(pagina, recurso('pagina.html'))
    return pagina if HOJA in pagina else parches.reemplaza(pagina, HOJA_DEL_PORTAL, HOJA_DEL_PORTAL + HOJA)


def en_ir_a(html: str, siguiente: str) -> str:
    """La página con el enlace a los Anillos en su «Ir a», una sola vez."""
    return html if _ENLACE in html else parches.reemplaza(html, siguiente, _ENLACE + siguiente)


def en_la_ayuda(html: str) -> str:
    """La pregunta sobre los Anillos, una sola vez y con el texto de hoy."""
    sin_ella = parches.quita_entre(html, _AYUDA_ABRE, _AYUDA_CIERRA)
    return parches.reemplaza(sin_ella, _DONDE_VA_EN_LA_AYUDA, recurso('entrada-ayuda.html').strip('\n') + _DONDE_VA_EN_LA_AYUDA)


def ejecuta(opciones) -> None:
    sitio, version = Sitio(opciones.sitio), dato('version')['version']
    marco, buscador, datos = sitio.unico('marco.*.js'), sitio.unico('catalogo.*.js'), sitio.unico('datos.[0-9a-f]*.js')
    cambios = [(PAGINA, sitio.escribe(PAGINA, la_pagina(sitio.lee(MOLDE))))]
    cambios.append((marco, sitio.cambia(marco, lambda texto: parches.aplica_cambios(texto, EN_EL_MARCO))))
    cambios += [(pagina, sitio.cambia(pagina, lambda html, antes_de=siguiente: en_ir_a(html, antes_de)))
                for pagina, siguiente in ANTES_DE.items()]
    cambios.append((mapa_del_sitio.PAGINA, mapa_del_sitio.al_dia(sitio)))
    cambios.append(('ayuda.html', sitio.cambia('ayuda.html', en_la_ayuda)))
    cambios.append((buscador, sitio.cambia(buscador, lambda guion: catalogo.con_pagina(guion, PAGINA, TITULO, PALABRAS_DEL_BUSCADOR))))
    cambios.append((datos, sitio.cambia(datos, lambda texto: catalogo.con_la_clave_de_la_copia(texto, version))))
    cambiados = sorted(archivo for archivo, cambio in cambios if cambio)
    print('paginas: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
