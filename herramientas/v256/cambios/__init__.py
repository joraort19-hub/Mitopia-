"""Los cambios de la v25.6, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``.

Aquí queda lo que comparten: leer un recurso o un dato de esta carpeta, aplicar una lista de cambios exactos y
quitar lo que sobra (tramos de código, reglas de estilo).
"""
import json
import os

from comun import parches

_V256 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RECURSOS = os.path.join(_V256, 'recursos')
DATOS = os.path.join(_V256, 'datos')

# Un cambio exacto: (qué es, texto de antes, texto nuevo).
Cambio = tuple[str, str, str]
# Un tramo que sobra: (qué es, texto con el que empieza, texto con el que acaba). Se quita entero, marcas incluidas.
Tramo = tuple[str, str, str]


def recurso(nombre: str) -> str:
    """Texto de ``recursos/<nombre>``: lo que los pasos copian al sitio (código, estilos, la noticia)."""
    with open(os.path.join(RECURSOS, nombre), encoding='utf-8') as archivo:
        return archivo.read()


def dato(nombre: str):
    """Contenido de ``datos/<nombre>.json``."""
    with open(os.path.join(DATOS, nombre + '.json'), encoding='utf-8') as archivo:
        return json.load(archivo)


def aplica(texto: str, cambios: tuple[Cambio, ...]) -> str:
    """Aplica en orden una lista de cambios exactos. Si uno no encuentra su texto de partida, dice cuál fue."""
    for que_es, viejo, nuevo in cambios:
        try:
            texto = parches.reemplaza(texto, viejo, nuevo)
        except parches.ParcheNoAplica as error:
            raise parches.ParcheNoAplica('%s: %s' % (que_es, error)) from None
    return texto


def quita_tramos(texto: str, tramos: tuple[Tramo, ...]) -> str:
    """Quita en orden cada tramo, de su inicio a su fin. Un tramo que ya no está se salta."""
    for que_es, inicio, fin in tramos:
        try:
            texto = parches.quita_entre(texto, inicio, fin)
        except parches.ParcheNoAplica as error:
            raise parches.ParcheNoAplica('%s: %s' % (que_es, error)) from None
    return texto


def quita_lo_que_sobra(texto: str, sobras: list[str]) -> str:
    """Quita cada texto exacto de la lista (una regla de estilo, un enlace). Lo que ya no está se salta."""
    for sobra in sobras:
        texto = parches.quita(texto, sobra)
    return texto
