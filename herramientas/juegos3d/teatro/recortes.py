"""Piezas del teatro de papel: de una ilustración a un recorte con orilla de papel.

Una pieza llega de dos maneras:
  · ya recortada (PNG con transparencia), que es como JROV entrega las suyas;
  · provisional, separada de una ilustración suya que ya está en el sitio. Para esas hace falta OpenCV
    (``pip install opencv-python-headless``), que solo se pide al usarlas.

En los dos casos la pieza sale igual: ajustada a su figura, con una orilla blanca de papel recortado y sin
bordes oscuros al verse de lejos.
"""
from __future__ import annotations

import numpy as np
from PIL import Image, ImageFilter

BLANCO = (255, 255, 255)
PASADAS_DE_GRABCUT = 6
SEMILLA = 7  # el recorte automático usa azar por dentro: con semilla fija sale siempre igual


def _zona(caja_relativa, ancho: int, alto: int) -> tuple[slice, slice]:
    x0, y0, x1, y1 = caja_relativa
    return slice(round(y0 * alto), round(y1 * alto)), slice(round(x0 * ancho), round(x1 * ancho))


def separa_la_figura(imagen: Image.Image, figura=(), fondo=()) -> Image.Image:
    """Devuelve la transparencia (modo L) de la figura principal de ``imagen``.

    Sin pistas, se supone que la figura ocupa el centro y que la orilla de la imagen es fondo. ``figura`` y
    ``fondo`` son cajas (x0, y0, x1, y1, de 0 a 1) que con seguridad son una cosa u otra.
    """
    import cv2  # solo las piezas provisionales lo necesitan

    cv2.setRNGSeed(SEMILLA)
    bgr = cv2.cvtColor(np.asarray(imagen.convert('RGB')), cv2.COLOR_RGB2BGR)
    alto, ancho = bgr.shape[:2]
    mascara = np.full((alto, ancho), cv2.GC_PR_FGD, np.uint8)
    orilla = max(3, round(min(alto, ancho) * 0.03))
    if not fondo:
        mascara[:orilla], mascara[-orilla:], mascara[:, :orilla], mascara[:, -orilla:] = (cv2.GC_BGD,) * 4
    for caja in fondo:
        mascara[_zona(caja, ancho, alto)] = cv2.GC_BGD
    for caja in figura:
        mascara[_zona(caja, ancho, alto)] = cv2.GC_FGD
    cv2.grabCut(bgr, mascara, None, np.zeros((1, 65)), np.zeros((1, 65)), PASADAS_DE_GRABCUT, cv2.GC_INIT_WITH_MASK)
    es_figura = ((mascara == cv2.GC_FGD) | (mascara == cv2.GC_PR_FGD)).astype(np.uint8)

    # De todo lo que quedó, la figura es el trozo más grande; las motas sueltas se van.
    cuantos, etiquetas, medidas, _ = cv2.connectedComponentsWithStats(es_figura, connectivity=8)
    if cuantos > 1:
        mayor = 1 + int(np.argmax(medidas[1:, cv2.CC_STAT_AREA]))
        es_figura = (etiquetas == mayor).astype(np.uint8)
    # Los huecos encerrados dentro de la figura (un reflejo, un copo) se rellenan.
    fondo_conectado = es_figura.copy()
    marco = np.zeros((alto + 2, ancho + 2), np.uint8)
    for semilla in ((0, 0), (ancho - 1, 0), (0, alto - 1), (ancho - 1, alto - 1)):
        if fondo_conectado[semilla[1], semilla[0]] == 0:
            cv2.floodFill(fondo_conectado, marco, semilla, 2)
    es_figura[fondo_conectado == 0] = 1
    return Image.fromarray(es_figura * 255, 'L').filter(ImageFilter.GaussianBlur(0.8))


def ajusta_a_la_figura(pieza: Image.Image) -> Image.Image:
    """Quita el aire transparente de alrededor."""
    caja = pieza.getchannel('A').point(lambda valor: 255 if valor > 24 else 0).getbbox()
    return pieza.crop(caja) if caja else pieza


def con_orilla_de_papel(pieza: Image.Image, grosor: int) -> Image.Image:
    """Pone alrededor de la figura una orilla blanca de ``grosor`` pixeles, como papel recortado con tijera."""
    if grosor <= 0:
        return pieza
    lienzo = Image.new('RGBA', (pieza.width + 2 * grosor, pieza.height + 2 * grosor), BLANCO + (0,))
    lienzo.paste(pieza, (grosor, grosor))
    silueta = lienzo.getchannel('A').point(lambda valor: 255 if valor > 96 else 0)
    crecida = silueta.filter(ImageFilter.MaxFilter(2 * grosor + 1)).filter(ImageFilter.GaussianBlur(1.1))
    papel = Image.new('RGBA', lienzo.size, BLANCO + (255,))
    papel.putalpha(crecida)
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


def sin_costuras(imagen: Image.Image) -> Image.Image:
    """Deja una textura que se repite sin que se note la unión: hacia cada orilla se funde con su otra mitad."""
    pixeles = np.asarray(imagen.convert('RGB'), dtype=np.float32)
    for eje in (0, 1):
        largo = pixeles.shape[eje]
        corrida = np.roll(pixeles, largo // 2, axis=eje)
        peso = np.abs(np.linspace(-1, 1, largo, dtype=np.float32))     # 1 en las orillas, 0 al centro
        peso = (peso * peso * (3 - 2 * peso)).reshape((largo, 1, 1) if eje == 0 else (1, largo, 1))
        pixeles = pixeles * (1 - peso) + corrida * peso
    return Image.fromarray(pixeles.round().astype(np.uint8), 'RGB')


def termina_la_pieza(recortada: Image.Image, alto: int, orilla: float) -> Image.Image:
    """De una figura con transparencia a la pieza lista: a su medida, con orilla y sin bordes oscuros.

    ``orilla`` es el grosor de la orilla de papel como fracción del alto (0 la deja sin orilla).
    """
    grosor = round(alto * orilla)
    figura = a_la_medida(ajusta_a_la_figura(recortada.convert('RGBA')), alto - 2 * grosor)
    return sin_bordes_oscuros(con_orilla_de_papel(figura, grosor))
