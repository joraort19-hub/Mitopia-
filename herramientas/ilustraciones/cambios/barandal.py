"""El barandal del Mirador: el de JROV tal cual para el celular y, para la computadora, uno de dos tramos hecho con el mismo.

El doble comparte el poste de en medio: a la izquierda va el dibujo sin su catalejo y a la derecha su espejo, con él. Así las
ramas conservan su tamaño en una pantalla ancha y no se repite el catalejo.
"""
import os

import numpy as np
from PIL import Image, ImageOps

from comun import imagenes
from comun.sitio import Sitio

ORIGINAL = 'nuevo/el barandal del Mirador.png'
ANCHO, ANCHO_DEL_DOBLE = 1000, 2200
CALIDAD = 86

# En puntos del dibujo original.
POSTE = 2450                                  # el eje del poste de la derecha, el que se comparte
TOPE_DE_LA_VIGA = (2525, 1235)                # donde asoma la viga de abajo, pasado ese poste
CATALEJO = (1536, 340, 2002, 621)             # izquierda, arriba, derecha, abajo
DE_LISO = -569                                # de ahí a un tramo del mismo pasamanos sin nada encima
DESNIVEL = (2, -11)                           # lo que baja o sube ese tramo para casar con cada extremo
SE_FUNDE = (60, 60, 40)                       # la orilla del parche: izquierda, derecha y abajo


def _peso(ancho: int, alto: int) -> np.ndarray:
    """Cuánto manda el parche en cada punto: todo en medio y nada en las orillas que se funden."""
    izquierda, derecha, abajo = SE_FUNDE
    x, y = np.arange(ancho), np.arange(alto)
    a_lo_ancho = np.clip(np.minimum(x / izquierda, (ancho - 1 - x) / derecha), 0, 1)
    return np.outer(np.clip((alto - 1 - y) / abajo, 0, 1), a_lo_ancho)[..., None]


def sin_catalejo(barandal: Image.Image) -> Image.Image:
    puntos = np.asarray(barandal).astype(np.float32).copy()
    x0, y0, x1, y1 = CATALEJO
    ancho, alto = x1 - x0, y1 - y0
    al_empezar, al_terminar = DESNIVEL
    con = puntos[y0:y1, x0:x1].copy()
    ladeado = (1, 0, x0 + DE_LISO, (al_empezar - al_terminar) / ancho, 1, y0 - al_empezar)
    liso = np.asarray(barandal.transform((ancho, alto), Image.AFFINE, ladeado, Image.BICUBIC)).astype(np.float32)
    peso = _peso(ancho, alto)
    opaco = con[..., 3:] * (1 - peso) + liso[..., 3:] * peso
    color = con[..., :3] * con[..., 3:] * (1 - peso) + liso[..., :3] * liso[..., 3:] * peso
    puntos[y0:y1, x0:x1] = np.concatenate([color / np.maximum(opaco, 1e-3), opaco], -1)
    return Image.fromarray(puntos.round().astype(np.uint8), 'RGBA')


def doble(barandal: Image.Image) -> Image.Image:
    """Dos tramos con tres postes; la viga corre seguida por debajo del de en medio."""
    eje_en_el_espejo = barandal.width - 1 - POSTE
    lienzo = Image.new('RGBA', (POSTE + barandal.width - eje_en_el_espejo, barandal.height), (0, 0, 0, 0))
    lienzo.alpha_composite(ImageOps.mirror(barandal).crop((eje_en_el_espejo, 0, *barandal.size)), (POSTE, 0))
    primero = sin_catalejo(barandal)
    primero.paste((0, 0, 0, 0), (*TOPE_DE_LA_VIGA, *primero.size))
    lienzo.alpha_composite(primero)
    return lienzo


def exporta(raiz: str, carpeta_arte: str) -> None:
    sitio, barandal = Sitio(raiz), imagenes.abre(os.path.join(carpeta_arte, ORIGINAL), 'RGBA')
    for nombre, dibujo, ancho in (('baranda', barandal, ANCHO), ('baranda-doble', doble(barandal), ANCHO_DEL_DOBLE)):
        limpio = imagenes.sin_orilla_transparente(dibujo)
        imagenes.guarda_webp(imagenes.a_lo_ancho(limpio, ancho), sitio.ruta('img/mirador/%s.webp' % nombre), CALIDAD)
