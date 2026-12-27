"""El relieve de un mapa: qué tan lejos queda cada punto de la ilustración y hacia dónde corre el agua.

Sale una imagen pequeña con tres canales, que el sombreador del sitio estira sobre el mapa:
  rojo   profundidad: 0 es el cielo (lo más lejano) y 1 el primer plano
  verde  hacia dónde corre el agua, de izquierda a derecha (0.5 es «quieta»)
  azul   hacia dónde corre el agua, de arriba a abajo
"""
from __future__ import annotations

import numpy as np
from PIL import Image

import figuras

SUAVIZADO = 0.011           # fracción del ancho: borra los escalones entre un plano y el siguiente
SUAVIZADO_DEL_CAUCE = 0.008
MARGEN_DEL_LETRERO = 8      # en medidas de la base: el borde del letrero queda dentro de su plano


def profundidad(receta: dict, de_pie: list[list[float]], letreros: list[list[float]], tamano: tuple[int, int],
                base: tuple[int, int]) -> np.ndarray:
    """La profundidad de cada pixel, de 0 (cielo) a 1 (primer plano).

    ``receta``: horizonte y colinas (líneas quebradas), cielo, colina, suelo {lejos, cerca}, y planos sueltos con su
    profundidad: ``lejanos`` (detrás de lo que está de pie: el mar, un acantilado) y ``primer_plano`` (delante de todo).
    ``de_pie``: cajas de lo que está parado en el suelo (edificios, árboles): cada una toma, entera, la profundidad
    del suelo que pisa, como un recorte de cartón.
    ``letreros``: cajas de los letreros pintados en la ilustración: cada uno queda en un solo plano (el promedio de
    lo que tapa), para que sus letras se muevan juntas y no se deformen.
    """
    xs, ys = figuras.rejilla(tamano, base)
    horizonte = figuras.altura_de_la_linea(receta['horizonte'], xs)
    colinas = figuras.altura_de_la_linea(receta['colinas'], xs)
    lejos, cerca = receta['suelo']['lejos'], receta['suelo']['cerca']

    def del_suelo(y):
        return lejos + (cerca - lejos) * np.clip((y - colinas) / (base[1] - colinas), 0, 1)

    fondo = np.where(ys < horizonte, receta['cielo'], np.where(ys < colinas, receta['colina'], del_suelo(ys)))
    for plano in receta.get('lejanos', []):
        fondo = np.where(figuras.en_la_figura(xs, ys, plano), plano['profundidad'], fondo)
    for caja in de_pie:
        # Solo lo que queda del horizonte para abajo: lo que asoma al cielo no es un edificio.
        parado = figuras.en_caja(xs, ys, caja) & (ys >= horizonte)
        fondo = np.where(parado, np.maximum(fondo, del_suelo(caja[3])), fondo)
    for plano in receta.get('primer_plano', []):
        fondo = np.where(figuras.en_la_figura(xs, ys, plano), plano['profundidad'], fondo)
    fondo = figuras.suaviza(fondo, SUAVIZADO * tamano[0])
    for x0, y0, x1, y1 in letreros:
        margen = MARGEN_DEL_LETRERO
        letrero = figuras.en_caja(xs, ys, [x0 - margen, y0 - margen, x1 + margen, y1 + margen])
        if letrero.any():
            fondo = np.where(letrero, fondo[letrero].mean(), fondo)
    return fondo


def corriente(rios: list[dict], tamano: tuple[int, int], base: tuple[int, int]) -> tuple[np.ndarray, np.ndarray]:
    """Hacia dónde corre el agua en cada pixel: dos matrices de -1 a 1 (cero fuera de los ríos)."""
    xs, ys = figuras.rejilla(tamano, base)
    corre_x, corre_y = np.zeros(xs.shape), np.zeros(xs.shape)
    for rio in rios:
        distancia, hacia_x, hacia_y = figuras.junto_al_cauce(xs, ys, rio['cauce'])
        en_el_rio = distancia <= rio['ancho'] / 2
        corre_x = np.where(en_el_rio, hacia_x, corre_x)
        corre_y = np.where(en_el_rio, hacia_y, corre_y)
    radio = SUAVIZADO_DEL_CAUCE * tamano[0]
    # Se difumina alrededor del 0.5 («quieta») para que las orillas no jalen el agua hacia una esquina.
    return (figuras.suaviza(corre_x / 2 + 0.5, radio) * 2 - 1, figuras.suaviza(corre_y / 2 + 0.5, radio) * 2 - 1)


def imagen(fondo: np.ndarray, corre_x: np.ndarray, corre_y: np.ndarray) -> Image.Image:
    canales = np.stack([fondo, corre_x / 2 + 0.5, corre_y / 2 + 0.5], axis=-1)
    return Image.fromarray(np.round(np.clip(canales, 0, 1) * 255).astype(np.uint8), 'RGB')
