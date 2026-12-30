"""Piezas del teatro de papel: de una figura con transparencia a un recorte con orilla de papel.

Toda pieza sale igual: ajustada a su figura, con una orilla blanca de papel recortado y sin bordes oscuros al verse de lejos.
"""
from __future__ import annotations

import math

from PIL import Image, ImageChops, ImageFilter

BLANCO = (255, 255, 255)
VUELTAS_DE_TIJERA = 40      # en cuántas direcciones crece la silueta: con menos, la orilla sale con esquinas


def ajusta_a_la_figura(pieza: Image.Image) -> Image.Image:
    """Quita el aire transparente de alrededor."""
    caja = pieza.getchannel('A').point(lambda valor: 255 if valor > 24 else 0).getbbox()
    return pieza.crop(caja) if caja else pieza


def _crece(silueta: Image.Image, grosor: int) -> Image.Image:
    """La silueta, más ancha por todos lados. Crece en redondo: la orilla da la vuelta a las puntas sin hacer escalones."""
    crecida = silueta
    for radio in (grosor / 2, grosor):
        for vuelta in range(VUELTAS_DE_TIJERA):
            angulo = 2 * math.pi * vuelta / VUELTAS_DE_TIJERA
            crecida = ImageChops.lighter(crecida, ImageChops.offset(silueta, round(radio * math.cos(angulo)), round(radio * math.sin(angulo))))
    return crecida


def con_orilla_de_papel(pieza: Image.Image, grosor: int) -> Image.Image:
    """Pone alrededor de la figura una orilla blanca de ``grosor`` pixeles, como papel recortado con tijera."""
    if grosor <= 0:
        return pieza
    lienzo = Image.new('RGBA', (pieza.width + 2 * grosor, pieza.height + 2 * grosor), BLANCO + (0,))
    lienzo.paste(pieza, (grosor, grosor))
    silueta = lienzo.getchannel('A').point(lambda valor: 255 if valor > 96 else 0)
    papel = Image.new('RGBA', lienzo.size, BLANCO + (255,))
    papel.putalpha(_crece(silueta, grosor).filter(ImageFilter.GaussianBlur(1.1)))
    papel.alpha_composite(lienzo)
    return papel


def sin_bordes_oscuros(pieza: Image.Image) -> Image.Image:
    """Pinta de blanco lo transparente: al achicarse la textura, la orilla no se mezcla con negro."""
    fondo = Image.new('RGBA', pieza.size, BLANCO + (0,))
    fondo.paste(pieza.convert('RGB'), mask=pieza.getchannel('A').point(lambda valor: 255 if valor > 0 else 0))
    fondo.putalpha(pieza.getchannel('A'))
    return fondo


def a_la_medida(pieza: Image.Image, alto: int) -> Image.Image:
    if pieza.height == alto:
        return pieza
    return pieza.resize((max(1, round(pieza.width * alto / pieza.height)), alto), Image.LANCZOS)


def termina_la_pieza(recortada: Image.Image, alto: int, orilla: float) -> Image.Image:
    """De una figura con transparencia a la pieza lista: a su medida, con orilla y sin bordes oscuros.

    ``orilla`` es el grosor de la orilla de papel como fracción del alto (0 la deja sin orilla).
    """
    grosor = round(alto * orilla)
    figura = a_la_medida(ajusta_a_la_figura(recortada.convert('RGBA')), alto - 2 * grosor)
    return sin_bordes_oscuros(con_orilla_de_papel(figura, grosor))
