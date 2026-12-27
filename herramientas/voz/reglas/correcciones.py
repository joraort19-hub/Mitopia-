"""La tabla de correcciones (``datos/correcciones.json``): qué decía el sitio y cómo se dice ahora.

Cada tema trae su regla, su porqué y sus cambios ``[dice, queda]``. Un cambio se hace solo dentro de lo que se lee
(``reglas/textos.py``), nunca en el código, y solo si la frase está suelta: «tu criatura» no toca «tu criaturas».
Se hacen en el orden de la tabla, de la frase más larga a la más corta. Un tercer elemento acota el cambio:

 {"entero": true}     solo si es todo el texto (un botón, una etiqueta), sin contar los espacios de las orillas
 {"en": "<patrón>"}   solo en los archivos cuyo nombre cumple el patrón
 {"llaves": true}     también en las llaves de una tabla de JavaScript, cuando la llave es lo que se lee

Un tema con «noticias_desde» deja como estaban las noticias de antes de esa versión: cuentan lo que pasó, con los nombres
de entonces.
"""
import re
from collections.abc import Callable, Iterable
from typing import NamedTuple

from reglas.textos import CLAVE, Texto

ESPACIO_DURO = '\u00a0'
HOY = (99,)
# Una noticia de El Heraldo, o el renglón de una versión en novedades.html.
_UNA_NOTICIA = re.compile(r'<article class="(?:noticia|archivada)\b[^>]*\bid="n(\d+)-(\d+)".*?</article>'
                          r'|<li><b class="version">(\d+)\.(\d+)</b>.*?(?=<li><b class="version">|</details>)', re.S)
_HORA = re.compile(r'(?<=\d) (?=[ap]\. m\.)|(?<=\d[ \u00a0][ap]\.) (?=m\.)')


class Correccion(NamedTuple):
    dice: str
    queda: str
    entero: bool
    llaves: bool
    en: re.Pattern | None
    noticias_desde: tuple[int, ...]
    busca: re.Pattern

    def vale_en(self, archivo: str) -> bool:
        return self.en is None or self.en.search(archivo) is not None


def en_numeros(escrita: str) -> tuple[int, ...]:
    return tuple(map(int, escrita.split('.')))


def con_espacios_duros(texto: str) -> str:
    """«7:12 a. m.» no se parte entre dos renglones."""
    return _HORA.sub(ESPACIO_DURO, texto)


def _patron(dice: str, entero: bool) -> re.Pattern:
    letra = r'[^\W\d_]'
    if entero:
        return re.compile(r'\A(\s*)%s(\s*)\Z' % re.escape(dice.strip()))
    antes = r'(?<!%s)' % letra if dice[0].isalpha() else ''
    despues = r'(?!%s)' % letra if dice[-1].isalpha() else ''
    return re.compile(antes + re.escape(dice) + despues)


def lee(tabla: Iterable[dict]) -> list[Correccion]:
    """La tabla, lista para usarse."""
    correcciones = []
    for tema in tabla:
        for dice, queda, *condiciones in tema['cambios']:
            condicion = condiciones[0] if condiciones else {}
            entero = condicion.get('entero', False)
            correcciones.append(Correccion(dice, con_espacios_duros(queda), entero, condicion.get('llaves', False),
                                           re.compile(condicion['en']) if 'en' in condicion else None,
                                           en_numeros(tema.get('noticias_desde', '0')), _patron(dice, entero)))
    return correcciones


def corrige_texto(texto: str, correcciones: Iterable[Correccion]) -> str:
    """Un solo texto, ya separado del código."""
    for correccion in correcciones:
        if correccion.dice.strip() not in texto:
            continue
        if correccion.entero:
            texto = correccion.busca.sub(lambda orillas: orillas[1] + correccion.queda + orillas[2], texto)
        else:
            texto = correccion.busca.sub(lambda _: correccion.queda, texto)
    return texto


def de_que_version(contenido: str, fuera: tuple[int, ...]) -> Callable[[int], tuple[int, ...]]:
    """Una función que dice de qué versión es la noticia que hay en un punto de la página; lejos de ellas, ``fuera``."""
    noticias = [(noticia.start(), noticia.end(), tuple(int(numero) for numero in noticia.groups() if numero))
                for noticia in _UNA_NOTICIA.finditer(contenido)]
    return lambda donde: next((version for inicio, fin, version in noticias if inicio <= donde < fin), fuera)


def corrige(archivo: str, contenido: str, textos: Iterable[Texto], correcciones: Iterable[Correccion], cuenta_de: tuple[int, ...] = HOY) -> str:
    """``contenido`` con sus textos corregidos y todo lo demás igual. ``cuenta_de``: hasta qué versión cuenta lo que no es una noticia."""
    aqui = [correccion for correccion in correcciones if correccion.vale_en(archivo)]
    version_en = de_que_version(contenido, cuenta_de)
    pedazos, desde = [], 0
    for texto in textos:
        version = version_en(texto.inicio)
        corregido = corrige_texto(texto.texto, [correccion for correccion in aqui if version >= correccion.noticias_desde
                                                and (correccion.llaves or texto.clase != CLAVE)])
        if corregido != texto.texto:
            pedazos += [contenido[desde:texto.inicio], corregido]
            desde = texto.fin
    return ''.join(pedazos) + contenido[desde:] if pedazos else contenido
