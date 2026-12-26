"""Piezas provisionales hechas por código, para lo que todavía no existe entre las ilustraciones de JROV.

No son arte de JROV ni pretenden serlo: son figuras planas y sencillas que ocupan el lugar de la pieza hasta que
llegue su dibujo (la ficha dice cuáles). Se pintan al cuádruple de tamaño y se reducen, para que el trazo salga suave.
"""
from __future__ import annotations

import math

from PIL import Image, ImageDraw

FINURA = 4  # veces más grande que se pinta antes de reducir
TINTA = (58, 66, 104, 255)
NIEVE = (246, 250, 255, 255)
SOMBRA_DE_NIEVE = (201, 216, 242, 255)


class Lienzo:
    """Lienzo transparente con medidas de 0 a 1 a lo alto; el ancho va en la misma unidad."""

    def __init__(self, ancho: float, alto: int):
        self.alto = alto
        self.escala = alto * FINURA
        self.imagen = Image.new('RGBA', (round(ancho * self.escala), self.escala), (255, 255, 255, 0))
        self.pluma = ImageDraw.Draw(self.imagen)
        self.trazo = max(2, round(0.012 * self.escala))

    def _px(self, puntos):
        return [(x * self.escala, y * self.escala) for x, y in puntos]

    def ovalo(self, cx, cy, rx, ry, relleno, contorno=TINTA):
        caja = self._px([(cx - rx, cy - ry), (cx + rx, cy + ry)])
        self.pluma.ellipse([*caja[0], *caja[1]], fill=relleno, outline=contorno, width=self.trazo if contorno else 0)

    def figura(self, puntos, relleno, contorno=TINTA):
        self.pluma.polygon(self._px(puntos), fill=relleno, outline=contorno, width=self.trazo if contorno else 0)

    def linea(self, puntos, color=TINTA, grosor=1.0):
        self.pluma.line(self._px(puntos), fill=color, width=round(self.trazo * grosor), joint='curve')

    def termina(self) -> Image.Image:
        return self.imagen.resize((self.imagen.width // FINURA, self.alto), Image.LANCZOS)


def muneco_de_nieve(alto: int) -> Image.Image:
    lienzo = Lienzo(0.78, alto)
    centro = 0.39
    for desde, hasta in (((0.30, 0.52), (0.08, 0.40)), ((0.48, 0.52), (0.71, 0.38))):   # brazos de rama
        lienzo.linea([desde, hasta], (122, 84, 58, 255), 1.6)
    for cy, radio in ((0.76, 0.225), (0.47, 0.165), (0.24, 0.125)):                      # cuerpo, pecho, cabeza
        lienzo.ovalo(centro, cy, radio, radio, NIEVE)
        lienzo.ovalo(centro + radio * 0.22, cy + radio * 0.3, radio * 0.6, radio * 0.52, SOMBRA_DE_NIEVE, None)
        lienzo.ovalo(centro - radio * 0.12, cy - radio * 0.08, radio * 0.72, radio * 0.7, NIEVE, None)
    lienzo.figura([(0.25, 0.325), (0.53, 0.325), (0.55, 0.385), (0.23, 0.385)], (88, 184, 168, 255))   # bufanda
    lienzo.figura([(0.47, 0.37), (0.56, 0.37), (0.60, 0.53), (0.50, 0.53)], (240, 138, 106, 255))
    lienzo.figura([(0.28, 0.135), (0.50, 0.135), (0.485, 0.02), (0.295, 0.02)], (77, 121, 186, 255))   # gorro
    lienzo.figura([(0.23, 0.118), (0.55, 0.118), (0.55, 0.158), (0.23, 0.158)], (240, 138, 106, 255))
    for cx in (0.345, 0.43):                                                             # ojos
        lienzo.ovalo(cx, 0.225, 0.016, 0.019, TINTA, None)
    lienzo.figura([(0.385, 0.243), (0.385, 0.297), (0.535, 0.275)], (255, 159, 67, 255), None)   # nariz
    for cy in (0.44, 0.50, 0.70):                                                        # botones
        lienzo.ovalo(centro, cy, 0.016, 0.016, TINTA, None)
    return lienzo.termina()


def roca_nevada(alto: int) -> Image.Image:
    lienzo = Lienzo(1.5, alto)
    piedra = [(0.06, 0.98), (0.12, 0.60), (0.34, 0.30), (0.62, 0.16), (0.98, 0.22), (1.30, 0.52), (1.44, 0.98)]
    lienzo.figura(piedra, (150, 162, 196, 255))
    lienzo.figura([(0.62, 0.16), (0.98, 0.22), (1.30, 0.52), (1.44, 0.98), (0.92, 0.98), (0.80, 0.52)], (120, 132, 172, 255), None)
    lienzo.linea([(0.62, 0.16), (0.80, 0.52), (0.92, 0.98)], grosor=0.8)
    lienzo.figura(piedra, None)                                                          # contorno encima
    nieve = [(0.28, 0.40), (0.34, 0.26), (0.62, 0.10), (1.00, 0.16), (1.18, 0.38), (1.02, 0.44), (0.88, 0.34), (0.72, 0.46), (0.56, 0.34), (0.42, 0.46)]
    lienzo.figura(nieve, NIEVE)
    return lienzo.termina()


def estrella(alto: int) -> Image.Image:
    lienzo = Lienzo(1.0, alto)

    def puntas(radio, radio_interior):
        angulos = (math.pi * (i / 5 - 0.5) for i in range(10))
        return [(0.5 + math.cos(a) * (radio if i % 2 == 0 else radio_interior), 0.53 + math.sin(a) * (radio if i % 2 == 0 else radio_interior))
                for i, a in enumerate(angulos)]

    lienzo.figura(puntas(0.47, 0.22), (255, 196, 54, 255), (176, 108, 20, 255))
    lienzo.figura(puntas(0.31, 0.15), (255, 226, 122, 255), None)
    lienzo.ovalo(0.41, 0.40, 0.05, 0.035, (255, 250, 220, 255), None)
    return lienzo.termina()


DIBUJOS = {'muneco-de-nieve': muneco_de_nieve, 'roca-nevada': roca_nevada, 'estrella': estrella}
