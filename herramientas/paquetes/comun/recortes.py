"""Recortes para vestir un dibujo: quedarse con una sola pieza de una ilustración que trae varias.

Las zonas y los puntos se dan en fracciones del dibujo (0 a 1, primero x y luego y), así no dependen de su tamaño.
"""
import cv2
import numpy as np
from PIL import Image

OPACO = 128                     # opacidad desde la que un punto cuenta como parte sólida del dibujo
LUZ_DE_CONTORNO = 165           # suma de rojo, verde y azul por debajo de la cual un punto es línea de contorno
LADO_DE_REFERENCIA = 2048       # las medidas en puntos de este módulo están pensadas para un dibujo de este lado

# clases de la cuenca con la que se separan dos piezas que se tocan
_FONDO, _ENFRENTE, _ATRAS, _CONTORNO = 1, 2, 3, 4


def _puntos(imagen: Image.Image) -> np.ndarray:
    return np.asarray(imagen.convert('RGBA')).copy()


def _recortada(puntos: np.ndarray) -> Image.Image:
    imagen = Image.fromarray(puntos, 'RGBA')
    return imagen.crop(imagen.getchannel('A').point(lambda opacidad: 255 if opacidad > 8 else 0).getbbox())


def _pedazo_mayor(solido: np.ndarray) -> np.ndarray:
    """Máscara del pedazo sólido más grande, con unos puntos de margen para no perder su orilla suave."""
    cuantos, etiquetas, medidas, _ = cv2.connectedComponentsWithStats(solido.astype(np.uint8), 8)
    if cuantos < 2:
        raise ValueError('el dibujo no tiene ninguna parte sólida')
    mayor = 1 + int(np.argmax(medidas[1:, cv2.CC_STAT_AREA]))
    return cv2.dilate((etiquetas == mayor).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0


def _zona(forma, zona) -> tuple[slice, slice]:
    alto, ancho = forma[:2]
    x0, y0, x1, y1 = zona
    return slice(round(y0 * alto), round(y1 * alto)), slice(round(x0 * ancho), round(x1 * ancho))


def sin_zonas(imagen: Image.Image, zonas) -> Image.Image:
    """Copia del dibujo sin lo que cae en las zonas; cada zona es ``(x0, y0, x1, y1)``."""
    puntos = _puntos(imagen)
    for zona in zonas:
        puntos[_zona(puntos.shape, zona) + (3,)] = 0
    return Image.fromarray(puntos, 'RGBA')


def pieza_mayor(imagen: Image.Image) -> Image.Image:
    """Solo el pedazo sólido más grande del dibujo, con su orilla suave, recortado a su tamaño."""
    puntos = _puntos(imagen)
    puntos[..., 3] = np.where(_pedazo_mayor(puntos[..., 3] > OPACO), puntos[..., 3], 0)
    return _recortada(puntos)


def pieza_de_enfrente(imagen: Image.Image, enfrente, atras, tambien=()) -> Image.Image:
    """De dos piezas que se tocan (un par de botas), la que tiene los puntos ``enfrente``.

    Crece desde los puntos marcados en cada pieza y se detiene en las líneas de contorno (cuenca); el contorno
    que comparten se queda con la pieza de enfrente, que es la que lo tapa. Las zonas de ``tambien`` se conservan
    enteras: son adornos translúcidos de la pieza de enfrente (un ala, un destello) que la cuenca no sigue.
    """
    puntos = _puntos(imagen)
    alto, ancho = puntos.shape[:2]
    medida = max(alto, ancho) / LADO_DE_REFERENCIA
    solido = puntos[..., 3] > OPACO
    contorno = ((puntos[..., :3].astype(np.int32).sum(2) < LUZ_DE_CONTORNO) & solido).astype(np.uint8)

    marcas = np.zeros((alto, ancho), np.int32)
    marcas[~solido] = _FONDO
    marcas[cv2.erode(contorno, np.ones((7, 7), np.uint8)) > 0] = _CONTORNO     # el contorno es una clase aparte:
    for clase, semillas in ((_ENFRENTE, enfrente), (_ATRAS, atras)):           # ninguna pieza se cuela por él
        for x, y in semillas:
            cv2.circle(marcas, (round(x * ancho), round(y * alto)), max(3, round(14 * medida)), clase, -1)
    color = cv2.GaussianBlur(np.ascontiguousarray(puntos[..., :3][..., ::-1]), (0, 0), 1.2)
    cv2.watershed(color, marcas)

    pieza = (marcas == _ENFRENTE).astype(np.uint8)
    lineas = ((marcas == _CONTORNO) | (marcas == -1) | (contorno > 0)).astype(np.uint8)
    grosor = 2 * round(22 * medida) + 1
    pieza = np.maximum(pieza, cv2.dilate(pieza, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grosor, grosor))) & lineas)
    pieza = cv2.morphologyEx(pieza, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    se_queda = _pedazo_mayor((pieza > 0) & solido)
    for zona in tambien:
        se_queda[_zona(puntos.shape, zona)] = True
    puntos[..., 3] = np.where(se_queda, puntos[..., 3], 0)
    return _recortada(puntos)
