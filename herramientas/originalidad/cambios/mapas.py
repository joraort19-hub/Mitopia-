"""Los mapas que no van tal como estaban: los que JROV dibujó de nuevo y los que se retocan.

 - **De nuevo** (``original``): la ilustración que mandó, entera y a los tamaños del sitio. Sus archivos no están en este repositorio: hay
   que decir dónde con ``--jrov``. Sin eso, este paso no los toca.
 - **Retocados** (``parche`` y ``esquina``): la ilustración es la misma y salen o cambian los detalles que podían recordar a otros sitios.
   Se pega en el mapa al doble el pedazo retocado (recursos/mapas/, ver saca-parches.py) y se vuelven a sacar los demás tamaños. No quita
   calidad de más: si el mapa del sitio ya está retocado, no se vuelve a guardar. El parche de Ciudad Coralina es solo un letrero: el del
   Refugio del arrecife, que no venía en su mapa nuevo y se tomó del anterior.

El Centro tiene además su versión de noche, que sale de la de día (ver noche.py). Por eso este paso va después de «zonas»: de la página
del mapa se lee dónde quedó cada letrero. El Centro mide 4 a 3 y Ciudad Coralina 16 a 9, no 3 a 2 como los demás: para los marcos que
comparten todas las tierras hay una copia de 3 a 2, con el mapa entero y lo que falta relleno con él mismo, desenfocado.
"""
import io
import os
import re
from typing import NamedTuple

import numpy as np
from PIL import Image, ImageFilter

from comun import imagenes
from comun.sitio import Sitio

from cambios import CARPETA, dato, noche, zonas


class Medida(NamedTuple):
    """Uno de los tamaños con los que se publica un mapa."""
    sufijo: str
    ancho: int
    calidad: int


AL_DOBLE = '-2x'
TAMANOS = (Medida(AL_DOBLE, 1920, 84), Medida('', 960, 86), Medida('-480', 480, 82))
A_TRES_MEDIOS = (Medida('-3x2', 960, 86), Medida('-3x2-480', 480, 72))         # la chica sale en la portada, que cuida su peso
DESENFOQUE = .02                      # el del relleno de esas copias, en partes de su ancho
CUADRO = 16                           # el parche se compara por cuadros de estos puntos: así un retoque chico sobre otro grande no se pierde
YA_RETOCADO = 22                      # diferencia media con el parche, de 255, que puede tener el peor cuadro de un mapa ya retocado: el WebP
                                      # le quita color a lo chico y encendido (en el mapa del mundo, el sombrero de la Tienda de Magia)


def configura(argumentos) -> None:
    argumentos.add_argument('--jrov', help='la carpeta con los mapas que JROV dibujó de nuevo (datos/mapas.json dice sus nombres)')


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
    pintado = puntos[..., 3] / 255           # un punto a medio pintar cuenta a medias
    diferencia, cuantos = _por_cuadros(np.abs(puesto - puntos[..., :3]).mean(axis=2) * pintado), _por_cuadros(pintado)
    con_pintura = cuantos >= min(CUADRO * CUADRO / 4, cuantos.max())        # las esquinas con dos o tres puntos no dicen nada
    return (diferencia[con_pintura] / cuantos[con_pintura]).max() < YA_RETOCADO


def _guarda(sitio: Sitio, relativa: str, imagen: Image.Image, calidad: int) -> bool:
    salida = io.BytesIO()
    imagen.save(salida, 'WEBP', quality=calidad, method=6)
    return sitio.escribe_bytes(relativa, salida.getvalue())


def _en_sus_tamanos(sitio: Sitio, nombre: str, mapa: Image.Image) -> bool:
    cambio = [_guarda(sitio, 'img/%s%s.webp' % (nombre, sufijo), imagenes.a_lo_ancho(mapa, ancho), calidad) for sufijo, ancho, calidad in TAMANOS]
    return any(cambio)


def a_tres_medios(mapa: Image.Image, ancho: int) -> Image.Image:
    """El mapa entero en un marco de 3 a 2. Lo que sobra del marco es el mismo mapa, más grande y fuera de foco."""
    alto = round(ancho * 2 / 3)
    marco = imagenes.recorta_al_centro(mapa, 3 / 2).resize((ancho, alto), Image.LANCZOS).filter(ImageFilter.GaussianBlur(ancho * DESENFOQUE))
    escala = min(ancho / mapa.width, alto / mapa.height)
    adentro = mapa.resize((round(mapa.width * escala), round(mapa.height * escala)), Image.LANCZOS)
    marco.paste(adentro, ((ancho - adentro.width) // 2, (alto - adentro.height) // 2))
    return marco


def con_su_alto(pagina: str, nombre: str, mapa: Image.Image) -> str:
    """La página con el alto de ese mapa: así el navegador le guarda su lugar antes de que llegue."""
    medidas = re.compile(r'(<img src="img/%s\.webp"[^>]* width="%d" height=")\d+(")' % (re.escape(nombre), zonas.ANCHO))
    return medidas.sub(r'\g<1>%d\2' % round(zonas.ANCHO * mapa.height / mapa.width), pagina)


def _mapa_al_dia(sitio: Sitio, nombre: str, retoque: dict, carpeta_de_jrov: str | None) -> Image.Image | None:
    """El mapa al doble como debe quedar, o nada si el que está ya es así."""
    if 'original' in retoque:
        if not carpeta_de_jrov:
            return None
        mapa = imagenes.a_lo_ancho(imagenes.abre(os.path.join(carpeta_de_jrov, retoque['original']), 'RGB'), TAMANOS[0].ancho)
    else:
        mapa = _abre(sitio.ruta('img/%s%s.webp' % (nombre, AL_DOBLE)))
    if 'parche' in retoque:
        parche, esquina = _abre(os.path.join(CARPETA, 'recursos', 'mapas', retoque['parche'] + '.webp'), 'RGBA'), tuple(retoque['esquina'])
        if 'original' not in retoque and ya_esta(mapa, parche, esquina):
            return None
        mapa.paste(parche, esquina, parche)
    return mapa


def pon(sitio: Sitio, nombre: str, retoque: dict, carpeta_de_jrov: str | None = None) -> bool:
    """Deja un mapa al día en todos sus tamaños. Devuelve si hizo falta."""
    mapa = _mapa_al_dia(sitio, nombre, retoque, carpeta_de_jrov)
    if mapa is None:
        return False
    cambio = _en_sus_tamanos(sitio, nombre, mapa)
    if retoque.get('aTresMedios'):
        for sufijo, ancho, calidad in A_TRES_MEDIOS:
            cambio |= _guarda(sitio, 'img/%s%s.webp' % (nombre, sufijo), a_tres_medios(mapa, ancho), calidad)
    if not cambio:
        return False
    if 'deNoche' in retoque:
        placas = zonas.letreros_de(sitio.lee(retoque['deNoche']['pagina']))
        _en_sus_tamanos(sitio, retoque['deNoche']['mapa'], noche.de_noche(mapa, placas, escala=mapa.width / zonas.ANCHO))
    if 'original' in retoque:
        sitio.cambia(nombre + '.html', lambda pagina: con_su_alto(pagina, nombre, mapa))
    return True


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    al_dia = [nombre for nombre, retoque in dato('mapas').items() if pon(sitio, nombre, retoque, opciones.jrov)]
    print('mapas: %s' % (', '.join(al_dia) or 'todo estaba al día'))
