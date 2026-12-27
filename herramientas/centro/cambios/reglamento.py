"""El Reglamento, a la vista: una página dentro del mundo y enlaces desde los lugares donde hace falta.

Qué deja este paso en el sitio:
 1. ``reglamento.html``: sale de arbol.html, que hace de molde (el Reglamento está tallado en el tronco del Gran
    Árbol), con el contenido de ``recursos/reglamento.html``. Lleva su hoja (``reglamento.css``) y su guion
    (``reglamento.js``), que llena «Tus reportes».
 2. portal.js: el Reglamento se puede leer sin cuenta.
 3. Los enlaces: el pie y el menú Ayuda de cada página, el Gran Árbol, Ayuda, el Mapa del sitio, el buscador, la casilla
    de la cuenta nueva y las reglas de la Plaza y del chat de los clubes.
 4. pieles.css: el pie, donde queda el enlace, se lee con cualquier tema.
 5. portal.*.css: los paneles de los menús Juegos y Tiendas ya no se salen de la pantalla en tabletas.

El orden de las reglas y los porqués están en LEEME.md. No hay dibujos nuevos: la cara de Don Sabio y los iconos de cada
regla ya estaban en el sitio.
"""
import re

from comun import catalogo, parches
from comun.sitio import Sitio
from pasos import paginas

from cambios import dato, recurso

PAGINA = 'reglamento.html'
MOLDE = 'arbol.html'
TITULO = 'Reglamento de Mitopía'
DESCRIPCION = 'Las diez reglas de Mitopía, cómo reportar y la respuesta a tus reportes'
PALABRAS_DEL_BUSCADOR = 'reglamento de mitopia reglas normas reportar reportes moderacion'

_HOJA_DEL_PORTAL = re.compile(r'<link rel="stylesheet" href="pieles\.css">')
_GUION_DEL_PORTAL = '<script src="portal.js"></script>\n'
GUIONES_DE_LA_PAGINA = '<script src="social-config.js"></script>\n<script src="en-linea.js"></script>\n<script src="reglamento.js"></script>\n'

_CUANTAS_PAGINAS = re.compile(r'(Todas las páginas de Mitopía \()(\d+)(\)\.)')
_EN_LA_LISTA_DEL_SITIO = '<li><a href="reglamento.html">Reglamento de Mitopía</a></li>\n'

EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('páginas que se ven sin cuenta: el Reglamento', 'Ca={portada:1,entrar:1,ayuda:1,', 'Ca={portada:1,entrar:1,ayuda:1,reglamento:1,'),
    ('las reglas del chat de los clubes llevan al Reglamento',
     'Si algo te incomoda, repórtalo y cuéntale a un adulto.</div>',
     'Si algo te incomoda, repórtalo y cuéntale a un adulto. <a href="reglamento.html">Leer el Reglamento</a></div>'),
)
EN_EL_MARCO: tuple[parches.Cambio, ...] = (
    ('el menú Ayuda',
     r'<a href=\"ayuda.html\"><i class=\"ic ic-ayuda\" aria-hidden=\"true\"></i>Preguntas frecuentes</a>',
     r'<a href=\"ayuda.html\"><i class=\"ic ic-ayuda\" aria-hidden=\"true\"></i>Preguntas frecuentes</a>'
     r'<a href=\"reglamento.html\"><i class=\"ic ic-arbol\" aria-hidden=\"true\"></i>Reglamento</a>'),
    ('el pie de cada página',
     r'<a href=\"acerca.html#privacidad\">Privacidad</a><br>',
     r'<a href=\"acerca.html#privacidad\">Privacidad</a><br><a href=\"reglamento.html\">Reglamento</a><br>'),
)
EN_LAS_PAGINAS: dict[str, tuple[parches.Cambio, ...]] = {
    'arbol.html': (
        ('la tabla tallada en el tronco', '<div id="arbol-dyn"></div>',
         '<div class="caja" id="reglamento"><h2>El Reglamento, tallado en el tronco</h2><div class="in"><p>Diez reglas para que '
         'todos estemos a gusto, y qué hacer si alguien no las sigue.</p><p><a class="btn chico" href="reglamento.html">'
         '<i class="ic ic-arbol" aria-hidden="true"></i> Leer el Reglamento</a></p></div></div><div id="arbol-dyn"></div>'),
    ),
    'ayuda.html': (
        ('la pregunta de qué hacer si alguien molesta', '<div class="caja"><h2>Olvidé mi contraseña</h2>',
         '<div class="caja"><h2>¿Qué hago si alguien me molesta?</h2><div class="in"><p>Repórtalo: en el chat de tu club, con '
         '«Reportar» debajo del mensaje; en la Plaza y los muros, desde el perfil de esa persona. Te contestamos cuando lo '
         'revisemos. Todo está en el <a href="reglamento.html">Reglamento</a>.</p></div></div>'
         '<div class="caja"><h2>Olvidé mi contraseña</h2>'),
    ),
    'entrar.html': (
        ('la casilla de la cuenta nueva', ' Trataré a todas las personas y culturas con respeto.</label></p>',
         ' Trataré a todas las personas y culturas con respeto.</label> <a href="reglamento.html" target="_blank">Leer el '
         'Reglamento</a></p>'),
    ),
}
EN_LA_PLAZA: tuple[parches.Cambio, ...] = (
    ('las reglas de la Plaza: cómo reportar y dónde está el Reglamento',
     'dejarás de ver sus mensajes en este dispositivo.</li></ul></div>',
     'dejarás de ver sus mensajes en este dispositivo.</li><li>Para avisar a quien cuida Mitopía, toca su nombre y, al final '
     'de su perfil, abre <b>Reportar</b>. Todas las reglas están en el <a href="reglamento.html">Reglamento</a>.</li></ul></div>'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def la_pagina(molde: str) -> str:
    """reglamento.html, a partir de la página del Gran Árbol."""
    pagina = paginas.con_titulo(molde, TITULO, DESCRIPCION)
    pagina = paginas.con_identidad(pagina, 'reglamento', '')
    pagina = paginas.con_contenido(pagina, recurso('reglamento.html'))
    pagina, hojas = _HOJA_DEL_PORTAL.subn(lambda hoja: hoja.group(0) + '<link rel="stylesheet" href="reglamento.css">', pagina)
    if hojas != 1:
        raise parches.ParcheNoAplica('el molde trae %d veces la hoja pieles.css y se esperaba 1' % hojas)
    return parches.reemplaza(pagina, _GUION_DEL_PORTAL, _GUION_DEL_PORTAL + GUIONES_DE_LA_PAGINA)


def en_el_mapa_del_sitio(html: str) -> str:
    """La página en la lista «Principal» y una más en la cuenta. Si ya estaba, todo queda igual."""
    if _EN_LA_LISTA_DEL_SITIO in html:
        return html
    html = parches.reemplaza(html, '<li><a href="reabastecimiento.html">Guía de reabastecimiento</a></li>',
                             '<li><a href="reabastecimiento.html">Guía de reabastecimiento</a></li>' + _EN_LA_LISTA_DEL_SITIO)
    return _CUANTAS_PAGINAS.sub(lambda cuenta: '%s%d%s' % (cuenta.group(1), int(cuenta.group(2)) + 1, cuenta.group(3)), html)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.escribe(PAGINA, la_pagina(sitio.lee(MOLDE)))
    sitio.escribe('reglamento.css', recurso('reglamento.css'))
    sitio.escribe('reglamento.js', recurso('reglamento.js'))
    sitio.cambia('portal.js', lambda texto: parches.aplica_cambios(texto, EN_EL_PORTAL))
    sitio.cambia(sitio.unico('marco.*.js'), lambda texto: parches.aplica_cambios(texto, EN_EL_MARCO))
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'pie', recurso('pie.pieles.css')))
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'noticias', recurso('noticias.pieles.css')))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'menus anchos', recurso('menus.portal.css')))
    sitio.cambia('plaza.js', lambda texto: parches.aplica_cambios(texto, EN_LA_PLAZA))
    for pagina, cambios in EN_LAS_PAGINAS.items():
        sitio.cambia(pagina, lambda texto, cambios=cambios: parches.aplica_cambios(texto, cambios))
    sitio.cambia('sitio.html', en_el_mapa_del_sitio)
    sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: catalogo.con_pagina(guion, PAGINA, TITULO, PALABRAS_DEL_BUSCADOR))
    version = dato('version')['version']
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda datos: catalogo.con_la_clave_de_la_copia(datos, version))
    print('reglamento: la página y sus enlaces')
