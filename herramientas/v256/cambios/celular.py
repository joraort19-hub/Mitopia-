"""Acomodo en el celular: la barra del jugador, lo que flota abajo, la barra «Ir a» y los tamaños para el dedo.

Qué pasaba en pantallas angostas:
 - La barra del jugador se queda pegada arriba, pero con un tema puesto era transparente y medía dos renglones:
   el contenido se veía pasar por detrás (los botones de «Ir a», los letreros…).
 - Abajo a la izquierda se encimaban la criatura que acompaña (con su globo), el aviso «en línea» y el botón
   «Ambiente», y entre los tres tapaban lo que hubiera debajo.
 - «Ir a» se partía en cuatro a siete filas y empujaba el mapa más de una pantalla hacia abajo.
 - Varios enlaces y botones medían menos de 30 px de alto.

Qué se cambia:
 1. Hojas de estilo del portal y de los temas: bloques «celular256» (recursos/celular.css y celular.pieles.css).
 2. portal.js: la barra del jugador avisa si es de visitante (clase «visita») y la barra «Ir a» se acomoda
    sola para mostrar la página actual (recursos/celular.portal.js).
 3. Aviso «en línea» (en-linea.js y en-linea.css): en el celular se recoge a un botón redondo con el punto de
    estado y la cuenta de jugadores; al tocarlo se abre como siempre.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import Cambio, aplica, recurso

ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'

CAMBIOS_EN_EL_PORTAL: tuple[Cambio, ...] = (
    ('la barra del jugador dice si es de visitante',
     'function qe(){var a=p("#jugador");if(a){if(!x){a.innerHTML=',
     'function qe(){var a=p("#jugador");if(a){a.classList.toggle("visita",!x);if(!x){a.innerHTML='),
)

CAMBIOS_EN_EL_AVISO_EN_LINEA: tuple[Cambio, ...] = (
    ('la cuenta de jugadores va aparte de su texto, para poder recoger el aviso',
     'b.appendChild(el("span", null, ids.length + " en línea"));',
     'b.appendChild(el("span", "nube-cuenta", ids.length)); b.appendChild(el("span", "nube-texto", " en línea"));'),
    ('texto de «Conectando…» y «Sin conectar»',
     '} else b.appendChild(el("span", null, estado === "conectando" ? "Conectando…" : "Sin conectar"));',
     '} else b.appendChild(el("span", "nube-texto", estado === "conectando" ? "Conectando…" : "Sin conectar"));'),
)

CAMBIOS_EN_LA_HOJA_EN_LINEA: tuple[Cambio, ...] = (
    ('celular: el aviso recogido',
     '@media (max-width:760px){.nube-aviso{left:10px;bottom:calc(74px + env(safe-area-inset-bottom,0px))}}\n',
     recurso('celular.en-linea.css')),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, 'celular256', recurso('celular.portal.js'))
    return aplica(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('portal.js', cambia_el_portal)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'celular256', recurso('celular.css')))
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'celular256', recurso('celular.pieles.css')))
    sitio.cambia('en-linea.js', lambda codigo: aplica(codigo, CAMBIOS_EN_EL_AVISO_EN_LINEA))
    sitio.cambia('en-linea.css', lambda hoja: aplica(hoja, CAMBIOS_EN_LA_HOJA_EN_LINEA))
    print('celular: listo')
