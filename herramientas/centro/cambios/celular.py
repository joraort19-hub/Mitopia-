"""Los avisos en el celular de JROV (opción 29): el resumen de cada mañana y el aviso inmediato de un reporte grave.

Qué deja este paso en el sitio:
 1. ``sw.js``: enseña los avisos que llegan y, al tocarlos, abre el Centro de mando en su pestaña.
 2. mando-nube.js: si el Centro ya estaba abierto, cambia a la pestaña del aviso con lo más reciente.
 3. El portal: si la sesión de JROV ya se había cerrado, el aviso lleva a entrar (no a la portada) y recuerda la pestaña.
    La entrada al Centro sigue siendo la misma: su cuenta y los cinco toques al reloj.

Va después de ``mando``, que pone la caja donde cada dispositivo se activa (``mando-celular.js``). Quien manda los avisos es
el servidor: ``supabase/v*-celular.sql`` y ``supabase/functions/avisa-celular``.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'avisos del Centro de mando'
EN_EL_CENTRO: tuple[parches.Cambio, ...] = (
    ('un aviso que se toca con el Centro abierto lleva a su pestaña',
     '  abre(inicial === "local" ? "local" : inicial, false);\n',
     '  abre(inicial === "local" ? "local" : inicial, false);\n'
     '  addEventListener("hashchange", function () { var cual = location.hash.slice(1); if (paneles[cual]) { cargado[cual] = 0; abre(cual, true); } });\n'),
)

def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia('mando-nube.js', lambda texto: parches.aplica_cambios(texto, EN_EL_CENTRO))
    sitio.cambia('sw.js', lambda texto: parches.pon_bloque(texto, BLOQUE, recurso('celular.sw.js')))
    print('celular: el resumen de cada mañana y el aviso de un reporte grave llegan al dispositivo que JROV active')
