"""Los conteos anónimos y los errores de las páginas, que llenan la pestaña Salud del Centro de mando.

Qué deja este paso en el sitio:
 1. ``conteos.js`` y su bloque en pref.js, que lo carga en todas las páginas cuando ya terminaron de cargar.
 2. El portal: si una página truena al mostrarse, el portal ya atrapaba el error; ahora además lo deja anotado. Desde la
    v27.4 lo anota ``$laPaginaFallo`` (herramientas/avisos-y-errores), que también lo explica a quien juega.

Qué se cuenta y qué no lo dice el Aviso de privacidad (herramientas/confianza), y ahí mismo se puede apagar.
Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'conteos'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.escribe('conteos.js', recurso('conteos.js'))
    sitio.cambia('pref.js', lambda texto: parches.pon_bloque(texto, BLOQUE, recurso('conteos.pref.js')))
    print('conteos: qué se usa, dónde se quedan y qué falla, sin saber de quién')
