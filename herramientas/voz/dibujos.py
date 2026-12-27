"""Los dos dibujos de esta versión, hechos con arte de JROV. Quedan en ``recursos/dibujos/`` y el paso «fallas» los pone en el sitio.

 regular.webp          La carita entre la feliz y la triste: es la feliz, un poco más pálida, con ojos abiertos y la boca
                       recta. Es provisional: si JROV dibuja la suya, se guarda ahí con el mismo nombre.
 baldosa-fiestas.webp  La baldosa del Calendario de Mitopía en la portada: un recorte del mapa de Pueblo Cempasúchil.

Uso:  python3 dibujos.py [--sitio <raíz del sitio>]
"""
import argparse
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
DESTINO = os.path.join(AQUI, 'recursos', 'dibujos')
LADO = 160
DETALLE = 8                                    # se dibuja ocho veces más grande y se reduce, para que el borde quede liso
TINTA, BRILLO = (43, 27, 32, 255), (255, 255, 255, 255)
PALIDA = np.array([1.0, 0.965, 1.12])          # cuánto se aparta del amarillo de la feliz

# En pixeles del icono: lo que se borra de la carita feliz y lo que se pone.
OJOS_Y_BOCA = ((29, 52, 68, 83), (92, 52, 135, 83), (52, 81, 110, 124))
OJOS = ((47, 78), (113, 78))                   # centros
ANCHO_DEL_OJO, ALTO_DEL_OJO = 7.5, 9.5
BOCA = ((64, 107), (96, 107))
GRUESO = 5

MAPA_CON_FIESTA = 'img/ciudad-cempasuchil-2x.webp'
RECORTE_DE_LA_FIESTA = (642, 359, 1120, 632)      # el árbol de la ofrenda, los músicos y el papel picado, sin letreros; 7:4, como las demás


def sin_expresion(carita: Image.Image) -> Image.Image:
    """La carita lisa: los huecos de los ojos y la boca se rellenan con el degradado que los rodea."""
    colores = np.asarray(carita, dtype=np.float32)
    hueco = Image.new('L', carita.size, 0)
    for caja in OJOS_Y_BOCA:
        ImageDraw.Draw(hueco).rounded_rectangle(caja, 9, fill=255)
    # Lo oscuro de alrededor es el trazo de la propia expresión: tampoco cuenta como fondo.
    fondo = (np.asarray(hueco) == 0) & (colores[..., :3].min(axis=2) > 20) & (colores[..., 3] > 250) & (colores[..., 0] > 235)
    lejos = np.arange(-40, 41, dtype=np.float32)
    campana = np.exp(-(lejos / 13) ** 2)
    difumina = lambda capa: np.apply_along_axis(np.convolve, 1, np.apply_along_axis(np.convolve, 0, capa, campana, 'same'), campana, 'same')
    peso = difumina(fondo.astype(np.float32))
    suma = np.stack([difumina(colores[..., canal] * fondo) for canal in range(3)], axis=2)
    relleno = Image.fromarray(np.clip(suma / np.maximum(peso, 1e-3)[..., None], 0, 255).astype(np.uint8))
    lisa = carita.copy()
    lisa.paste(relleno, (0, 0), hueco.filter(ImageFilter.GaussianBlur(1.5)))
    lisa.putalpha(carita.getchannel('A'))
    return lisa


def expresion() -> Image.Image:
    """Los ojos abiertos y la boca recta."""
    capa = Image.new('RGBA', (LADO * DETALLE,) * 2, (0, 0, 0, 0))
    pluma = ImageDraw.Draw(capa)

    def ovalo(x, y, ancho, alto, color):
        pluma.ellipse([(x - ancho) * DETALLE, (y - alto) * DETALLE, (x + ancho) * DETALLE, (y + alto) * DETALLE], fill=color)

    for x, y in OJOS:
        ovalo(x, y, ANCHO_DEL_OJO, ALTO_DEL_OJO, TINTA)
        ovalo(x - 2.2, y - 4, 2.6, 2.9, BRILLO)
        ovalo(x + 2.4, y + 3.6, 1.4, 1.5, (255, 255, 255, 150))
    pluma.line([(x * DETALLE, y * DETALLE) for x, y in BOCA], fill=TINTA, width=GRUESO * DETALLE)
    for x, y in BOCA:
        ovalo(x, y, GRUESO / 2, GRUESO / 2, TINTA)
    return capa.resize((LADO, LADO), Image.LANCZOS)


def carita_regular(sitio: str) -> Image.Image:
    lisa = sin_expresion(Image.open(os.path.join(sitio, 'img', 'ic', 'feliz.webp')).convert('RGBA'))
    colores = np.asarray(lisa, dtype=np.float32).copy()
    colores[..., :3] = np.clip(colores[..., :3] * PALIDA, 0, 255)
    return Image.alpha_composite(Image.fromarray(colores.astype(np.uint8)), expresion())


def baldosa_de_fiestas(sitio: str) -> Image.Image:
    return Image.open(os.path.join(sitio, MAPA_CON_FIESTA)).convert('RGB').crop(RECORTE_DE_LA_FIESTA)


if __name__ == '__main__':
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('--sitio', default=os.path.dirname(os.path.dirname(AQUI)), help='raíz del sitio')
    raiz = argumentos.parse_args().sitio
    for nombre, dibujo in (('regular.webp', carita_regular), ('baldosa-fiestas.webp', baldosa_de_fiestas)):
        dibujo(raiz).save(os.path.join(DESTINO, nombre), quality=92, method=6)
        print('dibujos: ' + nombre)
