"""Las imágenes de los guardianes para la página de su Aventura, hechas con ilustraciones de JROV que ya están en el sitio.

Cada guardián es un Mitpet del sitio. Un Mitpet va dibujado de cuerpo entero y de pie, así que no sirve tal cual para
una parada redonda ni para una portada apaisada. De su ilustración salen:

 - ``<especie>-cara.webp``: su cara, de 192 px, para la última parada del sendero. El recorte sale de las anclas que
   usan los juegos (``juegos3d/src/datos/anclas.json``: dónde tiene la cabeza cada especie).
 - ``<especie>.webp`` y ``<especie>-2x.webp``: la portada de su duelo, de 640 y 1280 px: el guardián delante del mapa
   de su tierra, visto alrededor de su parada y fuera de foco.

No se dibuja nada nuevo. Si JROV pinta un guardián propio o una portada de duelo, basta con cambiar las rutas en
``datos/senderos.json`` (y el retrato en la tabla de niveles). El Centro de Mitopía no pasa por aquí: usa el retrato y
la ilustración del tendero del Gran Árbol.
"""
import json
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from comun import imagenes
from comun.sitio import Sitio

from cambios import HERRAMIENTAS, aventura, dato

CARPETA_DE_IMAGENES = 'img/guardianes'
_ANCLAS = os.path.join(HERRAMIENTAS, 'juegos3d', 'src', 'datos', 'anclas.json')

LADO_DE_LA_CARA = 192
AIRE_ALREDEDOR_DE_LA_CARA = 1.45      # cuánto más grande que la cabeza es el recorte
FONDO_DE_LA_CARA = ((255, 255, 255), (255, 226, 178))     # del centro a la orilla

PORTADA = (1280, 720)
TAMANOS_DE_PORTADA = {'': 640, '-2x': 1280}
CALIDAD_DE_PORTADA = 84
ANCHO_DEL_FONDO = 620                 # px del mapa (de 960) que se ven detrás del guardián
FUERA_DE_FOCO = 9                     # radio del desenfoque del fondo, en px de la portada
ALTO_DEL_GUARDIAN = 0.88              # fracción del alto de la portada
SOMBRA = {'ancho': 0.62, 'alto': 0.075, 'opacidad': 120, 'suavidad': 14}
VINETA = 0.42                         # cuánto se oscurecen las esquinas


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def especie_de(guardian: dict) -> str:
    """La especie del Mitpet que hace de guardián, sacada de su retrato («img/especies/pipin.webp» → «pipin»)."""
    return os.path.splitext(os.path.basename(guardian['retrato']))[0]


def _degradado_redondo(lado: int, centro: tuple, orilla: tuple) -> Image.Image:
    """Un cuadrado que va de un color en el centro a otro en la orilla."""
    eje = np.linspace(-1, 1, lado)
    lejos = np.clip(np.hypot(*np.meshgrid(eje, eje)), 0, 1)[..., None]
    return Image.fromarray(np.uint8(np.array(centro) * (1 - lejos) + np.array(orilla) * lejos), 'RGB')


def cara(dibujo: Image.Image, cabeza: list[float]) -> Image.Image:
    """La cara de una criatura. ``cabeza``: su centro (x, y) y su radio, en fracciones del ancho y el alto del dibujo."""
    x, y, radio = cabeza[0] * dibujo.width, cabeza[1] * dibujo.height, cabeza[2] * dibujo.width
    medio = radio * AIRE_ALREDEDOR_DE_LA_CARA
    recorte = dibujo.crop(tuple(round(valor) for valor in (x - medio, y - medio, x + medio, y + medio)))
    recorte = recorte.resize((LADO_DE_LA_CARA, LADO_DE_LA_CARA), Image.LANCZOS)
    fondo = _degradado_redondo(LADO_DE_LA_CARA, *FONDO_DE_LA_CARA)
    fondo.paste(recorte, (0, 0), recorte)
    return fondo


def _fondo_del_duelo(mapa: Image.Image, parada: list[int], ancho_del_mapa: int) -> Image.Image:
    """El mapa alrededor de esa parada, fuera de foco y con las esquinas más oscuras."""
    ancho, alto = PORTADA
    escala = mapa.width / ancho_del_mapa
    recorte_ancho = ANCHO_DEL_FONDO * escala
    recorte_alto = recorte_ancho * alto / ancho
    izquierda = min(max(parada[0] * escala - recorte_ancho / 2, 0), mapa.width - recorte_ancho)
    arriba = min(max(parada[1] * escala - recorte_alto / 2, 0), mapa.height - recorte_alto)
    fondo = mapa.crop(tuple(round(valor) for valor in (izquierda, arriba, izquierda + recorte_ancho, arriba + recorte_alto)))
    fondo = fondo.resize(PORTADA, Image.LANCZOS).filter(ImageFilter.GaussianBlur(FUERA_DE_FOCO))
    lejos = np.hypot(*np.meshgrid(np.linspace(-1, 1, ancho), np.linspace(-1, 1, alto)))
    luz = 1 - VINETA * np.clip(lejos - 0.35, 0, 1)
    return Image.fromarray(np.uint8(np.asarray(fondo) * luz[..., None]), 'RGB')


def portada_del_duelo(dibujo: Image.Image, mapa: Image.Image, parada: list[int], ancho_del_mapa: int) -> Image.Image:
    """El guardián, de cuerpo entero, delante de su tierra."""
    ancho, alto = PORTADA
    portada = _fondo_del_duelo(mapa, parada, ancho_del_mapa)
    figura = imagenes.sin_orilla_transparente(dibujo)
    escala = min(ALTO_DEL_GUARDIAN * alto / figura.height, 0.8 * ancho / figura.width)
    figura = figura.resize((round(figura.width * escala), round(figura.height * escala)), Image.LANCZOS)
    pies = round(alto * 0.96)

    sombra = Image.new('L', PORTADA, 0)
    medio_ancho, medio_alto = figura.width * SOMBRA['ancho'] / 2, alto * SOMBRA['alto'] / 2
    ImageDraw.Draw(sombra).ellipse((ancho / 2 - medio_ancho, pies - medio_alto * 1.6, ancho / 2 + medio_ancho, pies + medio_alto * 0.4), fill=SOMBRA['opacidad'])
    portada.paste((20, 12, 40), (0, 0), sombra.filter(ImageFilter.GaussianBlur(SOMBRA['suavidad'])))
    portada.paste(figura, ((ancho - figura.width) // 2, pies - figura.height), figura)
    return portada


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    with open(_ANCLAS, encoding='utf-8') as archivo:
        anclas = json.load(archivo)
    senderos = dato('senderos')
    hechos = []
    for tierra, de_la_tierra in aventura.lee_las_aventuras()['tierras'].items():
        sendero, guardian = senderos[tierra], de_la_tierra['guardian']
        if not sendero['caraDelGuardian'].startswith(CARPETA_DE_IMAGENES):
            continue                  # ese guardián ya trae sus propias imágenes
        especie = especie_de(guardian)
        dibujo = imagenes.abre(sitio.ruta(guardian['retrato']), 'RGBA')
        imagenes.guarda_webp(cara(dibujo, anclas[especie]['cabeza']), sitio.ruta('%s/%s-cara.webp' % (CARPETA_DE_IMAGENES, especie)))
        mapa = imagenes.abre(sitio.ruta(sendero['mapa']['grande']), 'RGB')
        portada = portada_del_duelo(dibujo, mapa, sendero['paradas'][-1], sendero['mapa']['ancho'])
        for sufijo, ancho in TAMANOS_DE_PORTADA.items():
            imagenes.guarda_webp(imagenes.a_lo_ancho(portada, ancho), sitio.ruta('%s/%s%s.webp' % (CARPETA_DE_IMAGENES, especie, sufijo)), CALIDAD_DE_PORTADA)
        hechos.append(especie)
    print('guardianes: %d con su cara y la portada de su duelo: %s' % (len(hechos), ', '.join(hechos)))
