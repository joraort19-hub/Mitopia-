"""El registro de los dibujos: de dónde salió cada uno, si ya se comparó y cuáles se están dibujando de nuevo.

 - datos/registro.json lo escribe una persona. Por cada carpeta de imágenes, de dónde salieron sus dibujos (``ORIGENES``); los que están
   ``porRedibujar``, con todo lo que se hace con ellos, y los ``revisados`` a ojo que la comparación señaló sin razón.
 - datos/comparados.json lo escribe compara.py con ``--anota``: la huella de cada archivo ya comparado. Si un dibujo entra o cambia, su huella
   no está ahí y el paso «revisa» lo dice.
"""
import fnmatch
import hashlib
import json
import os
from typing import NamedTuple

from comun.sitio import Sitio

from cambios import CARPETA, dato

IMAGENES = ('.webp', '.jpg', '.jpeg', '.png', '.avif', '.svg')
ORIGENES = {
    'jrov': 'lo entregó JROV',
    'codigo': 'se pintó con código de este repositorio',
    'deriva': 'sale de otro dibujo del sitio',
    'sin-anotar': 'es de antes de este registro y no quedó escrito de dónde salió',
}
COMPARADOS = os.path.join(CARPETA, 'datos', 'comparados.json')


class PorRedibujar(NamedTuple):
    nombre: str
    archivos: list[str]          # patrones: el dibujo en todos sus tamaños
    con_el: list[str]            # patrones: lo que sale de él y hay que rehacer cuando cambie

    def incluye(self, archivo: str) -> bool:
        return any(fnmatch.fnmatchcase(archivo, patron) for patron in (*self.archivos, *self.con_el))


def imagenes(sitio: Sitio) -> list[str]:
    """Las imágenes que se publican: las de la raíz y todas las de img/."""
    return [archivo for patron in ('*', 'img/**/*') for archivo in sitio.archivos(patron) if archivo.lower().endswith(IMAGENES)]


def huella(sitio: Sitio, archivo: str) -> str:
    with open(sitio.ruta(archivo), 'rb') as contenido:
        return hashlib.sha256(contenido.read()).hexdigest()[:8]


def por_redibujar() -> list[PorRedibujar]:
    return [PorRedibujar(uno['nombre'], uno['archivos'], uno['conEl']) for uno in dato('registro')['porRedibujar']]


def revisados() -> dict[str, str]:
    """Los que la comparación señaló y una persona vio que no se parecen: archivo y por qué."""
    return dato('registro')['revisados']


def carpeta_de(archivo: str) -> str:
    return os.path.dirname(archivo) or '.'


def comparados() -> dict[str, str]:
    if not os.path.exists(COMPARADOS):
        return {}
    with open(COMPARADOS, encoding='utf-8') as archivo:
        return {os.path.normpath(os.path.join(carpeta, nombre)): suya
                for carpeta, suyos in json.load(archivo).items() for nombre, suya in suyos.items()}


def sin_comparar(sitio: Sitio) -> list[str]:
    """Los dibujos que entraron o cambiaron desde la última comparación."""
    ya = comparados()
    return [archivo for archivo in imagenes(sitio) if ya.get(archivo) != huella(sitio, archivo)]


def anota(sitio: Sitio, archivos: list[str]) -> None:
    """Guarda la huella de esos archivos y olvida la de los que ya no están. Un renglón por carpeta."""
    todas = {**comparados(), **{archivo: huella(sitio, archivo) for archivo in archivos}}
    por_carpeta: dict[str, dict[str, str]] = {}
    for archivo in sorted(todas):
        if sitio.existe(archivo):
            por_carpeta.setdefault(carpeta_de(archivo), {})[os.path.basename(archivo)] = todas[archivo]
    renglones = ',\n'.join('%s:%s' % (json.dumps(carpeta), json.dumps(suyos, ensure_ascii=False, separators=(',', ':')))
                           for carpeta, suyos in por_carpeta.items())
    with open(COMPARADOS, 'w', encoding='utf-8') as salida:
        salida.write('{\n%s\n}\n' % renglones)
