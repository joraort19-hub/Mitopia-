"""Guarda en recursos/mapas/ lo que un retoque cambió de un mapa, y nada más. Se corre una vez por retoque.

El retoque se pinta fuera del repositorio, sobre el mapa al doble. Aquí se compara con el mapa de antes y queda solo el pedazo que
cambió, con transparencia en lo demás. El paso «mapas» lo pega en el mapa del sitio y vuelve a sacar sus tamaños.

El mapa del Centro tiene además su versión de noche. Su parche sale del de día: se aprende, con los puntos de alrededor, qué color
de noche le toca a cada color de día.

Uso:  python3 saca-parches.py <parche> <mapa al doble de antes> <mapa retocado> [--noche <mapa de noche al doble>]
"""
import argparse
import json
import os

import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
PARCHES = os.path.join(AQUI, 'recursos', 'mapas')
ALREDEDOR = 260                       # hasta dónde se mira para aprender el color de la noche, en puntos del mapa al doble


def lo_que_cambio(antes: np.ndarray, despues: np.ndarray) -> np.ndarray:
    return (np.abs(antes.astype(int) - despues.astype(int)).sum(axis=2) > 0)


def _terminos(color: np.ndarray) -> np.ndarray:
    """Los colores de día con sus productos: la noche no es solo más oscura, también cambia de tono."""
    rojo, verde, azul = (color[..., canal] / 255 for canal in range(3))
    return np.stack([np.ones_like(rojo), rojo, verde, azul, rojo * rojo, verde * verde, azul * azul,
                     rojo * verde, verde * azul, rojo * azul], axis=-1)


def de_noche(dia_antes: np.ndarray, dia_despues: np.ndarray, noche: np.ndarray, cambio: np.ndarray) -> np.ndarray:
    """El retoque con los colores de la noche."""
    filas, columnas = np.where(cambio)
    zona = np.zeros_like(cambio)
    zona[max(0, filas.min() - ALREDEDOR):filas.max() + ALREDEDOR, max(0, columnas.min() - ALREDEDOR):columnas.max() + ALREDEDOR] = True
    ensena = zona & ~cambio & (noche.max(axis=2) < 170)            # los letreros y las luces no enseñan: brillan igual de noche
    terminos, colores = _terminos(dia_antes[ensena].astype(float)), noche[ensena].astype(float)
    for _ in range(3):                                             # se repite sin los puntos que no siguen la regla (faroles, brillos)
        pesos, *_ = np.linalg.lstsq(terminos, colores, rcond=None)
        error = np.abs(terminos @ pesos - colores).max(axis=1)
        sigue = error < np.percentile(error, 95)
        terminos, colores = terminos[sigue], colores[sigue]
    pintada = noche.copy()
    pintada[cambio] = np.clip(_terminos(dia_despues[cambio].astype(float)) @ pesos, 0, 255).round().astype(np.uint8)
    return pintada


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
    argumentos.add_argument('--noche')
    opciones = argumentos.parse_args()
    antes, despues = (np.asarray(Image.open(ruta).convert('RGB')) for ruta in (opciones.antes, opciones.despues))
    cambio = lo_que_cambio(antes, despues)
    print(json.dumps({'parche': opciones.parche, 'esquina': guarda(opciones.parche, despues, cambio)}))
    if opciones.noche:
        noche = np.asarray(Image.open(opciones.noche).convert('RGB'))
        nombre = opciones.parche + '-de-noche'
        print(json.dumps({'parche': nombre, 'esquina': guarda(nombre, de_noche(antes, despues, noche, cambio), cambio)}))


if __name__ == '__main__':
    main()
