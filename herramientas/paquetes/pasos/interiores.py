"""Exporta la escena de cada lugar (fichas «int-…») a img/interiores/ en los tamaños que pide lugares.js.

Por lugar: <id>-640, -1280 y -1920 en AVIF y WebP, y <id>-2688 solo en AVIF (pantallas muy densas).
Las escenas que ya están exportadas no se repiten.
"""
import os
from multiprocessing import Pool

from comun import datos, imagenes
from comun.sitio import Sitio

ANCHOS = (640, 1280, 1920, 2688)
ANCHO_SOLO_AVIF = 2688
CALIDAD_WEBP = 84


def configura(argumentos) -> None:
    argumentos.add_argument('--procesos', type=int, default=3, help='escenas que se exportan a la vez')


def exporta(trabajo: tuple[str, str, str]) -> str:
    """Exporta una escena. ``trabajo`` = (id, archivo original, ruta de salida sin tamaño ni extensión)."""
    ficha, original, salida = trabajo
    escena = imagenes.abre(original, 'RGB')
    for ancho in ANCHOS:
        reducida = imagenes.a_lo_ancho(escena, ancho)
        if ancho != ANCHO_SOLO_AVIF:
            imagenes.guarda_webp(reducida, '%s-%d.webp' % (salida, ancho), CALIDAD_WEBP)
        imagenes.guarda_avif(reducida, '%s-%d.avif' % (salida, ancho))
    return ficha


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    pendientes = []
    for ficha, dato in datos.lee('cruce').items():
        salida = sitio.ruta('img/interiores/' + ficha)
        if ficha.startswith('int-') and not os.path.exists('%s-%d.avif' % (salida, ANCHO_SOLO_AVIF)):
            pendientes.append((ficha, os.path.join(opciones.arte, dato['archivo']), salida))
    with Pool(opciones.procesos) as procesos:
        for hechas, ficha in enumerate(procesos.imap_unordered(exporta, pendientes), 1):
            print('%d de %d · %s' % (hechas, len(pendientes), ficha), flush=True)
    print('interiores: %d escenas nuevas' % len(pendientes))
