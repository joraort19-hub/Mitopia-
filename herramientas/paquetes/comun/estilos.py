"""Hojas de estilo: jubilar clases que ya nadie usa.

Lee la hoja regla por regla (comentarios, textos entre comillas, ``@media`` y ``@keyframes`` incluidos) y deja igual, letra por
letra, todo lo que no era de las clases jubiladas.
"""
import re
from typing import Iterable, Iterator

_CON_REGLAS_DENTRO = re.compile(r'@(?:media|supports|container|layer)\b')
_ANIMACION = re.compile(r'@(?:-webkit-)?keyframes\s+([\w-]+)')
_LO_QUE_NO_CUENTA = re.compile(r'/\*.*?\*/|"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'', re.S)


def _a_ciegas(hoja: str) -> str:
    """La hoja del mismo largo, con los comentarios y los textos tapados: ahí una llave o un nombre no cuentan."""
    return _LO_QUE_NO_CUENTA.sub(lambda hallado: ' ' * len(hallado.group()), hoja)


def _reglas(ciega: str, desde: int, hasta: int) -> Iterator[tuple[int, int, int]]:
    """Dónde empieza el selector, dónde se abre y dónde termina cada regla de un tramo."""
    inicio = donde = desde
    while donde < hasta:
        letra = ciega[donde]
        if letra == ';':
            inicio = donde + 1
        elif letra == '{':
            hondo, fin = 1, donde + 1
            while hondo:
                hondo += {'{': 1, '}': -1}.get(ciega[fin], 0)
                fin += 1
            while ciega[inicio].isspace():
                inicio += 1
            yield inicio, donde, fin
            inicio = donde = fin
            continue
        donde += 1


def _selectores(selector: str) -> list[str]:
    """Los selectores de una lista. Las comas dentro de un paréntesis son de su selector."""
    partes, hondo, ultima = [], 0, 0
    for donde, letra in enumerate(selector):
        hondo += {'(': 1, ')': -1}.get(letra, 0)
        if letra == ',' and not hondo:
            partes.append(selector[ultima:donde])
            ultima = donde + 1
    return partes + [selector[ultima:]]


def _sin_regla(hoja: str, inicio: int, fin: int) -> str:
    """Quita un tramo y, si la línea quedó en blanco, también la línea."""
    antes = hoja.rfind('\n', 0, inicio) + 1
    if not hoja[antes:inicio].strip() and hoja[fin:fin + 1] == '\n':
        return hoja[:antes] + hoja[fin + 1:]
    return hoja[:inicio] + hoja[fin:]


def sin_clases(hoja: str, clases: Iterable[str]) -> str:
    """La hoja sin las reglas de esas clases, y sin las animaciones que solo ellas usaban."""
    jubilada = re.compile(r'\.(?:%s)(?![\w-])' % '|'.join(map(re.escape, clases)))
    sueltas = set()

    def limpia(texto: str, desde: int, hasta: int) -> str:
        ciega = _a_ciegas(texto)
        for inicio, abre, fin in reversed(list(_reglas(ciega, desde, hasta))):
            selector = texto[inicio:abre]
            if _CON_REGLAS_DENTRO.match(selector):
                largo = len(texto)
                texto = limpia(texto, abre + 1, fin - 1)
                fin -= largo - len(texto)
                if not texto[abre + 1:fin - 1].strip():
                    texto = _sin_regla(texto, inicio, fin)
            elif jubilada.search(ciega[inicio:abre]):
                quedan = [parte for parte in _selectores(selector) if not jubilada.search(parte)]
                if quedan:
                    texto = texto[:inicio] + ','.join(quedan).lstrip() + texto[abre:]
                else:
                    sueltas.update(re.findall(r'animation(?:-name)?:([^;}]*)', texto[abre:fin]))
                    texto = _sin_regla(texto, inicio, fin)
        return texto

    limpia_ya = limpia(hoja, 0, len(hoja))
    return sin_animaciones(limpia_ya, {nombre for uso in sueltas for nombre in re.findall(r'[A-Za-z][\w-]*', uso)})


def _sin_huecas(hoja: str) -> str:
    """La hoja sin los ``@media`` y ``@supports`` que se quedaron sin nada adentro."""
    for inicio, abre, fin in reversed(list(_reglas(_a_ciegas(hoja), 0, len(hoja)))):
        if _CON_REGLAS_DENTRO.match(hoja[inicio:abre]) and not hoja[abre + 1:fin - 1].strip():
            hoja = _sin_regla(hoja, inicio, fin)
    return hoja


def _todas_las_reglas(ciega: str, desde: int, hasta: int) -> Iterator[tuple[int, int, int]]:
    """Las reglas de un tramo y, en vez de cada ``@media`` o ``@supports``, las que lleva adentro."""
    for inicio, abre, fin in _reglas(ciega, desde, hasta):
        if _CON_REGLAS_DENTRO.match(ciega[inicio:abre]):
            yield from _todas_las_reglas(ciega, abre + 1, fin - 1)
        else:
            yield inicio, abre, fin


def sin_animaciones(hoja: str, nombres: Iterable[str]) -> str:
    """La hoja sin esas ``@keyframes``. La que todavía se usa en alguna regla se queda."""
    for nombre in nombres:
        ciega = _a_ciegas(hoja)
        suyas = [(inicio, fin) for inicio, abre, fin in _todas_las_reglas(ciega, 0, len(ciega))
                 if (hallada := _ANIMACION.match(ciega[inicio:abre])) and hallada.group(1) == nombre]
        usos = len(re.findall(r'(?<![\w-])%s(?![\w-])' % re.escape(nombre), ciega)) - len(suyas)
        if suyas and not usos:
            for inicio, fin in reversed(suyas):
                hoja = _sin_regla(hoja, inicio, fin)
            hoja = _sin_huecas(hoja)
    return hoja
