"""Las zonas que se tocan en un mapa, en el lugar nuevo de cada edificio y de cada letrero.

Cada edificio es un ``<area>`` con su caja (``coords``) y, si lleva letrero pintado, dónde está la placa (``data-etq``: x, y, ancho, alto y
radio de sus esquinas). En algunos mapas el letrero es otra zona, marcada con ``data-rotulo``: su caja es la misma placa. De ahí los leen el
toque, el acercamiento, el relieve (../mapa-vivo) y la versión de noche. Las medidas están en datos/zonas.json, en puntos de la página, y
cada lugar se busca por su destino, con o sin su ``en=``. Lo demás de la zona no cambia, ni tampoco su orden.
"""
import html
import re
from typing import NamedTuple

from comun import hojas, parches
from comun.sitio import Sitio

from cambios import dato

ANCHO = 960                            # el de un mapa en la página: en esos puntos van las cajas y los letreros
_ZONA = re.compile(r'<area\b[^>]*>')
_DESTINO = re.compile(r'\bhref="([^"]+)"')
_CAJA = re.compile(r'\bcoords="[^"]*"')
_LETRERO = re.compile(r'\bdata-etq="([^"]*)"')
_ES_LETRERO = ' data-rotulo '


class Letrero(NamedTuple):
    x: float
    y: float
    ancho: float
    alto: float
    radio: float


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def letreros_de(pagina: str) -> list[Letrero]:
    """Los letreros pintados en el mapa de una página."""
    return [Letrero(*map(float, medidas.split('|'))) for medidas in _LETRERO.findall(pagina)]


def _medidas(numeros: list[float], entre: str) -> str:
    return entre.join('%g' % numero for numero in numeros)


def acomoda(pagina: str, lugares: dict[str, dict]) -> str:
    """La página con cada zona de ``lugares`` (por su destino) en su caja y con su letrero nuevos."""
    acomodadas = set()

    def una(hallazgo: re.Match) -> str:
        zona = hallazgo.group()
        completo = html.unescape(_DESTINO.search(zona).group(1))
        destino = completo if completo in lugares else hojas.sin_lugar(completo)
        if destino not in lugares:
            return zona
        acomodadas.add(destino)
        caja, letrero = lugares[destino].get('caja'), lugares[destino].get('letrero')
        if letrero:
            zona = _LETRERO.sub('data-etq="%s"' % _medidas(letrero, '|'), zona)
            if _ES_LETRERO in zona:
                x, y, ancho, alto = letrero[:4]
                caja = [x, y, x + ancho, y + alto]
        return _CAJA.sub('coords="%s"' % _medidas(caja, ','), zona) if caja else zona

    nueva = _ZONA.sub(una, pagina)
    if faltan := set(lugares) - acomodadas:
        raise parches.ParcheNoAplica('el mapa no tiene las zonas de %s' % ', '.join(sorted(faltan)))
    return nueva


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    cambiadas = [pagina for pagina, lugares in dato('zonas').items() if sitio.cambia(pagina, lambda texto: acomoda(texto, lugares))]
    print('zonas: %s' % (', '.join(cambiadas) or 'todo estaba al día'))
