"""Los dibujos de los secretos, en ``img/secretos/``.

 1. El recuerdo de cada lugar: un medallón recortado de su propia ilustración, justo donde está el secreto. No es un
    dibujo nuevo: es un detalle del de JROV. La hoja de estilos lo hace redondo.
 2. El tesoro de cada tierra (``recursos/tesoros/tesoro-<tierra>.svg``). Son provisionales, hechos por código, hasta
    que JROV ilustre los definitivos.

Se puede volver a correr: solo escribe lo que cambió.
"""
import io
import os
import shutil

from PIL import Image

from comun.sitio import Sitio

from cambios import CARPETA, DIBUJOS_EN_EL_SITIO, dato, las_historias

INTERIORES = 'img/interiores'
LADO = 264                    # el recuerdo se ve hasta a 132 px: con esto se ve nítido en pantallas de doble densidad
CALIDAD = 84
MARGEN = 1.12                 # el recorte es un poco más ancho que la zona donde se toca


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _la_ilustracion(sitio: Sitio, escena: str) -> str:
    """La versión más grande de una ilustración: 2720 px en los edificios del Centro y 2688 en los demás lugares."""
    ancho = 2688 if escena.startswith('int-') else 2720
    return sitio.ruta('%s/%s-%d.avif' % (INTERIORES, escena, ancho))


def el_recorte(ancho: int, alto: int, secreto: dict) -> tuple[int, int, int, int]:
    """El cuadro que se recorta: centrado en el secreto, y corrido lo justo si se sale de la ilustración."""
    medio = round(secreto['r'] / 100 * ancho * MARGEN)
    izquierda = min(max(round(secreto['x'] / 100 * ancho) - medio, 0), ancho - 2 * medio)
    arriba = min(max(round(secreto['y'] / 100 * alto) - medio, 0), alto - 2 * medio)
    return izquierda, arriba, izquierda + 2 * medio, arriba + 2 * medio


def _el_recuerdo(ilustracion: str, secreto: dict) -> bytes:
    with Image.open(ilustracion) as imagen:
        recorte = imagen.convert('RGB').crop(el_recorte(*imagen.size, secreto))
    contenido = io.BytesIO()
    recorte.resize((LADO, LADO), Image.LANCZOS).save(contenido, 'WEBP', quality=CALIDAD, method=6)
    return contenido.getvalue()


def _escribe(ruta: str, contenido: bytes) -> bool:
    if os.path.isfile(ruta):
        with open(ruta, 'rb') as actual:
            if actual.read() == contenido:
                return False
    with open(ruta, 'wb') as archivo:
        archivo.write(contenido)
    return True


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    carpeta = sitio.carpeta(DIBUJOS_EN_EL_SITIO)
    cambiados = 0
    for historias in las_historias().values():
        for lugar, historia in historias.items():
            recuerdo = _el_recuerdo(_la_ilustracion(sitio, historia['escena']), historia['secreto'])
            cambiados += _escribe(os.path.join(carpeta, lugar + '.webp'), recuerdo)
    for tierra in dato('tierras'):
        nombre = 'tesoro-%s.svg' % tierra
        shutil.copyfile(os.path.join(CARPETA, 'recursos', 'tesoros', nombre), os.path.join(carpeta, nombre))
    print('dibujos: %d recuerdos cambiados y %d tesoros al día' % (cambiados, len(dato('tierras'))))
