"""``historias.js``: la historia de cada producto. La cuentan la lupa de coleccionista (portal) y la ficha de la Biblia.

Los textos están en ``datos/historias.json`` (de aquí) y en ``../ilustraciones/datos/objetos.json`` (cada objeto de las tierras
trae la suya). Un producto nuevo se suma en cualquiera de los dos; la prueba ``historias.test.mjs`` del portal avisa si falta alguno.
"""
import json
import os

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, dato, recurso, sin_opciones

configura = sin_opciones

ARCHIVO = 'historias.js'
DE_LAS_ILUSTRACIONES = os.path.join(os.path.dirname(CARPETA), 'ilustraciones', 'datos', 'objetos.json')


def de_las_ilustraciones() -> dict:
    with open(DE_LAS_ILUSTRACIONES, encoding='utf-8') as archivo:
        objetos = json.load(archivo)
    return {'acc:' + id_: ficha['historia'] for tabla in ('piezas', 'accesorios') for id_, ficha in objetos[tabla].items()}


def guion() -> str:
    datos = dato('historias')
    texto = recurso(ARCHIVO)
    for hueco, tabla in {
        'SUELTAS': de_las_ilustraciones() | datos['sueltas'],
        'FAMILIAS': datos['familias'],
        'ACABADOS': datos['acabados'],
        'MOTIVOS': datos['motivos'],
        'COLORES': datos['colores'],
    }.items():
        texto = texto.replace('/*%s*/' % hueco, parches.json_compacto(tabla))
    return texto


def ejecuta(opciones) -> None:
    Sitio(opciones.sitio).escribe(ARCHIVO, guion())
    print('historias: %d escritas una por una' % (len(dato('historias')['sueltas']) + len(de_las_ilustraciones())))
