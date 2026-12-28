"""La lista de todo lo que se ha vendido en Mitopía (``datos/vendidos.json``), al día.

Suma lo que hay hoy en el catálogo y los accesorios que ya se despidieron (la tabla con la que el portal devuelve lo que
costaron). Nunca quita nada. Se corre cada vez que una versión trae objetos nuevos; si falta, el paso ``revisa`` lo dice.
"""
import json
import os

from comun import portal
from comun.productos import ACCESORIO
from comun.sitio import Sitio

from cambios import CARPETA
from cambios.revisa import CON_DEVOLUCION, en_el_catalogo, vendidos

LISTA = os.path.join(CARPETA, 'datos', 'vendidos.json')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def en_renglones(claves) -> str:
    """La lista en JSON, con una clase de cosa por renglón, para que se vea qué cambió."""
    por_tipo: dict[str, list[str]] = {}
    for tipo, id_ in sorted(claves):
        por_tipo.setdefault(tipo, []).append(id_)
    return '{\n%s\n}\n' % ',\n'.join('%s: %s' % (json.dumps(tipo), json.dumps(ids)) for tipo, ids in por_tipo.items())


def ejecuta(opciones) -> None:
    antes = vendidos()
    despues = antes | en_el_catalogo(Sitio(opciones.sitio)) | {(ACCESORIO, id_) for id_ in portal.lee_los_datos(CON_DEVOLUCION)}
    with open(LISTA, 'w', encoding='utf-8') as archivo:
        archivo.write(en_renglones(despues))
    print('inventario: %d cosas vendidas, %d nuevas' % (len(despues), len(despues - antes)))
