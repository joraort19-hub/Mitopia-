"""Mapas con profundidad: el mapa del mundo y el de cada tierra se dibujan como un diorama vivo.

Qué cambia: la ilustración del mapa se dibuja con el motor gráfico (WebGL2) encima de la imagen de siempre. Los
planos (cielo, colinas, suelo, edificios) se desplazan apenas al mover el ratón o inclinar el celular, los ríos
corren, el mar y las fuentes tiemblan, las copas, las banderas y los faroles se mecen, y los globos, los barcos y los
peces suben y bajan. En un aparato modesto, sin WebGL2 o con «menos movimiento», queda la imagen de siempre.

El primero fue el del Centro de Mitopía (v25.8); los demás entran en la v26.7, y con ellos este paso.

Qué hace este paso, para cada mapa de ``MAPAS``:
 1. Arma su relieve y sus zonas (``herramientas/mapa-vivo/arma.py``) y los deja en ``img/vivo/``.
 2. Copia ``mapa-vivo.js`` (``herramientas/mapa-vivo``) a la raíz del sitio.
 3. En la página del mapa, marca la caja del mapa con ``data-vivo`` y ``data-cielo`` y pide ``mapa-vivo.js``.

Para sumar otro mapa: escribir su receta en ``herramientas/mapa-vivo/<mapa>.json`` y agregarlo a ``MAPAS``.
"""
import json
import os
import pathlib
import sys

from comun import parches
from comun.sitio import Sitio

_MAPA_VIVO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'mapa-vivo')
sys.path.insert(0, _MAPA_VIVO)

import arma  # noqa: E402  (herramientas/mapa-vivo/arma.py)

GUION = 'mapa-vivo.js'
# El guion se pide al final de la página, después del portal, y no detiene la carga.
PIDE_EL_GUION = ('pide el guion de los mapas con profundidad',
                 '<script src="portal.js"></script>',
                 '<script src="portal.js"></script><script src="%s" defer></script>' % GUION)

# mapa → la etiqueta que abre la caja de su mapa, tal como está en su página.
MAPAS = {
    'isla': '<div class="mapa isla-m">',
    'mundo': '<div class="mapa mundo-central">',
    **{tierra: '<div class="mapa ciudad-m">' for tierra in (
        'aurora', 'caldera', 'cempasuchil', 'coralina', 'draco', 'dulce', 'heroes', 'oasis')},
}


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def lee_la_receta(mapa: str) -> dict:
    with open(os.path.join(_MAPA_VIVO, mapa + '.json'), encoding='utf-8') as archivo:
        return json.load(archivo)


def marca_la_pagina(html: str, mapa: str, caja: str, cielo: float) -> str:
    """Marca la caja del mapa como mapa con profundidad y pide el guion. Se puede volver a correr."""
    marcada = '%s data-vivo="%s" data-cielo="%s">' % (caja[:-1], mapa, cielo)
    return parches.aplica_cambios(html, (('marca la caja del mapa', caja, marcada), PIDE_EL_GUION))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    with open(os.path.join(_MAPA_VIVO, GUION), encoding='utf-8') as fuente:
        copiado = sitio.escribe(GUION, fuente.read())
    print('mapas: %s %s' % (GUION, 'copiado' if copiado else 'ya estaba al día'))
    for mapa, caja in MAPAS.items():
        receta = lee_la_receta(mapa)
        for renglon in arma.arma_receta(receta, pathlib.Path(sitio.raiz)):
            print('mapas: ' + renglon)
        cambio = sitio.cambia(receta['pagina'], lambda html: marca_la_pagina(html, mapa, caja, receta['cielo']))
        print('mapas: %s %s' % (receta['pagina'], 'marcada' if cambio else 'ya estaba al día'))
