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
 2. El portal: la barra del jugador avisa si es de visitante (clase «visita») y la barra «Ir a» se acomoda
    sola para mostrar la página actual (herramientas/portal/src/marco/menus.js).
 3. Aviso «en línea» (en-linea.js y en-linea.css): en el celular se recoge a un botón redondo con el punto de
    estado y la cuenta de jugadores; al tocarlo se abre como siempre.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import Cambio, aplica, recurso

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


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'celular256', recurso('celular.css')))
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'celular256', recurso('celular.pieles.css')))
    sitio.cambia('en-linea.js', lambda codigo: aplica(codigo, CAMBIOS_EN_EL_AVISO_EN_LINEA))
    sitio.cambia('en-linea.css', lambda hoja: aplica(hoja, CAMBIOS_EN_LA_HOJA_EN_LINEA))
    print('celular: listo')
