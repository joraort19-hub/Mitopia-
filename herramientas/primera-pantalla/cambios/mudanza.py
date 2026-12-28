"""La primera hora como historia (mejora 4): los seis pasos de Don Sabio son «la mudanza de tu Mitpet».

1. El portal, bloque ``$mudanza`` (portal/src/portada/mudanza.js): las tarjetas de la historia. En el lugar de cada
   paso, la escena con lo que el Mitpet pide; en las demás páginas, una tira; al cumplirlo, el festejo; al final, su
   primer objeto con función y la invitación a su primera foto. El objeto es una mochila para la maleta de
   expedición si el sitio ya les da uso a los accesorios (``window.MITOPIA_TESOROS``); si no, un mueble del Cuarto.
2. El portal, módulo de progreso (v23.6): los pasos toman sus textos de la mudanza, sus tarjetitas de premio hablan
   de ella y la tarjeta de Don Sabio deja su lugar. Cuándo se cumple cada paso y lo que premia no cambia, así que
   quien iba a medias sigue donde iba.
3. El portal: se retira el recorrido de cinco tarjetas de la portada; la historia empieza desde «Hoy en Mitopía».
4. Hasta qué paso ya se festejó se anota con lo mirado (ver ``cambios/mirado.py``): no cuenta como avance para la nube.
5. Hoja de estilo: recursos/mudanza.css. Con la mudanza en pantalla, la criatura que acompaña no abre su globo, que
   en el celular tapaba el texto de la guía.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import mirado, recurso

BLOQUE = 'mudanza'

def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    mirado.pon(sitio)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('mudanza.css')))
    print('mudanza: listo')
