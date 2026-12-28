"""La piñata suelta, para que se columpie al pegarle. El patio sin ella lo hace ``completa/patio.py``.

JROV pintó la escena entera. La piñata se recorta por su contorno (los picos) y, en los listones, por lo que se distingue
del patio; lo que tapaba se rellena con los colores de alrededor, que ahí son el fondo del callejón con la luz de la tarde.
"""
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from comun import imagenes
from comun.sitio import Sitio

LADO = 1024
CAJA_DE_LA_PINATA = (31.5, 25.2, 68.5, 70)            # en % de la escena: el portal la pone en este mismo lugar
CALIDAD = 86
SE_DISTINGUE = 34                                     # diferencia con el fondo (de 0 a 255) para ser parte de un listón

# En % del dibujo. El contorno de los picos con su cuerda, y el hueco aproximado de cada manojo de listones.
PICOS = [(49.5, 25.6), (50.4, 25.6), (50.5, 28.6), (50.9, 29.2), (50.9, 30.3), (51.7, 32.4), (52.4, 35), (52.9, 38.1), (55.7, 36.1), (58.1, 34.7), (60, 33.7), (60.6, 34.1), (60.3, 35.4),
         (59.4, 38), (57.9, 40.8), (57.1, 42.2), (60.1, 42.8), (63, 43.8), (64.8, 44.7), (64.8, 45.3), (63, 46.1), (60.4, 47), (57.6, 47.9), (58.6, 50.1), (59.7, 51.9),
         (61, 54.9), (61, 55.7), (60.3, 56), (58.3, 55), (56.3, 54), (54.5, 53.1), (53, 52.2), (52.9, 53.6), (52.4, 55.1), (52, 56.6), (51.6, 58), (51.2, 59.1), (50.6, 61.2),
         (49.4, 61.3), (48.9, 59.1), (48.4, 58), (47.9, 55.3), (47.1, 53.6), (47, 52.3), (46.5, 53.1), (44.4, 54), (42.1, 55.1), (39.9, 56.1), (39, 55.5), (39.5, 54.2),
         (40.2, 52.3), (41.6, 50), (42.7, 47.9), (39.8, 47), (37.1, 46.2), (35.3, 45.3), (35.3, 44.7), (37.1, 43.9), (39.8, 42.8), (42.9, 42.2), (42.4, 41), (41, 38.2),
         (40, 35.9), (39.3, 34.4), (39.9, 33.7), (41.3, 34.6), (43.4, 35.7), (45.7, 37.1), (47, 37.8), (47.8, 34.6), (48.4, 32), (49, 30.4), (49, 29.2), (49.5, 28.6)]
LISTONES = [
    [(39.4, 33.6), (37.3, 34.6), (35.6, 39), (36.4, 39.9), (37.4, 41.8), (38.2, 41.8), (38.9, 41.3), (39.7, 41.2), (39.7, 38.5), (39.1, 34.5)],
    [(60.5, 33.3), (61.7, 33.4), (62.7, 34.9), (64.6, 38.5), (63.7, 41), (61.5, 41.2), (60.6, 41), (60.2, 38.5), (60.6, 34.4)],
    [(35.4, 44.5), (33.8, 46), (32.2, 50), (33.5, 51.8), (35, 53), (36.6, 52.1), (36.6, 49.8), (35.8, 45.6)],
    [(64.7, 44.4), (65.8, 45.2), (67.5, 50.4), (66.3, 52.1), (65.3, 52.8), (63.4, 52.1), (63.7, 49.8), (64.4, 45.7)],
    [(39, 55.4), (37.9, 57.6), (36.6, 61.5), (38.4, 63.7), (39.2, 63.8), (39.9, 62.9), (41, 62.9), (40.6, 59.4), (39.7, 55.9)],
    [(61, 55.4), (61.7, 56.3), (63.8, 61.2), (62.4, 63.2), (60.3, 62.8), (59.3, 62.4), (59.9, 59.4), (60.6, 56)],
    [(49, 61), (50.8, 61), (51.6, 63.3), (52, 68.8), (50.8, 69), (50.1, 69.5), (49, 69.4), (47.8, 68.5), (48.4, 63.8)],
]


def _hueco(contornos: list[list[tuple[float, float]]]) -> np.ndarray:
    mascara = Image.new('L', (LADO, LADO), 0)
    for contorno in contornos:
        ImageDraw.Draw(mascara).polygon([(x * LADO / 100, y * LADO / 100) for x, y in contorno], fill=255)
    return np.array(mascara) > 0


def _crece(mascara: np.ndarray, puntos: int) -> np.ndarray:
    return np.array(Image.fromarray(mascara.astype('uint8') * 255).filter(ImageFilter.MaxFilter(2 * puntos + 1))) > 0


def _rellena(escena: np.ndarray, hueco: np.ndarray) -> np.ndarray:
    """La escena con el hueco lleno de los colores de alrededor: se promedia a tamaños cada vez más chicos y se devuelve."""
    if hueco.shape[0] <= 1 or not hueco.any():
        return escena
    peso = (~hueco).astype(float)
    medio = hueco.shape[0] // 2

    def a_la_mitad(plano: np.ndarray) -> np.ndarray:
        return plano.reshape(medio, 2, medio, 2, -1).sum((1, 3))

    pesos = a_la_mitad(peso)[..., 0]
    chica = a_la_mitad(escena * peso[..., None]) / np.maximum(pesos, 1)[..., None]
    chica = _rellena(chica, pesos == 0)
    grande = np.stack([np.array(Image.fromarray(chica[..., canal].astype('float32')).resize(hueco.shape, Image.BICUBIC)) for canal in range(escena.shape[2])], -1)
    return np.where(hueco[..., None], grande, escena)


def separa(escena: Image.Image) -> tuple[Image.Image, Image.Image, np.ndarray]:
    """La escena en dos: el patio sin la piñata y la piñata sola, en una capa del mismo tamaño. Al final, el
    hueco que dejó."""
    puntos = np.array(escena.resize((LADO, LADO), Image.LANCZOS)).astype(float)
    opaca = puntos[..., 3:] / 255
    con_alfa = np.concatenate([puntos[..., :3] * opaca, puntos[..., 3:]], -1)
    picos, listones = _hueco([PICOS]), _hueco(LISTONES)
    de_fondo = _rellena(con_alfa, picos | listones)
    distinto = np.abs(con_alfa - de_fondo)[..., :3].max(-1) > SE_DISTINGUE
    pinata = _crece(picos, 1) | (listones & distinto)

    suave = np.array(Image.fromarray(pinata.astype('uint8') * 255).filter(ImageFilter.GaussianBlur(.7)))
    capa = puntos.copy()
    capa[..., 3] = np.minimum(capa[..., 3], suave)

    hueco = _crece(pinata, 3)
    patio = _rellena(con_alfa, hueco)
    alfa = np.clip(patio[..., 3:], 0, 255)
    patio = np.concatenate([patio[..., :3] / np.maximum(alfa / 255, 1e-3), alfa], -1)
    patio, capa = (Image.fromarray(np.clip(parte, 0, 255).round().astype('uint8'), 'RGBA') for parte in (patio, capa))
    return patio, capa, hueco


def exporta(raiz: str, carpeta_arte: str) -> None:
    sitio = Sitio(raiz)
    _, pinata, _ = separa(imagenes.abre(os.path.join(carpeta_arte, 'nuevo/pin-escena.png'), 'RGBA'))
    caja = tuple(round(parte * LADO / 100) for parte in CAJA_DE_LA_PINATA)
    imagenes.guarda_webp(pinata.crop(caja), sitio.ruta('img/fiestas/pinata.webp'), CALIDAD)
