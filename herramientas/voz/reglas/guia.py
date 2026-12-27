"""La guía de voz en reglas que se pueden revisar solas (``datos/guia.json``): qué no se dice, qué va en su lugar y qué excepciones hay.

Cada regla es un patrón que no debe aparecer en ningún texto. Una excepción («permitido») vale en los archivos que cumplen
``en`` (o en todos) y para lo que queda dentro de su ``texto`` (o para el archivo entero), y siempre dice por qué.
Lo que una máquina no puede juzgar (el tono, si algo se entiende) está en GUIA.md.
"""
import re
from collections.abc import Iterable, Iterator
from typing import NamedTuple

from reglas.correcciones import HOY, de_que_version, en_numeros
from reglas.textos import CLAVE, Texto

_ALREDEDOR = 40


class Excepcion(NamedTuple):
    en: re.Pattern
    texto: re.Pattern | None              # None: el archivo entero

    def cubre(self, archivo: str, texto: str, inicio: int, fin: int) -> bool:
        if not self.en.search(archivo):
            return False
        return self.texto is None or any(tramo.start() <= inicio and fin <= tramo.end() for tramo in self.texto.finditer(texto))


class Regla(NamedTuple):
    regla: str
    patron: re.Pattern
    en_vez: str
    noticias_desde: tuple[int, ...]
    excepciones: tuple[Excepcion, ...]


class Falla(NamedTuple):
    archivo: str
    regla: str
    texto: str                            # lo que se lee ahí, con un poco de lo de junto
    en_vez: str

    def __str__(self) -> str:
        return '%s · %s: «%s». Va: %s' % (self.regla, self.archivo, self.texto, self.en_vez)


def lee(guia: Iterable[dict]) -> list[Regla]:
    """La guía, lista para usarse."""
    return [Regla(cada['regla'], re.compile(cada['patron']), cada['en_vez'], en_numeros(cada.get('noticias_desde', '0')),
                  tuple(Excepcion(re.compile(una.get('en', '')), re.compile(una['texto'], re.S) if 'texto' in una else None)
                        for una in cada.get('permitido', ())))
            for cada in guia]


def _con_lo_de_junto(texto: str, inicio: int, fin: int) -> str:
    return re.sub(r'\s+', ' ', texto[max(0, inicio - _ALREDEDOR):fin + _ALREDEDOR]).strip()


def fallas(archivo: str, contenido: str, textos: Iterable[Texto], guia: Iterable[Regla], cuenta_de: tuple[int, ...] = HOY) -> Iterator[Falla]:
    """Lo que se sale de la guía en un archivo."""
    version_en = de_que_version(contenido, cuenta_de)
    for texto in textos:
        if texto.clase == CLAVE:
            continue
        for regla in guia:
            if version_en(texto.inicio) < regla.noticias_desde:
                continue
            for hallado in regla.patron.finditer(texto.texto):
                if not any(excepcion.cubre(archivo, texto.texto, *hallado.span()) for excepcion in regla.excepciones):
                    yield Falla(archivo, regla.regla, _con_lo_de_junto(texto.texto, *hallado.span()), regla.en_vez)
