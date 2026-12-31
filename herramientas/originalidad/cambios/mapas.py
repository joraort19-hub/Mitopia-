"""Los mapas que se retocan. La ilustración es la misma: salen o cambian los detalles que podían recordar a otros sitios. En el Centro,
trece edificios van a otro lugar con su mismo dibujo; en Aldea Aurora y Ciudad Coralina, nueve lugares estrenan sitio y casa. El mapa del
mundo los enseña en chico, en el mismo acomodo.

Pega en el mapa al doble el pedazo retocado (recursos/mapas/, ver saca-parches.py) y vuelve a sacar los demás tamaños. No quita calidad de
más: si el mapa del sitio ya está retocado, no se vuelve a guardar.

El Centro tiene además su versión de noche, que sale de la de día (ver noche.py). Por eso este paso va después de «zonas»: de la página
del mapa se lee dónde quedó cada letrero.
"""
import io
import os
from typing import NamedTuple

import numpy as np
from PIL import Image

from comun.sitio import Sitio

from cambios import CARPETA, dato, noche, zonas


class Medida(NamedTuple):
    """Uno de los tamaños con los que se publica un mapa."""
    sufijo: str
    ancho: int
    calidad: int


AL_DOBLE = '-2x'
TAMANOS = (Medida(AL_DOBLE, 1920, 84), Medida('', 960, 86), Medida('-480', 480, 82))
A_TRES_MEDIOS = (Medida('-3x2', 960, 86), Medida('-3x2-480', 480, 82))
CUADRO = 16                           # el parche se compara por cuadros de estos puntos: así un retoque chico sobre otro grande no se pierde
YA_RETOCADO = 22                      # diferencia media con el parche, de 255, que puede tener el peor cuadro de un mapa ya retocado: el WebP
                                      # le quita color a lo chico y encendido (en el mapa del mundo, el sombrero de la Tienda de Magia)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _abre(ruta: str, modo: str = 'RGB') -> Image.Image:
    with Image.open(ruta) as imagen:
        return imagen.convert(modo)


def _por_cuadros(valores: np.ndarray) -> np.ndarray:
    """La suma de cada cuadro."""
    alto, ancho = (-lado % CUADRO for lado in valores.shape)
    valores = np.pad(valores.astype(float), ((0, alto), (0, ancho)))
    return valores.reshape(valores.shape[0] // CUADRO, CUADRO, -1, CUADRO).sum(axis=(1, 3))


def ya_esta(mapa: Image.Image, parche: Image.Image, esquina: tuple[int, int]) -> bool:
    """Si el mapa ya se ve como lo deja el parche, cuadro por cuadro."""
    puesto = np.asarray(mapa.crop((*esquina, esquina[0] + parche.width, esquina[1] + parche.height))).astype(float)
    puntos = np.asarray(parche).astype(float)
    pintado = puntos[..., 3] > 0
    diferencia, cuantos = _por_cuadros(np.abs(puesto - puntos[..., :3]).mean(axis=2) * pintado), _por_cuadros(pintado)
    con_pintura = cuantos >= min(CUADRO * CUADRO / 4, cuantos.max())        # las esquinas con dos o tres puntos no dicen nada
    return (diferencia[con_pintura] / cuantos[con_pintura]).max() < YA_RETOCADO


def _guarda(sitio: Sitio, relativa: str, imagen: Image.Image, calidad: int) -> None:
    salida = io.BytesIO()
    imagen.save(salida, 'WEBP', quality=calidad, method=6)
    sitio.escribe_bytes(relativa, salida.getvalue())


def _en_sus_tamanos(sitio: Sitio, nombre: str, mapa: Image.Image) -> None:
    for sufijo, ancho, calidad in TAMANOS:
        medida = mapa if ancho == mapa.width else mapa.resize((ancho, round(ancho * mapa.height / mapa.width)), Image.LANCZOS)
        _guarda(sitio, 'img/%s%s.webp' % (nombre, sufijo), medida, calidad)


def _a_tres_medios(sitio: Sitio, nombre: str, mapa: Image.Image) -> None:
    """La copia de 3 a 2 de la portada y los juegos: el mapa entero, con los lados que ya tenía."""
    for sufijo, ancho, calidad in A_TRES_MEDIOS:
        relativa = 'img/%s%s.webp' % (nombre, sufijo)
        marco = _abre(sitio.ruta(relativa))
        adentro = mapa.resize((round(marco.height * mapa.width / mapa.height), marco.height), Image.LANCZOS)
        marco.paste(adentro, ((ancho - adentro.width) // 2, 0))
        _guarda(sitio, relativa, marco, calidad)


def retoca(sitio: Sitio, nombre: str, retoque: dict) -> bool:
    """Retoca un mapa en todos sus tamaños. Devuelve si hizo falta."""
    mapa = _abre(sitio.ruta('img/%s%s.webp' % (nombre, AL_DOBLE)))
    parche, esquina = _abre(os.path.join(CARPETA, 'recursos', 'mapas', retoque['parche'] + '.webp'), 'RGBA'), tuple(retoque['esquina'])
    if ya_esta(mapa, parche, esquina):
        return False
    mapa.paste(parche, esquina, parche)
    _en_sus_tamanos(sitio, nombre, mapa)
    if retoque.get('aTresMedios'):
        _a_tres_medios(sitio, nombre, mapa)
    if 'deNoche' in retoque:
        placas = zonas.letreros_de(sitio.lee(retoque['deNoche']['pagina']))
        _en_sus_tamanos(sitio, retoque['deNoche']['mapa'], noche.de_noche(mapa, placas, escala=mapa.width / zonas.ANCHO))
    return True


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    retocados = [nombre for nombre, retoque in dato('mapas').items() if retoca(sitio, nombre, retoque)]
    print('mapas: %s' % (', '.join(retocados) or 'todo estaba al día'))
