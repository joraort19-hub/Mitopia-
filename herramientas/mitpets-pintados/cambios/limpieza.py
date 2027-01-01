"""Deja limpio un dibujo de fondo transparente: sin velo, sin motas y sin la rayita blanca que deja el recorte en la orilla.

Trabaja con los puntos en bruto: una matriz de alto × ancho × 4 (rojo, verde, azul y opacidad).
"""
import cv2
import numpy as np

VELO = 24                # por debajo de esta opacidad, de 255, no se ve nada: es basura de la exportación
MOTA = 48                # puntos que mide, a lo más, una mota suelta; un destello ya es más grande
FRANJA = 3               # cuánto entra en el dibujo la rayita blanca
ADENTRO = (4., 9.)       # de dónde se toma el color que le toca a la orilla
MAS_CLARA = 40           # cuánto más clara que lo de adentro tiene que ser la orilla para tenerla por rayita
SE_DESVIA = 30           # cuánto puede apartarse, por canal, de una mezcla de blanco con el color de adentro
GRUESO = 11              # un trazo más fino que esto (un bigote, un hilo) no tiene orilla: no se toca


def _sin_velo_ni_motas(opacidad: np.ndarray) -> np.ndarray:
    limpia = np.where(opacidad < VELO, 0, opacidad).astype(np.uint8)
    cuantas, zona, datos, _ = cv2.connectedComponentsWithStats((limpia > 0).astype(np.uint8), connectivity=8)
    motas = np.flatnonzero(datos[:, cv2.CC_STAT_AREA] <= MOTA)
    return np.where(np.isin(zona, motas[motas > 0]), 0, limpia).astype(np.uint8) if cuantas > 1 else limpia


def _color_de_adentro(color: np.ndarray, lejos_del_borde: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Para cada punto, el color de lo pintado más cercano que ya no es orilla, y si había algo de dónde tomarlo."""
    fuente = ((lejos_del_borde > ADENTRO[0]) & (lejos_del_borde <= ADENTRO[1])).astype(np.float32)[..., None]
    suma = cv2.GaussianBlur(color * fuente, (0, 0), 3)
    peso = cv2.GaussianBlur(fuente, (0, 0), 3)[..., None]
    return suma / np.maximum(peso, 1e-4), peso[..., 0] > .01


def _sin_franja_blanca(color: np.ndarray, opacidad: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Donde la orilla es una mezcla de blanco con el color de adentro, el blanco se vuelve transparencia."""
    pintado = (opacidad > 0).astype(np.uint8)
    lejos_del_borde = cv2.distanceTransform(pintado, cv2.DIST_L2, 5)
    grueso = cv2.morphologyEx(pintado, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (GRUESO, GRUESO)))
    grueso = cv2.dilate(grueso, np.ones((3, 3), np.uint8)) > 0
    adentro, hay = _color_de_adentro(color, lejos_del_borde)
    luz, luz_adentro = color.mean(axis=2), adentro.mean(axis=2)
    blanco = np.clip((luz - luz_adentro) / np.maximum(255 - luz_adentro, 1), 0, 1)
    mezcla = adentro + (255 - adentro) * blanco[..., None]
    franja = ((lejos_del_borde > 0) & (lejos_del_borde <= FRANJA) & grueso & hay & (luz - luz_adentro > MAS_CLARA)
              & (np.abs(color - mezcla).max(axis=2) < SE_DESVIA))
    return np.where(franja[..., None], adentro, color), np.where(franja, opacidad * (1 - blanco), opacidad)


def limpia(puntos: np.ndarray) -> np.ndarray:
    """Copia limpia del dibujo, del mismo tamaño."""
    opacidad = _sin_velo_ni_motas(puntos[..., 3])
    color, opacidad = _sin_franja_blanca(puntos[..., :3].astype(np.float32), opacidad.astype(np.float32))
    return np.dstack([color, _sin_velo_ni_motas(opacidad.round())]).clip(0, 255).astype(np.uint8)
