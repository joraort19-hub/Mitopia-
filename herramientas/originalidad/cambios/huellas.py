"""Qué ilustraciones ya se rotularon (datos/huellas.json): así un paso que se vuelve a correr no guarda dos veces la misma imagen."""
import hashlib
import json
import os

from comun.sitio import Sitio

from cambios import CARPETA

ARCHIVO = os.path.join(CARPETA, 'datos', 'huellas.json')


def de(sitio: Sitio, relativa: str) -> str:
    with open(sitio.ruta(relativa), 'rb') as archivo:
        return hashlib.sha256(archivo.read()).hexdigest()[:16]


def lee() -> dict[str, str]:
    if not os.path.exists(ARCHIVO):
        return {}
    with open(ARCHIVO, encoding='utf-8') as archivo:
        return json.load(archivo)


def guarda(huellas: dict[str, str]) -> None:
    with open(ARCHIVO, 'w', encoding='utf-8') as archivo:
        json.dump(huellas, archivo, indent=1, sort_keys=True)
        archivo.write('\n')
