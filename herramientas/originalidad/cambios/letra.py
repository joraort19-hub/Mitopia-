"""Lo que comparten los pasos que cambian letras pintadas en una ilustración: quitar un renglón curvo y escribir otro sobre la misma curva."""
import os

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from cambios import CARPETA

DOS_VECES = 4                         # la letra se dibuja más grande y se achica: así sale tersa aunque vaya inclinada


def curva_por(puntos: list[list[float]]) -> np.poly1d:
    """La parábola que pasa por los tres puntos donde se apoya el renglón."""
    return np.poly1d(np.polyfit([x for x, _ in puntos], [y for _, y in puntos], 2))


def _sin_trazos(puntos: np.ndarray, trazo: int, claras: bool) -> np.ndarray:
    """La imagen sin nada más delgado que ``trazo``: desaparecen las letras oscuras (o, con ``claras``, las claras)."""
    paso = cv2.MORPH_OPEN if claras else cv2.MORPH_CLOSE
    return cv2.morphologyEx(puntos.astype(np.uint8), paso, np.ones((trazo, trazo), np.uint8)).astype(float)


def contraste(puntos: np.ndarray, trazo: int, claras: bool = False) -> np.ndarray:
    """Cuánto se separa cada punto del fondo que se ve al quitar los trazos."""
    limpia = _sin_trazos(puntos, trazo, claras)
    return (puntos - limpia if claras else limpia - puntos).max(axis=2)


def donde_hay_letra(puntos: np.ndarray, trazo: int, claras: bool = False) -> tuple[np.ndarray, np.ndarray]:
    """Qué puntos son letra, con un poco de lo que la rodea, y cómo se ve el fondo sin ella."""
    limpia = _sin_trazos(puntos, trazo, claras)
    distinto = (puntos - limpia if claras else limpia - puntos).max(axis=2) > 14
    return cv2.dilate(distinto.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0, limpia


def ensancha(parte: np.ndarray, cuanto: int) -> np.ndarray:
    """Lo mismo, con ``cuanto`` puntos más por cada lado."""
    redondo = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * cuanto + 1, 2 * cuanto + 1))
    return cv2.dilate(parte.astype(np.uint8), redondo) > 0


def rellena(zona: np.ndarray, hueco: np.ndarray, alcance: float = 14, parecido: float = 26) -> None:
    """Pinta el hueco con el color del letrero, tomado de lo que tiene alrededor: sombras, vetas y argollas no cuentan."""
    orilla = ensancha(hueco, 12) & ~hueco
    color = np.median(zona[orilla], axis=0)
    vale = (~hueco & (np.abs(zona - color).max(axis=2) < parecido)).astype(np.float32)
    suma = cv2.GaussianBlur(zona * vale[..., None], (0, 0), alcance)
    peso = cv2.GaussianBlur(vale, (0, 0), alcance)[..., None]
    zona[hueco] = ((suma + .02 * color) / (peso + .02))[hueco]
    difumina(zona, hueco, 6)


def difumina(zona: np.ndarray, hueco: np.ndarray, vueltas: int) -> None:
    """Rellena el hueco: el color de sus bordes se corre hacia adentro."""
    for _ in range(vueltas):
        vecinos = (np.roll(zona, 1, 0) + np.roll(zona, -1, 0) + np.roll(zona, 1, 1) + np.roll(zona, -1, 1)) / 4
        zona[hueco] = vecinos[hueco]


def escribe(imagen: Image.Image, renglon: str, letra: str, tinta: list[int], ancho: float, curva: np.poly1d, centro: float,
            contorno: list[int] | None = None) -> None:
    """Escribe el renglón centrado en ``centro``, letra por letra: cada una derecha sobre su pedazo de curva. ``ancho`` es lo que mide."""
    ruta = os.path.join(CARPETA, 'recursos', 'letras', letra + '.woff2')
    cuerpo = 100 * ancho / ImageFont.truetype(ruta, 100).getlength(renglon)
    fuente = ImageFont.truetype(ruta, cuerpo * DOS_VECES)
    alto = cuerpo * 1.6 + abs(curva(centro - ancho / 2) - curva(centro))
    x0, y0 = int(centro - ancho / 2 - 20), int(curva(centro) - cuerpo * 1.2 - 10)
    medida = (int(ancho + 40), int(alto + 30))
    grande = Image.new('L', (medida[0] * DOS_VECES, medida[1] * DOS_VECES))
    borde = Image.new('L', grande.size) if contorno else None
    pendiente, lado = curva.deriv(), int(cuerpo * DOS_VECES * 2.4)
    for lugar, signo in enumerate(renglon):
        if signo == ' ':
            continue
        medio = centro - ancho / 2 + (fuente.getlength(renglon[:lugar]) + fuente.getlength(renglon[:lugar + 1])) / 2 / DOS_VECES
        for hoja, trazo in ((borde, round(cuerpo * DOS_VECES * .12)), (grande, 0)):
            if hoja is None:
                continue
            una = Image.new('L', (lado, lado))
            ImageDraw.Draw(una).text((lado / 2, lado / 2), signo, font=fuente, fill=255, anchor='ms', stroke_width=trazo)
            una = una.rotate(-np.degrees(np.arctan(pendiente(medio))), Image.BICUBIC)
            esquina = (round((medio - x0) * DOS_VECES - lado / 2), round((curva(medio) - y0) * DOS_VECES - lado / 2))
            hoja.paste(255, (*esquina, esquina[0] + lado, esquina[1] + lado), una)
    alfa = imagen.getchannel('A') if imagen.mode == 'RGBA' else None
    for hoja, color in ((borde, contorno), (grande, tinta)):
        if hoja is not None:
            imagen.paste(tuple(color), (x0, y0), hoja.resize(medida, Image.LANCZOS))
    if alfa:
        imagen.putalpha(alfa)
