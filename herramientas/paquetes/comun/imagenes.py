"""Abrir, limpiar y exportar ilustraciones con los ajustes de calidad que usa el sitio."""
import io
import os

import numpy as np
from PIL import Image, ImageCms, ImageOps

CALIDAD_WEBP = 86
CALIDAD_AVIF = 60
_SRGB = ImageCms.createProfile('sRGB')


def abre(ruta: str, modo: str) -> Image.Image:
    """Abre una ilustración ya derecha (orientación EXIF) y en sRGB, en modo «RGB» o «RGBA»."""
    imagen = ImageOps.exif_transpose(Image.open(ruta))
    perfil = imagen.info.get('icc_profile')
    if perfil and imagen.mode in ('RGB', 'RGBA'):
        try:
            imagen = ImageCms.profileToProfile(imagen, ImageCms.ImageCmsProfile(io.BytesIO(perfil)), _SRGB)
        except ImageCms.PyCMSError:
            pass                      # perfil ilegible: la imagen se queda como viene
    return imagen.convert(modo)


def a_lo_ancho(imagen: Image.Image, ancho: int) -> Image.Image:
    """Copia de la imagen con ese ancho y la misma proporción."""
    if imagen.width == ancho:
        return imagen
    return imagen.resize((ancho, round(ancho * imagen.height / imagen.width)), Image.LANCZOS)


def que_quepa(imagen: Image.Image, lado: int) -> Image.Image:
    """Copia de la imagen cuyo lado mayor mide ``lado`` como máximo (no agranda)."""
    mayor = max(imagen.size)
    if mayor <= lado:
        return imagen
    escala = lado / mayor
    return imagen.resize((max(1, round(imagen.width * escala)), max(1, round(imagen.height * escala))), Image.LANCZOS)


def recorta_al_centro(imagen: Image.Image, proporcion: float) -> Image.Image:
    """Recorta lo que sobra a los lados (o arriba y abajo) para que la imagen quede en ``ancho ÷ alto``."""
    if imagen.width / imagen.height > proporcion:
        ancho = round(imagen.height * proporcion)
        sobra = (imagen.width - ancho) // 2
        return imagen.crop((sobra, 0, sobra + ancho, imagen.height))
    alto = round(imagen.width / proporcion)
    sobra = (imagen.height - alto) // 2
    return imagen.crop((0, sobra, imagen.width, sobra + alto))


def sin_orilla_transparente(imagen: Image.Image, opacidad_minima: int = 24) -> Image.Image:
    """Recorta un dibujo de fondo transparente a lo que de verdad tiene pintado.

    Lo casi transparente (por debajo de ``opacidad_minima`` de 255) se borra antes de medir: así un velo
    invisible alrededor del dibujo no lo deja más chico de lo que es.
    """
    puntos = np.asarray(imagen.convert('RGBA')).copy()
    puntos[puntos[..., 3] < opacidad_minima, 3] = 0
    limpia = Image.fromarray(puntos, 'RGBA')
    return limpia.crop(limpia.getbbox())


def guarda_webp(imagen: Image.Image, ruta: str, calidad: int = CALIDAD_WEBP) -> None:
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    imagen.save(ruta, 'WEBP', quality=calidad, method=6)


def guarda_avif(imagen: Image.Image, ruta: str, calidad: int = CALIDAD_AVIF) -> None:
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    imagen.save(ruta, 'AVIF', quality=calidad, speed=5)
