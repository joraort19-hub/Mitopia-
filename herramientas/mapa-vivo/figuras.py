"""Geometría sobre una rejilla de pixeles: líneas quebradas, cajas, elipses, polígonos y cauces.

Las recetas hablan en las medidas de la ilustración base (las mismas de los ``<area>`` de la página); aquí se
contesta, para cada pixel de una imagen de cualquier tamaño, qué le toca de cada figura.
"""
from __future__ import annotations

import numpy as np
from PIL import Image, ImageFilter


def rejilla(tamano: tuple[int, int], base: tuple[int, int]) -> tuple[np.ndarray, np.ndarray]:
    """Las coordenadas (en medidas de la base) del centro de cada pixel de una imagen de ``tamano``."""
    ancho, alto = tamano
    xs = (np.arange(ancho) + 0.5) * base[0] / ancho
    ys = (np.arange(alto) + 0.5) * base[1] / alto
    return np.meshgrid(xs, ys)


def altura_de_la_linea(linea: list[list[float]], xs: np.ndarray) -> np.ndarray:
    """La altura (y) de una línea quebrada que cruza la imagen de izquierda a derecha, en cada x."""
    puntos = np.asarray(sorted(linea), dtype=float)
    return np.interp(xs, puntos[:, 0], puntos[:, 1])


def en_caja(xs: np.ndarray, ys: np.ndarray, caja: list[float]) -> np.ndarray:
    x0, y0, x1, y1 = caja
    return (xs >= x0) & (xs < x1) & (ys >= y0) & (ys < y1)


def en_elipse(xs: np.ndarray, ys: np.ndarray, elipse: list[float]) -> np.ndarray:
    centro_x, centro_y, radio_x, radio_y = elipse
    return ((xs - centro_x) / radio_x) ** 2 + ((ys - centro_y) / radio_y) ** 2 <= 1


def en_poligono(xs: np.ndarray, ys: np.ndarray, esquinas: list[list[float]]) -> np.ndarray:
    """Dentro del polígono cerrado que forman esas esquinas: el rayo hacia la derecha cruza sus lados un número impar de veces."""
    dentro = np.zeros(xs.shape, dtype=bool)
    for (ax, ay), (bx, by) in zip(esquinas, esquinas[1:] + esquinas[:1]):
        if ay == by:
            continue
        cruza_la_altura = (ys >= min(ay, by)) & (ys < max(ay, by))
        dentro ^= cruza_la_altura & (xs < ax + (ys - ay) * (bx - ax) / (by - ay))
    return dentro


FORMAS = {'caja': en_caja, 'elipse': en_elipse, 'poligono': en_poligono}


def en_la_figura(xs: np.ndarray, ys: np.ndarray, figura: dict) -> np.ndarray:
    """Dentro de una figura de la receta: la que diga (``caja``, ``elipse`` o ``poligono``)."""
    forma = next(nombre for nombre in FORMAS if nombre in figura)
    return FORMAS[forma](xs, ys, figura[forma])


def junto_al_cauce(xs: np.ndarray, ys: np.ndarray, cauce: list[list[float]]) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Para cada pixel: su distancia al cauce y hacia dónde corre el agua ahí (vector de largo 1).

    El cauce es una línea quebrada trazada de río arriba a río abajo.
    """
    distancia = np.full(xs.shape, np.inf)
    corre_x, corre_y = np.zeros(xs.shape), np.zeros(xs.shape)
    for (ax, ay), (bx, by) in zip(cauce, cauce[1:]):
        tramo_x, tramo_y = bx - ax, by - ay
        largo = float(np.hypot(tramo_x, tramo_y))
        if largo == 0:
            continue
        avance = np.clip(((xs - ax) * tramo_x + (ys - ay) * tramo_y) / largo ** 2, 0, 1)
        a_este_tramo = np.hypot(xs - (ax + avance * tramo_x), ys - (ay + avance * tramo_y))
        mas_cerca = a_este_tramo < distancia
        distancia = np.where(mas_cerca, a_este_tramo, distancia)
        corre_x = np.where(mas_cerca, tramo_x / largo, corre_x)
        corre_y = np.where(mas_cerca, tramo_y / largo, corre_y)
    return distancia, corre_x, corre_y


def suaviza(valores: np.ndarray, radio: float) -> np.ndarray:
    """Difumina una matriz de valores de 0 a 1 (radio en pixeles de la propia matriz)."""
    if radio <= 0:
        return valores
    imagen = Image.fromarray(np.round(np.clip(valores, 0, 1) * 255).astype(np.uint8))
    return np.asarray(imagen.filter(ImageFilter.GaussianBlur(radio)), dtype=float) / 255


def tono_saturacion_brillo(ilustracion: Image.Image) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """El color de cada pixel como tono (grados, 0 a 360), saturación y brillo (0 a 1)."""
    tsb = np.asarray(ilustracion.convert('RGB').convert('HSV'), dtype=float)
    return tsb[..., 0] * 360 / 255, tsb[..., 1] / 255, tsb[..., 2] / 255


def del_color(ilustracion: Image.Image, color: dict | None) -> np.ndarray:
    """Qué pixeles tienen el color pedido: {tono: [de, a] en grados, saturacion y brillo mínimos}.

    Un tono que empieza después de donde termina da la vuelta por el rojo: [330, 20] son los rosas y los rojos.
    """
    if not color:
        return np.ones((ilustracion.height, ilustracion.width), dtype=bool)
    tono, saturacion, brillo = tono_saturacion_brillo(ilustracion)
    desde, hasta = color['tono']
    del_tono = (tono >= desde) & (tono <= hasta) if desde <= hasta else (tono >= desde) | (tono <= hasta)
    return del_tono & (saturacion >= color.get('saturacion', 0)) & (brillo >= color.get('brillo', 0))
