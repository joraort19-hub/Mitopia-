"""Lo que cada página dice de su imagen para compartir: la dirección completa, cuánto mide y qué se ve en ella.

La dirección va completa porque varios chats y redes no entienden una a medias («compartir.jpg»), y termina con la huella de la imagen:
cuando la imagen cambia, su dirección también, y nadie se queda con la de antes guardada. Por eso este paso va después de «tarjeta».
Una página nueva se hace copiando otra (herramientas/paquetes), así que nace con esto puesto.
"""
import hashlib
import re

from comun import parches
from comun.sitio import Sitio

from cambios import dato

_DE_LA_IMAGEN = re.compile(r'(?:<meta property="og:image(?::\w+)?" content="[^"]*">)+')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def etiquetas(receta: dict, imagen: bytes) -> str:
    """Las cuatro etiquetas de la imagen, iguales en todas las páginas."""
    ancho, alto = receta['medidas']
    datos = {
        'og:image': '%s%s?v=%s' % (receta['sitio'], receta['archivo'], hashlib.sha256(imagen).hexdigest()[:8]),
        'og:image:width': ancho,
        'og:image:height': alto,
        'og:image:alt': receta['descripcion'],
    }
    return ''.join('<meta property="%s" content="%s">' % dicho for dicho in datos.items())


def pon(pagina: str, nuevas: str) -> str:
    """La página con esas etiquetas en el lugar de las que tenía."""
    cambiada, lugares = _DE_LA_IMAGEN.subn(lambda _: nuevas, pagina)
    if lugares != 1:
        raise parches.ParcheNoAplica('las etiquetas de la imagen están en %d lugares y se esperaba 1' % lugares)
    return cambiada


def ejecuta(opciones) -> None:
    sitio, receta = Sitio(opciones.sitio), dato('tarjeta')
    with open(sitio.ruta(receta['archivo']), 'rb') as imagen:
        nuevas = etiquetas(receta, imagen.read())
    paginas = [pagina for pagina in sitio.archivos('*.html') if 'property="og:title"' in sitio.lee(pagina)]
    cambiadas = sum(sitio.cambia(pagina, lambda texto: pon(texto, nuevas)) for pagina in paginas)
    print('paginas: %d de %d cambiaron' % (cambiadas, len(paginas)))
