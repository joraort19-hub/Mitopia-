"""Quedarse con una figura de un dibujo y enderezarla: del plano inclinado en que la pintó JROV a uno de frente, y al revés."""
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

Punto = tuple[float, float]
LADO_PARA_BUSCAR = 1024                               # la figura se busca en una copia de este tamaño
SE_VE = 96                                            # desde esta opacidad (de 255) un punto es parte de la figura


def _coeficientes(del_destino: list[Punto], del_origen: list[Punto]) -> list[float]:
    """Los ocho números que PIL pide para ir de un punto del destino a su punto del origen."""
    ecuaciones, valores = [], []
    for (x, y), (u, v) in zip(del_destino, del_origen):
        ecuaciones += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        valores += [u, v]
    return list(np.linalg.solve(np.array(ecuaciones, float), np.array(valores, float)))


def _en_puntos(imagen: Image.Image, esquinas: list[Punto]) -> list[Punto]:
    """Esquinas en % del dibujo → puntos. Orden: arriba izquierda, arriba derecha, abajo derecha, abajo izquierda."""
    return [(x * imagen.width / 100, y * imagen.height / 100) for x, y in esquinas]


def endereza(dibujo: Image.Image, esquinas: list[Punto], ancho: int, alto: int) -> Image.Image:
    """El cuadrilátero ``esquinas`` del dibujo (en %), de frente, en una imagen de ese tamaño."""
    marco = [(0, 0), (ancho, 0), (ancho, alto), (0, alto)]
    return dibujo.transform((ancho, alto), Image.PERSPECTIVE, _coeficientes(marco, _en_puntos(dibujo, esquinas)), Image.BICUBIC)


def inclina(plana: Image.Image, lienzo: Image.Image, esquinas: list[Punto]) -> Image.Image:
    """Lo contrario: ``plana`` puesta en el cuadrilátero ``esquinas`` (en % del lienzo), en una capa del tamaño del lienzo."""
    marco = [(0, 0), (plana.width, 0), (plana.width, plana.height), (0, plana.height)]
    return plana.transform(lienzo.size, Image.PERSPECTIVE, _coeficientes(_en_puntos(lienzo, esquinas), marco), Image.BICUBIC)


def solo_la_figura(dibujo: Image.Image, semilla: list[float]) -> Image.Image:
    """El dibujo sin lo que no toca a la figura que pasa por ``semilla`` (de 0 a 1): brillos y notas sueltas."""
    chica = dibujo.getchannel('A').resize((LADO_PARA_BUSCAR, LADO_PARA_BUSCAR), Image.BILINEAR).point(lambda valor: 255 if valor >= SE_VE else 0)
    ImageDraw.floodfill(chica, tuple(round(parte * LADO_PARA_BUSCAR) for parte in semilla), 128)
    figura = chica.point(lambda valor: 255 if valor == 128 else 0).filter(ImageFilter.MaxFilter(5))
    if not figura.getbbox():
        raise ValueError('no hay ninguna figura en la semilla %s' % semilla)
    sola = dibujo.copy()
    sola.putalpha(ImageChops.multiply(dibujo.getchannel('A'), figura.resize(dibujo.size, Image.BILINEAR)))
    return sola
