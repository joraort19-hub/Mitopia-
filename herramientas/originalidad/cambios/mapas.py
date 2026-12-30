"""Los dos mapas que se retocan mientras llegan los nuevos: sale la multitud de la Plaza y sale el pez de Coralina.

Pega en el mapa al doble el pedazo retocado (recursos/mapas/, ver saca-parches.py), escribe los letreros que cambian de nombre y vuelve
a sacar los demás tamaños. No quita calidad de más: si el mapa del sitio ya está retocado, no se vuelve a guardar.

Los letreros van pintados en el mapa con Fredoka seminegra. Se borra solo el renglón y se escribe encima con la misma letra, el mismo
cuerpo y el mismo apoyo; la placa, su borde y su lugar (``data-etq``) no cambian.
"""
import io
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from comun.sitio import Sitio

from cambios import CARPETA, dato

FUENTE = 'fuentes/fredoka-600.woff2'
INTERLINEA = 38
CLARO = 190                           # de aquí para arriba, un punto de una placa lisa es placa y no letra
# Cómo está rotulado cada mapa: cuerpo de la letra, su color, su sombra (color y cuánto se corre) y de qué
# columnas se copia la placa (None: es lisa).
ESTILOS = {
    'crema': {'cuerpo': 33, 'tinta': (26, 24, 20), 'sombra': None, 'placa': None},
    'arrecife': {'cuerpo': 30, 'tinta': (255, 255, 255), 'sombra': ((31, 84, 98), 2), 'placa': (437, 441)},
}
TAMANOS = (('-2x', 1920, 84), ('', 960, 86), ('-480', 480, 82))      # sufijo, ancho y calidad con los que se publicaron
A_TRES_MEDIOS = (('-3x2', 960, 640, 86), ('-3x2-480', 480, 320, 82))
YA_RETOCADO = 6                       # diferencia media con el parche, de 255, por debajo de la cual el mapa ya lo tiene


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _abre(ruta: str, modo: str) -> Image.Image:
    with Image.open(ruta) as imagen:
        return imagen.convert(modo)


def _ya_esta(mapa: Image.Image, parche: Image.Image, esquina: tuple[int, int]) -> bool:
    puesto = np.asarray(mapa.crop((*esquina, esquina[0] + parche.width, esquina[1] + parche.height))).astype(int)
    puntos = np.asarray(parche).astype(int)
    return np.abs(puesto - puntos[..., :3])[puntos[..., 3] > 0].mean() < YA_RETOCADO


def _color_de_la_placa(mapa: Image.Image, caja: list[int], columnas: tuple[int, int] | None) -> np.ndarray:
    """De qué color es la placa en cada renglón de la caja: el de sus columnas sin letra o, si es lisa, el de sus puntos claros."""
    izquierda, arriba, derecha, abajo = caja
    if columnas:
        return np.median(np.asarray(mapa.crop((columnas[0], arriba, columnas[1], abajo))), axis=1)
    puntos = np.asarray(mapa.crop((izquierda, arriba, derecha, abajo))).reshape(-1, 3)
    return np.tile(np.median(puntos[puntos.min(axis=1) > CLARO], axis=0), (abajo - arriba, 1))


def rotula(mapa: Image.Image, letrero: dict, fuente: str) -> None:
    """Borra lo que decía una placa y escribe lo nuevo."""
    estilo = ESTILOS[letrero.get('estilo', 'crema')]
    izquierda, arriba, derecha, abajo = letrero['limpia']
    placa = _color_de_la_placa(mapa, letrero['limpia'], estilo['placa'])
    limpia = Image.new('L', (derecha - izquierda, abajo - arriba), 0)
    ImageDraw.Draw(limpia).rounded_rectangle((0, 0, limpia.width - 1, limpia.height - 1), letrero.get('radio', 0), fill=255)
    mapa.paste(Image.fromarray(np.repeat(placa[:, None], limpia.width, axis=1).round().astype(np.uint8)), (izquierda, arriba), limpia)
    pluma, letra = ImageDraw.Draw(mapa), ImageFont.truetype(fuente, letrero.get('cuerpo', estilo['cuerpo']))
    for numero, renglon in enumerate(letrero['renglones']):
        x, y = letrero['centro'], letrero['apoyo'] + numero * INTERLINEA
        if estilo['sombra']:
            color, corrida = estilo['sombra']
            pluma.text((x + corrida, y + corrida), renglon, font=letra, fill=color, anchor='ms')
        pluma.text((x, y), renglon, font=letra, fill=estilo['tinta'], anchor='ms')


def _guarda(sitio: Sitio, relativa: str, imagen: Image.Image, calidad: int) -> bool:
    salida = io.BytesIO()
    imagen.save(salida, 'WEBP', quality=calidad, method=6)
    return sitio.escribe_bytes(relativa, salida.getvalue())


def _a_tres_medios(sitio: Sitio, nombre: str, mapa: Image.Image) -> None:
    """La copia de 3 a 2 de la portada y los juegos: el mapa entero, con los lados que ya tenía."""
    for sufijo, ancho, alto, calidad in A_TRES_MEDIOS:
        relativa = 'img/%s%s.webp' % (nombre, sufijo)
        marco = _abre(sitio.ruta(relativa), 'RGB')
        adentro = mapa.resize((round(alto * mapa.width / mapa.height), alto), Image.LANCZOS)
        marco.paste(adentro, ((ancho - adentro.width) // 2, 0))
        _guarda(sitio, relativa, marco, calidad)


def retoca(sitio: Sitio, nombre: str, cambio: dict) -> bool:
    """Retoca un mapa en todos sus tamaños. Devuelve si hizo falta."""
    mapa = _abre(sitio.ruta('img/%s-2x.webp' % nombre), 'RGB')
    esquina = tuple(cambio['retoque']['esquina'])
    parche = _abre(os.path.join(CARPETA, 'recursos', 'mapas', cambio['retoque']['parche'] + '.webp'), 'RGBA')
    if _ya_esta(mapa, parche, esquina):
        return False
    mapa.paste(parche, esquina, parche)
    for letrero in cambio['letreros']:
        rotula(mapa, letrero, sitio.ruta(FUENTE))
    for sufijo, ancho, calidad in TAMANOS:
        medida = mapa if ancho == mapa.width else mapa.resize((ancho, round(ancho * mapa.height / mapa.width)), Image.LANCZOS)
        _guarda(sitio, 'img/%s%s.webp' % (nombre, sufijo), medida, calidad)
    if cambio.get('a_tres_medios'):
        _a_tres_medios(sitio, nombre, mapa)
    return True


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    retocados = [nombre for nombre, cambio in dato('mapas').items() if retoca(sitio, nombre, cambio)]
    print('mapas: %s' % (', '.join(retocados) or 'todo estaba al día'))
