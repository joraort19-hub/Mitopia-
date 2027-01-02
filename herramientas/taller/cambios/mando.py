"""La pestaña «Arte» del Centro de mando: lo que falta ilustrar y el camino de un dibujo hasta su lugar.

Qué deja este paso en el sitio:
 1. ``mando-arte.js`` (la pestaña), ``mando-arte-mesa.js`` (mide los dibujos y saca sus tamaños) y ``mando-arte.css``.
 2. ``mando-arte.json``: la lista de lo que falta, compacta. Se escribe en ``datos/pendientes.json``.
 3. En ``mando.html``, los tres archivos. mando-nube.js arma la pestaña sola (ver ``herramientas/centro/cambios/mando.py``).
"""
from comun import parches
from comun.sitio import Sitio

from cambios import dato, recurso, sin_opciones

configura = sin_opciones

GUIONES = ('mando-arte-mesa.js', 'mando-arte.js')
HOJA = 'mando-arte.css'
PRIMERO_DEL_CENTRO = '<script src="mando-mundo.js"></script>'
HOJA_DE_PIELES = '<link rel="stylesheet" href="pieles-min.css">'


def con_la_pestana(pagina: str) -> str:
    pagina = parches.reemplaza(pagina, HOJA_DE_PIELES, HOJA_DE_PIELES + '<link rel="stylesheet" href="%s">' % HOJA)
    guiones = ''.join('<script src="%s"></script>' % guion for guion in GUIONES)
    return parches.reemplaza(pagina, PRIMERO_DEL_CENTRO, guiones + PRIMERO_DEL_CENTRO)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    for archivo in (*GUIONES, HOJA):
        sitio.escribe(archivo, recurso(archivo))
    grupos = dato('pendientes')
    sitio.escribe('mando-arte.json', parches.json_compacto(grupos))
    sitio.cambia('mando.html', con_la_pestana)
    print('mando: %d piezas por ilustrar en %d grupos' % (sum(len(grupo['piezas']) for grupo in grupos), len(grupos)))
