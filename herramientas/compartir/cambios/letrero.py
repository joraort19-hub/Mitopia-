"""Recorta de su estandarte el letrero de Bosque dorado (el pergamino, la placa con el lema y la gema) y lo guarda en recursos/letrero.webp.

El recorte sigue la tinta café que ya traen las orillas del dibujo: entre cada dos puntos de datos/letrero.json busca el camino más oscuro.
No dibuja nada: lo único que se retoca es la orilla de abajo de la placa, que tapaban unas ramas del marco, con el color de sus lados.
El estandarte grande (2640 × 460) ya no está en el sitio. Se saca de la historia del repositorio:

  git show 24e8406e~1:img/pieles/bosque-2640.webp > <archivo>
"""
import heapq

import cv2
import numpy as np
from PIL import Image

from cambios import LETRERO, dato

MEDIO_TRAZO = 2.1        # de la mitad de la línea de tinta hacia afuera
VECES = 4                # a cuánto se agranda la silueta para que su orilla salga suave
CERCA = 14               # cuánto puede apartarse el camino de la recta entre dos puntos
_VECINOS = [(dy, dx, 1.414 if dy and dx else 1.) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]


def configura(argumentos) -> None:
    argumentos.add_argument('--estandarte', required=True, help='el estandarte de 2640 × 460, de la historia del repositorio')


def lo_que_cuesta(puntos: np.ndarray) -> np.ndarray:
    """Cuánto cuesta pasar por cada punto: casi nada sobre la tinta café, mucho sobre lo claro, lo verde y lo transparente."""
    rojo, verde, azul = (cv2.GaussianBlur(puntos[..., canal].astype(np.float32), (0, 0), .8) for canal in range(3))
    luz = (rojo + verde + azul) / 3
    cafe = (rojo - azul > 12) & (rojo >= verde - 4)
    costo = 1 + (luz / 255) ** 2 * 60 + np.where(cafe, 0, 25)
    return np.where(puntos[..., 3] < 40, 90, costo)


def a_la_tinta(costo: np.ndarray, punto: tuple[int, int], holgura: int) -> tuple[int, int]:
    """El punto de tinta más cercano, para que los de datos/letrero.json no tengan que ser exactos."""
    x, y = punto
    arriba, izquierda = max(0, y - holgura), max(0, x - holgura)
    zona = costo[arriba:y + holgura + 1, izquierda:x + holgura + 1]
    fila, columna = np.unravel_index(zona.argmin(), zona.shape)
    return int(izquierda + columna), int(arriba + fila)


def camino(costo: np.ndarray, desde: tuple[int, int], hasta: tuple[int, int]) -> list[tuple[int, int]]:
    """El camino más barato entre dos puntos (Dijkstra, en la ventana que los rodea)."""
    (x0, x1), (y0, y1) = sorted((desde[0], hasta[0])), sorted((desde[1], hasta[1]))
    x0, y0 = max(0, x0 - CERCA), max(0, y0 - CERCA)
    zona = costo[y0:y1 + CERCA + 1, x0:x1 + CERCA + 1]
    salida, meta = (desde[1] - y0, desde[0] - x0), (hasta[1] - y0, hasta[0] - x0)
    gastado, anterior, pendientes = {salida: 0.}, {}, [(0., salida)]
    while pendientes:
        gasto, aqui = heapq.heappop(pendientes)
        if aqui == meta:
            break
        if gasto > gastado[aqui]:
            continue
        for dy, dx, largo in _VECINOS:
            otro = aqui[0] + dy, aqui[1] + dx
            if 0 <= otro[0] < zona.shape[0] and 0 <= otro[1] < zona.shape[1]:
                total = gasto + zona[otro] * largo
                if total < gastado.get(otro, np.inf):
                    gastado[otro], anterior[otro] = total, aqui
                    heapq.heappush(pendientes, (total, otro))
    vuelta = [meta]
    while vuelta[-1] != salida:
        vuelta.append(anterior[vuelta[-1]])
    return [(x + x0, y + y0) for y, x in reversed(vuelta)]


def silueta(costo: np.ndarray, orilla: list, holgura: int) -> np.ndarray:
    """Lo que encierra la tinta que pasa por esos puntos: 255 adentro, 0 afuera."""
    puntos = [a_la_tinta(costo, punto, holgura) for punto in orilla]
    vuelta = [punto for desde, hasta in zip(puntos, puntos[1:] + puntos[:1]) for punto in camino(costo, desde, hasta)[:-1]]
    return cv2.fillPoly(np.zeros(costo.shape, np.uint8), [np.array(vuelta, np.int32)], 255)


def destapa_la_placa(puntos: np.ndarray, gema: np.ndarray, ramo: dict) -> np.ndarray:
    """La orilla de abajo de la placa sin las ramas que la pisaban: pasa del color de su lado izquierdo al del derecho."""
    filas, (desde, hasta) = slice(*ramo['filas']), ramo['tapa']
    izquierda, derecha = (puntos[filas, slice(*lado), :3].mean(axis=1, dtype=np.float32)[:, None] for lado in ramo['limpias'])
    avance = np.linspace(0, 1, hasta - desde, dtype=np.float32)[None, :, None]
    limpia = np.dstack([izquierda * (1 - avance) + derecha * avance, np.full((izquierda.shape[0], hasta - desde), 255, np.float32)])
    destapada = puntos.copy()
    destapada[filas, desde:hasta] = np.where(gema[filas, desde:hasta, None] > 0, puntos[filas, desde:hasta], limpia.round())
    return destapada


def orilla_suave(dentro: np.ndarray) -> np.ndarray:
    """Opacidad, de 0 a 1, de la silueta con la mitad de afuera de su línea de tinta."""
    grande = cv2.resize(dentro, None, fx=VECES, fy=VECES, interpolation=cv2.INTER_LINEAR)
    pareja = (cv2.GaussianBlur(grande, (0, 0), VECES * 1.2) > 127).astype(np.uint8)
    lejos = cv2.distanceTransform(1 - pareja, cv2.DIST_L2, 5)
    return cv2.resize(np.clip(MEDIO_TRAZO * VECES - lejos + .5, 0, 1), dentro.shape[::-1], interpolation=cv2.INTER_AREA)


def con_tinta_afuera(puntos: np.ndarray, dentro: np.ndarray) -> np.ndarray:
    """El color del dibujo; afuera de la silueta, el de la tinta más próxima, para que no asome el verde que había detrás."""
    vueltas, _ = cv2.findContours(dentro, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    tinta = cv2.drawContours(np.zeros(dentro.shape, np.uint8), vueltas, -1, 1, 1).astype(np.float32)
    color = puntos[..., :3].astype(np.float32)
    peso = cv2.GaussianBlur(tinta, (0, 0), 3)[..., None]
    de_la_tinta = cv2.GaussianBlur(color * tinta[..., None], (0, 0), 3) / np.maximum(peso, 1e-6)
    return np.where(dentro[..., None] > 0, color, de_la_tinta)


def recorta(puntos: np.ndarray, medidas: dict) -> Image.Image:
    """El letrero solo, sobre transparente y sin márgenes."""
    alto, ancho = puntos.shape[:2]
    if [ancho, alto] != medidas['estandarte']:
        raise ValueError('el estandarte mide %d × %d y los puntos son para %d × %d' % (ancho, alto, *medidas['estandarte']))
    costo = lo_que_cuesta(puntos)
    pergamino, gema = (silueta(costo, **medidas[pieza]) for pieza in ('pergamino', 'gema'))
    puntos = destapa_la_placa(puntos, gema, medidas['ramo'])
    placa = silueta(lo_que_cuesta(puntos), **medidas['placa'])
    cv2.rectangle(placa, medidas['centro_de_la_placa'][:2], medidas['centro_de_la_placa'][2:], 255, -1)
    varillas = cv2.fillPoly(np.zeros_like(gema), [np.array(varilla, np.int32) for varilla in medidas['varillas']], 255)
    dentro = np.maximum.reduce([pergamino, placa, gema, varillas])
    # El estandarte termina justo donde acaban las gemas: sus puntas venían romas y aquí se afilan.
    cv2.fillPoly(dentro, [np.array(esquina, np.int32) for esquina in medidas['puntas']], 0)
    opacidad = orilla_suave(dentro)[..., None] * 255
    letrero = Image.fromarray(np.dstack([con_tinta_afuera(puntos, dentro), opacidad]).round().clip(0, 255).astype(np.uint8))
    return letrero.crop(letrero.getchannel('A').getbbox())


def ejecuta(opciones) -> None:
    letrero = recorta(np.array(Image.open(opciones.estandarte).convert('RGBA')), dato('letrero'))
    letrero.save(LETRERO, lossless=True, method=6)
    print('letrero: %d × %d' % letrero.size)
