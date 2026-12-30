"""La página de la Trenza y las entradas a ella.

 1. Crea ``trenza.html`` a partir del Libro de hallazgos, que hace de molde. Su contenido lo pinta ``trenza/pagina.js``.
 2. Pone las entradas: el menú Ayuda de cada página, «Ir a» de las páginas vecinas, el mapa del sitio, el buscador y la Ayuda, que
    explica cómo se aprieta un nudo. El apartado del Códice lo pide la página del Códice (../../surtido/cambios/codice.py).

Se puede volver a correr: no duplica nada, y lo que ya estaba queda con el texto de hoy.
"""
from comun import catalogo, parches
from comun.sitio import Sitio
from pasos import mapa_del_sitio, paginas

from cambios import CARPETA_EN_EL_SITIO, dato, recurso

PAGINA = 'trenza.html'
MOLDE = 'hallazgos.html'
TITULO = 'La Trenza de Mitopía'
DESCRIPCION = 'Naturaleza, magia y tecnología: la historia que une cada objeto, cada lugar y cada personaje de Mitopía'
PALABRAS_DEL_BUSCADOR = ('la trenza de mitopia nudos raiz chispa engrane naturaleza magia tecnologia historia historias acontecimientos '
                         'memorias objetos cabos sueltos hilitos misiones retos secretos')

HOJA_DEL_PORTAL = '<link rel="stylesheet" href="pieles.css">'
HOJA = '<link rel="stylesheet" href="%s/trenza.css">' % CARPETA_EN_EL_SITIO
GUION_DEL_PORTAL = '<script src="portal.js"></script>'

_AYUDA_ABRE, _AYUDA_CIERRA = '<div class="caja" id="la-trenza-de-mitopia">', '<!--/trenza-ayuda-->'
_DONDE_VA_EN_LA_AYUDA = '<div class="caja" id="los-anillos-del-gran-arbol">'

_LOS_ANILLOS_DEL_MENU = r'<a href=\"anillos.html\"><i class=\"ic ic-hoja\" aria-hidden=\"true\"></i>'
EN_EL_MARCO: tuple[parches.Cambio, ...] = (
    ('el menú Ayuda, antes de los Anillos', _LOS_ANILLOS_DEL_MENU,
     r'<a href=\"trenza.html\"><i class=\"ic ic-trenza\" aria-hidden=\"true\"></i>La Trenza de Mitopía<span class=etiq>NUEVO</span></a>' + _LOS_ANILLOS_DEL_MENU),
)
# Dónde entra «La Trenza» en el «Ir a» de cada página vecina: justo antes de este enlace.
_ENLACE = '<a href="trenza.html">La Trenza</a>'
ANTES_DE: dict[str, str] = {
    'anillos.html': '<a href="misterio.html">Misterio del Gran Árbol</a>',
    'tesoros.html': '<a href="prestamos.html">Se presta</a>',
    'secretos.html': '<a href="anillos.html">Los Anillos</a>',
    'hallazgos.html': '<a href="anillos.html">Los Anillos</a>',
}


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_una(texto: str, pieza: str, junto_a: str, despues: bool = False) -> str:
    """``texto`` con ``pieza`` antes (o después) de ``junto_a``, una sola vez."""
    return texto if pieza in texto else parches.reemplaza(texto, junto_a, junto_a + pieza if despues else pieza + junto_a)


def la_pagina(molde: str, objetos: str) -> str:
    """trenza.html, a partir del Libro de hallazgos. ``objetos``: el archivo con los nombres de todos los objetos, que el molde no pide."""
    pagina = paginas.con_identidad(paginas.con_titulo(molde, TITULO, DESCRIPCION), 'trenza', '')
    pagina = paginas.con_contenido(pagina, recurso('pagina.html'))
    pagina = con_una(pagina, HOJA, HOJA_DEL_PORTAL, despues=True)
    return con_una(pagina, '<script src="%s"></script>\n' % objetos, GUION_DEL_PORTAL)


def en_la_ayuda(html: str) -> str:
    """La pregunta sobre la Trenza, una sola vez y con el texto de hoy."""
    sin_ella = parches.quita_entre(html, _AYUDA_ABRE, _AYUDA_CIERRA)
    return parches.reemplaza(sin_ella, _DONDE_VA_EN_LA_AYUDA, recurso('entrada-ayuda.html').strip('\n') + _DONDE_VA_EN_LA_AYUDA)


def ejecuta(opciones) -> None:
    sitio, version = Sitio(opciones.sitio), dato('version')['version']
    marco, buscador, datos = sitio.unico('marco.*.js'), sitio.unico('catalogo.*.js'), sitio.unico('datos.[0-9a-f]*.js')
    cambios = [(PAGINA, sitio.escribe(PAGINA, la_pagina(sitio.lee(MOLDE), sitio.unico('datos-obj.*.js'))))]
    cambios.append((marco, sitio.cambia(marco, lambda texto: parches.aplica_cambios(texto, EN_EL_MARCO))))
    cambios += [(pagina, sitio.cambia(pagina, lambda html, antes_de=siguiente: con_una(html, _ENLACE, antes_de)))
                for pagina, siguiente in ANTES_DE.items()]
    cambios.append((mapa_del_sitio.PAGINA, mapa_del_sitio.al_dia(sitio)))
    cambios.append(('ayuda.html', sitio.cambia('ayuda.html', en_la_ayuda)))
    cambios.append((buscador, sitio.cambia(buscador, lambda guion: catalogo.con_pagina(guion, PAGINA, TITULO, PALABRAS_DEL_BUSCADOR))))
    cambios.append((datos, sitio.cambia(datos, lambda texto: catalogo.con_la_clave_de_la_copia(texto, version))))
    cambiados = sorted(archivo for archivo, cambio in cambios if cambio)
    print('paginas: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
