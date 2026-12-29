"""Los dibujos: de su original en grande a los tamaños que usa el sitio.

``datos/dibujos.json`` tiene un renglón por dibujo: de qué original sale y a dónde va. ``lado`` es lo más que mide el archivo
del sitio, de alto o de ancho; ``anchos``, en vez de eso, saca una escena en varios anchos, en webp y avif, para que cada
pantalla baje la que le queda. Los originales los pinta ``pinta.py`` y no se guardan en el repositorio.
"""
import os

from comun import imagenes
from comun.sitio import Sitio

from cambios import dato


def configura(argumentos) -> None:
    argumentos.add_argument('--arte', required=True, help='carpeta con los originales')
    argumentos.add_argument('--solo', nargs='*', help='dibujos por hacer (por omisión, todos)')


def _suelto(original: str, ruta: str, lado: int, calidad: int) -> None:
    dibujo = imagenes.abre(original, 'RGBA')
    if dibujo.getextrema()[3][0] == 255:          # lleno hasta la orilla
        dibujo = dibujo.convert('RGB')
    else:
        dibujo = imagenes.sin_orilla_transparente(dibujo)
    imagenes.guarda_webp(imagenes.que_quepa(dibujo, lado), ruta, calidad)


def _escena(original: str, ruta: str, anchos: list[int]) -> None:
    escena = imagenes.abre(original, 'RGB')
    for ancho in anchos:
        chica = imagenes.a_lo_ancho(escena, ancho)
        imagenes.guarda_webp(chica, '%s-%d.webp' % (ruta, ancho))
        imagenes.guarda_avif(chica, '%s-%d.avif' % (ruta, ancho))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    pedidos = {nombre: receta for nombre, receta in dato('dibujos').items() if not opciones.solo or nombre in opciones.solo}
    for receta in pedidos.values():
        original, ruta = os.path.join(opciones.arte, receta['original']), sitio.ruta(receta['va_a'])
        if 'anchos' in receta:
            _escena(original, ruta, receta['anchos'])
        else:
            _suelto(original, ruta, receta['lado'], receta.get('calidad', imagenes.CALIDAD_WEBP))
    print('dibujos: %d en el sitio (%s)' % (len(pedidos), ', '.join(pedidos)))
