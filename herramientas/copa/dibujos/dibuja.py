"""Dibuja la Mesa Raíz, el tablero de los duelos: la única pieza de la Copa que sigue siendo provisional en SVG.

    python3 -I herramientas/copa/dibujos/dibuja.py

La escribe en recursos/img; como lleva grano de madera, `pinta.cjs` la pasa a webp. El emblema, las copas, la corona, el
banderín, la hoja, el reverso, el Estadio y las poses los pinta herramientas/ilustrador.
"""
import os
import random
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)

from trazos import MADERA_HONDA, TINTA, anillo, curva, degradado, documento, halo, hoja, n, rama  # noqa: E402

SALIDA = os.path.join(os.path.dirname(AQUI), 'recursos', 'img', 'mesa.svg')


def mesa():
    """La Mesa Raíz: una tabla cortada a lo largo del Gran Árbol. Se usa en nueve partes: esquinas fijas y centro que se estira."""
    ancho, alto = 1600, 900
    azar = random.Random(23)

    def orilla(margen, temblor, pasos=(18, 10)):
        """El borde de la tabla: un rectángulo de esquinas redondas, con el pulso de la corteza."""
        x0, y0, x1, y1, r = margen, margen, ancho - margen, alto - margen, 74
        puntos = []
        for i in range(pasos[0]):
            puntos.append((x0 + r + (x1 - x0 - 2 * r) * i / (pasos[0] - 1), y0))
        for i in range(pasos[1]):
            puntos.append((x1, y0 + r + (y1 - y0 - 2 * r) * i / (pasos[1] - 1)))
        for i in range(pasos[0]):
            puntos.append((x1 - r - (x1 - x0 - 2 * r) * i / (pasos[0] - 1), y1))
        for i in range(pasos[1]):
            puntos.append((x0, y1 - r - (y1 - y0 - 2 * r) * i / (pasos[1] - 1)))
        return [(x + azar.uniform(-temblor, temblor), y + azar.uniform(-temblor, temblor)) for x, y in puntos]

    raices = []
    for lado in (-1, 1):
        for abajo in (-1, 1):
            punto = lambda x, y: (ancho / 2 + lado * (ancho / 2 - x), alto / 2 + abajo * (alto / 2 - y))  # noqa: E731
            raices += [rama([punto(210, 66), punto(140, 34), punto(82, 44), punto(38, 86), punto(26, 132)], 46, 10, contorno=5),
                       rama([punto(66, 210), punto(30, 150), punto(42, 92), punto(88, 50), punto(140, 24)], 42, 9, contorno=5),
                       rama([punto(52, 238), punto(22, 216), punto(16, 182)], 22, 6, contorno=5)]
            for x, y, largo, giro in ((30, 128, 46, -20), (144, 26, 44, 62), (20, 182, 36, -40)):
                px, py = punto(x, y)
                raices.append(hoja(px, py, largo, (giro if abajo > 0 else giro) * -lado, borde=TINTA, grueso=3.5))
    corteza, albura, corazon = orilla(26, 7), orilla(50, 3), orilla(66, 3)
    vetas = []
    for i in range(1, 15):
        parte = i / 15
        rx, ry = (ancho / 2 - 74) * (1 - parte * .94), (alto / 2 - 74) * (1 - parte)
        vetas.append(f'<path d="{anillo(ancho / 2, alto / 2, rx * 1.04, ry * 1.02, azar, .018, 26)}" fill="none" stroke="#7d4c22" stroke-opacity="{n(.24 + .12 * (i % 3))}" stroke-width="{3 + (i % 3)}"/>')
    nudos = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="26" ry="13" fill="#8a5428" stroke="#6b3f1d" stroke-width="4"/><ellipse cx="{x}" cy="{y}" rx="12" ry="5" fill="#5d3617"/>'
                    for x, y in ((330, 300), (1240, 640)))
    cuerpo = (f'<path d="{curva(corteza, True)}" fill="url(#raiz)" stroke="{TINTA}" stroke-width="7"/>'
              f'<path d="{curva(albura, True)}" fill="#efcf97" stroke="{MADERA_HONDA}" stroke-width="5"/>'
              f'<g clip-path="url(#dentro)"><rect width="{ancho}" height="{alto}" fill="url(#tabla)"/>{"".join(vetas)}{nudos}'
              f'<rect width="{ancho}" height="{alto}" filter="url(#grano)" opacity=".5"/><rect width="{ancho}" height="{alto}" fill="url(#sombra)"/></g>'
              f'<path d="{curva(corazon, True)}" fill="none" stroke="#7a4a20" stroke-opacity=".7" stroke-width="4"/>' + ''.join(raices))
    definiciones = (degradado('tabla', [(0, '#d9a868'), (.5, '#c48d4e'), (1, '#a8713a')]) +
                    halo('sombra', [(.55, '#3b2416', 0), (1, '#3b2416', .42)], r=.72) +
                    f'<clipPath id="dentro"><path d="{curva(corazon, True)}"/></clipPath>'
                    '<filter id="grano" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".004 .16" numOctaves="4" seed="8"/>'
                    '<feColorMatrix values="0 0 0 0 .3  0 0 0 0 .17  0 0 0 0 .07  0 0 0 -1.5 1.05"/></filter>')
    return documento(ancho, alto, cuerpo, definiciones)


if __name__ == '__main__':
    with open(SALIDA, 'w', encoding='utf-8') as archivo:
        archivo.write(mesa())
