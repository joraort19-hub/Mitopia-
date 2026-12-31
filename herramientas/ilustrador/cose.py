"""De las hojas de JROV a las piezas de sus temas, en ``img/temas/``.

    <python con estudio/requirements.txt> herramientas/ilustrador/cose.py --jrov <su carpeta> [--sitio <raíz>] [--solo cine cine/menu …]
    <python con estudio/requirements.txt> herramientas/ilustrador/cose.py --vistas <carpeta de vista.cjs>

Qué piezas son y de dónde sale cada una está en ``datos/temas/`` (ver ``temas.py``). Después se corre ``aplica.py temas``, que escribe
las hojas de estilo; ese paso no necesita sus dibujos. Lo segundo lleva al selector las capturas que saca ``vista.cjs``.
"""
import argparse
import os

import cv2
import numpy as np

import costuras
import temas
from recorta import escoge

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(temas.AQUI))
CALIDAD = 88
MINIMO = .05             # lo más corto que puede ser el tramo que se repite, en partes de su pieza
VISTAS = {'': 480, '-2x': 960}


def abre(ruta: str, pieza: dict) -> np.ndarray:
    dibujo = cv2.imread(ruta, cv2.IMREAD_UNCHANGED)
    if dibujo is None:
        raise SystemExit('No se pudo abrir %s' % ruta)
    if dibujo.shape[2] == 3:
        dibujo = cv2.cvtColor(dibujo, cv2.COLOR_BGR2BGRA)
    if 'caja' in pieza:
        x, y, ancho, alto = pieza['caja']
        dibujo = dibujo[y:y + alto, x:x + ancho]
    limpieza = {nombre: pieza[nombre] for nombre in ('sin_velo', 'sueltos') if nombre in pieza}
    if limpieza:
        dibujo = escoge(dibujo, **limpieza)
    return redondea(dibujo, *pieza['redondo']) if 'redondo' in pieza else dibujo


def redondea(dibujo: np.ndarray, izquierda: int, derecha: int) -> np.ndarray:
    """Lo que llena un medidor sale de adentro de su tubo: se le redondean las dos puntas."""
    alto, ancho = dibujo.shape[:2]
    fila, columna = np.mgrid[:alto, :ancho].astype(np.float32) + .5
    alfa = np.ones((alto, ancho), np.float32)
    for radio, distancia in ((izquierda, columna), (derecha, ancho - columna)):
        if radio:
            adentro, orilla = np.maximum(radio - distancia, 0), np.maximum(np.maximum(radio - fila, radio - (alto - fila)), 0)
            alfa *= np.clip(radio - np.hypot(adentro, orilla) + .5, 0, 1)
    redondo = dibujo.copy()
    redondo[..., 3] = np.round(redondo[..., 3] * alfa)
    return redondo


def achica(dibujo: np.ndarray, ancho: int, alto: int) -> np.ndarray:
    if dibujo.shape[1::-1] == (ancho, alto):
        return dibujo
    alfa = dibujo[..., 3:].astype(np.float32) / 255
    chico = cv2.resize(np.dstack([dibujo[..., :3] * alfa, alfa]), (ancho, alto), interpolation=cv2.INTER_AREA)
    return np.clip(np.dstack([chico[..., :3] / np.maximum(chico[..., 3:], 1e-4), chico[..., 3:] * 255]) + .5, 0, 255).astype(np.uint8)


def guarda(ruta: str, dibujo: np.ndarray, calidad: int) -> None:
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    if dibujo[..., 3].min() == 255:
        dibujo = dibujo[..., :3]
    cv2.imwrite(ruta, dibujo, [cv2.IMWRITE_WEBP_QUALITY, calidad])


def de_noche(dibujo: np.ndarray, ancho: int) -> np.ndarray:
    """Un fondo parado hasta llenar uno acostado: el dibujo, él mismo en espejo y otra vez él, que así empatan solos."""
    tira = np.concatenate([dibujo, dibujo[:, ::-1], dibujo], 1)
    alto = round(tira.shape[0] * ancho / tira.shape[1])
    return achica(tira, ancho, alto)


def cose(tema: str, de_que: str, nombre: str, pieza: dict, hojas: dict, carpeta: str, sitio: str) -> None:
    dibujo = abre(os.path.join(carpeta, hojas[pieza['hoja']]), pieza)
    calidad = pieza.get('calidad', CALIDAD)
    if de_que == 'fondos':
        if 'funde' in pieza:
            dibujo = costuras.sin_costura(dibujo, pieza['funde'])
        if 'espejo' in pieza:
            dibujo = de_noche(dibujo, pieza['espejo'])
        for archivo, alto in pieza['altos'].items():
            guarda(os.path.join(sitio, temas.direccion(tema, archivo)), achica(dibujo, round(dibujo.shape[1] * alto / dibujo.shape[0]), alto), calidad)
        return
    if de_que == 'bandas':
        dibujo = costuras.banda(dibujo, *pieza['puntas'], round(dibujo.shape[1] * MINIMO), pieza.get('liso', False))
    elif de_que == 'marcos':
        dibujo = costuras.marco(dibujo, pieza['cortes'], round(dibujo.shape[1] * MINIMO), pieza.get('relleno', False))
    escala = temas.escala(pieza)
    guarda(os.path.join(sitio, temas.direccion(tema, nombre)), achica(dibujo, *(max(1, round(medida * escala)) for medida in dibujo.shape[1::-1])), calidad)


def vistas(carpeta: str, sitio: str) -> None:
    """La miniatura de cada tema en el selector, en sus dos tamaños."""
    for tema in temas.temas():
        captura = os.path.join(carpeta, tema + '.png')
        if os.path.exists(captura):
            dibujo = abre(captura, {})
            for cola, ancho in VISTAS.items():
                guarda(os.path.join(sitio, 'img/pieles/vista-%s%s.webp' % (tema, cola)), achica(dibujo, ancho, ancho * 9 // 16), CALIDAD)
            print('vista: %s' % tema)


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    de_donde = argumentos.add_mutually_exclusive_group(required=True)
    de_donde.add_argument('--jrov', help='la carpeta con los dibujos de JROV')
    de_donde.add_argument('--vistas', help='la carpeta con las capturas de vista.cjs')
    argumentos.add_argument('--sitio', default=RAIZ_DEL_SITIO, help='raíz del sitio (por omisión, este repositorio)')
    argumentos.add_argument('--solo', nargs='*', default=[], help='temas, o piezas como cine/menu (por omisión, todo)')
    opciones = argumentos.parse_args()
    if opciones.vistas:
        vistas(opciones.vistas, opciones.sitio)
        return
    for tema, datos in temas.temas().items():
        for de_que in ('fondos', 'bandas', 'marcos', 'sueltos'):
            for nombre, pieza in datos[de_que].items():
                if not opciones.solo or tema in opciones.solo or '%s/%s' % (tema, nombre) in opciones.solo:
                    cose(tema, de_que, nombre, pieza, datos['hojas'], opciones.jrov, opciones.sitio)
        print('cose: %s' % datos['nombre'])


if __name__ == '__main__':
    main()
