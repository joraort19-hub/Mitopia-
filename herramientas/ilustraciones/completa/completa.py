"""Completa por abajo los dibujos que se guardaron cortados.

En la v24.2 cada celda de las hojas de JROV se recortó al 68 % de su alto para no llevarse el letrero
(``espalda24/corta.py``) y el recorte se comió la parte de abajo de los objetos más altos. Las hojas ya no existen, así
que aquí se reconstruye lo que falta: se sigue el contorno hasta cerrarlo, se pinta por dentro y se repasa la línea.

    LAMA=big-lama.pt python completa.py <img/ del sitio con los cortados> <carpeta de salida> [id…]

Necesita numpy, opencv, pillow y torch (nada de esto se usa en el sitio). Qué se le hace a cada objeto está en
``datos/completos.json``; las opciones se explican en ``Ajustes``.
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass

import cv2
import numpy as np
from PIL import Image

import relleno
import trazo

ESCALA = 2
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


@dataclass
class Ajustes:
    hondo: float = .45        # cuánto baja el cierre, en anchos del tramo cortado
    forma: str = 'curva'      # curva, punta, pedestal, pixel, moño, giro o igual (solo se limpia)
    pinta: str = 'continua'   # continua o refleja
    alas: str = ''            # esquina, izq o der: qué se copia de un ala a la otra
    une: int = 0              # separación máxima entre tramos que se cierran juntos
    minimo: int = 8           # ancho mínimo de un tramo
    limpia: int = 0           # transparencia por debajo de la cual no hay dibujo
    opaca: int = 0            # desde qué transparencia se devuelve el cuerpo a lo que quedó desvaído
    papel: int = 0            # quitar el papel encerrado entre pliegues: qué tanto puede variar su color
    manchas: tuple = ()       # un punto [x, y] de cada mancha de fondo que hay que borrar
    cuerpo: tuple = ()        # color que va debajo de lo que quedó hueco por dentro
    facetas: bool = False     # el cuerpo es papel doblado: cada cara con su tono
    tope: float = 2.2         # inclinación máxima del contorno al salir del corte


def prepara(m: np.ndarray, a: Ajustes) -> np.ndarray:
    m = m[:-2]  # las dos últimas filas quedaron mezcladas al reducir
    if a.opaca:
        m = trazo.opaca(m, a.opaca)
    if a.limpia:
        m = trazo.limpia(m, a.limpia)
    if a.manchas:
        m = trazo.quita_mancha(m, a.manchas)
    if a.papel:
        m = trazo.quita_papel(m, a.papel)
    if a.cuerpo:
        m = trazo.da_cuerpo(m, a.cuerpo, a.limpia or 70, a.facetas)
    m = trazo.ajusta(trazo.sin_motas(m, bool(a.manchas)))
    if a.alas:
        m = trazo.repone_esquina(m) if a.alas == 'esquina' else trazo.iguala_alas(m, a.alas)
    return m


def _linea(m: np.ndarray) -> np.ndarray:
    """El color de la línea del dibujo: lo más oscuro de su orilla."""
    solido = (m[..., 3] > 200).astype(np.uint8)
    orilla = (solido > 0) & (cv2.erode(solido, np.ones((3, 3))) == 0)
    orilla[:int(len(m) * .5)] = False
    orilla[-1:] = False
    colores = m[orilla][:, :3].astype(float)
    if not len(colores):
        return np.array([60., 40, 40])
    luz = colores @ [.3, .59, .11]
    return np.median(colores[luz <= np.percentile(luz, 45)], 0)


def cierra_en_pixeles(m: np.ndarray, a: Ajustes) -> np.ndarray:
    """Los dibujos de cuadritos se cierran con escalones, no con curvas."""
    lado = max(5, round(m.shape[1] / 44))
    linea = np.append(_linea(m), 255)
    filas = [m]
    for a0, b0 in trazo.tramos(m[-1, :, 3], a.minimo, a.une):
        while len(filas) < 3:
            filas.append(np.zeros((lado, m.shape[1], 4), np.uint8))
        filas[1][:, a0 + lado:b0 - lado + 1] = m[-3, a0 + lado:b0 - lado + 1]
        filas[1][:, a0 + lado:a0 + 2 * lado] = linea
        filas[1][:, b0 - 2 * lado + 1:b0 - lado + 1] = linea
        filas[2][:, a0 + 2 * lado:b0 - 2 * lado + 1] = linea
    return np.vstack(filas)


def cierra(m: np.ndarray, a: Ajustes) -> np.ndarray:
    alto, ancho = m.shape[:2]
    curvas = [trazo.cierre(m[..., 3], t, a.hondo, a.forma, a.tope) for t in trazo.tramos(m[-1, :, 3], a.minimo, a.une)]
    if not curvas:
        return m
    baja = int(max(c[:, 1].max() for c in curvas)) - alto + 8
    lado = int(max(0, -min(c[:, 0].min() for c in curvas), max(c[:, 0].max() for c in curvas) - ancho + 1)) + 6
    lienzo = np.zeros((alto + baja, ancho + 2 * lado, 4), np.uint8)
    lienzo[:alto, lado:lado + ancho] = m
    grande = np.asarray(Image.fromarray(lienzo, 'RGBA').resize((lienzo.shape[1] * ESCALA, lienzo.shape[0] * ESCALA), Image.LANCZOS)).astype(np.float32)
    viejo, corte = grande[..., 3], (alto - 1) * ESCALA
    curvas = [(c + [lado + .5, .5]) * ESCALA for c in curvas]

    nuevo = np.zeros(viejo.shape, np.uint8)
    for c in curvas:
        arriba = (alto - 3) * ESCALA
        cv2.fillPoly(nuevo, [np.vstack([c, [c[-1][0], arriba], [c[0][0], arriba]]).round().astype(np.int32)], 255, cv2.LINE_AA)
    nuevo[:corte - ESCALA] = 0

    color = getattr(relleno, a.pinta)(grande[..., :3], viejo, corte, ESCALA)
    grosor = max(1.6, ancho / 130) * ESCALA
    raya = np.zeros_like(nuevo)
    for c in curvas:
        cv2.polylines(raya, [(c * 16).round().astype(np.int32)], False, 255, round(grosor * 2), cv2.LINE_AA, shift=4)
    raya = np.minimum(raya, np.maximum(nuevo, viejo).astype(np.uint8))
    raya[:corte - ESCALA] = 0
    tinta = cv2.GaussianBlur(raya, (0, 0), ESCALA * .35)[..., None] / 255 * .92
    color = color * (1 - tinta) + _linea(m) * tinta

    salida = np.dstack([color, np.maximum(viejo, nuevo)])
    salida[:corte - ESCALA] = grande[:corte - ESCALA]
    return np.asarray(trazo.imagen(salida).resize((lienzo.shape[1], lienzo.shape[0]), Image.LANCZOS))


def completa(cortado: Image.Image, a: Ajustes) -> Image.Image:
    m = prepara(trazo.matriz(cortado), a)
    if a.forma == 'giro':
        m = trazo.media_vuelta(m)
    elif a.forma == 'moño':
        m = trazo.refleja(m, max(8, round(len(m) * a.hondo)))
    elif a.forma == 'pixel':
        m = cierra_en_pixeles(m, a)
    elif a.forma != 'igual':
        m = cierra(m, a)
    entero = trazo.imagen(m)
    return entero.crop(entero.getchannel('A').point(lambda v: 255 * (v > 8)).getbbox())


def ajustes_por_dibujo() -> dict[str, Ajustes]:
    """Los ajustes de cada dibujo, por su ruta dentro de img/ y sin extensión."""
    with open(os.path.join(RAIZ, 'datos', 'completos.json'), encoding='utf-8') as archivo:
        grupos = json.load(archivo)['grupos']
    return {f"{grupo.get('carpeta', 'objetos/arte')}/{iid}": Ajustes(**grupo['ajustes']) for grupo in grupos for iid in grupo['objetos']}


def _uno(tarea) -> None:
    dibujo, ajustes, entrada, salida = tarea
    destino = os.path.join(salida, dibujo + '.webp')
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    completa(Image.open(os.path.join(entrada, dibujo + '.webp')), ajustes).save(destino, lossless=True, method=4)


def principal(entrada: str, salida: str, *pedidos: str) -> None:
    tareas = [(dibujo, a, entrada, salida) for dibujo, a in ajustes_por_dibujo().items()
              if not pedidos or os.path.basename(dibujo) in pedidos]
    with ProcessPoolExecutor() as cuadrilla:
        print(len(list(cuadrilla.map(_uno, tareas))), 'dibujos completos en', salida)


if __name__ == '__main__':
    principal(*sys.argv[1:])
