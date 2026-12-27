"""Los fondos de página con el letrero «Centro de Mitopía» en vez de «Isla del Gran Árbol».

El mapa de JROV que va detrás de cada página (``img/fondo/central-*``) lleva pintados los nombres de las tierras. La 26.4
rotuló el mapa del mundo, pero no estos catorce archivos. El letrero se repinta con las medidas con las que se hizo
(``herramientas/nitidez/fondo.py``): misma letra, mismo tamaño y mismo lugar; la placa y el resto del mapa no cambian.

Guardar una imagen comprimida pierde un poco de nitidez, así que cada archivo se repinta una sola vez: solo si es, byte por
byte, el que decía el nombre viejo (``datos/fondos.json``).
"""
import hashlib
import os
from typing import NamedTuple

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from comun.sitio import Sitio

from cambios import dato

LETRERO = 'Centro de Mitopía'
FUENTE = 'fuentes/fredoka-600.woff2'
CARPETA_DE_FONDOS = 'img/fondo'
TINTA = (48, 34, 22)

# Medidas en el mapa original, de 2720 puntos de ancho.
ANCHO_DEL_MAPA, ALTO_DEL_MAPA = 2720, 1530
CENTRO_DE_LA_PLACA = (1366.5, 964)
ALTURA_DEL_TEXTO = 961                 # donde queda la mitad de las letras
CUERPO_DE_LETRA = 37
ANCHO_DEL_TEXTO_VIEJO, ALTO_DEL_TEXTO_VIEJO = 326, 50      # con un poco de aire, para que no quede ni una orilla
DETALLE = 4                            # las letras se dibujan más grandes y se reducen, como en el original
COMO_SE_GUARDA = {'.webp': {'quality': 86, 'method': 6}, '.avif': {'quality': 62, 'speed': 4}}


class Encuadre(NamedTuple):
    """Qué parte del mapa original enseña una imagen y a qué tamaño."""
    izquierda: float
    escala: float

    def punto(self, x: float, y: float) -> tuple[float, float]:
        return (x - self.izquierda) * self.escala, y * self.escala


def encuadre(ancho: int, alto: int) -> Encuadre:
    """Las imágenes acostadas enseñan el mapa entero; las paradas, la franja del centro."""
    if ancho > alto:
        return Encuadre(0, ancho / ANCHO_DEL_MAPA)
    franja = ALTO_DEL_MAPA * 9 / 16
    return Encuadre((ANCHO_DEL_MAPA - franja) / 2, ancho / franja)


def rotulada(fondo: Image.Image, fuente: str) -> Image.Image:
    """El fondo con el nombre de hoy en la placa del centro."""
    vista = encuadre(*fondo.size)
    medio, _ = CENTRO_DE_LA_PLACA
    izquierda, arriba = map(round, vista.punto(medio - ANCHO_DEL_TEXTO_VIEJO / 2, ALTURA_DEL_TEXTO - ALTO_DEL_TEXTO_VIEJO / 2))
    derecha, abajo = map(round, vista.punto(medio + ANCHO_DEL_TEXTO_VIEJO / 2, ALTURA_DEL_TEXTO + ALTO_DEL_TEXTO_VIEJO / 2))
    papel = np.asarray(fondo.crop((izquierda, arriba, derecha, abajo)))
    lienzo = Image.new('RGB', (derecha - izquierda, abajo - arriba), tuple(int(tono) for tono in np.median(papel, axis=(0, 1))))
    x, y = vista.punto(medio, ALTURA_DEL_TEXTO)
    tinta = Image.new('L', (lienzo.width * DETALLE, lienzo.height * DETALLE), 0)
    ImageDraw.Draw(tinta).text(((x - izquierda) * DETALLE, (y - arriba) * DETALLE), LETRERO, fill=255, anchor='mm',
                               font=ImageFont.truetype(fuente, CUERPO_DE_LETRA * vista.escala * DETALLE))
    lienzo.paste(TINTA, mask=tinta.resize(lienzo.size, Image.LANCZOS))
    con_nombre = fondo.copy()
    con_nombre.paste(lienzo, (izquierda, arriba))
    return con_nombre


def configura(argumentos) -> None:
    """No necesita opciones."""


def ejecuta(opciones) -> None:
    sitio, repintados = Sitio(opciones.sitio), 0
    for nombre, huella_vieja in dato('fondos').items():
        ruta = sitio.ruta('%s/%s' % (CARPETA_DE_FONDOS, nombre))
        with open(ruta, 'rb') as archivo:
            if hashlib.sha256(archivo.read()).hexdigest() != huella_vieja:
                continue
        rotulada(Image.open(ruta).convert('RGB'), sitio.ruta(FUENTE)).save(ruta, **COMO_SE_GUARDA[os.path.splitext(nombre)[1]])
        repintados += 1
    print('letrero: %d fondos con el nombre de hoy' % repintados)
