"""Los conteos anónimos y los errores de las páginas, que llenan la pestaña Salud del Centro de mando.

Qué deja este paso en el sitio:
 1. ``conteos.js`` (nuevo) y su bloque en pref.js, que lo carga en todas las páginas cuando ya terminaron de cargar.
 2. portal.js: si una página truena al mostrarse, el portal ya atrapaba el error; ahora además lo deja anotado. Desde la
    v27.4 lo anota ``$laPaginaFallo`` (herramientas/avisos-y-errores), que también lo explica a quien juega.
 3. acerca.html: el apartado de Privacidad dice qué se cuenta y qué no (y que la partida puede ir a la nube).
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'conteos'
EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('una página que truena al mostrarse queda anotada',
     'try{v()}catch(m){console.error(m),se("Esta página tuvo un problema',
     'try{v()}catch(m){console.error(m),window.MITOPIA_AL_ABRIR&&MITOPIA_AL_ABRIR.fallas.push({error:m}),se("Esta página tuvo un problema'),
)
YA_LA_ANOTA_OTRO = 'try{v()}catch(m){$laPaginaFallo(m)}'      # la v27.4 (herramientas/avisos-y-errores)
ABRE_LA_PRIVACIDAD = '<div class="caja" id=privacidad>'
CIERRA_LA_PRIVACIDAD = '</p></div></div>'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def anota_lo_que_truena(portal: str) -> str:
    return portal if YA_LA_ANOTA_OTRO in portal else parches.aplica_cambios(portal, EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.escribe('conteos.js', recurso('conteos.js'))
    sitio.cambia('pref.js', lambda texto: parches.pon_bloque(texto, BLOQUE, recurso('conteos.pref.js')))
    sitio.cambia('portal.js', anota_lo_que_truena)
    sitio.cambia('acerca.html', lambda pagina: parches.sustituye_entre(pagina, ABRE_LA_PRIVACIDAD, CIERRA_LA_PRIVACIDAD, recurso('privacidad.html').strip()))
    print('conteos: qué se usa, dónde se quedan y qué falla, sin saber de quién')
