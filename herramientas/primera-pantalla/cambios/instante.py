"""Páginas que abren al instante (mejora 5).

1. pref.js, bloque ``instante`` (recursos/instante.pref.js): antes del primer cuadro pone el marco (la barra de la
   cuenta, el listón, la barra del jugador, el menú lateral y la barra de abajo) como quedó en la página anterior.
2. portal.js, bloque ``instante`` (recursos/instante.portal.js): guarda ese marco con la página quieta, siembra
   los retratos al cargar y prepara la página siguiente cuando el dedo toca un enlace. Quien ya la pedía al pasar el
   ratón por el enlace (v20) deja su lugar a este bloque, para que cada página se pida una sola vez.
3. Hoja de estilo (recursos/instante.css): el marco puesto no se esconde mientras la página carga; la página de la
   que vienes se queda a la vista hasta que la nueva está dibujada, y el estandarte, la barra del jugador y la de
   abajo pasan de una a otra sin desvanecerse.

No se dibuja la página siguiente por adelantado (solo se baja): cada página cuenta su visita y ejecuta su acción al
cargar, y dibujada antes de tiempo podría escribir encima de una partida más nueva.

Al volver de una acción que recarga la página, el botón tocado se reconoce aunque su cuenta haya cambiado
(``$mismoSalvoLaCuenta``) y se queda donde estaba.

Va después del paso ``cabecera``, que es quien pone la barra de abajo y dice dónde no va.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import ANCLA_EN_EL_PORTAL, al_cargar, recurso

BLOQUE = 'instante'
ARRANQUE = al_cargar('$marcoFijo().empieza();$alInstante.empieza()')

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    # Antes el portal pedía la página con <link rel=prefetch> al pasar por su enlace; ahora hay un solo preparador.
    ('quien adelantaba la página siguiente deja su lugar a $alInstante',
     'function yr(){var a={},e=function(i){if(!(!i||a[i]||!/^[\\w.-]+\\.html/.test(i)||/accion=/.test(i)||location.protocol==="file:"))'
     '{a[i]=1;var s=z.createElement("link");s.rel="prefetch",s.href=i,z.head.appendChild(s)}},t=function(i){var s=i.target.closest&&'
     'i.target.closest("a[href],area[href]");s&&e(s.getAttribute("href"))};z.addEventListener("mouseover",t,{passive:!0}),'
     'z.addEventListener("touchstart",t,{passive:!0}),z.addEventListener("focusin",t);var n=',
     'function yr(){var e=$alInstante.prepara;var n='),
    # Tras una acción se vuelve al botón tocado, buscado por su texto (v24.7). Si su cuenta cambió no lo reconocía y
    # quedaba a la misma altura de antes, movido lo que la tarjeta de arriba (la mudanza) hubiera cambiado de alto.
    ('al volver de una acción se recuerda qué elemento está en el lugar del botón tocado',
     'if(!(e&&firma246(e)===v.f)&&v.f){e=null;var r0=', 'var enSuLugar=e;if(!(e&&firma246(e)===v.f)&&v.f){e=null;var r0='),
    ('y si solo cambió su cuenta, es el mismo',
     'if(e&&firma246(e)===v.f&&isFinite(v.t)){var y2=',
     'e=e||enSuLugar;if(e&&$mismoSalvoLaCuenta(v.f||"",firma246(e))&&isFinite(v.t)){var y2='),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, BLOQUE, recurso('instante.portal.js').rstrip('\n') + '\n' + ARRANQUE)
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('pref.js', lambda pref: parches.pon_bloque(pref, BLOQUE, recurso('instante.pref.js')))
    sitio.cambia('portal.js', cambia_el_portal)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('instante.css')))
    print('instante: listo')
