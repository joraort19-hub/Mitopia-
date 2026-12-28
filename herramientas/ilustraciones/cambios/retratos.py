"""Recorta los retratos redondos de una hoja de personajes, sin cortarles orejas, alas ni colas.

En la hoja cada personaje está sobre un círculo de color y su silueta se sale del círculo; alrededor hay un fondo claro
y abajo, su nombre. Aquí el color del círculo se extiende hasta llenar el cuadro: el avatar queda entero, sin fondo ajeno
y sin letrero. Todas las medidas van en píxeles de la hoja original.
"""
import numpy as np
from PIL import Image

_ORILLA = 4.5                # hasta aquí, a cada lado del borde del círculo, hay mezcla de los dos fondos


def _vecinos(mancha: np.ndarray) -> np.ndarray:
    """La mancha, un punto más ancha en las cuatro direcciones."""
    crecida = mancha.copy()
    crecida[1:] |= mancha[:-1]
    crecida[:-1] |= mancha[1:]
    crecida[:, 1:] |= mancha[:, :-1]
    crecida[:, :-1] |= mancha[:, 1:]
    return crecida


def _color_que_cambia(puntos: np.ndarray, x: np.ndarray, y: np.ndarray, cuales: np.ndarray):
    """El color de un fondo con degradado suave: devuelve ``color(x, y)``, un plano ajustado a los puntos dados."""
    datos = np.stack([np.ones(cuales.sum()), x[cuales], y[cuales]], 1)
    plano = np.linalg.lstsq(datos, puntos[cuales], rcond=None)[0]
    return lambda px, py: plano[0] + px[..., None] * plano[1] + py[..., None] * plano[2]


def _el_mas_comun(colores: np.ndarray) -> np.ndarray:
    grupos, cuantos = np.unique((colores // 10).astype(int), axis=0, return_counts=True)
    return grupos[cuantos.argmax()] * 10 + 5


def recorta(hoja: Image.Image, centro: tuple[int, int], radio: float, medio: int) -> Image.Image:
    """El retrato con centro y radio dados, en un cuadro de ``2 × medio`` lleno del color de su círculo."""
    lado = medio + 16                                         # se trabaja con margen y al final se recorta
    puntos = np.asarray(hoja.convert('RGB').crop((centro[0] - lado, centro[1] - lado, centro[0] + lado, centro[1] + lado)))
    puntos = puntos.astype(np.float32)
    y, x = np.mgrid[-lado:lado, -lado:lado].astype(np.float32) + 0.5
    lejos = np.hypot(x, y)
    letrero = (y >= radio + 3.5) | (y <= -medio)              # debajo del círculo va el nombre; arriba, el del renglón anterior

    claros = (lejos > radio + 18) & ~letrero & (puntos.mean(-1) > 215)
    fondo = _color_que_cambia(puntos, x, y, claros)(x, y)
    fondo = _color_que_cambia(puntos, x, y, claros & (np.abs(puntos - fondo).max(-1) < 12))(x, y)

    dentro = lejos < radio - 2.5
    comun = _el_mas_comun(puntos[dentro & (lejos > radio - 15)])
    suyos = dentro & (np.abs(puntos - comun).max(-1) < 16)
    al_borde = np.minimum(1, radio / np.maximum(lejos, 1e-3))      # afuera, el color que tiene la orilla más cercana
    nuevo = _color_que_cambia(puntos, x, y, suyos)(x * al_borde, y * al_borde)

    # Lo que es fondo de verdad: claro y unido a la orilla del cuadro. Así un ala blanca no se confunde con él.
    distinto = np.abs(puntos - fondo).max(-1)
    puede = (distinto < 16) & (lejos > radio - 3) | letrero
    vacio = letrero.copy()
    vacio[0] = vacio[-1] = vacio[:, 0] = vacio[:, -1] = True
    vacio &= puede
    while (crecido := _vecinos(vacio) & puede).sum() > vacio.sum():
        vacio = crecido

    # El contorno de la silueta trae algo del fondo claro: se le quita esa parte y se le pone la del color nuevo.
    contorno = vacio
    for _ in range(3):
        contorno = _vecinos(contorno)
    contorno &= lejos > radio - 3
    pleno = np.max([np.roll(distinto, (arriba, al_lado), (0, 1)) for arriba in range(-2, 3) for al_lado in range(-2, 3)], axis=0)
    opaco = np.clip(distinto / np.maximum(pleno, 20), 0, 1)[..., None]
    listo = np.where(contorno[..., None], puntos + (1 - opaco) * (nuevo - fondo), puntos)

    # La orilla del círculo: mezcla de los dos fondos, y solo eso.
    entre = nuevo - fondo
    parte = ((puntos - fondo) * entre).sum(-1) / np.maximum((entre * entre).sum(-1), 1)
    resto = np.abs(puntos - (fondo + parte[..., None] * entre)).max(-1)
    en_la_orilla = np.abs(lejos - radio) < _ORILLA
    mezcla = en_la_orilla & (resto < 24) & (parte > -0.5) & (parte < 1.5)
    alcanza = vacio
    for _ in range(2 * int(_ORILLA) + 1):
        alcanza = _vecinos(alcanza) & (mezcla | vacio)
    listo[vacio | (alcanza & en_la_orilla)] = nuevo[vacio | (alcanza & en_la_orilla)]
    return Image.fromarray(np.clip(listo, 0, 255).astype(np.uint8)).crop((16, 16, 16 + 2 * medio, 16 + 2 * medio))


def solo_el_circulo(hoja: Image.Image, centro: tuple[int, int], radio: float) -> Image.Image:
    """El cuadro que cabe en el círculo, tal cual: para un personaje que no se sale de él."""
    medio = round(radio) - 1
    return hoja.convert('RGB').crop((centro[0] - medio, centro[1] - medio, centro[0] + medio, centro[1] + medio))
