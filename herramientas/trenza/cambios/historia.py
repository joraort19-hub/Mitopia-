"""La historia completa, junta: los nudos en orden, los objetos que se acuerdan de cada uno y quién habla.

Los textos están repartidos en ``datos/nudos`` y ``datos/objetos``, un archivo por tierra. Lo que el sitio ya sabe (cómo se llama
un lugar, en qué página está, qué cara tiene un vecino) no se repite en ellos: se toma de donde vive.
"""
import json
import os
import re

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, dato

TIERRAS = tuple(dato('hilos')['tierras'])           # el orden en que se cuentan los nudos de un mismo tramo
FINAL = 'final'                          # el nudo que cierra la trenza no es de ninguna tierra
HILOS = ('raiz', 'chispa', 'engrane')

_HERRAMIENTAS = os.path.dirname(CARPETA)
_ARTICULO = re.compile(r'^(?:El|La|Los|Las) ')


def _de(*camino: str):
    with open(os.path.join(_HERRAMIENTAS, *camino), encoding='utf-8') as archivo:
        return json.load(archivo)


def los_nudos() -> list[dict]:
    """Los nudos del más viejo al último, cada uno con su «tierra»."""
    nudos = [{**nudo, 'tierra': tierra} for tierra in (*TIERRAS, FINAL) for nudo in dato('nudos/' + tierra)]
    return sorted(nudos, key=lambda nudo: (nudo.get('ultimo', False), nudo['tramo']))


def los_papeles() -> list[tuple[str, str, str, str]]:
    """Lo que recuerda cada objeto: ``(nudo, objeto, hilo, papel)``."""
    archivos = sorted(os.listdir(os.path.join(CARPETA, 'datos', 'objetos')))
    return [(nudo, objeto, hilo, papel) for archivo in archivos
            for nudo, suyos in dato('objetos/' + archivo.removesuffix('.json')).items() for objeto, (hilo, papel) in suyos.items()]


def los_personajes() -> dict[str, str]:
    """El nombre de cada personaje de los retratos: ``{'r-hojita': 'Hojita'}``."""
    return {id_: nombre for suyos in _de('portal', 'src', 'datos', 'avatares.json')['retratos'].values() for id_, nombre in suyos}


def los_lugares(sitio: Sitio) -> dict[str, dict]:
    """Los lugares con historia: ``{clave: {tierra, nombre, enFrase, pagina, escena}}``. ``escena`` es el nombre de su ilustración."""
    escenas = {clave: historia['escena'] for tierra in TIERRAS for clave, historia in _de('secretos', 'datos', 'historias', tierra + '.json').items()}
    tabla = parches.lee_tabla(sitio.lee('secretos/tablas.js'), 'export const LUGARES = ')
    return {clave: {**lugar, 'escena': escenas[clave]} for clave, lugar in tabla.items()}


def los_objetos(sitio: Sitio) -> list[str]:
    """Las claves de todos los objetos de colección del catálogo."""
    guion = sitio.lee(sitio.unico('datos-obj.*.js'))
    return list(dict.fromkeys(re.findall(r'\["([\w-]+)","', guion)))        # un par de piezas están en dos listas


def las_caras(sitio: Sitio) -> dict[str, str]:
    """El retrato de cada vecino por su nombre, desde ``img/``: los personajes, quienes atienden una tienda o un lugar
    y los de ``datos/caras.json``."""
    codice = parches.lee_tabla(sitio.lee('codice.datos.js'), 'window.MITOPIA_CODICE_DATOS=')
    caras = {}
    for lugar in codice['lugares'].values():
        if 'anfitrion' in lugar:
            nombre, retrato, _ = lugar['anfitrion']
            dibujo = retrato.replace('.svg', '.webp')
            caras.setdefault(sin_articulo(nombre), (dibujo if sitio.existe(dibujo) else retrato).removeprefix('img/'))
    caras.update(dato('caras'))
    caras.update({nombre: 'personajes/%s-c.webp' % id_ for id_, nombre in los_personajes().items()})
    return caras


def sin_articulo(nombre: str) -> str:
    """«El Mercader Dátil» y «Mercader Dátil» son la misma persona; «Azuquita, de cinco años» es Azuquita."""
    return _ARTICULO.sub('', nombre).split(',')[0]
