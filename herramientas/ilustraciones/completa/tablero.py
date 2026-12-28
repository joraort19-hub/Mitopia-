"""La portada y el icono del Gran Tablero, hechos con el tablero de JROV.

La portada es el tablero entero y, a los lados, su mar hasta llenar el 16:9 de las demás. El icono es la rosa de los
vientos de la salida, vista de frente.

    LAMA=big-lama.pt python tablero.py <raíz del sitio>          (se corre una sola vez, fuera del sitio)
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

import relleno

ANCHO, ALTO = 1920, 1080
CHICO = 544                                           # el lado con el que trabaja la red
PASO, VECES = 72, 3                                   # el mar crece de a poco, para que las olas sigan a las de junto
ENCIMA = 3                                            # columnas del borde que la red vuelve a pintar en cada paso
ORLA = 40                                             # transición entre el mar pintado y el tablero en grande
SALIDAS = {'': 320, '-2x': 640, '-3x': 960, '-4x': 1280, '-6x': 1920}
ROSA = (908, 1724, 1140, 1896)                       # la rosa de los vientos en el tablero de 2048
ICONO = 160


def con_mar(tablero: np.ndarray) -> np.ndarray:
    for _ in range(VECES):
        tablero = np.pad(tablero, ((0, 0), (PASO, PASO), (0, 0)), mode='edge')
        hueco = np.zeros(tablero.shape[:2], bool)
        hueco[:, :PASO + ENCIMA] = hueco[:, -PASO - ENCIMA:] = True
        tablero = relleno.pinta(tablero, hueco).clip(0, 255).astype(np.uint8)
    return tablero


def compone(tablero: Image.Image) -> Image.Image:
    mar = Image.fromarray(con_mar(np.asarray(tablero.resize((CHICO, CHICO), Image.LANCZOS))))
    mar = mar.resize((round(mar.width * ALTO / CHICO), ALTO), Image.LANCZOS)
    x = (mar.width - ANCHO) // 2
    portada = mar.crop((x, 0, x + ANCHO, ALTO))
    rampa = np.minimum(np.arange(ALTO), np.arange(ALTO)[::-1])
    orla = np.tile((rampa * 255 // ORLA).clip(0, 255).astype(np.uint8), (ALTO, 1))
    portada.paste(tablero.resize((ALTO, ALTO), Image.LANCZOS), ((ANCHO - ALTO) // 2, 0), Image.fromarray(orla))
    return portada


def icono(tablero: Image.Image) -> Image.Image:
    grande = ICONO * 4
    rosa = tablero.crop(ROSA).resize((grande, grande), Image.LANCZOS)
    disco = Image.new('L', rosa.size)
    ImageDraw.Draw(disco).ellipse((0, 0, grande - 1, grande - 1), fill=255)
    rosa.putalpha(disco)
    return rosa.resize((ICONO, ICONO), Image.LANCZOS)


def principal(sitio: str) -> None:
    tablero = Image.open(os.path.join(sitio, 'img', 'tablero', 'gran-tablero-3d.webp')).convert('RGB')
    icono(tablero).save(os.path.join(sitio, 'img', 'ic', 'jtablero.webp'), quality=90, method=6)
    portada = compone(tablero)
    for sufijo, ancho in SALIDAS.items():
        chica = portada.resize((ancho, ancho * ALTO // ANCHO), Image.LANCZOS)
        chica.save(os.path.join(sitio, 'img', 'juegos', f'tablero{sufijo}.webp'), quality=84, method=6)


if __name__ == '__main__':
    principal(*sys.argv[1:])
