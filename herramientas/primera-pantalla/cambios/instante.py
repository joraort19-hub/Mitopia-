"""Páginas que abren al instante (mejora 5).

1. pref.js, bloque ``instante`` (recursos/instante.pref.js): antes del primer cuadro pone el marco (la barra de la
   cuenta, el listón, la barra del jugador, el menú lateral y la barra de abajo) como quedó en la página anterior.
2. El portal, bloque ``instante`` (herramientas/portal/src/marco/instante.js): guarda ese marco con la página quieta, siembra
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

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'instante'

def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('pref.js', lambda pref: parches.pon_bloque(pref, BLOQUE, recurso('instante.pref.js')))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('instante.css')))
    print('instante: listo')
