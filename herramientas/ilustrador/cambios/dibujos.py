"""Los dibujos: de su original en grande a los tamaños que usa el sitio.

``datos/dibujos.json`` tiene un renglón por dibujo: de qué original sale y a dónde va; los detalles del mundo van por familias en
``datos/detalles.json``. ``lado`` es lo más que mide el archivo del sitio, de alto o de ancho; ``chicos``, las copias menores que
además hacen falta, con su medida en el nombre. Con ``cuadro`` queda centrado en un cuadrado, que es como lo piden las páginas:
sin eso, el navegador lo estira. ``entero`` no lo recorta: es para los que ya traen su aire, como las constelaciones. ``anchos``,
en vez de ``lado``, saca una escena en varios anchos, en webp y avif, para que cada pantalla baje la que le queda; de ``SOLO_AVIF``
para arriba no hace webp, porque las pantallas tan densas leen avif. Sin ``va_a``, el dibujo solo se pinta: al sitio lo lleva otra
herramienta (las piezas de Trineo veloz, ``juegos3d/teatro/arma.py``). Los originales los pinta ``pinta.py`` y no se guardan en el
repositorio.
"""
import os

from PIL import Image

from comun import imagenes
from comun.sitio import Sitio

import familias
from cambios import dato

SOLO_AVIF = 2688
GUARDA = {'webp': imagenes.guarda_webp, 'avif': imagenes.guarda_avif}


def todos() -> dict[str, dict]:
    return dato('dibujos') | familias.detalles()


def configura(argumentos) -> None:
    argumentos.add_argument('--arte', required=True, help='carpeta con los originales')
    argumentos.add_argument('--solo', nargs='*', help='dibujos por hacer (por omisión, todos)')


def _en_cuadro(dibujo: Image.Image) -> Image.Image:
    lado = max(dibujo.size)
    cuadro = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    cuadro.paste(dibujo, ((lado - dibujo.width) // 2, (lado - dibujo.height) // 2))
    return cuadro


def archivos_de(receta: dict) -> dict[str, int]:
    """Los archivos de un dibujo suelto en el sitio y cuánto mide cada uno."""
    nombre, tipo = os.path.splitext(receta['va_a'])
    return {receta['va_a']: receta['lado']} | {'%s-%d%s' % (nombre, lado, tipo): lado for lado in receta.get('chicos', ())}


def _suelto(original: str, sitio: Sitio, receta: dict) -> None:
    dibujo = imagenes.abre(original, 'RGBA')
    if dibujo.getextrema()[3][0] == 255:          # lleno hasta la orilla
        dibujo = dibujo.convert('RGB')
    elif not receta.get('entero'):
        dibujo = imagenes.sin_orilla_transparente(dibujo)
        dibujo = _en_cuadro(dibujo) if receta.get('cuadro') else dibujo
    for archivo, lado in archivos_de(receta).items():
        imagenes.guarda_webp(imagenes.que_quepa(dibujo, lado), sitio.ruta(archivo), receta.get('calidad', imagenes.CALIDAD_WEBP))


def formatos(ancho: int) -> tuple[str, ...]:
    """En qué formatos sale una escena de ese ancho."""
    return ('webp', 'avif') if ancho < SOLO_AVIF else ('avif', )


def _escena(original: str, ruta: str, anchos: list[int]) -> None:
    escena = imagenes.abre(original, 'RGB')
    for ancho in anchos:
        chica = imagenes.a_lo_ancho(escena, ancho)
        for tipo in formatos(ancho):
            GUARDA[tipo](chica, '%s-%d.%s' % (ruta, ancho, tipo))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    pedidos = {nombre: receta for nombre, receta in todos().items() if 'va_a' in receta and (not opciones.solo or nombre in opciones.solo)}
    for receta in pedidos.values():
        original = os.path.join(opciones.arte, receta['original'])
        if 'anchos' in receta:
            _escena(original, sitio.ruta(receta['va_a']), receta['anchos'])
        else:
            _suelto(original, sitio, receta)
    print('dibujos: %d en el sitio (%s)' % (len(pedidos), ', '.join(pedidos)))
