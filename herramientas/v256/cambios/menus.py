"""Menús desplegables del listón (Ayuda, Eventos, Lugares, Criaturas, Juegos, Tiendas, Comunidad, Mi cuenta).

Qué pasaba: en el celular, tocar un menú elegía sola una de sus opciones. La hoja de estilo abría el panel con
``:hover`` y ``:focus-within``; en una pantalla táctil eso ocurre a medio toque, y como el panel del celular era fijo
y tapaba el listón, aparecía bajo el dedo antes de que el navegador despachara el clic: el clic caía en la opción
que quedaba ahí. Además, ya abierto, la barra del jugador se pintaba encima de las opciones.

Qué se cambia:
 1. portal.js: los menús pasan a ``$menus`` (recursos/menus.portal.js): se abren y se cierran solo con toque o clic.
 2. Hoja de estilo: el panel se muestra con la clase «abierto» (al pasar por encima, solo con ratón y pantalla
    ancha); en el celular las ocho secciones se ven en dos filas y el panel cuelga del listón, sobre un telón.
 3. marco.*.js: el menú Tiendas ofrecía seis secciones de la Boutique que no existen; quedan las tres que hay.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import Cambio, aplica, recurso

# El bloque con $menus va al nivel principal de portal.js, justo antes de esta línea (igual que $escudo).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'

CAMBIOS_EN_EL_PORTAL: tuple[Cambio, ...] = (
    ('arranque de los menús',
     'function Zn(){O(".tira>div>button").forEach(function(a){a.setAttribute("aria-expanded","false"),'
     'a.addEventListener("click",function(e){var t=a.parentNode,n=!t.classList.contains("abierto");'
     'O(".tira>div.abierto").forEach(function(r){r.classList.remove("abierto"),'
     'p("button",r).setAttribute("aria-expanded","false")}),n&&(t.classList.add("abierto"),'
     'a.setAttribute("aria-expanded","true")),e.stopPropagation()})}),z.addEventListener("click",function(a){'
     '(!a.target.closest||!a.target.closest(".tira"))&&O(".tira>div.abierto").forEach(function(e){'
     'e.classList.remove("abierto")})})}',
     'function Zn(){$menus(p("#tira"))}'),
)

CAMBIOS_EN_LA_HOJA: tuple[Cambio, ...] = (
    ('el panel se muestra solo con la clase «abierto»',
     '.tira>div:hover>.mega,.tira>div:focus-within>.mega,.tira>div.abierto>.mega{display:flex}',
     '.tira>div.abierto>.mega{display:flex}'),
    ('celular: el listón ya no se desliza de lado',
     '.tira{left:0;right:0;bottom:0;margin:0;border-radius:0;border-width:3px 0 0;overflow-x:auto;'
     'justify-content:flex-start;box-shadow:none;scrollbar-width:none}',
     '.tira{left:0;right:0;bottom:0;margin:0;border-radius:0;border-width:3px 0 0;box-shadow:none}'),
    ('celular: el panel cuelga del listón en vez de quedar fijo sobre él',
     '.mega{position:fixed;left:6px!important;right:6px!important;top:64px;min-width:0;flex-direction:column;'
     'max-height:76vh;overflow:auto;box-shadow:0 10px 0 #0003}',
     '.mega{left:6px!important;right:6px!important;top:calc(100% + 6px);min-width:0;flex-direction:column;'
     'box-shadow:0 10px 0 #0003}'),
)

_PERCHA = r'<i class=\"ic ic-percha\" aria-hidden=\"true\"></i>'


def _enlaces_de_la_boutique(secciones: tuple[tuple[str, str], ...]) -> str:
    """Los enlaces de la sección «Boutique» del menú Tiendas, escritos como van dentro de marco.*.js."""
    return ''.join(r'<a href=\"boutique-%s-1.html\">%s%s</a>' % (pagina, _PERCHA, nombre) for pagina, nombre in secciones)


SECCIONES_QUE_OFRECIA = (('cabeza', 'Cabeza'), ('cara', 'Cara'), ('cuello', 'Cuello'), ('ropa', 'Ropa'),
                         ('espalda', 'Espalda'), ('mano', 'Mano'), ('pies', 'Pies'), ('aura', 'Aura'))
SECCIONES_QUE_EXISTEN = (('varios', 'Cabeza, cara, cuello y pies'), ('espalda', 'Espalda'), ('mano', 'Mano'))

CAMBIOS_EN_EL_MARCO: tuple[Cambio, ...] = (
    ('secciones de la Boutique en el menú Tiendas',
     _enlaces_de_la_boutique(SECCIONES_QUE_OFRECIA), _enlaces_de_la_boutique(SECCIONES_QUE_EXISTEN)),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, 'menus', recurso('menus.portal.js'))
    return aplica(portal, CAMBIOS_EN_EL_PORTAL)


def cambia_la_hoja(hoja: str) -> str:
    return parches.pon_bloque(aplica(hoja, CAMBIOS_EN_LA_HOJA), 'menus', recurso('menus.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    faltan = [pagina for pagina, _ in SECCIONES_QUE_EXISTEN if not sitio.existe('boutique-%s-1.html' % pagina)]
    if faltan:
        raise FileNotFoundError('el menú Tiendas apuntaría a secciones de la Boutique que no existen: ' + ', '.join(faltan))
    sitio.cambia('portal.js', cambia_el_portal)
    sitio.cambia(sitio.unico('portal.*.css'), cambia_la_hoja)
    sitio.cambia(sitio.unico('marco.*.js'), lambda marco: aplica(marco, CAMBIOS_EN_EL_MARCO))
    print('menus: listo')
