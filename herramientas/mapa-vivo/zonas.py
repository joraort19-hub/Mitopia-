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


def _del_color(ilustracion: Image.Image, color: dict | None) -> np.ndarray:
    """Qué pixeles tienen el color pedido: {tono: [de, a] en grados, saturacion y brillo mínimos}."""
    if not color:
        return np.ones((ilustracion.height, ilustracion.width), dtype=bool)
    tono, saturacion, brillo = figuras.tono_saturacion_brillo(ilustracion)
    desde, hasta = color['tono']
    return (tono >= desde) & (tono <= hasta) & (saturacion >= color.get('saturacion', 0)) & (brillo >= color.get('brillo', 0))


def _en_la_figura(xs: np.ndarray, ys: np.ndarray, figura: dict) -> np.ndarray:
    return figuras.en_elipse(xs, ys, figura['elipse']) if 'elipse' in figura else figuras.en_caja(xs, ys, figura['caja'])


def agua(ilustracion: Image.Image, receta: dict, base: tuple[int, int]) -> np.ndarray:
    """Dónde hay agua: lo que tiene color de agua junto al cauce de un río o dentro de un estanque."""
    xs, ys = figuras.rejilla(ilustracion.size, base)
    lugar = np.zeros(xs.shape, dtype=bool)
    for rio in receta.get('rios', []):
        lugar |= figuras.junto_al_cauce(xs, ys, rio['cauce'])[0] <= rio['ancho'] / 2
    for estanque in receta.get('estanques', []):
        lugar |= _en_la_figura(xs, ys, estanque)
    return (lugar & _del_color(ilustracion, receta.get('color'))).astype(float)


def por_figuras(ilustracion: Image.Image, figuras_de_la_receta: list[dict], base: tuple[int, int]) -> np.ndarray:
    """Suma de figuras (caja o elipse), cada una con su fuerza y, si se pide, solo donde hay cierto color."""
    xs, ys = figuras.rejilla(ilustracion.size, base)
    total = np.zeros(xs.shape)
    for figura in figuras_de_la_receta:
        dentro = _en_la_figura(xs, ys, figura) & _del_color(ilustracion, figura.get('color'))
        total = np.maximum(total, dentro * figura.get('fuerza', 1))
    return total


def imagen(ilustracion: Image.Image, receta: dict, base: tuple[int, int]) -> Image.Image:
    """La imagen de zonas de una receta, del mismo tamaño que la ilustración que recibe."""
    radio = SUAVIZADO * ilustracion.width
    canales = [
        agua(ilustracion, receta.get('agua', {}), base),
        por_figuras(ilustracion, receta.get('mecida', []), base),
        por_figuras(ilustracion, receta.get('flota', []), base),
    ]
    juntos = np.stack([figuras.suaviza(canal, radio) for canal in canales], axis=-1)
    return Image.fromarray(np.round(juntos * 255).astype(np.uint8), 'RGB')
