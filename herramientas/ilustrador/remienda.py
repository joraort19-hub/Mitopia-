"""Quita de una lámina de JROV lo que solo era guía (los números de un acomodo, el dibujo donde va un letrero) y lo rellena con lo suyo.

Cada mancha es un círculo de la lámina: ``en`` es su centro, en pixeles. Con ``busca`` (izquierda, arriba, derecha y abajo) se escoge el
pedazo de esa zona que mejor sigue las líneas que rodean la mancha, girado hasta ``giro`` grados. Sin ``busca``, las líneas de arriba
bajan derecho hasta las de abajo: es para una veta parada. Para una veta acostada se da ``tramo`` (x, y, ancho y alto) y pasa lo mismo de
izquierda a derecha.
"""
import cv2
import numpy as np

RADIO = 56               # el círculo que se quita, con su sombra
ARO = 16                 # ancho de lo que rodea a la mancha y tiene que coincidir
FUNDE = 12               # en cuántos pixeles se funde el pedazo con lo de alrededor
PASO = 5                 # de cuántos en cuántos grados se gira
HUECO = 255, 0, 255      # marca lo que no se puede copiar: otras manchas y lo que está fuera del dibujo
LADO = RADIO + ARO
LEJOS = np.hypot(*np.mgrid[-LADO:LADO + 1, -LADO:LADO + 1].astype(np.float32))


def _aqui(lamina: np.ndarray, x: int, y: int) -> np.ndarray:
    return lamina[y - LADO:y + LADO + 1, x - LADO:x + LADO + 1]


def _derecho(lamina: np.ndarray, x: int, y: int) -> np.ndarray:
    """Cada columna pasa, poco a poco, de lo que hay justo arriba de la mancha a lo que hay justo abajo."""
    pedazo = _aqui(lamina, x, y).copy()
    for columna in range(-RADIO, RADIO + 1):
        medio = round((RADIO ** 2 - columna ** 2) ** .5) + 1
        parte = np.linspace(0, 1, 2 * medio + 1)[:, None]
        arriba, abajo = (lamina[y + hacia * medio, x + columna] for hacia in (-1, 1))
        pedazo[LADO - medio:LADO + medio + 1, LADO + columna] = arriba * (1 - parte) + abajo * parte
    return pedazo


def _acostado(lamina: np.ndarray, tramo) -> None:
    """Lo mismo, de izquierda a derecha, en un rectángulo de la lámina."""
    x, y, ancho, alto = tramo
    parte = np.linspace(0, 1, ancho)[None, :, None]
    izquierda, derecha = (lamina[y:y + alto, cual - 2:cual + 2].mean(1, keepdims=True) for cual in (x, x + ancho))
    lamina[y:y + alto, x:x + ancho] = izquierda * (1 - parte) + derecha * parte + .5


def _parecido(lamina: np.ndarray, copiable: np.ndarray, x: int, y: int, busca, giro: int) -> np.ndarray:
    """El pedazo de la zona ``busca`` cuyo aro se parece más al de la mancha."""
    izquierda, arriba, derecha, abajo = busca
    centro, lado = np.float32([izquierda + derecha, arriba + abajo]) / 2, int(np.hypot(derecha - izquierda, abajo - arriba))
    aro = np.dstack([((LEJOS >= RADIO) & (LEJOS <= LADO)).astype(np.float32)] * 3)
    adentro = np.float32(LEJOS < LADO)
    mejor, elegido = np.inf, None
    for grados in range(-giro, giro + 1, PASO):
        como = cv2.getRotationMatrix2D(centro.tolist(), grados, 1)
        como[:, 2] += lado / 2 - centro
        girada = cv2.warpAffine(copiable, como, (lado, lado), flags=cv2.INTER_CUBIC, borderValue=HUECO)
        hueco = (np.abs(girada.astype(np.int16) - HUECO).sum(-1) < 90).astype(np.float32)
        diferencia = cv2.matchTemplate(girada, _aqui(lamina, x, y), cv2.TM_SQDIFF, mask=aro)
        diferencia[cv2.matchTemplate(hueco, adentro, cv2.TM_CCORR) > .5] = np.inf
        cual = np.unravel_index(np.argmin(diferencia), diferencia.shape)
        if diferencia[cual] < mejor:
            mejor, (renglon, columna) = diferencia[cual], cual
            elegido = girada[renglon:renglon + 2 * LADO + 1, columna:columna + 2 * LADO + 1]
    return elegido


def remienda(lamina: np.ndarray, manchas) -> np.ndarray:
    """La lámina (BGR o BGRA) sin las manchas."""
    color = lamina[..., :3].copy()
    copiable = color.copy()
    if lamina.shape[2] == 4:
        copiable[lamina[..., 3] < 250] = HUECO
    redondas = [mancha for mancha in manchas if 'en' in mancha]
    for mancha in redondas:
        cv2.circle(copiable, mancha['en'], RADIO, HUECO, -1)
    parte = np.clip((RADIO + FUNDE - LEJOS) / FUNDE, 0, 1)[..., None]
    for mancha in manchas:
        if 'tramo' in mancha:
            _acostado(color, mancha['tramo'])
    for mancha in redondas:
        x, y = mancha['en']
        pedazo = _parecido(lamina[..., :3], copiable, x, y, mancha['busca'], mancha['giro']) if 'busca' in mancha else _derecho(color, x, y)
        aqui = _aqui(color, x, y)
        aqui[:] = np.clip(aqui * (1 - parte) + pedazo * parte + .5, 0, 255)
    return np.dstack([color, *cv2.split(lamina)[3:]])
