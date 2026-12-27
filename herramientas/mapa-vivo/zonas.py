"""Las zonas que se mueven en un mapa: el agua, lo que el viento mece y lo que flota en el cielo.

Sale una imagen con tres canales, del tamaño que pida la receta:
  rojo   agua: ríos, estanques y fuentes
  verde  mecida: copas de árbol y banderas que el viento mueve
  azul   flota: globos que suben y bajan
"""
from __future__ import annotations

import numpy as np
from PIL import Image

import figuras

SUAVIZADO = 0.003  # fracción del ancho: orillas suaves para que el movimiento no tenga corte
MARGEN_DEL_LETRERO = 5  # en medidas de la base: el marco y la sombra del letrero tampoco se mueven


def agua(ilustracion: Image.Image, receta: dict, base: tuple[int, int]) -> np.ndarray:
    """Dónde hay agua: lo que tiene color de agua junto al cauce de un río o dentro de un estanque.

    El color es el de toda la receta, salvo que un río o un estanque diga el suyo (la lava, un río de jarabe).
    """
    xs, ys = figuras.rejilla(ilustracion.size, base)
    lugares = [(rio, figuras.junto_al_cauce(xs, ys, rio['cauce'])[0] <= rio['ancho'] / 2) for rio in receta.get('rios', [])]
    lugares += [(estanque, figuras.en_la_figura(xs, ys, estanque)) for estanque in receta.get('estanques', [])]
    total = np.zeros(xs.shape, dtype=bool)
    for cuerpo, lugar in lugares:
        total |= lugar & figuras.del_color(ilustracion, cuerpo.get('color', receta.get('color')))
    return total.astype(float)


def por_figuras(ilustracion: Image.Image, figuras_de_la_receta: list[dict], base: tuple[int, int]) -> np.ndarray:
    """Suma de figuras, cada una con su fuerza y, si se pide, solo donde hay cierto color."""
    xs, ys = figuras.rejilla(ilustracion.size, base)
    total = np.zeros(xs.shape)
    for figura in figuras_de_la_receta:
        dentro = figuras.en_la_figura(xs, ys, figura) & figuras.del_color(ilustracion, figura.get('color'))
        total = np.maximum(total, dentro * figura.get('fuerza', 1))
    return total


def _fuera_de(xs: np.ndarray, ys: np.ndarray, letreros: list[list[float]]) -> np.ndarray:
    margen = MARGEN_DEL_LETRERO
    libre = np.ones(xs.shape)
    for x0, y0, x1, y1 in letreros:
        libre[figuras.en_caja(xs, ys, [x0 - margen, y0 - margen, x1 + margen, y1 + margen])] = 0
    return libre


def imagen(ilustracion: Image.Image, receta: dict, base: tuple[int, int], letreros: list[list[float]] = ()) -> Image.Image:
    """La imagen de zonas de una receta, del mismo tamaño que la ilustración que recibe.

    Un letrero pintado encima de una zona (uno rosa sobre el río de jarabe, por ejemplo) se queda quieto.
    """
    radio = SUAVIZADO * ilustracion.width
    canales = [
        agua(ilustracion, receta.get('agua', {}), base),
        por_figuras(ilustracion, receta.get('mecida', []), base),
        por_figuras(ilustracion, receta.get('flota', []), base),
    ]
    libre = _fuera_de(*figuras.rejilla(ilustracion.size, base), letreros)
    juntos = np.stack([figuras.suaviza(canal * libre, radio) * libre for canal in canales], axis=-1)
    return Image.fromarray(np.round(juntos * 255).astype(np.uint8), 'RGB')
