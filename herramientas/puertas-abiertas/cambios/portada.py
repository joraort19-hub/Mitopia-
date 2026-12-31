"""La portada para quien llega: un Mitpet grande con el mundo detrás, una frase y un botón. A quien ya tiene a su Mitpet, el portal
le pone en ese lugar su «Hoy en Mitopía» (herramientas/portal/src/portada/hoy.js)."""
from comun.parches import pon_bloque, sustituye_entre
from comun.sitio import Sitio

from cambios import escena, recurso

PAGINA = 'index.html'
ANTES, DESPUES = '<!--hoy-en-mitopia-->', '<!--/hoy-en-mitopia-->'


def configura(argumentos) -> None:
    argumentos.add_argument('--sin-escena', action='store_true', help='no vuelve a pintar img/portada')


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    if not opciones.sin_escena:
        escena.pinta(sitio.raiz)
    sitio.cambia(PAGINA, lambda pagina: sustituye_entre(pagina, ANTES, DESPUES, recurso('portada.html').strip()))
    hoja = sitio.unico('portal.*.css')
    sitio.cambia(hoja, lambda estilos: pon_bloque(estilos, 'quien llega', recurso('portada.css')))
    print('portada: %s, %s e img/portada' % (PAGINA, hoja))
