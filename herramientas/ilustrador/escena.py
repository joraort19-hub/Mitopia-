"""Un lugar que JROV dibujó entero: de su lámina a la escena del sitio, sin el marco que traía alrededor.

    <python con estudio/requirements.txt> herramientas/ilustrador/escena.py --jrov <su carpeta> --modelos <carpeta> --arte <carpeta de originales> [nombre…]

``datos/escenas.json`` dice de qué archivo sale cada una y qué parte de la lámina es dibujo (``caja``: x, y, ancho y alto en pixeles). Se
amplía al ancho de las pantallas densas con el modelo que respeta la línea. ``pega`` le devuelve algo que
ese lugar ya tenía y que su historia nombra: ``pieza`` es un recorte de su dibujo anterior, y ``en``, el punto de la escena donde va.
"""
import argparse
import json
import os

import cv2
import numpy as np

from estudio.ampliar import al_doble

AQUI = os.path.dirname(os.path.abspath(__file__))
ANCHO = 2688


def en_grande(lamina: np.ndarray, caja, modelos: str) -> np.ndarray:
    x, y, ancho, alto = caja
    doble = al_doble(np.ascontiguousarray(lamina[y:y + alto, x:x + ancho]), modelos)
    return cv2.resize(doble, (ANCHO, round(ANCHO * alto / ancho)), interpolation=cv2.INTER_AREA)


def pega(escena: np.ndarray, pieza: np.ndarray, en) -> None:
    """La pieza, con su transparencia, encima de la escena."""
    (x, y), (alto, ancho) = en, pieza.shape[:2]
    aqui, opaca = escena[y:y + alto, x:x + ancho], pieza[..., 3:] / 255
    aqui[:] = np.clip(aqui * (1 - opaca) + pieza[..., :3] * opaca + .5, 0, 255)


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('nombres', nargs='*', help='escenas por hacer (por omisión, todas)')
    argumentos.add_argument('--jrov', required=True, help='su carpeta')
    argumentos.add_argument('--modelos', required=True, help='carpeta con los modelos que amplían (de dónde salen, en LEEME.md)')
    argumentos.add_argument('--arte', required=True, help='carpeta de los originales')
    opciones = argumentos.parse_args()
    with open(os.path.join(AQUI, 'datos', 'escenas.json'), encoding='utf-8') as archivo:
        escenas = json.load(archivo)
    for nombre in opciones.nombres or escenas:
        senas = escenas[nombre]
        escena = en_grande(cv2.imread(os.path.join(opciones.jrov, senas['de'])), senas['caja'], opciones.modelos)
        for parte in senas.get('pega', ()):
            pega(escena, cv2.imread(os.path.join(AQUI, 'recursos', parte['pieza']), cv2.IMREAD_UNCHANGED), parte['en'])
        cv2.imwrite(os.path.join(opciones.arte, nombre), escena)
        print('listo:', nombre)


if __name__ == '__main__':
    main()
