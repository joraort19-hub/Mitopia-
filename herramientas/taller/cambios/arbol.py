"""El Gran Árbol por dentro: cada lugar se toca donde JROV lo dibujó.

El dibujo lo deja en ``img/`` el paso ``dibujos`` de ``herramientas/ilustraciones``; de su rama cuelgan los farolitos y los
listones de cada quien (``portal/src/mundo/arbol-por-dentro.js``).
"""
import html
import re

from comun import parches
from comun.sitio import Sitio

from cambios import sin_opciones

configura = sin_opciones

ANCHO, ALTO = 640, 853
# En esas medidas: izquierda, arriba, derecha y abajo de cada lugar.
LUGARES = (
    ((168, 573, 232, 685), 'isla.html', 'Salir al Centro de Mitopía'),
    ((271, 636, 350, 715), 'regalo.html', 'La mesa del regalo diario'),
    ((329, 549, 405, 634), '#susurro', 'El corazón del árbol · su susurro de hoy'),
    ((263, 584, 303, 642), 'reglamento.html', 'El Reglamento, colgado en la pared'),
    ((154, 410, 376, 512), '#rama', 'Tu rama y tus listones'),
    ((370, 256, 427, 348), 'mirador.html', 'El catalejo · subir al mirador'),
    ((329, 230, 369, 311), 'cielo.html', 'La ventana del cielo · constelaciones'),
)
DESCRIPCION = 'El Gran Árbol por dentro, en corte: abajo, la puerta, la mesa del regalo y el corazón del árbol; en medio, la sala de tu rama; arriba, el salón de la copa con su catalejo'

_DIBUJO = re.compile(r'(<div class="mapa arbol-m"><div class="lienzo">)<img [^>]*><map name="m-arbol">.*?</map>', re.S)
TALLADO = (('el reglamento', '<h2>El Reglamento, tallado en el tronco</h2>', '<h2>El Reglamento, colgado en la pared</h2>'),)


def _dibujo() -> str:
    lugares = ''.join('<area shape="rect" coords="%s" href="%s" alt="%s">' % (','.join(map(str, caja)), direccion, html.escape(nombre))
                      for caja, direccion, nombre in LUGARES)
    return ('<img src="img/arbol-dentro.webp" srcset="img/arbol-dentro.webp 640w, img/arbol-dentro-2x.webp 1280w" sizes="(max-width:680px) 96vw, 640px" '
            'usemap="#m-arbol" data-w="%d" width="%d" height="%d" alt="%s"><map name="m-arbol">%s</map>' % (ANCHO, ANCHO, ALTO, DESCRIPCION, lugares))


def con_sus_lugares(pagina: str) -> str:
    pagina, cuantos = _DIBUJO.subn(lambda hallado: hallado.group(1) + _dibujo(), pagina)
    if cuantos != 1:
        raise ValueError('arbol.html ya no trae el dibujo del Gran Árbol como se esperaba')
    return parches.aplica_cambios(pagina, TALLADO)


def ejecuta(opciones) -> None:
    Sitio(opciones.sitio).cambia('arbol.html', con_sus_lugares)
    print('arbol: %d lugares donde se dibujaron' % len(LUGARES))
