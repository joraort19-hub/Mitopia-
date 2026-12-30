"""Los dibujos sueltos de la Trenza: su icono y lo que llevan sus tres medallas.

El icono, el nudo y los cabos los pinta ``pinta-dibujos.mjs`` (recursos/dibujos/) y aquí solo se llevan a ``img/``. La medalla de
las memorias lleva un objeto de JROV que ya está en el sitio, a la medida de las demás.
"""
import io
import os

from PIL import Image

from comun.sitio import Sitio

from cambios import CARPETA

_PINTADOS = os.path.join(CARPETA, 'recursos', 'dibujos')
DE_LAS_MEMORIAS = ('img/objetos/arte/m24_caracola_que_guarda_el_mar.webp', 'img/ui/log-memorias.webp')
ALTO_DE_LA_MEDALLA, CALIDAD = 176, 88


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _a_la_medida(ruta: str) -> bytes:
    """El dibujo, recortado a lo que se ve y con el alto de los demás de las medallas."""
    dibujo = Image.open(ruta).convert('RGBA')
    dibujo = dibujo.crop(dibujo.getchannel('A').getbbox())
    medida = (round(dibujo.width * ALTO_DE_LA_MEDALLA / dibujo.height), ALTO_DE_LA_MEDALLA)
    salida = io.BytesIO()
    dibujo.resize(medida, Image.LANCZOS).save(salida, 'WEBP', quality=CALIDAD, method=6)
    return salida.getvalue()


def los_dibujos(sitio: Sitio) -> dict[str, bytes]:
    """Lo que va en ``img/``: { ruta en el sitio: contenido }."""
    dibujos = {}
    for carpeta in sorted(os.listdir(_PINTADOS)):
        for nombre in sorted(os.listdir(os.path.join(_PINTADOS, carpeta))):
            with open(os.path.join(_PINTADOS, carpeta, nombre), 'rb') as dibujo:
                dibujos['img/%s/%s' % (carpeta, nombre)] = dibujo.read()
    origen, destino = DE_LAS_MEMORIAS
    dibujos[destino] = _a_la_medida(sitio.ruta(origen))
    return dibujos


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    cambiados = [ruta for ruta, contenido in los_dibujos(sitio).items() if sitio.escribe_bytes(ruta, contenido)]
    print('dibujos: %s' % (', '.join(cambiados) or 'todo estaba al día'))
