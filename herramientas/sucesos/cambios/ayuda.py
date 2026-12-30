"""La Ayuda explica «Hoy por aquí» y los sucesos sorpresa. Se puede volver a correr: queda una vez y con el texto de hoy."""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

configura = sin_opciones

PAGINA = 'ayuda.html'
_ABRE, _CIERRA = '<div class="caja" id="hoy-por-aqui">', '<!--/sucesos-ayuda-->'
_DONDE_VA = '<div class="caja" id="medidor-de-hoy">'


def en_la_ayuda(html: str) -> str:
    sin_ella = parches.quita_entre(html, _ABRE, _CIERRA)
    return parches.reemplaza(sin_ella, _DONDE_VA, recurso('entrada-ayuda.html').strip('\n') + _DONDE_VA)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    print('ayuda: %s' % ('puesta al día' if sitio.cambia(PAGINA, en_la_ayuda) else 'ya estaba al día'))
