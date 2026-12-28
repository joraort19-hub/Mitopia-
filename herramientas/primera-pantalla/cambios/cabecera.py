"""Cabecera que se recoge (mejora 1): en el celular lo primero que se ve es la página, no su cabecera.

Qué pasaba: en una pantalla de 390 px la barra de arriba, el estandarte, los ocho menús en dos filas y la barra del
jugador ocupaban los primeros 370 px de todas las páginas. El mapa del Centro de Mitopía empezaba en el píxel 749:
quedaba fuera de la primera pantalla.

Qué se cambia, solo en pantallas angostas (hasta 820 px):
 1. Fuera de la portada el estandarte es una franja delgada: la misma ilustración que cada tema ya trae para
    pantallas anchas. La portada conserva su estandarte grande.
 2. Los ocho menús, el buscador y la cuenta pasan al botón «Menú» de la barra de abajo, que ahora abre una hoja con
    las secciones plegadas (``$menuCompleto``, herramientas/portal/src/marco/menus.js).
 3. La barra de abajo sale también de visita y deja encendida la pestaña de donde estás (``$barraDeAbajo``).

En pantallas anchas no cambia nada: el listón de menús sigue arriba.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso

BLOQUE = 'cabecera'

# La hoja del menú completo de antes: una lista larga con todas las secciones abiertas.
ESTILOS_DE_ANTES = (
    ' #menu-total h3{font:700 1.15rem var(--red);margin:16px 0 4px;color:var(--titulo)}\n',
    ' #menu-total h4{font:700 .95rem var(--red);margin:12px 0 4px}\n',
    ' #menu-total section a{display:inline-flex;align-items:center;gap:8px;min-height:44px;min-width:46%;padding:4px 8px;'
    'font:600 .95rem var(--red);color:inherit;text-decoration:none}\n',
    ' #menu-total section a .ic{width:24px;height:24px}\n',
    ' #cierra-menu{position:sticky;top:0;float:right;z-index:1}\n',
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_la_hoja(hoja: str) -> str:
    for regla in ESTILOS_DE_ANTES:
        hoja = parches.quita(hoja, regla)
    return parches.pon_bloque(hoja, BLOQUE, recurso('cabecera.css'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.cambia(sitio.unico('portal.*.css'), cambia_la_hoja)
    sitio.cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('cabecera.pieles.css')))
    print('cabecera: listo')
