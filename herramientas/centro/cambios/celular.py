"""Los avisos en el celular de JROV (opción 29): el resumen de cada mañana y el aviso inmediato de un reporte grave.

Qué deja este paso en el sitio:
 1. ``mando-celular.js`` (nuevo): la caja «Avisos en tu celular» de la pestaña Salud, donde cada dispositivo se activa.
 2. ``sw.js``: enseña los avisos que llegan y, al tocarlos, abre el Centro de mando en su pestaña.
 3. mando-nube.js: si el Centro ya estaba abierto, cambia a la pestaña del aviso con lo más reciente.
 4. portal.js: si la sesión de JROV ya se había cerrado, el aviso lleva a entrar (no a la portada) y recuerda la pestaña.
    La entrada al Centro sigue siendo la misma: su cuenta y los cinco toques al reloj.

Va después de ``mando``. Quien manda los avisos es el servidor: ``supabase/v*-celular.sql`` y
``supabase/functions/avisa-celular``.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'avisos del Centro de mando'
GUION_DE_SALUD = '<script src="mando-salud.js"></script>'
EN_EL_CENTRO: tuple[parches.Cambio, ...] = (
    ('un aviso que se toca con el Centro abierto lleva a su pestaña',
     '  abre(inicial === "local" ? "local" : inicial, false);\n',
     '  abre(inicial === "local" ? "local" : inicial, false);\n'
     '  addEventListener("hashchange", function () { var cual = location.hash.slice(1); if (paneles[cual]) { cargado[cual] = 0; abre(cual, true); } });\n'),
)

EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('un aviso que se toca sin sesión recuerda su pestaña',
     'if(_==="mando"&&!llave22()){location.replace("index.html");return}',
     'if(_==="mando"&&!llave22()){var delAviso=location.hash.slice(1);delAviso&&we.set("mitopia_mando_pest",delAviso);location.replace(delAviso&&!He?"entrar.html":"index.html");return}'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.escribe('mando-celular.js', recurso('mando-celular.js'))
    sitio.cambia('mando.html', lambda pagina: parches.reemplaza(pagina, GUION_DE_SALUD, '<script src="mando-celular.js"></script>' + GUION_DE_SALUD))
    sitio.cambia('mando-nube.js', lambda texto: parches.aplica_cambios(texto, EN_EL_CENTRO))
    sitio.cambia('portal.js', lambda texto: parches.aplica_cambios(texto, EN_EL_PORTAL))
    sitio.cambia('sw.js', lambda texto: parches.pon_bloque(texto, BLOQUE, recurso('celular.sw.js')))
    print('celular: el resumen de cada mañana y el aviso de un reporte grave llegan al dispositivo que JROV active')
