#!/usr/bin/env python3
"""Mide en cada especie los puntos que necesita el títere de los juegos 3D y los escribe en src/datos/anclas.json.

Por especie:
  cabeza  centro y radio de la cabeza            (del motor de dibujo: tabla N22 de motor/arte.html)
  cuello  punto donde la cabeza se une al cuerpo (N22)
  pies    punto de apoyo                         (N22)
  marco   dónde queda la ilustración dentro del retrato que manda el portal (N22 y la vista del retrato)
  ojos    por cada ojo: centro, radios y un punto de piel junto a él (medidos en img/especies/<id>-ojos.webp)

Todo va en fracciones de la ilustración (0 a 1; «v» crece hacia abajo), así sirve a cualquier resolución.
Especie nueva: basta con que tenga su ilustración y su capa de ojos; volver a correr este guion.

    python3 -I anclas.py [--sitio <raíz del sitio>]
"""
import argparse
import json
import pathlib
from collections import deque

import numpy as np
from PIL import Image

AQUI = pathlib.Path(__file__).resolve().parent
SALIDA = AQUI.parent / 'src' / 'datos' / 'anclas.json'

# Vista del retrato que dibuja el motor (viewBox="-30 -40 260 250" en motor/arte.html).
RETRATO = {'x': -30, 'y': -40, 'ancho': 260, 'alto': 250}
# La cabeza ocupa un cuadro de 1.24 veces su medida, centrado en su punto (misma regla que herramientas/atuendos).
CABEZA_A_RADIO = 0.62
ALTO_DE_MEDIDA = 256       # las capas de ojos se miden reducidas: sobra precisión y es rápido
AREA_MINIMA_DE_OJO = 12    # en píxeles de la imagen reducida; lo menor es ruido del recorte
OJOS_MAXIMOS = 2


def lee_n22(sitio: pathlib.Path) -> dict:
    """La tabla de anclas del motor de dibujo, tal como está publicada."""
    fuente = (sitio / 'motor' / 'arte.html').read_text(encoding='utf-8')
    inicio = fuente.index('var N22=') + len('var N22=')
    return json.JSONDecoder().raw_decode(fuente[inicio:])[0]


def manchas(mascara: np.ndarray) -> list[np.ndarray]:
    """Grupos de píxeles encendidos que se tocan entre sí (cada ojo es una mancha)."""
    pendiente = mascara.copy()
    alto, ancho = pendiente.shape
    grupos = []
    for fila, columna in zip(*np.nonzero(pendiente)):
        if not pendiente[fila, columna]:
            continue
        cola, puntos = deque([(fila, columna)]), []
        pendiente[fila, columna] = False
        while cola:
            y, x = cola.popleft()
            puntos.append((y, x))
            for vy, vx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= vy < alto and 0 <= vx < ancho and pendiente[vy, vx]:
                    pendiente[vy, vx] = False
                    cola.append((vy, vx))
        grupos.append(np.array(puntos))
    return grupos


def punto_de_piel(imagen: np.ndarray, cx: float, cy: float, rx: float, ry: float) -> tuple[float, float]:
    """El punto del contorno del ojo cuyo color más se parece al color típico de ese contorno: ahí hay piel."""
    alto, ancho, _ = imagen.shape
    candidatos = []
    for angulo in np.linspace(0, 2 * np.pi, 24, endpoint=False):
        x, y = cx + np.cos(angulo) * rx * 1.7, cy + np.sin(angulo) * ry * 1.7
        if 0 <= x < ancho and 0 <= y < alto and imagen[int(y), int(x), 3] > 200:
            candidatos.append((x, y, imagen[int(y), int(x), :3].astype(float)))
    if not candidatos:
        return cx, cy - ry * 1.7
    tipico = np.median(np.array([color for _, _, color in candidatos]), axis=0)
    x, y, _ = min(candidatos, key=lambda c: float(np.abs(c[2] - tipico).sum()))
    return x, y


def mide_ojos(carpeta: pathlib.Path, especie: str) -> list[list[float]]:
    capa = Image.open(carpeta / f'{especie}-ojos.webp').convert('RGBA')
    base = Image.open(carpeta / f'{especie}.webp').convert('RGBA')
    ancho = round(capa.width * ALTO_DE_MEDIDA / capa.height)
    tam = (ancho, ALTO_DE_MEDIDA)
    alfa = np.asarray(capa.resize(tam, Image.LANCZOS))[:, :, 3] > 128
    piel = np.asarray(base.resize(tam, Image.LANCZOS))
    grupos = sorted((g for g in manchas(alfa) if len(g) >= AREA_MINIMA_DE_OJO), key=len, reverse=True)[:OJOS_MAXIMOS]
    ojos = []
    for grupo in sorted(grupos, key=lambda g: g[:, 1].mean()):
        y0, x0 = grupo.min(axis=0)
        y1, x1 = grupo.max(axis=0) + 1
        cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
        px, py = punto_de_piel(piel, cx, cy, rx, ry)
        ojos.append([round(valor, 4) for valor in (cx / ancho, cy / ALTO_DE_MEDIDA, rx / ancho, ry / ALTO_DE_MEDIDA, px / ancho, py / ALTO_DE_MEDIDA)])
    return ojos


def anclas_de(especie: str, n22: dict | None, ojos: list[list[float]]) -> dict:
    if n22:
        x0, y0, ancho, alto = n22['i']
        u = lambda x: round((x - x0) / ancho, 4)
        v = lambda y: round((y - y0) / alto, 4)
        cabeza = [u(n22['h'][0]), v(n22['h'][1]), round(n22['h'][2] * CABEZA_A_RADIO / alto, 4)]
        cuello = [u(n22['n'][0]), v(n22['n'][1])]
        pies = [u(n22['p'][0]), v(n22['p'][1])]
        marco = [round((x0 - RETRATO['x']) / RETRATO['ancho'], 4), round((y0 - RETRATO['y']) / RETRATO['alto'], 4),
                 round(ancho / RETRATO['ancho'], 4), round(alto / RETRATO['alto'], 4)]
    else:
        # Sin medidas del motor: la cabeza se estima alrededor de los ojos.
        cx = sum(o[0] for o in ojos) / len(ojos) if ojos else 0.5
        cy = sum(o[1] for o in ojos) / len(ojos) if ojos else 0.3
        cabeza, cuello, pies, marco = [round(cx, 4), round(cy, 4), 0.26], [round(cx, 4), round(cy + 0.2, 4)], [0.5, 0.95], None
    return {'cabeza': cabeza, 'cuello': cuello, 'pies': pies, 'marco': marco, 'ojos': ojos}


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('--sitio', type=pathlib.Path, default=AQUI.parents[2], help='raíz del sitio (por omisión, la de este repositorio)')
    sitio = argumentos.parse_args().sitio
    carpeta = sitio / 'img' / 'especies'
    n22 = lee_n22(sitio)
    especies = sorted(p.name[:-len('-ojos.webp')] for p in carpeta.glob('*-ojos.webp') if (carpeta / (p.name[:-len('-ojos.webp')] + '.webp')).exists())
    anclas = {especie: anclas_de(especie, n22.get(especie), mide_ojos(carpeta, especie)) for especie in especies}
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(json.dumps(anclas, ensure_ascii=False, separators=(',', ':'), sort_keys=True) + '\n', encoding='utf-8')
    sin_medidas = [e for e in especies if e not in n22]
    print(f'{len(anclas)} especies en {SALIDA.relative_to(AQUI.parent)}; sin medidas del motor: {sin_medidas or "ninguna"}')
    for especie, dato in anclas.items():
        if len(dato['ojos']) == 0:
            print('  sin ojos medidos:', especie)


if __name__ == '__main__':
    main()
