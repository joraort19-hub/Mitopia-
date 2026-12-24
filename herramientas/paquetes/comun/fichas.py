"""Fichas de ilustración de los paquetes de 30 y su cruce con los archivos que entrega JROV.

JROV entrega una imagen por ficha, con el nombre de la ficha (no su id). Este módulo lee la lista de un
paquete y encuentra a qué ficha corresponde cada archivo.
"""
import csv
import os
from dataclasses import dataclass

from .texto import comparable


@dataclass(frozen=True)
class Ficha:
    """Una ficha de la lista de un paquete (una fila del CSV)."""
    id: str
    nombre: str
    bloque: str
    detalle: str
    descripcion: str
    paquete: int


class CruceIncompleto(Exception):
    """Algún archivo no corresponde a ninguna ficha, o corresponde a más de una."""


def lee_paquete(carpeta_listas: str, paquete: int) -> list[Ficha]:
    """Lee ``Mitopia-paquete-NN.csv`` y devuelve sus fichas en el orden de la lista."""
    ruta = os.path.join(carpeta_listas, 'Mitopia-paquete-%02d.csv' % paquete)
    with open(ruta, encoding='utf-8-sig', newline='') as archivo:
        return [Ficha(fila['id'], fila['nombre'], fila['bloque'], fila['detalle'], fila['descripción'], paquete)
                for fila in csv.DictReader(archivo)]


def _ficha_de(nombre_archivo: str, fichas: list[Ficha], manual: dict[str, str]) -> list[Ficha]:
    """Fichas que pueden corresponder a un archivo: por regla manual, por nombre exacto o por nombre cortado."""
    nombre = comparable(os.path.splitext(nombre_archivo)[0])
    if nombre in manual:
        return [ficha for ficha in fichas if ficha.id == manual[nombre]]
    exactas = [ficha for ficha in fichas if comparable(ficha.nombre) == nombre]
    if exactas:
        return exactas
    # Un nombre largo copiado del PDF se corta en el salto de línea: «Calaveritas traviesas (Pueblo».
    return [ficha for ficha in fichas if comparable(ficha.nombre).startswith(nombre)]


def cruza(archivos: list[str], fichas: list[Ficha], manual: dict[str, str] | None = None) -> dict[str, str]:
    """Devuelve ``{id de ficha: nombre de archivo}``.

    ``manual`` resuelve los nombres que no coinciden con su ficha: ``{nombre comparable del archivo: id}``.
    Lanza ``CruceIncompleto`` si un archivo queda sin ficha, si es ambiguo o si dos archivos piden la misma.
    """
    manual = manual or {}
    cruce: dict[str, str] = {}
    problemas = []
    for archivo in sorted(archivos):
        candidatas = [ficha for ficha in _ficha_de(archivo, fichas, manual) if ficha.id not in cruce]
        if len(candidatas) == 1:
            cruce[candidatas[0].id] = archivo
        else:
            problemas.append('%s → %s' % (archivo, [ficha.id for ficha in candidatas] or 'ninguna ficha'))
    if problemas:
        raise CruceIncompleto('; '.join(problemas))
    return cruce
