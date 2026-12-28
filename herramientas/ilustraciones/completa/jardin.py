"""Los dibujos del Jardín que salen de otros dibujos de JROV (se corre una sola vez, fuera del sitio).

- El claro: la ilustración «Fuente de los deseos» sin su fuente. LaMa rellena el hueco y encima se pinta pasto.
- La maceta vacía y el brote: la maceta de «Naranjo en maceta» sin su árbol.
- La maceta en flor es «Maceta de flores», tal cual.

    LAMA=big-lama.pt python jardin.py <raíz del sitio> <carpeta con los dibujos de JROV>
"""
import os
import sys

import cv2
import numpy as np
from PIL import Image

import relleno

LINEA = (66, 24, 34)                   # la del dibujo de la maceta


def _elipse(alto: int, ancho: int, cx: float, cy: float, rx: float, ry: float) -> np.ndarray:
    """Menor que 1 dentro de la elipse."""
    y, x = np.mgrid[0:alto, 0:ancho].astype(np.float32)
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2


def quita(rgb: np.ndarray, hueco: np.ndarray, escala: float = 1) -> np.ndarray:
    """La imagen sin lo que hay en ``hueco``. En chico la red entiende mejor las manchas grandes."""
    alto, ancho = hueco.shape
    chica = cv2.resize(rgb, None, fx=escala, fy=escala, interpolation=cv2.INTER_AREA) if escala != 1 else rgb
    pintada = relleno.pinta(chica, cv2.resize(hueco, chica.shape[1::-1], interpolation=cv2.INTER_NEAREST) > 0)
    grande = cv2.resize(pintada.astype(np.float32), (ancho, alto), interpolation=cv2.INTER_CUBIC)
    return np.where(hueco[..., None] > 0, grande, rgb).clip(0, 255)


# ---------------------------------------------------------------- el claro

def _briznas(f: np.ndarray, pasto: np.ndarray, masc: np.ndarray, azar) -> None:
    alto = len(f)
    puntos = [(azar.uniform(330, 1500), azar.uniform(330, 950)) for _ in range(2600)]
    puntos = sorted((p for p in puntos if masc[int(p[1]), int(p[0]), 0] > .35), key=lambda p: p[1])
    t = np.linspace(0, 1, 7)[:, None]
    for x, y in puntos:
        cerca = .45 + .92 * (y - 300) / (alto - 380)          # al fondo, más chicas
        for _ in range(azar.integers(2, 5)):
            tono = np.array([34, 38, 14]) if azar.random() < .55 else np.array([-26, -24, -14])
            color = (pasto[int(y), int(x)] + tono * azar.uniform(.5, 1.1)).clip(0, 255)
            x0, giro, largo = x + azar.normal(0, 5 * cerca), azar.normal(0, .5), azar.uniform(9, 19) * cerca
            p0, p1, p2 = np.array([[x0, y], [x0 + giro * largo * .35, y - largo * .6], [x0 + giro * largo, y - largo]])
            curva = (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t * t * p2
            cv2.polylines(f, [(curva * 8).astype(np.int32)], False, color.tolist(), max(1, round(1.7 * cerca)), cv2.LINE_AA, 3)
    for x, y in (puntos[i] for i in azar.choice(len(puntos), 46, replace=False)):
        cerca, color = .45 + .92 * (y - 300) / (alto - 380), [(250, 236, 150), (255, 250, 240), (246, 196, 120)][azar.integers(3)]
        for vuelta in np.arange(5) * 2 * np.pi / 5:
            centro = (int((x + np.cos(vuelta) * 4 * cerca) * 8), int((y + np.sin(vuelta) * 3 * cerca) * 8))
            cv2.circle(f, centro, int(2.6 * cerca * 8), color, -1, cv2.LINE_AA, 3)
        cv2.circle(f, (int(x * 8), int(y * 8)), int(2 * cerca * 8), (226, 160, 60), -1, cv2.LINE_AA, 3)


def claro(fuente: Image.Image) -> Image.Image:
    rgb = np.asarray(fuente.convert('RGB').resize((1920, 1080), Image.LANCZOS))
    alto, ancho = rgb.shape[:2]
    hueco = np.minimum(_elipse(alto, ancho, 944, 656, 550, 307), _elipse(alto, ancho, 928, 416, 224, 160)) < 1
    fondo = quita(rgb, hueco.astype(np.uint8), .35)

    azar = np.random.default_rng(5)
    y, x = np.mgrid[0:alto, 0:ancho].astype(np.float32)
    angulo = np.arctan2(y - 640, x - 925)
    orilla = 1 + .03 * np.sin(angulo * 9 + 1) + .02 * np.sin(angulo * 23)
    lomas = [(925, 640, 560, 318), (1000, 400, 330, 140), (1290, 770, 235, 170)]
    dentro = np.min([_elipse(alto, ancho, *loma) for loma in lomas], axis=0)
    masc = cv2.GaussianBlur(np.clip((orilla - dentro) / .10, 0, 1), (0, 0), 3)[..., None]
    t = np.clip((y - 300) / 660, 0, 1)[..., None]
    sol = np.exp(-(((x - 760) / 520) ** 2 + ((y - 480) / 260) ** 2))[..., None]
    nubes = cv2.GaussianBlur(azar.normal(0, 1, (alto // 8, ancho // 8)).astype(np.float32), (0, 0), 2.2, sigmaY=1.0)
    nubes = cv2.resize(nubes / nubes.std(), (ancho, alto), interpolation=cv2.INTER_CUBIC)[..., None]
    pasto = np.array([112, 134, 58]) * (1 - t) + np.array([78, 108, 48]) * t + sol * np.array([52, 48, 18])
    pasto = (pasto + nubes * np.array([5, 6, 3])) * .95
    f = np.ascontiguousarray((fondo * (1 - masc) + pasto * masc).clip(0, 255).astype(np.uint8))
    _briznas(f, pasto, masc, azar)
    return Image.fromarray(f)


# ---------------------------------------------------------------- la maceta

def maceta(naranjo: Image.Image) -> Image.Image:
    """La maceta del naranjo, con su tierra y sin su tronco. Las medidas son de ese dibujo, de 2048 puntos."""
    m = np.asarray(naranjo.convert('RGBA'))[1130:1900, 650:1400].copy()
    alto, ancho = m.shape[:2]
    boca = _elipse(alto, ancho, 374, 197, 344, 111)
    arriba = np.arange(alto)[:, None] < 197
    tronco = np.zeros((alto, ancho), np.uint8)
    cv2.fillPoly(tronco, [np.array([(300, 60), (432, 60), (430, 150), (470, 180), (512, 212), (440, 222), (400, 246), (300, 243),
                                    (228, 216), (262, 190), (306, 166), (312, 110)])], 255)
    tronco[arriba & (boca > 1)] = 0
    lisa = ((m[..., 3] >= 200) & ~(arriba & (boca > 1))).astype(np.uint8)
    rgb = np.ascontiguousarray(quita(relleno.color_mas_cercano(m[..., :3], lisa), tronco).astype(np.uint8))
    vuelta = np.linspace(np.pi * 1.42, np.pi * 1.56, 60)
    borde = np.stack([374 + 342 * np.cos(vuelta), 197 + 108 * np.sin(vuelta)], 1)
    cv2.polylines(rgb, [(borde * 16).astype(np.int32)], False, LINEA, 7, cv2.LINE_AA, 4)
    alfa = np.where(m[..., 3] < 60, 0, m[..., 3]).astype(np.float32)
    alfa = np.where(arriba, np.clip((1 - boca) * 60, 0, 1) * 255, alfa)
    entera = Image.fromarray(np.dstack([rgb, alfa.astype(np.uint8)]), 'RGBA')
    return entera.crop(entera.getbbox())


def con_brote(vacia: Image.Image) -> Image.Image:
    """La maceta con un tallo y dos hojas, con la misma línea."""
    mas = 150
    m = np.zeros((vacia.height + mas, vacia.width, 4), np.uint8)
    m[mas:] = np.asarray(vacia)
    pie, cuello = np.array([375, mas + 150.]), np.array([382, mas - 12.])
    t = np.linspace(0, 1, 40)[:, None]
    tallo = (1 - t) ** 2 * pie + 2 * (1 - t) * t * np.array([350, mas + 60.]) + t * t * cuello
    for grosor, color in ((26, LINEA), (14, (126, 176, 66))):
        cv2.polylines(m, [(tallo * 16).astype(np.int32)], False, (*color, 255), grosor, cv2.LINE_AA, 4)
    for lado, largo, sube in ((-1, 170, 62), (1, 190, 84)):
        punta = cuello + [lado * largo, -sube]
        for ancho, color in ((78, LINEA), (62, (138, 192, 74))):
            borde = (78 - ancho) / 2
            a, b = cuello + [lado * borde, -borde * .3], punta - [lado * borde * 1.6, -borde * .6]
            normal = np.array([-(b - a)[1], (b - a)[0]]) / np.linalg.norm(b - a) * ancho
            curva = [(1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * (a + s * normal) + 3 * (1 - t) * t * t * (a + (b - a) * .75 + s * normal * .7) + t ** 3 * b
                     for s in (1, -1)]
            cv2.fillPoly(m, [(np.vstack([curva[0], curva[1][::-1]]) * 16).astype(np.int32)], (*color, 255), cv2.LINE_AA, 4)
        nervio = cuello + (punta - cuello) * np.array([[.12], [.78]])
        cv2.polylines(m, [(nervio * 16).astype(np.int32)], False, (92, 146, 56, 255), 6, cv2.LINE_AA, 4)
    entera = Image.fromarray(m, 'RGBA')
    return entera.crop(entera.getbbox())


def principal(sitio: str, arte: str) -> None:
    img, jardin = os.path.join(sitio, 'img'), os.path.join(sitio, 'img', 'jardin')
    os.makedirs(jardin, exist_ok=True)
    fondo = claro(Image.open(os.path.join(img, 'interiores', 'int-isla-fuente-de-los-deseos-1920.webp')))
    fondo.resize((1600, 900), Image.LANCZOS).save(os.path.join(jardin, 'claro.webp'), quality=84, method=6)
    # en celular la escena es cuadrada: el centro del claro, donde van las piezas
    fondo.crop((420, 0, 1500, 1080)).resize((900, 900), Image.LANCZOS).save(os.path.join(jardin, 'claro-celular.webp'), quality=82, method=6)
    vacia = maceta(Image.open(os.path.join(arte, 'nuevo', 'Naranjo en maceta.png')))
    en_flor = Image.open(os.path.join(img, 'objetos', 'arte', 'n282_maceta_de_flores.webp')).convert('RGBA')
    for nombre, dibujo in (('maceta', vacia), ('brote', con_brote(vacia)), ('flor', en_flor)):
        dibujo.thumbnail((240, 280), Image.LANCZOS)
        dibujo.save(os.path.join(jardin, nombre + '.webp'), quality=88, method=6)


if __name__ == '__main__':
    principal(*sys.argv[1:])
