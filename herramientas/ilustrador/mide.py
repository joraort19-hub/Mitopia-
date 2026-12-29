"""Mide los originales contra las reglas de las fichas y contra los dibujos de JROV.

    <python con estudio/requirements.txt> herramientas/ilustrador/mide.py --arte <carpeta>

Un dibujo pasa si: respeta su margen y queda centrado, ninguna parte flota (todo lo opaco está unido), usa toda la escala de
la sombra a la luz, tiene el color vivo de los suyos y su línea es oscura y nítida. Lo que no mide es si gusta: eso se mira.
"""
import argparse
import json
import os
import sys

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
MARGEN = .035                    # respiro mínimo por lado, contando que la ficha pide cerca de 4 %
CENTRO = .03                     # cuánto puede correrse el centro
SUELTO = .0004                   # un pedazo más grande que esto (parte del lienzo) y sin unir, flota
# Lo que miden 41 dibujos de JROV (frascos, criaturas e interiores de la isla), de menos a más:
OSCURO, CLARO = .27, .88         # su sombra más honda y su luz más alta
COLOR = (.14, .47)               # qué tan vivo es el color, en promedio
NITIDEZ = .39                    # contraste de la línea en su orilla más marcada


def _lab(rgb: np.ndarray) -> np.ndarray:
    return cv2.cvtColor(rgb.astype(np.float32), cv2.COLOR_RGB2LAB) / np.float32([100, 128, 128])


def mide(archivo: str) -> dict:
    imagen = cv2.cvtColor(cv2.imread(archivo, cv2.IMREAD_UNCHANGED), cv2.COLOR_BGRA2RGBA).astype(np.float32) / 255
    alto, ancho = imagen.shape[:2]
    alfa = imagen[..., 3]
    lleno = alfa > .6
    datos = {'transparente': bool(alfa.min() < .1)}
    if datos['transparente']:
        ys, xs = np.nonzero(lleno.any(1))[0], np.nonzero(lleno.any(0))[0]
        lados = xs[0] / ancho, 1 - (xs[-1] + 1) / ancho, ys[0] / alto, 1 - (ys[-1] + 1) / alto
        datos['margen'] = min(lados)
        datos['corrido'] = max(abs(lados[0] - lados[1]), abs(lados[2] - lados[3])) / 2
        _, _, medidas, _ = cv2.connectedComponentsWithStats((alfa > .35).astype(np.uint8), connectivity=8)
        partes = np.sort(medidas[1:, cv2.CC_STAT_AREA])[::-1] / (ancho * alto)
        datos['sueltos'] = int((partes[1:] > SUELTO).sum())
    lab = _lab(imagen[..., :3])
    luz = lab[..., 0][lleno]
    datos['oscuro'], datos['claro'] = np.percentile(luz, [.5, 99.5])
    datos['color'] = float(np.hypot(lab[..., 1], lab[..., 2])[lleno].mean())
    borde = np.hypot(cv2.Sobel(lab[..., 0], cv2.CV_32F, 1, 0, scale=.25), cv2.Sobel(lab[..., 0], cv2.CV_32F, 0, 1, scale=.25))
    datos['nitidez'] = float(np.percentile(borde[cv2.erode(lleno.astype(np.uint8), np.ones((5, 5))) > 0], 99))
    return datos


def faltas(datos: dict) -> list[str]:
    malas = []
    if datos['transparente']:
        if datos['margen'] < MARGEN:
            malas.append('le falta margen')
        if datos['corrido'] > CENTRO:
            malas.append('no está centrado')
        if datos['sueltos']:
            malas.append('%d partes flotan' % datos['sueltos'])
    if datos['oscuro'] > OSCURO:
        malas.append('no tiene sombras hondas')
    if datos['claro'] < CLARO:
        malas.append('no tiene luces')
    if not COLOR[0] <= datos['color'] <= COLOR[1]:
        malas.append('color apagado o chillón')
    if datos['nitidez'] < NITIDEZ:
        malas.append('línea borrosa')
    return malas


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('--arte', required=True, help='carpeta con los originales')
    argumentos.add_argument('archivos', nargs='*', help='otros archivos por medir (por omisión, los de datos/dibujos.json)')
    opciones = argumentos.parse_args()
    with open(os.path.join(AQUI, 'datos', 'dibujos.json'), encoding='utf-8') as archivo:
        originales = opciones.archivos or [receta['original'] for receta in json.load(archivo).values()]
    mal = 0
    for original in originales:
        datos = mide(os.path.join(opciones.arte, original))
        malas = faltas(datos)
        mal += bool(malas)
        print('%-34s %s  %s' % (original, ' '.join('%s=%s' % (k, v if isinstance(v, (bool, int)) else '%.3f' % v) for k, v in datos.items()), '; '.join(malas) or 'bien'))
    sys.exit(1 if mal else 0)


if __name__ == '__main__':
    main()
