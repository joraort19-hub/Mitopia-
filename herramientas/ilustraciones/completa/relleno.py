"""Pinta la parte nueva de un dibujo que se completó por abajo.

- ``continua``: sigue los pliegues y las vetas con LaMa, una red que solo sabe rellenar huecos. Corre en esta máquina: el
  dibujo no sale a ningún servicio.
- ``refleja``: termina los motivos que quedaron a la mitad (una estrella, una fresa) con su propio reflejo y se va
  fundiendo en el color del ala.
"""
import functools
import os
import warnings

import cv2
import numpy as np

# big-lama.pt, de https://github.com/enesmsahin/simple-lama-inpainting/releases/tag/v0.1.0
RED = os.environ.get('LAMA', 'big-lama.pt')


@functools.lru_cache(1)
def _red():
    import torch
    warnings.filterwarnings('ignore')
    torch.set_num_threads(1)
    return torch.jit.load(RED, map_location='cpu').eval()


def color_mas_cercano(rgb: np.ndarray, dentro: np.ndarray) -> np.ndarray:
    """Todo lo que no es dibujo toma el color del dibujo más próximo, para que el fondo no se cuele en el relleno."""
    _, etiquetas = cv2.distanceTransformWithLabels(1 - dentro, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(dentro > 0)
    donde = np.zeros((etiquetas.max() + 1, 2), int)
    donde[etiquetas[ys, xs]] = np.stack([ys, xs], 1)
    cercano = donde[etiquetas]
    return rgb[cercano[..., 0], cercano[..., 1]]


def pinta(rgb: np.ndarray, hueco: np.ndarray) -> np.ndarray:
    """La imagen con el hueco rellenado por la red."""
    import torch
    alto, ancho = hueco.shape
    borde = ((0, -alto % 8), (0, -ancho % 8))
    x = torch.from_numpy(np.pad(rgb, (*borde, (0, 0)), mode='edge').astype(np.float32) / 255).permute(2, 0, 1)[None]
    m = torch.from_numpy(np.pad(hueco.astype(np.float32), borde))[None, None]
    with torch.no_grad():
        y = _red()(x, m)[0].permute(1, 2, 0).numpy()[:alto, :ancho] * 255
    return np.where(hueco[..., None], y, rgb)


def continua(rgb: np.ndarray, alfa: np.ndarray, corte: int, escala: int) -> np.ndarray:
    dentro = cv2.erode((alfa > 235).astype(np.uint8), np.ones((3, 3)), iterations=escala)
    dentro[corte - 1:] = 0
    base = color_mas_cercano(rgb, dentro).astype(np.uint8)
    base[alfa > 250] = rgb[alfa > 250]
    desde = max(0, corte - int(len(rgb) * .6))
    hueco = np.zeros((len(rgb) - desde, rgb.shape[1]), bool)
    hueco[corte - escala - desde:] = True
    salida = base.astype(float)
    salida[desde:] = pinta(base[desde:], hueco)
    return salida


def refleja(rgb: np.ndarray, alfa: np.ndarray, corte: int, escala: int) -> np.ndarray:
    alto = len(rgb)
    dentro = cv2.erode((alfa > 235).astype(np.uint8), np.ones((3, 3)), iterations=escala * 2)
    dentro[corte - 1:] = 0
    limpio = color_mas_cercano(rgb, dentro).astype(np.float32)
    # el color del ala sin sus motivos: lo más repetido alrededor, muy suavizado
    franja = max(0, corte - int(alto * .28))
    chico = cv2.resize(limpio[franja:corte - 1], None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    chico = cv2.medianBlur(chico.astype(np.uint8), 21).astype(np.float32)
    ala = cv2.resize(cv2.GaussianBlur(chico, (0, 0), 6), (rgb.shape[1], 1), interpolation=cv2.INTER_AREA)
    y = np.arange(alto - corte)
    espejo = limpio[np.clip(corte - 2 - y, 0, None)]
    cuanto = np.clip(1 - (y / max(1, len(y) * .62)), 0, 1)[:, None, None] ** .8
    salida = limpio.astype(float)
    salida[corte:] = espejo * cuanto + ala * (1 - cuanto) * .97
    return salida
