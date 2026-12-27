"""Los productos de Mitopía (comidas, accesorios, pinceles y piezas del cuarto), leídos de los datos que usa el sitio."""
import json
from dataclasses import dataclass

from comun import catalogo, parches
from comun.sitio import Sitio

COMIDA, ACCESORIO, PINCEL, PIEZA = 'com', 'acc', 'pin', 'pz'      # como los llama el portal; la pieza va en el Cuarto
Clave = tuple[str, str]                               # (tipo, id)

_LISTA_DE_PIEZAS = 'var MB243='
_POR_CIEN = 100                                       # en los datos, el precio de un accesorio va en cientos


@dataclass(frozen=True)
class Producto:
    """Algo que se puede tener. Sin tierras, es de todas."""
    tipo: str
    id: str
    nombre: str
    precio: int
    tierras: tuple[str, ...]
    fuente: str                                       # de dónde sale: «b:…», «t:<tierra>», «z», «p», «g:…», «mb» o «au»
    familia: str = ''                                 # solo las piezas del cuarto: «Neón Aurora»
    rareza: str = ''

    @property
    def clave(self) -> Clave:
        return self.tipo, self.id


def _datos(sitio: Sitio) -> dict:
    texto = sitio.lee(sitio.unico('datos.*.js'))
    desde = texto.find('window.MDAT=')
    if desde < 0:
        raise parches.ParcheNoAplica('datos.*.js no empieza con window.MDAT=')
    return json.JSONDecoder().raw_decode(texto, desde + len('window.MDAT='))[0]


def _piezas(sitio: Sitio) -> list[Producto]:
    portal = sitio.lee('portal.js')
    desde = portal.find(_LISTA_DE_PIEZAS)
    if desde < 0:
        raise parches.ParcheNoAplica('portal.js no trae la lista de piezas del cuarto (%s)' % _LISTA_DE_PIEZAS)
    filas = json.JSONDecoder().raw_decode(portal, desde + len(_LISTA_DE_PIEZAS))[0]
    return [Producto(PIEZA, clave, nombre, precio, (fuente[2:],) if fuente.startswith('t:') else (), fuente, familia)
            for clave, nombre, precio, _lugar, _escala, fuente, familia, *_resto in filas]


def lee(sitio: Sitio) -> list[Producto]:
    """Todos los productos del sitio, en el orden de sus datos."""
    datos = _datos(sitio)
    productos = [Producto(COMIDA, clave, fila[0], fila[5], (), '') for clave, fila in datos['com'].items()]
    productos += [Producto(PINCEL, clave, fila[0], fila[1], (), '') for clave, fila in datos['pin'].items()]
    for filas in catalogo.lee(sitio.lee(sitio.unico('catalogo.*.js')))['acc'].values():
        for clave, nombre, precio, rareza, tierras, _premio, fuente, *_dibujo in filas:
            productos.append(Producto(ACCESORIO, clave, nombre, precio * _POR_CIEN, tuple(tierras or ()), str(fuente),
                                      rareza=datos['rz'][rareza]))
    return productos + _piezas(sitio)
