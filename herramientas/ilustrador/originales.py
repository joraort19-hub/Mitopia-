"""Deja en grande y sin fondo los dibujos de JROV de los que parte una receta: personajes de su hoja u objetos sueltos.

    <python con estudio/requirements.txt> herramientas/ilustrador/originales.py --hoja <la hoja> --modelos <carpeta> --arte <carpeta> [personaje…]
    <python con estudio/requirements.txt> herramientas/ilustrador/originales.py --objetos <carpeta> --modelos <carpeta> --arte <carpeta> [objeto…]
    <python con estudio/requirements.txt> herramientas/ilustrador/originales.py --fichas <carpeta> --modelos <carpeta> --arte <carpeta> [especie…]

Quedan en ``<arte>/originales/<clave>.png`` y de ahí los toma ``pinta.py``. ``datos/personajes.json`` dice dónde está cada uno en la hoja, y
``datos/fichas.json`` qué quitar de cada ficha.
"""
import argparse
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

AQUI = os.path.dirname(os.path.abspath(__file__))
RETRATOS = os.path.join(AQUI, '..', '..', 'img', 'personajes', 'r-%s.webp')
ESPECIES = os.path.join(AQUI, '..', '..', 'img', 'especies', '%s.webp')
IZQUIERDA, ARRIBA, ANCHO, ALTO = 112, 104, 224, 200      # el pedazo de la hoja que toca a cada quien, desde su centro
A_LA_VEZ = 4


def _objetos(opciones, carpeta) -> None:
    """Un objeto ya viene sin fondo: solo se amplía."""
    import cv2
    from ampliar import amplia_suelto
    for clave in opciones.claves or sorted(archivo.removesuffix('.webp') for archivo in os.listdir(opciones.objetos) if archivo.endswith('.webp')):
        chico = cv2.imread(os.path.join(opciones.objetos, clave + '.webp'), cv2.IMREAD_UNCHANGED)
        cv2.imwrite(os.path.join(carpeta, clave + '.png'), amplia_suelto(chico, opciones.modelos))
        print('listo:', clave, flush=True)


def _criatura(clave, senas, fichas, modelos, salida) -> None:
    import cv2
    from ampliar import del_sitio, recorta_ficha
    cv2.setNumThreads(1)
    dibujo = cv2.cvtColor(cv2.imread(ESPECIES % clave, cv2.IMREAD_UNCHANGED), cv2.COLOR_BGRA2RGBA)
    if 'sin_ficha' in senas:
        suelto = del_sitio(dibujo, modelos, senas['sin_ficha'])
    else:
        suelto = recorta_ficha(cv2.cvtColor(cv2.imread(os.path.join(fichas, clave + '.jpeg')), cv2.COLOR_BGR2RGB), dibujo, **senas)
    cv2.imwrite(salida, cv2.cvtColor(suelto, cv2.COLOR_RGBA2BGRA))
    print('listo:', salida, flush=True)


def _fichas(opciones, carpeta) -> None:
    """Una criatura sale de su ficha con todo su tamaño: no hay que ampliarla."""
    with open(os.path.join(AQUI, 'datos', 'fichas.json'), encoding='utf-8') as archivo:
        fichas = {clave: senas for clave, senas in json.load(archivo).items() if clave != '_'}
    with ProcessPoolExecutor(A_LA_VEZ) as taller:
        pedidas = [(clave, fichas[clave], opciones.fichas, opciones.modelos, os.path.join(carpeta, clave + '.png')) for clave in opciones.claves or fichas]
        list(taller.map(_criatura, *zip(*pedidas)))


def main() -> None:
    with open(os.path.join(AQUI, 'datos', 'personajes.json'), encoding='utf-8') as archivo:
        personajes = {clave: senas for clave, senas in json.load(archivo).items() if clave != '_'}
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('claves', nargs='*', help='cuáles (por omisión, todos)')
    de = argumentos.add_mutually_exclusive_group(required=True)
    de.add_argument('--hoja', help='la hoja con los 41 personajes, de 2720 puntos de ancho')
    de.add_argument('--objetos', help='carpeta con los objetos sueltos, en webp sin fondo')
    de.add_argument('--fichas', help='carpeta con las fichas de cada especie, en jpeg')
    argumentos.add_argument('--modelos', required=True, help='carpeta con los modelos de Real-ESRGAN para ncnn')
    argumentos.add_argument('--arte', required=True, help='la carpeta de los originales, la misma de pinta.py')
    opciones = argumentos.parse_args()

    sys.path.insert(0, os.path.join(AQUI, 'estudio'))
    import cv2
    import numpy as np
    from ampliar import amplia, recorta, silueta

    carpeta = os.path.join(opciones.arte, 'originales')
    os.makedirs(carpeta, exist_ok=True)
    if opciones.fichas:
        return _fichas(opciones, carpeta)
    if opciones.objetos:
        return _objetos(opciones, carpeta)
    hoja = cv2.imread(opciones.hoja)
    pedidos = opciones.claves or list(personajes)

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
