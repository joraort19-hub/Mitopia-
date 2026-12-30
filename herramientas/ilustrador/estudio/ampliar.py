"""De un dibujo chico de JROV a uno grande y recortado: se amplía ×8 sin inventarle nada y se le quita el fondo.

Amplía con los modelos de Real-ESRGAN hechos para dibujos (licencia BSD-3), en el procesador de la propia máquina con `ncnn`.
El recorte mide cada orilla contra su propia tinta, así no queda halo del fondo."""
import os
from functools import lru_cache

import cv2
import ncnn
import numpy as np

HILOS = 8
VECES = 8


@lru_cache(None)
def _red(carpeta, nombre):
    red = ncnn.Net()
    red.opt.num_threads, red.opt.use_vulkan_compute = HILOS, False
    red.load_param(os.path.join(carpeta, nombre + '.param'))
    red.load_model(os.path.join(carpeta, nombre + '.bin'))
    return red


def _pasa(red, rgb, veces, lado, borde=12):
    """Por losetas con margen, para que no se note dónde empieza cada una."""
    alto, ancho = rgb.shape[:2]
    sale = np.zeros((alto * veces, ancho * veces, 3), np.float32)
    grande = cv2.copyMakeBorder(rgb, borde, borde, borde, borde, cv2.BORDER_REFLECT_101)
    b = borde * veces
    for y in range(0, alto, lado):
        for x in range(0, ancho, lado):
            y1, x1 = min(y + lado, alto), min(x + lado, ancho)
            loseta = np.ascontiguousarray(grande[y:y1 + 2 * borde, x:x1 + 2 * borde].astype(np.float32).transpose(2, 0, 1) / 255)
            with red.create_extractor() as pase:
                entra = ncnn.Mat(loseta)
                pase.input('data', entra)
                _, m = pase.extract('output')
                hecha = np.array(m, copy=True).transpose(1, 2, 0)
            sale[y * veces:y1 * veces, x * veces:x1 * veces] = hecha[b:b + (y1 - y) * veces, b:b + (x1 - x) * veces]
    return (np.clip(sale, 0, 1) * 255 + .5).astype(np.uint8)


def amplia(rgb, modelos):
    """×8 en dos pases: ×4 con el modelo de dibujos y ×2 con el que respeta la línea."""
    return _pasa(_red(modelos, 'realesr-animevideov3-x2'), _pasa(_red(modelos, 'realesrgan-x4plus-anime'), rgb, 4, 220), 2, 400)


def amplia_suelto(rgba, modelos):
    """Lo mismo con un objeto sin fondo: antes corre su color hacia afuera, para que la orilla no agarre el negro de lo vacío."""
    color, alfa = rgba[..., :3], rgba[..., 3]
    lleno = alfa > 200
    _, vecino = cv2.distanceTransformWithLabels((~lleno).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    de = np.zeros(vecino.max() + 1, np.int64)
    de[vecino[lleno]] = np.flatnonzero(lleno)
    corrido = np.where((alfa > 8)[..., None], color, color.reshape(-1, 3)[de[vecino]])
    grande = amplia(np.ascontiguousarray(corrido), modelos)
    return np.dstack([grande, amplia(np.repeat(alfa[..., None], 3, 2), modelos).mean(-1).astype(np.uint8)])


def _luz(a):
    return a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114


def _disco(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def _fondo(rgb, rincones, tinta, seguro):
    """Máscara del fondo: lo que se alcanza desde la orilla (y desde los `rincones`) sin cruzar una línea."""
    barrera = (_luz(rgb.astype(np.float32)) < tinta).astype(np.uint8)
    alto, ancho = barrera.shape
    _, zonas = cv2.connectedComponents(1 - (barrera | seguro), connectivity=4)
    m = np.isin(zonas, [zonas[p] for p in ((2, 2), (2, ancho - 3), (alto - 3, 2), (alto - 3, ancho - 3), (2, ancho // 2)) if zonas[p]])
    # lo encerrado entre dos partes (entre las patas, bajo un cuerno) se señala con un punto y su alcance
    y, x = np.ogrid[:alto, :ancho]
    for cx, cy, r in rincones:
        cerca = ((x - cx)**2 + (y - cy)**2 < r * r).astype(np.uint8) & (1 - barrera)
        _, zonas = cv2.connectedComponents(cerca, connectivity=4)
        m |= zonas == zonas[int(cy), int(cx)]
    return m


def recorta(rgb, guia, rincones=(), tinta=105, sueltas=2500, linea=9):
    """RGBA 0..1. El filo se calcula como mezcla de la tinta con el fondo; `guia` es la silueta que ya se conoce, a lo bruto."""
    f = rgb.astype(np.float32)
    fuera = _fondo(rgb, rincones, tinta, cv2.erode((guia > .6).astype(np.uint8), _disco(15)))
    fuera |= cv2.dilate((guia > .4).astype(np.uint8), _disco(20)) == 0
    dentro = (~fuera).astype(np.uint8)
    n, zonas, datos, _ = cv2.connectedComponentsWithStats(dentro, connectivity=8)
    dentro = np.isin(zonas, [k for k in range(1, n) if datos[k, cv2.CC_STAT_AREA] >= sueltas]).astype(np.uint8)
    # tinta y fondo de alrededor, para despejar la mezcla de cada punto de la orilla
    cerca = cv2.dilate(dentro, _disco(4)) - cv2.erode(dentro, _disco(3))
    luz = _luz(f)
    oscuro = cv2.erode(luz, _disco(linea))
    lejos = cv2.dilate(dentro, _disco(6)) == 0
    peso = cv2.GaussianBlur(lejos.astype(np.float32), (0, 0), 14) + 1e-4
    claro = cv2.GaussianBlur(f * lejos[..., None], (0, 0), 14) / peso[..., None]
    a = np.clip((_luz(claro) - luz) / np.maximum(_luz(claro) - oscuro, 18), 0, 1)
    alfa = np.where(cerca > 0, a, dentro).astype(np.float32)
    alfa = np.where(cv2.erode(dentro, _disco(3)) > 0, 1, alfa) * cv2.dilate(dentro, _disco(4))
    color = np.where(alfa[..., None] > .02, (f - claro * (1 - alfa[..., None])) / np.maximum(alfa[..., None], .02), f)
    color = np.where((alfa > .985)[..., None], f, np.clip(color, 0, 255))
    return np.dstack([color / 255, np.clip((alfa - .06) / .88, 0, 1)]).astype(np.float32)


def silueta(rgb, chica, escalas=np.arange(1.0, 1.32, .01), aire=12):
    """El recorte del sitio (chico) puesto en su lugar sobre la ampliación: se busca su tamaño y su esquina."""
    a = chica[..., 3:].astype(np.float32) / 255
    mejor = None
    for k in escalas:
        poca = cv2.resize(rgb, None, fx=k / VECES, fy=k / VECES, interpolation=cv2.INTER_AREA).astype(np.float32)
        poca = cv2.copyMakeBorder(poca, aire, aire, aire, aire, cv2.BORDER_REPLICATE)
        if poca.shape[0] < a.shape[0] or poca.shape[1] < a.shape[1]:
            continue
        r = cv2.matchTemplate(poca, chica[..., :3].astype(np.float32), cv2.TM_SQDIFF, mask=np.repeat(a, 3, 2))
        r[~np.isfinite(r)] = 1e18
        valor, _, (x, y), _ = cv2.minMaxLoc(r)
        if mejor is None or valor < mejor[0]:
            mejor = valor, x, y, poca.shape[:2]
    _, x, y, forma = mejor
    g = np.zeros(forma, np.float32)
    g[y:y + a.shape[0], x:x + a.shape[1]] = a[..., 0]
    return cv2.resize(g[aire:-aire, aire:-aire], (rgb.shape[1], rgb.shape[0]), interpolation=cv2.INTER_CUBIC)
