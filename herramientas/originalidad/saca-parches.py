"""Guarda en recursos/mapas/ lo que un retoque cambió de un mapa, y nada más. Se corre una vez por retoque.

El retoque se pinta fuera del repositorio, sobre el mapa al doble. Aquí se compara con el mapa de antes y queda solo el pedazo que
cambió, con transparencia en lo demás. El paso «mapas» lo pega en el mapa del sitio y vuelve a sacar sus tamaños.

Uso:  python3 saca-parches.py <parche> <mapa al doble de antes> <mapa retocado> [--sobre <el retoque anterior>]

Con «--sobre» entra también lo que cambió el retoque anterior, aunque ahora haya vuelto a quedar como antes: el sitio ya lo tiene pintado.
"""
import argparse
import json
import os

import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
PARCHES = os.path.join(AQUI, 'recursos', 'mapas')


def abre(ruta: str) -> np.ndarray:
    with Image.open(ruta) as imagen:
        return np.asarray(imagen.convert('RGB'))


def lo_que_cambio(antes: np.ndarray, despues: np.ndarray) -> np.ndarray:
    return (np.abs(antes.astype(int) - despues.astype(int)).sum(axis=2) > 0)


def guarda(nombre: str, mapa: np.ndarray, cambio: np.ndarray) -> tuple[int, int]:
    """El pedazo que cambió, sin pérdida. Devuelve su esquina."""
    filas, columnas = np.where(cambio)
    izquierda, arriba, derecha, abajo = int(columnas.min()), int(filas.min()), int(columnas.max()) + 1, int(filas.max()) + 1
    puntos = np.dstack([mapa, cambio.astype(np.uint8) * 255])[arriba:abajo, izquierda:derecha]
    puntos[puntos[..., 3] == 0] = 0
    os.makedirs(PARCHES, exist_ok=True)
    Image.fromarray(puntos, 'RGBA').save(os.path.join(PARCHES, nombre + '.webp'), lossless=True, method=6)
    return izquierda, arriba


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('parche')
    argumentos.add_argument('antes')
    argumentos.add_argument('despues')
    argumentos.add_argument('--sobre', help='el mapa como lo dejó el retoque anterior')
    opciones = argumentos.parse_args()
    antes, despues = abre(opciones.antes), abre(opciones.despues)
    cambio = lo_que_cambio(antes, despues)
    if opciones.sobre:
        cambio |= lo_que_cambio(antes, abre(opciones.sobre))
    print(json.dumps({'parche': opciones.parche, 'esquina': guarda(opciones.parche, despues, cambio)}))


if __name__ == '__main__':
    main()
