"""``img/personajes/``: los 41 retratos como figura suelta (``<id>.webp``) y como calcomanía (``<id>-c.webp``), a partir de los avatares.

Los personajes, su lugar y su historia están en ``herramientas/portal/src/datos/personajes.json``. Las figuras van recortadas al ras y
cada una mide distinto: sus medidas quedan en ``figuras.json``, junto a los personajes, y hay que volver a armar el portal.
"""
import json
import os

from comun.sitio import Sitio

from cambios import sin_opciones
from dibujos import figuras

configura = sin_opciones

DATOS = 'herramientas/portal/src/datos/personajes.json'
MEDIDAS = 'herramientas/portal/src/datos/figuras.json'


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    carpeta = sitio.carpeta('img/personajes')
    with open(sitio.ruta(DATOS), encoding='utf-8') as datos:
        personajes = [uno['id'] for de_un_lugar in json.load(datos).values() for uno in de_un_lugar]
    medidas = {}
    for nombre in personajes:
        figura = figuras.figura(sitio.ruta('img/avatares'), nombre)
        medidas[nombre] = list(figura.size)
        figura.save(os.path.join(carpeta, nombre + '.webp'), quality=90, alpha_quality=95, method=6)
        figuras.calcomania(figura).save(os.path.join(carpeta, nombre + '-c.webp'), quality=88, alpha_quality=90, method=6)
    sitio.escribe(MEDIDAS, '{\n%s\n}\n' % ',\n'.join('  "%s": %s' % (nombre, json.dumps(medida)) for nombre, medida in medidas.items()))
    print('personajes: %d figuras y sus calcomanías' % len(personajes))
