"""Datos (``datos/*.json``) y recursos (``recursos/``: fuentes de JavaScript, CSS y HTML) de la integración."""
import json
import os

_PAQUETE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARPETA = os.path.join(_PAQUETE, 'datos')
RECURSOS = os.path.join(_PAQUETE, 'recursos')


def _ruta(nombre: str) -> str:
    return os.path.join(CARPETA, nombre + '.json')


def lee(nombre: str):
    """Lee ``datos/<nombre>.json``."""
    with open(_ruta(nombre), encoding='utf-8') as archivo:
        return json.load(archivo)


def escribe(nombre: str, contenido) -> None:
    """Escribe ``datos/<nombre>.json`` legible (una sangría por nivel) para que sus cambios se puedan revisar."""
    with open(_ruta(nombre), 'w', encoding='utf-8') as archivo:
        json.dump(contenido, archivo, ensure_ascii=False, indent=1)
        archivo.write('\n')


def fichas_de(prefijo: str) -> dict:
    """Entradas del cruce cuyo id empieza con ``prefijo`` («int-», «jue-», «esc-»), sin el prefijo en la clave."""
    return {ficha[len(prefijo):]: dato for ficha, dato in lee('cruce').items() if ficha.startswith(prefijo)}


def recurso(nombre: str) -> str:
    """Texto de ``recursos/<nombre>``: lo que los pasos copian al sitio (código, estilos, plantillas)."""
    with open(os.path.join(RECURSOS, nombre), encoding='utf-8') as archivo:
        return archivo.read()
