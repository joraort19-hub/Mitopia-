"""El portal, visto desde las herramientas de Python: sus datos, su versión y cómo se arma ``portal.js``.

``portal.js`` no se escribe a mano ni con parches: sale de los módulos de ``herramientas/portal/src``. Un paso que necesita
cambiar algo suyo cambia ahí sus datos (``cambia_los_datos``) y el cierre de la versión lo vuelve a armar (``arma``).
"""
import json
import os
import re
import subprocess
from typing import Callable

from comun.sitio import Sitio

CARPETA = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'portal')
_VERSION = re.compile(r"(?<=export const VERSION = ')[^']*(?=';)")
_CLAVE_DE_LOS_RETRATOS = re.compile(r"(?<=export const CLAVE_DE_LOS_RETRATOS = ')[^']*(?=';)")


class NoSeArma(Exception):
    """La fuente del portal no compila, o faltan sus dependencias."""


def lee_el_modulo(ruta: str) -> str:
    """El texto de un módulo de la fuente: ``lee_el_modulo('juegos/aventura.js')``."""
    with open(os.path.join(CARPETA, 'src', *ruta.split('/')), encoding='utf-8') as archivo:
        return archivo.read()


def _ruta_de_los_datos(nombre: str) -> str:
    return os.path.join(CARPETA, 'src', 'datos', nombre + '.json')


def lee_los_datos(nombre: str):
    """Lee ``src/datos/<nombre>.json``."""
    with open(_ruta_de_los_datos(nombre), encoding='utf-8') as archivo:
        return json.load(archivo)


def cambia_los_datos(nombre: str, cambio: Callable) -> None:
    """Aplica ``cambio(tabla)`` a ``src/datos/<nombre>.json`` y lo deja con el formato del resto de la fuente."""
    tabla = lee_los_datos(nombre)
    cambio(tabla)
    with open(_ruta_de_los_datos(nombre), 'w', encoding='utf-8') as archivo:
        json.dump(tabla, archivo, ensure_ascii=False)
    _corre('npx', 'prettier', '--write', _ruta_de_los_datos(nombre))


def con_la_version(fuente: str, version: str, retratos_nuevos: bool) -> str:
    """``src/version.js`` con la versión que dice el pie de cada página.

    Con ``retratos_nuevos`` cambia también la clave de los retratos que cada navegador tiene guardados: los de versiones
    anteriores dejan de valer y se vuelven a dibujar.
    """
    cambios = [(_VERSION, version)]
    if retratos_nuevos:
        cambios.append((_CLAVE_DE_LOS_RETRATOS, 'a' + version.replace('.', '')))
    for patron, valor in cambios:
        fuente, hallados = patron.subn(valor, fuente)
        if hallados != 1:
            raise ValueError('src/version.js no trae una sola vez lo que busca %s' % patron.pattern)
    return fuente


def pon_la_version(version: str, retratos_nuevos: bool) -> None:
    fuente = con_la_version(lee_el_modulo('version.js'), version, retratos_nuevos)
    with open(os.path.join(CARPETA, 'src', 'version.js'), 'w', encoding='utf-8') as archivo:
        archivo.write(fuente)


def arma(sitio: Sitio) -> None:
    """Escribe el ``portal.js`` del sitio a partir de su fuente."""
    _corre('node', 'build.mjs', 'arma', sitio.ruta('portal.js'))


def _corre(*orden: str) -> None:
    if not os.path.isdir(os.path.join(CARPETA, 'node_modules')):
        raise NoSeArma('faltan las dependencias del portal: corre «npm ci» en herramientas/portal')
    hecho = subprocess.run(orden, cwd=CARPETA, capture_output=True, text=True, encoding='utf-8')
    if hecho.returncode:
        raise NoSeArma(hecho.stdout + hecho.stderr)
