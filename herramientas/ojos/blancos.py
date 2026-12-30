"""Devuelve lo blanco que el recorte dejó hueco en los dibujos de JROV: sobre un fondo de color se veía el fondo a través del ojo.

    <python con ilustrador/estudio/requirements.txt> herramientas/ojos/blancos.py

El recorte se llevó lo que era casi del color del papel. En siete especies fue el blanco de un ojo: vuelve al dibujo grande, a su capa
de ojos (`-ojos`, la que se queda sin teñir con los pinceles) y a cada cuadro de sus dos tiras. En los pinceles de disfraz fueron ojos,
huesos, plumas y bastones; `huecos.json` dice dónde. Lo que ya está lleno no se toca.
"""
import json
import os

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(AQUI, '..', '..', 'img')
# en el dibujo de 1024 puntos: dónde cae el hueco y el óvalo del ojo entero (centro y radios)
HUECOS = {
    'aeris': ((553, 321), (523, 309, 55, 60)),
    'flamas': ((533, 348), (512, 340, 43, 48)),
    'jabato': ((624, 365), (599, 363, 53, 56)),
    'mono': ((575, 376), (537, 358, 65, 65)),
    'peco': ((807, 237), (782, 229, 49, 51)),
    'pip': ((563, 330), (538, 325, 50, 49)),
    'rulito': ((492, 383), (462, 369, 48, 46)),
}
CERCA = {'especies': .07, 'pintados': .008}             # qué tan lejos puede quedar del punto, en partes del alto
BRILLO = (243, 250, 253)
CALIDAD = {'especies': 92, 'criaturas': 86}


def _caja(alfa):
    y, x = np.where(alfa > 128)
    return np.array([x.min(), y.min()]), np.array([x.max() + 1, y.max() + 1])


def _hueco(alfa, punto, menor=2e-5, cerca=CERCA['especies']):
    """La mancha transparente encerrada más cerca de `punto`, o nada."""
    n, zonas, datos, centros = cv2.connectedComponentsWithStats((alfa < 200).astype(np.uint8), connectivity=4)
    suelo = alfa.size * menor
    lejos = {k: np.hypot(*(centros[k] - punto)) for k in range(1, n) if datos[k, 4] > suelo and datos[k, 0] > 0 and datos[k, 1] > 0}
    k = min(lejos, key=lejos.get, default=None)
    return zonas == k if k and lejos[k] < alfa.shape[0] * cerca else None


def _llena(dibujo, hueco, blanco):
    """El blanco va por debajo de lo ya pintado, para no tocar el iris ni la línea."""
    zona = cv2.dilate(hueco.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    a = dibujo[..., 3:].astype(np.float32) / 255
    blanco = np.broadcast_to(blanco, dibujo[..., :3].shape)
    lleno = dibujo[..., :3] * a + blanco * (1 - a)
    dibujo[zona, :3] = np.clip(lleno[zona] + .5, 0, 255).astype(np.uint8)
    dibujo[zona, 3] = 255


def _ojo(ojos, dibujo, hueco, ovalo):
    """En la capa de ojos, el ojo completo: un ojo es convexo, así que basta envolver el óvalo y el hueco."""
    x, y, rx, ry = ovalo
    vieja, forma = np.zeros(hueco.shape, np.uint8), cv2.dilate(hueco.astype(np.uint8), np.ones((5, 5), np.uint8))
    cv2.ellipse(vieja, (x, y), (rx * 2, int(ry * 1.5)), 0, 0, 360, 1, -1)
    cv2.ellipse(forma, (x, y), (rx, ry), 0, 0, 360, 1, -1)
    envuelto = cv2.fillConvexPoly(np.zeros_like(forma), cv2.convexHull(np.argwhere(forma)[:, ::-1].astype(np.int32)), 255)
    ojos[vieja > 0] = 0
    ojos[envuelto > 0] = dibujo[envuelto > 0]
    ojos[..., 3] = np.where(vieja > 0, cv2.GaussianBlur(envuelto, (0, 0), .8), ojos[..., 3])


def _blanco(dibujo, hueco):
    """El color del blanco que quedó en la orilla."""
    orilla = (cv2.dilate(hueco.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0) & (dibujo[..., 3] > 60)
    color = dibujo[..., :3][orilla].astype(np.float32)
    claros = color[color.min(1) > np.percentile(color.min(1), 80)]
    return np.median(claros, 0)


def _claro_de_cerca(dibujo, alcance=11):
    """Para cada punto, el color de lo claro que tiene alrededor: así un bastón o una pluma siguen con su propio blanco."""
    color = dibujo[..., :3].astype(np.float32)
    claro = ((dibujo[..., 3] > 215) & (color.min(2) > 145) & (np.ptp(color, 2) < 75)).astype(np.float32)[..., None]
    suma, peso = (cv2.GaussianBlur(capa, (0, 0), alcance) for capa in (color * claro, claro))
    poco = 1e-3             # sin nada claro cerca (el brillo de una pupila), blanco cálido
    return (suma + poco * np.float32(BRILLO)) / (peso.reshape(*color.shape[:2], 1) + poco)


def _guarda(archivo, dibujo, calidad):
    cv2.imwrite(archivo, dibujo, [cv2.IMWRITE_WEBP_QUALITY, calidad])


def _especies() -> None:
    for especie, (punto, ovalo) in HUECOS.items():
        archivo = os.path.join(IMG, 'especies', especie + '.webp')
        grande = cv2.imread(archivo, cv2.IMREAD_UNCHANGED)
        esquina, fin = _caja(grande[..., 3])
        parte = (np.array(punto) - esquina) / (fin - esquina)
        hueco = _hueco(grande[..., 3], punto)
        if hueco is None:
            print('ya estaba lleno:', especie)
            continue
        blanco = _blanco(grande, hueco)
        _llena(grande, hueco, blanco)
        _guarda(archivo, grande, CALIDAD['especies'])
        ojos = cv2.imread(os.path.join(IMG, 'especies', especie + '-ojos.webp'), cv2.IMREAD_UNCHANGED)
        _ojo(ojos, grande, hueco, ovalo)
        _guarda(os.path.join(IMG, 'especies', especie + '-ojos.webp'), ojos, CALIDAD['especies'])
        cuadros = 0
        for tira in 'bm':
            archivo = os.path.join(IMG, 'criaturas', f'{tira}-{especie}.webp')
            hoja = cv2.imread(archivo, cv2.IMREAD_UNCHANGED)
            lado = hoja.shape[0]
            for x in range(0, hoja.shape[1], lado):
                cuadro = hoja[:, x:x + lado]
                esquina, fin = _caja(cuadro[..., 3])
                hueco = _hueco(cuadro[..., 3], esquina + parte * (fin - esquina))
                if hueco is not None:
                    _llena(cuadro, hueco, blanco)
                    cuadros += 1
            _guarda(archivo, hoja, CALIDAD['criaturas'])
        print(especie, 'blanco', blanco[::-1].astype(int).tolist(), 'cuadros', cuadros)


def _pintados() -> None:
    """Lo que falta es del color claro que lo rodea."""
    with open(os.path.join(AQUI, 'huecos.json'), encoding='utf-8') as datos:
        huecos = {nombre: puntos for nombre, puntos in json.load(datos).items() if nombre != '_'}
    for nombre, puntos in huecos.items():
        archivo = os.path.join(IMG, 'especies', 'pintados', nombre + '.webp')
        dibujo = cv2.imread(archivo, cv2.IMREAD_UNCHANGED)
        zonas = [z for z in (_hueco(dibujo[..., 3], punto, 1e-5, CERCA['pintados']) for punto in puntos) if z is not None]
        if not zonas:
            continue
        _llena(dibujo, np.any(zonas, 0), _claro_de_cerca(dibujo))
        _guarda(archivo, dibujo, CALIDAD['especies'])
        print(nombre, len(zonas))


def main() -> None:
    _especies()
    _pintados()


if __name__ == '__main__':
    main()
