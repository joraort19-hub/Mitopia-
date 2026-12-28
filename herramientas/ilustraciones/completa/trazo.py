"""Arreglos sobre un dibujo suelto: quitar suciedad, igualar las dos alas y cerrar por abajo lo que quedó cortado.

Todo trabaja con la imagen en su tamaño original y con el corte en su última fila. ``cierre`` devuelve la curva que le
falta a cada tramo cortado: sale siguiendo la dirección que ya traía el contorno, así que un ala se redondea, un cristal
acaba en punta y el dobladillo de una capa apenas baja.
"""
import cv2
import numpy as np
from PIL import Image

# El papel de las hojas de JROV: lo que quedó encerrado entre dos pliegues es fondo, no tela.
PAPEL = np.array([253, 246, 227], float)


def matriz(imagen: Image.Image) -> np.ndarray:
    return np.asarray(imagen.convert('RGBA')).copy()


def imagen(m: np.ndarray) -> Image.Image:
    return Image.fromarray(np.clip(m, 0, 255).astype(np.uint8), 'RGBA')


# ---------------------------------------------------------------- limpieza

def limpia(m: np.ndarray, menos_de: int) -> np.ndarray:
    """Borra la bruma: lo que casi no se ve no es dibujo."""
    m[..., 3][m[..., 3] < menos_de] = 0
    return m


def opaca(m: np.ndarray, desde: int = 45, fuerza: float = 3) -> np.ndarray:
    """Devuelve el cuerpo a las partes que el recorte automático dejó transparentes; su color sigue ahí."""
    m[..., 3] = np.clip((m[..., 3].astype(float) - desde) * fuerza, 0, 255)
    return m


def quita_papel(m: np.ndarray, tolerancia: float) -> np.ndarray:
    """Vuelve transparente el papel que se ve por abajo entre dos pliegues, empezando desde el corte."""
    es_papel = (np.linalg.norm(m[..., :3] - PAPEL, axis=2) < tolerancia) & (m[..., 3] > 60)
    _, partes = cv2.connectedComponents(es_papel.astype(np.uint8), connectivity=4)
    tocan = set(partes[-3:][es_papel[-3:]]) - {0}
    fondo = np.isin(partes, list(tocan)).astype(np.uint8)
    fondo = cv2.dilate(fondo, np.ones((3, 3)))
    suave = 1 - cv2.GaussianBlur(fondo.astype(np.float32), (0, 0), .7)
    m[..., 3] = (m[..., 3] * np.where(fondo > 0, np.minimum(suave, 1 - fondo), suave)).astype(np.uint8)
    return m


def sin_motas(m: np.ndarray, todas: bool) -> np.ndarray:
    """Quita los restos sueltos que no forman parte del dibujo: los desvaídos o, con ``todas``, cualquiera."""
    hay = (m[..., 3] > 8).astype(np.uint8)
    n, partes, datos, _ = cv2.connectedComponentsWithStats(hay, connectivity=8)
    firmeza = np.bincount(partes.ravel(), m[..., 3].ravel(), n) / np.maximum(1, datos[:, cv2.CC_STAT_AREA])
    motas = [i for i in range(1, n) if datos[i, cv2.CC_STAT_AREA] < hay.size * .004 and (todas or firmeza[i] < 170)]
    m[np.isin(partes, motas)] = 0
    return m


def da_cuerpo(m: np.ndarray, color, desde: int, facetas: bool = False) -> np.ndarray:
    """Pone color debajo de lo que el recorte dejó hueco por dentro. Con ``facetas`` cada cara del doblez lleva su tono.

    ``desde`` es la transparencia a partir de la cual una raya cuenta como contorno.
    """
    alto, ancho = m.shape[:2]
    lineas = np.zeros((alto + 2, ancho + 2), np.uint8)
    lineas[1:-1, 1:-1] = m[..., 3] > desde
    lineas = cv2.morphologyEx(lineas, cv2.MORPH_CLOSE, np.ones((5, 5)))
    lineas[-1] = 0
    # el corte de abajo cuenta como borde: si no, el hueco del último tramo se confunde con el fondo
    for a, b in tramos(m[-1, :, 3], 1, une=ancho // 4 if facetas else 0):
        lineas[-2, a + 1:b + 2] = 1
    fuera = np.zeros((alto + 4, ancho + 4), np.uint8)
    lienzo = lineas.copy()
    cv2.floodFill(lienzo, fuera, (0, 0), 2)
    dentro = lienzo[1:-1, 1:-1] != 2
    base = np.broadcast_to(np.array(color, np.float32), (alto, ancho, 3)).copy()
    if facetas:
        n, caras = cv2.connectedComponents(((m[..., 3] < 150) & dentro).astype(np.uint8), connectivity=4)
        tono = 1 + (np.random.default_rng(7).random(n) - .55) * .13
        base *= cv2.dilate(tono[caras].astype(np.float32), np.ones((3, 3)))[..., None]
    a = m[..., 3:].astype(np.float32) / 255
    llena = np.dstack([m[..., :3] * a + base * (1 - a), np.full((alto, ancho), 255, np.float32)])
    suave = cv2.GaussianBlur(cv2.erode(dentro.astype(np.float32), np.ones((3, 3))), (0, 0), .6)[..., None]
    return np.clip(m * (1 - suave) + llena * suave, 0, 255).astype(np.uint8)


def quita_mancha(m: np.ndarray, puntos, parecido: int = 7) -> np.ndarray:
    """Borra las manchas de fondo que se quedaron pegadas al dibujo: cada una se reconoce por un punto suyo."""
    rgb = m[..., :3].copy()
    mancha = np.zeros((m.shape[0] + 2, m.shape[1] + 2), np.uint8)
    for punto in puntos:
        cv2.floodFill(rgb, mancha, tuple(punto), 0, (parecido,) * 3, (parecido,) * 3, cv2.FLOODFILL_MASK_ONLY | 255 << 8 | 4)
    mancha = cv2.morphologyEx(mancha[1:-1, 1:-1], cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
    m[..., 3] = (m[..., 3] * (1 - cv2.GaussianBlur((mancha > 0).astype(np.float32), (0, 0), .7))).astype(np.uint8)
    return m


def ajusta(m: np.ndarray) -> np.ndarray:
    """Quita los lados y el cielo vacíos sin mover el corte."""
    ys, xs = np.where(m[..., 3] > 8)
    return m[ys.min():, xs.min():xs.max() + 1]


# ---------------------------------------------------------------- simetría

def eje_de(m: np.ndarray) -> int:
    """Suma de las columnas que se corresponden en las dos alas (columna espejo = eje - columna)."""
    alfa = m[..., 3].astype(np.float32)[int(len(m) * .3):]
    alto, ancho = alfa.shape
    lienzo = np.zeros((alto, ancho * 3), np.float32)
    lienzo[:, ancho:2 * ancho] = alfa
    mejor = min(range(int(ancho * .72), int(ancho * 1.28)), key=lambda e: np.abs(
        lienzo - np.roll(lienzo[:, ::-1], e - ancho + 1, axis=1)).mean())
    return mejor


def _con_espejo(m: np.ndarray):
    """El dibujo en un lienzo donde caben las dos alas, su reflejo y la columna del centro."""
    eje, (alto, ancho) = eje_de(m), m.shape[:2]
    falta_izq, falta_der = max(0, ancho - 1 - eje), max(0, eje - (ancho - 1))
    lienzo = np.zeros((alto, ancho + falta_izq + falta_der, 4), np.uint8)
    lienzo[:, falta_izq:falta_izq + ancho] = m
    eje += 2 * falta_izq
    columnas = np.clip(eje - np.arange(lienzo.shape[1]), 0, lienzo.shape[1] - 1)
    return lienzo, lienzo[:, columnas], eje / 2


def iguala_alas(m: np.ndarray, buena: str) -> np.ndarray:
    """Copia el ala ``buena`` («izq» o «der») en el otro lado."""
    lienzo, espejo, centro = _con_espejo(m)
    x = np.arange(lienzo.shape[1])
    malas = x < centro if buena == 'der' else x > centro
    lienzo[:, malas] = espejo[:, malas]
    return ajusta(lienzo)


def repone_esquina(m: np.ndarray) -> np.ndarray:
    """La esquina de arriba a la izquierda se borró junto con el número de la ficha: se toma del ala derecha."""
    lienzo, espejo, _ = _con_espejo(m)
    alto, ancho = lienzo.shape[:2]
    falta = (espejo[..., 3] > 200) & (lienzo[..., 3] < 200)
    falta[int(alto * .32):] = False
    falta[:, int(ancho * .32):] = False
    if falta.sum() < 12:
        return m
    parche = cv2.GaussianBlur(cv2.dilate(falta.astype(np.float32), np.ones((9, 9))), (0, 0), 1.4)[..., None]
    parche = parche * (espejo[..., 3:] > 0)
    return ajusta((lienzo * (1 - parche) + espejo * parche).astype(np.uint8))


def media_vuelta(m: np.ndarray) -> np.ndarray:
    """Un escudo redondo: lo que falta abajo es lo de arriba girado media vuelta."""
    solido = m[..., 3] > 200
    xs, ys = np.where(solido.any(0))[0], np.where(solido.any(1))[0]
    m = m[ys[0]:, xs[0]:xs[-1] + 1]
    alto, lado = m.shape[:2]
    entero = np.zeros((lado, lado, 4), np.float32)
    entero[:alto] = m
    girado = entero[::-1, ::-1]
    mezcla = np.zeros((lado, lado, 1), np.float32)
    mezcla[alto - 7:] = 1
    mezcla = cv2.GaussianBlur(mezcla, (0, 0), 1.3)[..., None]
    return (entero * (1 - mezcla) + girado * mezcla).astype(np.uint8)


def refleja(m: np.ndarray, filas: int) -> np.ndarray:
    """Un moño cortado por la mitad: la otra mitad es su reflejo."""
    abajo = m[-1 - filas:-1][::-1].copy()
    return np.vstack([m, abajo])


# ---------------------------------------------------------------- cierre

def tramos(fila: np.ndarray, minimo: int, une: int = 0) -> list[tuple[int, int]]:
    """Los pedazos de dibujo que llegan al corte, de izquierda a derecha."""
    cambios = np.diff(np.concatenate([[0], (fila > 128).astype(int), [0]]))
    lista = []
    for a, b in zip(np.where(cambios == 1)[0], np.where(cambios == -1)[0] - 1):
        if lista and une and a - lista[-1][1] <= une:
            lista[-1] = (lista[-1][0], int(b))
        else:
            lista.append((int(a), int(b)))
    return [t for t in lista if t[1] - t[0] >= minimo]


def _pendiente(alfa: np.ndarray, x: int, lado: int, filas: int = 14) -> float:
    """Cuánto se mueve hacia los lados el contorno por cada fila que baja, medido justo arriba del corte."""
    puntos = []
    for k in range(min(filas, len(alfa))):
        fila = alfa[len(alfa) - 1 - k] > 128
        cerca = [x + s for d in range(14) for s in ((0,) if not d else (-d, d))]
        borde = next((c for c in cerca if 0 <= c < len(fila) and fila[c]
                      and not (0 <= c + lado < len(fila) and fila[c + lado])), None)
        if borde is None:
            break
        x = borde
        puntos.append((k, x))
    if len(puntos) < 4:
        return 0
    k, xs = np.array(puntos, float).T
    return float(-np.polyfit(k, xs, 1)[0])


def _bezier(p0, p1, p2, p3, n: int = 80) -> np.ndarray:
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3


def cierre(alfa: np.ndarray, tramo: tuple[int, int], hondo: float, forma: str, tope: float) -> np.ndarray:
    """La curva que cierra un tramo por abajo. ``hondo`` es cuánto baja, en anchos del tramo."""
    a, b = tramo
    ancho, y = b - a + 1, len(alfa) - 1.
    izq, der = (float(np.clip(_pendiente(alfa, x, lado), -tope, tope)) for x, lado in ((a, -1), (b, 1)))
    baja = ancho * hondo
    p0, p3 = np.array([a, y]), np.array([b, y])
    if forma == 'pedestal':
        canto = min(12., baja * .4)
        return np.array([p0, p0 + [0, baja - canto], p0 + [canto, baja], p3 + [-canto, baja], p3 + [0, baja - canto], p3])
    if forma == 'punta':
        fondo = (p0 + [izq * baja, baja] + p3 + [der * baja, baja]) / 2
        fondo[0] = np.clip(fondo[0], a - ancho / 2, b + ancho / 2)
        bisel = np.array([ancho * .16, 0])
        antes, luego = fondo - bisel - [0, baja * .12], fondo + bisel * .4
        return np.vstack([np.linspace(p0, antes, 20), np.linspace(antes, luego, 8), np.linspace(luego, p3, 20)])
    k = baja * 4 / 3
    return _bezier(p0, p0 + [izq * k, k], p3 + [der * k, k], p3)
