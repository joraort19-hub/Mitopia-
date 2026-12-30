"""De un dibujo de JROV sobre papel crema a su original con transparencia, listo para «aplica.py».

    <python con estudio/requirements.txt> herramientas/ilustrador/recorta.py --jrov <su carpeta> --arte <carpeta de originales> [nombre…]

``datos/de-jrov.json`` dice de qué archivo suyo sale cada original y, si hace falta, con qué ayuda se recorta. Lo que él ya mandó con
transparencia se queda como está. El papel se quita en tres partes:

1. Lo suave que llega al papel sin cruzar una línea (resplandores, sombras, vapor) queda translúcido: con el menor velo de color que,
   puesto sobre el papel, da lo mismo que él pintó.
2. Los huecos que encierra el dibujo (un asa, los rayos de una rueda) se abren si son del color exacto del papel.
3. Lo demás es macizo. En su orilla, de tres pixeles, se separa el color del dibujo y el del papel para que no quede halo claro.
"""
import argparse
import json
import os
from concurrent.futures import ProcessPoolExecutor

import cv2
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
PAPEL = 5                # hasta qué distancia del color del papel sigue siendo papel (el grano mide 2)
LINEA = 5                # cuánto cambia el color de un pixel al siguiente cuando ahí hay una línea
CORTE = 4                # las líneas de trazo cortado se unen si el corte mide menos del doble de esto
CORTE_ANCHO = 14         # lo mismo en lo que se avisa que es macizo: la crema batida casi no tiene línea
VELO = .022              # el velo más tenue que se guarda: menos es grano del papel
HUECO = 160              # el hueco más chico que se abre, en pixeles
CASI = 14                # hasta aquí un hueco puede apartarse del papel en un pixel suelto…
IGUAL = 2.8              # …pero en promedio tiene que ser casi idéntico: el blanco de un dibujo nunca lo es, porque el papel es crema
TENIDO = 13              # lo mismo donde se avisa que un resplandor tiñó el papel del hueco
SOMBRA = 70              # lo más oscura que llega a ser una sombra en el piso
MOTA = 24                # una mancha suelta más chica que esto es basura del JPEG
ORILLA = 3               # ancho de la orilla donde se mezclan dibujo y papel
MACIZO = 200             # desde qué opacidad un pixel es dibujo y no resplandor
RAYOS = 14               # cuántos rayos lleva un cielo
CRUZ, CUADRO = cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3)), np.ones((3, 3), np.uint8)


def papel_de(dibujo: np.ndarray) -> np.ndarray:
    """El color del papel en cada pixel: se ajusta con los que son papel seguro, porque algunos se oscurecen hacia las orillas."""
    marco = np.concatenate([dibujo[:12].reshape(-1, 3), dibujo[-12:].reshape(-1, 3), dibujo[:, :12].reshape(-1, 3), dibujo[:, -12:].reshape(-1, 3)])
    chico = cv2.resize(dibujo, (256, 256), interpolation=cv2.INTER_AREA)
    y, x = np.mgrid[-1:1:256j, -1:1:256j]
    base = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1)
    claro = np.abs(chico - np.median(marco, 0)).max(-1) < 9
    pesos, *_ = np.linalg.lstsq(base[claro], chico[claro], rcond=None)
    return cv2.resize((base @ pesos).astype(np.float32), dibujo.shape[1::-1], interpolation=cv2.INTER_LINEAR)


def _del_marco(mascara: np.ndarray) -> np.ndarray:
    """La parte de la máscara que llega al borde de la lámina."""
    _, zonas = cv2.connectedComponents(mascara.astype(np.uint8), connectivity=4)
    tocan = np.unique(np.concatenate([zonas[0], zonas[-1], zonas[:, 0], zonas[:, -1]]))
    return np.isin(zonas, tocan[tocan > 0])


def _mas_cercano(valores: np.ndarray, donde: np.ndarray) -> np.ndarray:
    """Para cada pixel, el valor del pixel más cercano que cumple ``donde``."""
    _, etiquetas = cv2.distanceTransformWithLabels((~donde).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    tabla = np.zeros((etiquetas.max() + 1, valores.shape[-1]), np.float32)
    tabla[etiquetas[donde]] = valores[donde]
    return tabla[etiquetas]


def _donde(zonas, tamano: tuple[int, int]) -> np.ndarray:
    """Las zonas como máscara. Cada una es un rectángulo (x, y, ancho, alto) o una silueta (una lista de puntos), en milésimas de la lámina."""
    mascara, (alto, ancho) = np.zeros(tamano, np.uint8), tamano
    for zona in zonas:
        if not hasattr(zona[0], '__len__'):
            x, y, w, h = zona
            zona = (x, y), (x + w, y), (x + w, y + h), (x, y + h)
        cv2.fillPoly(mascara, [np.int32(np.round(np.float32(zona) * (ancho, alto) / 1000))], 1)
    return mascara > 0


def _abierto(lejos: np.ndarray, linea: np.ndarray, corte: int = CORTE) -> np.ndarray:
    """El papel y lo suave que llega a él. Se camina desde el marco con las líneas engrosadas, para no colarse por un trazo cortado."""
    gruesa = cv2.dilate(linea.astype(np.uint8), CRUZ, iterations=corte) > 0
    abierto = _del_marco((lejos < PAPEL) & ~linea & (corte <= CORTE) | ~gruesa).astype(np.uint8)
    libre = ((lejos < PAPEL) | ~linea).astype(np.uint8)
    for _ in range(corte + 1):
        abierto = cv2.dilate(abierto, CRUZ) & libre
    return abierto > 0


def _huecos(diferencia: np.ndarray, cerrado: np.ndarray, igual: float) -> np.ndarray:
    """Las zonas encerradas que son papel: lisas y de su color exacto."""
    cuantas, zonas, medidas, _ = cv2.connectedComponentsWithStats(cerrado.astype(np.uint8), connectivity=4)
    area = medidas[:, cv2.CC_STAT_AREA]
    promedio = np.stack([np.bincount(zonas.ravel(), canal.ravel(), cuantas) for canal in cv2.split(diferencia)], -1) / area[:, None]
    son = (area >= HUECO) & (np.abs(promedio).max(-1) < igual)
    son[0] = False
    return cv2.dilate(son[zonas].astype(np.uint8), CRUZ) > 0


def _con_orilla(dibujo: np.ndarray, abierto: np.ndarray, velo: np.ndarray, tinta: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Junta lo abierto con lo macizo. En la orilla cada pixel es parte dibujo y parte lo de atrás: aquí se separan."""
    cerrado = ~abierto
    hondo = cv2.erode(cerrado.astype(np.uint8), CUADRO, iterations=ORILLA) > 0
    orilla = cerrado & (cv2.dilate(abierto.astype(np.uint8), CUADRO, iterations=ORILLA) > 0)
    fuera = cv2.erode(abierto.astype(np.uint8), CUADRO) > 0
    dentro, vecino = _mas_cercano(dibujo, hondo), _mas_cercano(np.dstack([dibujo, tinta, velo]), fuera)
    atras, su_tinta, su_velo = vecino[..., :3], vecino[..., 3:6], vecino[..., 6]
    rumbo = dentro - atras
    parte = np.clip(((dibujo - atras) * rumbo).sum(-1) / np.maximum((rumbo ** 2).sum(-1), 25), 0, 1)
    alfa = np.where(orilla, parte + (1 - parte) * su_velo, np.where(cerrado, 1, velo))
    mezcla = (parte[..., None] * dentro + ((1 - parte) * su_velo)[..., None] * su_tinta) / np.maximum(alfa, .004)[..., None]
    return alfa, np.where(orilla[..., None], mezcla, np.where(cerrado[..., None], dibujo, tinta))


def recorta(dibujo: np.ndarray, igual: float = IGUAL, tapa=(), abre=(), macizo=(), suelo=()) -> np.ndarray:
    """RGB de 0 a 255 sobre papel → RGBA. Casi todos salen bien sin ayuda; a los demás se les señala dónde, por zonas:

    ``igual``: qué tan parecido al papel es un hueco, en todo el dibujo (0 no abre ninguno). ``tapa``: aquí no se abre ningún hueco.
    ``abre``: aquí también son huecos los que tiñó un resplandor. ``macizo``: aquí nada es translúcido (crema, nieve, plumas blancas).
    ``suelo``: aquí la sombra que cae al piso es translúcida aunque tenga la orilla marcada.
    """
    dibujo = dibujo.astype(np.float32)
    papel = papel_de(dibujo)
    suave = cv2.GaussianBlur(dibujo, (0, 0), 1)
    diferencia = cv2.GaussianBlur(dibujo - papel, (0, 0), .8)
    lejos = np.abs(diferencia).max(-1)
    linea = np.hypot(cv2.Sobel(suave, cv2.CV_32F, 1, 0, scale=.125), cv2.Sobel(suave, cv2.CV_32F, 0, 1, scale=.125)).max(-1) > LINEA
    donde = {nombre: _donde(cajas, lejos.shape) for nombre, cajas in (('tapa', tapa), ('abre', abre), ('macizo', macizo), ('suelo', suelo))}

    abierto = _abierto(lejos, linea)
    if macizo:
        abierto &= ~donde['macizo'] | _abierto(lejos, linea, CORTE_ANCHO) & (lejos < 2 * PAPEL)
    if suelo:
        abierto |= _del_marco(abierto | donde['suelo'] & (lejos < SOMBRA))
    liso = (lejos < CASI) & ~linea & ~abierto
    agujeros = _huecos(diferencia, liso, igual)
    if abre:
        agujeros |= _huecos(diferencia, liso & donde['abre'], TENIDO)
    abierto |= agujeros & ~(donde['tapa'] | donde['macizo'])

    menor = np.minimum(dibujo, papel)
    velo = ((papel - menor) / papel).max(-1)
    velo = np.where(abierto, np.clip(velo - VELO * np.clip(2 - velo / VELO, 0, 1), 0, 1), 0).astype(np.float32)
    tinta = np.clip(papel - (papel - menor) / np.maximum(velo, .004)[..., None], 0, 255)
    alfa, color = _con_orilla(dibujo, abierto, velo, tinta)

    return np.clip(np.dstack([color, alfa * 255]) + .5, 0, 255).astype(np.uint8)


def escoge(dibujo: np.ndarray, parte=(), borra=(), sueltos: float = 0, sin_velo: bool = False) -> np.ndarray:
    """Con qué se queda el sitio de un RGBA. ``parte``: solo esas zonas. ``borra``: esas no. ``sueltos``: sin las partes separadas del
    dibujo más chicas que esa fracción de la más grande (chispas, confeti). ``sin_velo``: sin el resplandor de alrededor."""
    dibujo = dibujo.copy()
    if parte:
        dibujo[~_donde(parte, dibujo.shape[:2])] = 0
    dibujo[_donde(borra, dibujo.shape[:2])] = 0
    if sin_velo:
        dibujo[cv2.dilate((dibujo[..., 3] > MACIZO).astype(np.uint8), CUADRO) == 0] = 0
    cuantas, zonas, medidas, _ = cv2.connectedComponentsWithStats((dibujo[..., 3] > 5).astype(np.uint8), connectivity=8)
    area = medidas[:, cv2.CC_STAT_AREA]
    dibujo[(area < max(MOTA, sueltos * area[1:].max()))[zonas] | (dibujo[..., 3] == 0)] = 0
    return dibujo


def sobre_rayos(dibujo: np.ndarray, centro, claro, oscuro, proporcion: float) -> np.ndarray:
    """El dibujo, centrado y completo, sobre un cielo de rayos que salen de ``centro`` (fracciones del ancho y del alto).

    Es para un cartel que él mandó con el fondo transparente: ``claro`` es el color junto al centro y ``oscuro`` el de las orillas, en BGR.
    """
    x, y, ancho, alto = cv2.boundingRect(dibujo[..., 3])
    dibujo = dibujo[y:y + alto, x:x + ancho].astype(np.float32)
    lienzo = max(ancho, round(alto * proporcion)), max(alto, round(ancho / proporcion))
    a_un_lado, arriba = (lienzo[0] - ancho) // 2, (lienzo[1] - alto) // 2
    dibujo = cv2.copyMakeBorder(dibujo, arriba, lienzo[1] - alto - arriba, a_un_lado, lienzo[0] - ancho - a_un_lado, cv2.BORDER_CONSTANT)
    renglon, columna = np.mgrid[:lienzo[1], :lienzo[0]].astype(np.float32)
    al_lado, abajo = columna - centro[0] * lienzo[0], renglon - centro[1] * lienzo[1]
    rayo = np.clip(np.sin(np.arctan2(abajo, al_lado) * RAYOS) * 12, -1, 1) * .09
    cerca = np.clip(1 - np.hypot(al_lado, abajo) / (.62 * lienzo[1]), 0, 1) ** 1.2
    parte = np.clip(cerca + rayo * (.35 + cerca), 0, 1)[..., None]
    cielo = np.float32(oscuro) * (1 - parte) + np.float32(claro) * parte
    alfa = dibujo[..., 3:] / 255
    return np.clip(dibujo[..., :3] * alfa + cielo * (1 - alfa) + .5, 0, 255).astype(np.uint8)


def con_renglones(dibujo: np.ndarray, desde, veces: int) -> np.ndarray:
    """El papel con sus renglones parejos: la franja ``desde`` (x, y, ancho, alto, en milésimas) se repite hacia abajo."""
    alto, ancho = dibujo.shape[:2]
    x, y, w, h = np.round(np.float32(desde) * (ancho, alto, ancho, alto) / 1000).astype(int)
    dibujo[y + h:y + h * (veces + 1), x:x + w] = np.tile(dibujo[y:y + h, x:x + w], (veces, 1, 1))
    return dibujo


def hace(de: str, a: str, ayuda: dict) -> str:
    """Un original: del archivo de JROV a su PNG, con transparencia o, si lleva ``rayos``, sobre ellos."""
    rayos, renglones = ayuda.pop('rayos', None), ayuda.pop('renglones', None)
    del_sitio = {nombre: ayuda.pop(nombre) for nombre in ('parte', 'borra', 'sueltos', 'sin_velo') if nombre in ayuda}
    dibujo = cv2.imread(de, cv2.IMREAD_UNCHANGED)
    if renglones:
        dibujo = con_renglones(dibujo, **renglones)
    if dibujo.shape[2] == 3:
        dibujo = recorta(dibujo, **ayuda)
    os.makedirs(os.path.dirname(a), exist_ok=True)
    dibujo = escoge(dibujo, **del_sitio)
    cv2.imwrite(a, sobre_rayos(dibujo, **rayos) if rayos else dibujo)
    return a


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('nombres', nargs='*', help='originales por hacer (por omisión, todos)')
    argumentos.add_argument('--jrov', required=True, help='su carpeta')
    argumentos.add_argument('--arte', required=True, help='carpeta de los originales')
    opciones = argumentos.parse_args()
    with open(os.path.join(AQUI, 'datos', 'de-jrov.json'), encoding='utf-8') as archivo:
        suyos = json.load(archivo)
    with ProcessPoolExecutor() as taller:
        hechos = [taller.submit(hace, os.path.join(opciones.jrov, receta.pop('de')), os.path.join(opciones.arte, nombre), receta)
                  for nombre, receta in suyos.items() if not opciones.nombres or nombre in opciones.nombres]
        for hecho in hechos:
            print(hecho.result())


if __name__ == '__main__':
    main()
