"""El Reglamento, a la vista: su hoja en Ayuda, «Tus reportes» y los estilos que comparte.

Qué deja este paso en el sitio:
 1. ``ayuda.html?hoja=reglamento``, con lo de ``recursos/reglamento.html``, su hoja de estilo y su guion (``reglamento.js``), que
    llena «Tus reportes».
 2. pieles.css: el pie, donde queda el enlace, se lee con cualquier tema.
 3. portal.*.css: los paneles de los menús Juegos y Tiendas ya no se salen de la pantalla en tabletas.

Los enlaces que llevan a él se escriben en cada página; los del pie y del menú, en ``herramientas/hojas``. El orden de las reglas y
los porqués están en LEEME.md. No hay dibujos nuevos: la cara de Don Sabio y los iconos de cada regla ya estaban en el sitio.
"""
from comun import parches
from comun.sitio import Sitio
from pasos import paginas

from cambios import recurso

PAGINA = 'ayuda.html?hoja=reglamento'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    paginas.pon(sitio, PAGINA, recurso('reglamento.html'))
    sitio.escribe('reglamento.css', recurso('reglamento.css'))
    sitio.escribe('reglamento.js', recurso('reglamento.js'))
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'pie', recurso('pie.pieles.css')))
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'noticias', recurso('noticias.pieles.css')))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'menus anchos', recurso('menus.portal.css')))
    print('reglamento: su hoja, su guion y sus estilos')
