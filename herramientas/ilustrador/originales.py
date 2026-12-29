"""Saca de la hoja de personajes de JROV a cada uno de Los Diez, en grande y recortado, para poder ponerlo en pose.

    <python con estudio/requirements.txt> herramientas/ilustrador/originales.py --hoja <la hoja> --modelos <carpeta> --arte <carpeta> [personaje…]

Quedan en ``<arte>/originales/<clave>.png`` y de ahí los toma ``pinta.py``. ``datos/personajes.json`` dice dónde está cada uno en la hoja.
"""
import argparse
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor

AQUI = os.path.dirname(os.path.abspath(__file__))
RETRATOS = os.path.join(AQUI, '..', '..', 'img', 'personajes', 'r-%s.webp')
IZQUIERDA, ARRIBA, ANCHO, ALTO = 112, 104, 224, 200      # el pedazo de la hoja que toca a cada quien, desde su centro
A_LA_VEZ = 5


def main() -> None:
    with open(os.path.join(AQUI, 'datos', 'personajes.json'), encoding='utf-8') as archivo:
        personajes = {clave: senas for clave, senas in json.load(archivo).items() if clave != '_'}
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('personajes', nargs='*', help='claves (por omisión, todos)')
    argumentos.add_argument('--hoja', required=True, help='la hoja con los 41 personajes, de 2720 puntos de ancho')
    argumentos.add_argument('--modelos', required=True, help='carpeta con los modelos de Real-ESRGAN para ncnn')
    argumentos.add_argument('--arte', required=True, help='la carpeta de los originales, la misma de pinta.py')
    opciones = argumentos.parse_args()

    sys.path.insert(0, os.path.join(AQUI, 'estudio'))
    import cv2
    import numpy as np
    from ampliar import amplia, recorta, silueta

    hoja = cv2.imread(opciones.hoja)
    carpeta = os.path.join(opciones.arte, 'originales')
    os.makedirs(carpeta, exist_ok=True)
    pedidos = opciones.personajes or list(personajes)

    def en_grande(clave):
        x, y = personajes[clave]['centro']
        grande = amplia(hoja[y - ARRIBA:y - ARRIBA + ALTO + 4, x - IZQUIERDA:x - IZQUIERDA + ANCHO], opciones.modelos)
        return cv2.cvtColor(grande[:ALTO * 8], cv2.COLOR_BGR2RGB)

    def limpio(clave, grande):
        retrato = cv2.cvtColor(cv2.imread(RETRATOS % clave, cv2.IMREAD_UNCHANGED), cv2.COLOR_BGRA2RGBA)
        senas = {nombre: valor for nombre, valor in personajes[clave].items() if nombre != 'centro'}
        suelto = (recorta(grande, silueta(grande, retrato), **senas) * 255 + .5).astype(np.uint8)
        cv2.imwrite(os.path.join(carpeta, clave + '.png'), cv2.cvtColor(suelto, cv2.COLOR_RGBA2BGRA))
        print('listo:', clave, flush=True)

    grandes = {clave: en_grande(clave) for clave in pedidos}      # la red ya usa todos los procesadores; el recorte, uno
    with ThreadPoolExecutor(A_LA_VEZ) as taller:
        list(taller.map(limpio, grandes, grandes.values()))


if __name__ == '__main__':
    main()
