"""Dónde va un Mitpet pintado: la caja que ocupa en la página, a partir del dibujo de siempre de su especie.

Casi todos tienen la misma pose que el de siempre: se buscan los rasgos que comparten (SIFT) y el pintado cae justo encima, así que al
cambiar de pincel el Mitpet no brinca. Los que JROV dibujó en otra pose (sentados con pañal, en dos patas con su espada) se acomodan por
el cuerpo: del alto del de siempre, al centro y con los pies en el mismo suelo.

Las cajas van en las unidades del motor (``motor/arte-w.js``), donde un Mitpet se ve en la ventana ``VENTANA``. Si el dibujo se sale de
ella, la caja lleva además una ventana más grande con la misma proporción.
"""
from typing import NamedTuple

import cv2
import numpy as np

ALTO = 1024                         # los dos dibujos se comparan de este alto
VENTANA = (-30., -40., 260., 250.)  # x, y, ancho y alto de lo que se ve de un Mitpet
AIRE = 3                            # lo que queda entre el dibujo y la orilla de una ventana crecida
PARECIDOS = .78                     # qué tanto mejor que el segundo candidato tiene que ser un rasgo para darlo por bueno
RASGOS, GIRO = 25, 3.               # con menos rasgos de acuerdo, o más grados de giro, la pose ya no es la misma
CRECE = (.85, 1.18)                 # el alto del cuerpo contra el de siempre: fuera de aquí, lo que coincidió fue solo la cara
MAS_ANCHO = 1.15                    # cuánto más ancho que el de siempre puede quedar uno de otra pose
MACIZO = 200                        # opacidad del cuerpo; un halo o el humo de un caldero son más tenues


class Acomodo(NamedTuple):
    """De puntos del pintado a puntos del de siempre: se multiplica por ``escala`` y se suma ``x``, ``y``."""
    escala: float
    x: float
    y: float
    por_rasgos: bool


def _en_gris(puntos: np.ndarray) -> np.ndarray:
    opacidad = puntos[..., 3:].astype(np.float32) / 255
    return (puntos[..., :3] * opacidad + 255 * (1 - opacidad)).mean(axis=2).astype(np.uint8)


def _cuerpo(puntos: np.ndarray) -> tuple[int, int, int, int]:
    """La caja (x, y, ancho, alto) de la mancha maciza más grande."""
    _, _, datos, _ = cv2.connectedComponentsWithStats((puntos[..., 3] > MACIZO).astype(np.uint8), connectivity=8)
    return tuple(int(medida) for medida in datos[1 + datos[1:, cv2.CC_STAT_AREA].argmax(), :4])


def _por_rasgos(pintado: np.ndarray, de_siempre: np.ndarray) -> Acomodo | None:
    buscador = cv2.SIFT_create(6000)
    (suyos, senas), (otros, otras_senas) = (buscador.detectAndCompute(_en_gris(dibujo), None) for dibujo in (pintado, de_siempre))
    vecinas = cv2.BFMatcher().knnMatch(senas, otras_senas, k=2)
    parejas = [mejor for mejor, segundo in vecinas if mejor.distance < PARECIDOS * segundo.distance]
    if len(parejas) < RASGOS:
        return None
    desde = np.float32([suyos[pareja.queryIdx].pt for pareja in parejas])
    hasta = np.float32([otros[pareja.trainIdx].pt for pareja in parejas])
    matriz, de_acuerdo = cv2.estimateAffinePartial2D(
        desde, hasta, method=cv2.RANSAC, ransacReprojThreshold=8, maxIters=10000, confidence=.999
    )
    if matriz is None or de_acuerdo.sum() < RASGOS or abs(np.degrees(np.arctan2(matriz[1, 0], matriz[0, 0]))) > GIRO:
        return None
    escala = float(np.hypot(matriz[0, 0], matriz[1, 0]))
    crece = _cuerpo(pintado)[3] * escala / _cuerpo(de_siempre)[3]
    return Acomodo(escala, float(matriz[0, 2]), float(matriz[1, 2]), True) if CRECE[0] < crece < CRECE[1] else None


def _por_el_cuerpo(pintado: np.ndarray, de_siempre: np.ndarray) -> Acomodo:
    alto, ancho = de_siempre.shape[:2]
    x, y, suyo_ancho, suyo_alto = _cuerpo(pintado)
    escala = min(alto / suyo_alto, MAS_ANCHO * ancho / suyo_ancho)
    return Acomodo(escala, ancho / 2 - (x + suyo_ancho / 2) * escala, alto - (y + suyo_alto) * escala, False)


def acomoda(pintado: np.ndarray, de_siempre: np.ndarray) -> Acomodo:
    """Los dos dibujos vienen de ``ALTO`` puntos de alto."""
    return _por_rasgos(pintado, de_siempre) or _por_el_cuerpo(pintado, de_siempre)


def ventana_para(x: float, y: float, ancho: float, alto: float) -> str:
    """La ventana que hace falta para ver entero un dibujo en esa caja, o «» si cabe en la de siempre."""
    izquierda, arriba = min(VENTANA[0], x - AIRE), min(VENTANA[1], y - AIRE)
    derecha, abajo = max(VENTANA[0] + VENTANA[2], x + ancho + AIRE), max(VENTANA[1] + VENTANA[3], y + alto + AIRE)
    if (izquierda, arriba, derecha - izquierda, abajo - arriba) == VENTANA:
        return ''
    a_lo_ancho, a_lo_alto = derecha - izquierda, abajo - arriba
    proporcion = VENTANA[2] / VENTANA[3]
    if a_lo_ancho / a_lo_alto < proporcion:            # crece a los dos lados, para que siga al centro
        falta = a_lo_alto * proporcion - a_lo_ancho
        izquierda, a_lo_ancho = izquierda - falta / 2, a_lo_ancho + falta
    else:                                              # crece hacia arriba, para que siga en el suelo
        falta = a_lo_ancho / proporcion - a_lo_alto
        arriba, a_lo_alto = arriba - falta, a_lo_alto + falta
    return '%.1f %.1f %.1f %.1f' % (izquierda, arriba, a_lo_ancho, a_lo_alto)


def caja(acomodo: Acomodo, pintado: tuple[float, float, float, float], ancho_de_siempre: int, lugar: list[float]) -> list:
    """La caja del motor para la parte pintada ``(x, y, ancho, alto)`` del dibujo; ``lugar`` es la caja del de siempre."""
    por_x, por_y = lugar[2] / ancho_de_siempre, lugar[3] / ALTO
    x = lugar[0] + (acomodo.x + pintado[0] * acomodo.escala) * por_x
    y = lugar[1] + (acomodo.y + pintado[1] * acomodo.escala) * por_y
    medidas = [round(valor, 1) for valor in (x, y, pintado[2] * acomodo.escala * por_x, pintado[3] * acomodo.escala * por_y)]
    ventana = ventana_para(*medidas)
    return medidas + [ventana] if ventana else medidas
