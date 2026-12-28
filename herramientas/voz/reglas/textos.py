"""Los textos que una persona lee (o que un lector de pantalla dice) en un archivo del sitio, y el lugar exacto donde están.

Un archivo del sitio mezcla lo que se lee con lo que hace que funcione: «criatura» es una palabra en un letrero, pero
también el nombre de una página, de una clase y de un dato guardado. Aquí se separan las dos cosas, para corregir solo la
primera y para que el revisor no confunda una con otra.

 de_html(texto)    lo que hay entre las etiquetas, los atributos que se leen (``ATRIBUTOS``) y lo de sus guiones
 de_guion(texto)   las cadenas de JavaScript que dicen algo; si una cadena es un pedazo de página, solo lo que se lee de él

No es un intérprete: reconoce lo justo para no equivocarse con el código de este sitio (``pruebas/prueba_textos.py`` lo
compara contra un analizador de verdad).
"""
import re
from collections.abc import Iterator
from typing import NamedTuple

LETRERO, ATRIBUTO, CLAVE = 'letrero', 'atributo', 'clave'

# Los atributos que alguien lee u oye. «content» es de las etiquetas <meta> que describen la página al compartirla.
ATRIBUTOS = frozenset((
    'alt', 'title', 'aria-label', 'aria-description', 'aria-valuetext', 'placeholder', 'label', 'data-titulo', 'data-nombre', 'data-meta',
    'data-desc', 'data-dia-txt', 'data-frases', 'data-nota', 'data-confirma', 'data-busca', 'content',
))


class Texto(NamedTuple):
    inicio: int
    fin: int
    texto: str                 # tal como está escrito en el archivo
    clase: str                 # LETRERO, ATRIBUTO o CLAVE (la llave de una tabla: a veces se ve, a veces no)


# ---------- páginas y pedazos de página ----------

class _Estado(NamedTuple):
    """En qué parte de una página quedó la lectura: un pedazo suelto puede empezar o acabar a la mitad de una etiqueta."""
    donde: str
    atributo: str = ''
    comilla: str = ''


_AFUERA, _ETIQUETA, _VALOR, _CRUDO = 'afuera', 'etiqueta', 'valor', 'crudo'
AFUERA = _Estado(_AFUERA)
_ABRE = re.compile(r'<!--.*?-->|<!\w[^>]*>|<(/?)([a-zA-Z][\w-]*)', re.S)
_EN_LA_ETIQUETA = re.compile(r'(?P<fin>/?>)|(?P<atributo>[\w:.-]+)\s*=\s*\\?(?P<comilla>["\'])|[\w:.-]+\s*=\s*[^\s"\'>\\]+|[^\s>=]+|.', re.S)
_SIN_TEXTO = ('style', 'script')
_SALTO_ESCRITO = re.compile(r'(?:\\[nrt])+')


def _recorre(texto: str, desde: int, hasta: int, estado: _Estado) -> tuple[list[Texto], _Estado]:
    """Lee ``texto[desde:hasta]`` como página, empezando en ``estado``. Devuelve lo que se lee y dónde quedó."""
    hallados: list[Texto] = []
    donde, atributo, comilla = estado
    etiqueta = atributo if donde == _CRUDO else ''
    aqui = desde

    def apunta(inicio: int, fin: int, clase: str) -> None:
        while inicio < fin:                                       # un «\n» escrito separa dos textos
            salto = _SALTO_ESCRITO.search(texto, inicio, fin)
            corte = salto.start() if salto else fin
            if corte > inicio:
                hallados.append(Texto(inicio, corte, texto[inicio:corte], clase))
            inicio = salto.end() if salto else fin

    while aqui < hasta:
        if donde == _AFUERA:
            abre = _ABRE.search(texto, aqui, hasta)
            apunta(aqui, abre.start() if abre else hasta, LETRERO)
            if not abre:
                break
            aqui = abre.end()
            if abre[2]:
                donde, etiqueta = _ETIQUETA, '' if abre[1] else abre[2].lower()
        elif donde == _ETIQUETA:
            parte = _EN_LA_ETIQUETA.match(texto, aqui, hasta)
            aqui = parte.end()
            if parte['fin']:
                donde = _CRUDO if etiqueta in _SIN_TEXTO and parte['fin'] == '>' else _AFUERA
            elif parte['atributo']:
                donde, atributo, comilla = _VALOR, parte['atributo'].lower(), parte['comilla']
        elif donde == _VALOR:
            cierra = texto.find(comilla, aqui, hasta)
            fin = cierra if cierra >= 0 else hasta
            if atributo in ATRIBUTOS:
                apunta(aqui, fin - (texto[fin - 1:fin] == '\\' and cierra >= 0), ATRIBUTO)
            aqui = fin + 1
            if cierra >= 0:
                donde, atributo, comilla = _ETIQUETA, '', ''
        else:                                                     # dentro de <style> o <script>
            cierra = texto.find('</' + etiqueta, aqui, hasta)
            if cierra < 0:
                break
            donde, aqui = _AFUERA, cierra
    if donde == _CRUDO:
        return hallados, _Estado(_CRUDO, etiqueta)
    return hallados, _Estado(donde, atributo, comilla) if donde == _VALOR else _Estado(donde)


_GUION = re.compile(r'<script\b([^>]*)>(.*?)</script>', re.S | re.I)
_DATOS = re.compile(r'type\s*=\s*["\'](?:application/|speculationrules)', re.I)


def de_html(html: str) -> list[Texto]:
    """Los textos de una página, en orden, con los de sus guiones."""
    hallados, _ = _recorre(html, 0, len(html), AFUERA)
    for guion in _GUION.finditer(html):
        if guion[2].strip() and not _DATOS.search(guion[1]):
            hallados += [texto._replace(inicio=texto.inicio + guion.start(2), fin=texto.fin + guion.start(2)) for texto in de_guion(guion[2])]
    return sorted((texto for texto in hallados if _se_lee(texto.texto)), key=lambda texto: texto.inicio)


# ---------- guiones ----------

_PIEZA = re.compile(r'''
    (?P<nada>\s+|//[^\n]*|/\*.*?\*/)
  | (?P<cadena>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')
  | (?P<nombre>[A-Za-z_$\u00c0-\uffff][\w$]*|\.?\d[\w.]*)
  | (?P<signo>=>|[=!]==?|&&|\|\||\?\?|\?\.|\+\+|--|.)
''', re.X | re.S)
_PATRON = re.compile(r'/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\[\n])+/[a-z]*')
_TROZO_DE_PLANTILLA = re.compile(r'(?:\\.|\$(?!\{)|[^`\\$])*', re.S)
# Detrás de estas palabras viene un valor, así que una «/» empieza un patrón y no una división.
_ANTES_DE_UN_VALOR = frozenset(('return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'await', 'yield'))
_CORTA_LA_SUMA = frozenset((',', ';', ':', '?', '=', '=>', '&&', '||', '??'))
_COMPARA = frozenset(('==', '===', '!=', '!==', 'case'))

_CODIGO = re.compile(
    r'''^\s*(?:use\ strict|[#.\[][\w-]+[^¡¿áéíóúñ]*|https?:\S*|[\w./?=&%-]+\.(?:html|js|css|png|webp|avif|jpg|svg|json|mp3)\b\S*|--?[\w-]+.*)$
      | \{[^{}]*[\w-]+\s*:[^{}]*;?\s*\} | \bvoid\ main\b | \bgl_\w+ | \bprecision\ \w+p\b | ^\s*(?:from|to|at)\ [\d.]+(?:px|%)
      | ^[a-z-]+\([^¡¿áéíóúñ]*\)[\s,]*$ | ^\s*[\d.]+px\b | ^default-src\ 
      | ^H4sI[\w+/]+={0,2}$''', re.X)                             # la última: datos comprimidos (gzip en base 64)
_DICE_ALGO = re.compile(r'[A-ZÁÉÍÓÚÑ¡¿áéíóúñü…«»]|[a-z]\s+[a-z]|\s[a-z]{2,}|[a-z]{2,}\s')
_RESTO_DE_ETIQUETA = re.compile(r'''[^<>]*?(?:=\s*\\?["'][^<>]*|^\\?["'][^<>]*)>''')


def _se_lee(texto: str) -> bool:
    return any(letra.isalnum() for letra in texto)


class _Suma:
    """Una suma de cadenas (``'<b title="' + nombre + '">'``): cada pedazo empieza donde quedó el anterior."""

    __slots__ = ('al_empezar', 'ahora', 'cierra_plantilla')

    def __init__(self, estado: _Estado, cierra_plantilla: bool = False):
        self.al_empezar = self.ahora = estado
        self.cierra_plantilla = cierra_plantilla


def de_guion(guion: str) -> list[Texto]:
    """Los textos de un guion, en orden."""
    return [texto for texto in _del_guion(guion) if _se_lee(texto.texto)]


def _del_guion(guion: str) -> Iterator[Texto]:
    pila = [_Suma(AFUERA)]
    previo, aqui, largo = '', 0, len(guion)

    def trozo_de_plantilla(desde: int) -> int:
        """Lee la plantilla hasta que acaba o hasta el siguiente ``${``. Devuelve dónde sigue el código."""
        fin = _TROZO_DE_PLANTILLA.match(guion, desde).end()
        pendientes.extend(_de_una_cadena(guion, desde, fin, pila[-1], previo))
        if guion.startswith('${', fin):
            pila.append(_Suma(pila[-1].ahora, cierra_plantilla=True))
            return fin + 2
        return fin + 1

    pendientes: list[Texto] = []
    while aqui < largo:
        if guion[aqui] == '`':
            aqui = trozo_de_plantilla(aqui + 1)
            yield from pendientes
            pendientes.clear()
            previo = '`' if guion[aqui - 1:aqui] == '`' else ''
            continue
        if guion[aqui] == '/' and guion[aqui:aqui + 2] not in ('//', '/*') and _empieza_un_valor(previo):
            patron = _PATRON.match(guion, aqui)
            if patron:
                aqui, previo = patron.end(), '`'
                continue
        pieza = _PIEZA.match(guion, aqui)
        aqui = pieza.end()
        if pieza['nada']:
            continue
        if pieza['cadena']:
            if _es_llave(guion, aqui, previo):
                yield Texto(pieza.start() + 1, aqui - 1, guion[pieza.start() + 1:aqui - 1], CLAVE)
            else:
                yield from _de_una_cadena(guion, pieza.start() + 1, aqui - 1, pila[-1], previo)
            previo = '`'
            continue
        previo = pieza[0]
        if previo in '([':
            pila.append(_Suma(pila[-1].ahora))
        elif previo == '{':
            pila.append(_Suma(AFUERA))
        elif previo in ')]}' and len(pila) > 1:
            if pila.pop().cierra_plantilla:
                aqui = trozo_de_plantilla(aqui)
                yield from pendientes
                pendientes.clear()
                previo = '`' if guion[aqui - 1:aqui] == '`' else ''
        elif previo in _CORTA_LA_SUMA:
            pila[-1].ahora = pila[-1].al_empezar


def _empieza_un_valor(previo: str) -> bool:
    if not previo:
        return True
    if previo[-1].isalnum() or previo[-1] in '_$':                # un nombre o un número, también «.5»
        return previo in _ANTES_DE_UN_VALOR
    return previo not in ')]}`' and previo not in ('++', '--')


_DOS_PUNTOS = re.compile(r'\s*:')


def _es_llave(guion: str, despues: int, previo: str) -> bool:
    return previo in ('{', ',') and _DOS_PUNTOS.match(guion, despues) is not None


def _de_una_cadena(guion: str, desde: int, hasta: int, suma: _Suma, previo: str) -> list[Texto]:
    """Lo que se lee de una cadena, siguiendo la suma en la que está."""
    estado = suma.ahora
    if estado == AFUERA and _RESTO_DE_ETIQUETA.match(guion, desde, hasta):
        estado = _Estado(_ETIQUETA)
    hallados, suma.ahora = _recorre(guion, desde, hasta, estado)
    if estado == AFUERA and len(hallados) <= 1 and suma.ahora == AFUERA and '<' not in guion[desde:hasta]:
        entera = guion[desde:hasta]
        if previo in _COMPARA or _CODIGO.search(entera) or not _DICE_ALGO.search(entera):
            return []
    return [texto for texto in hallados if not _CODIGO.search(texto.texto)]


def del_archivo(nombre: str, contenido: str) -> list[Texto]:
    """Los textos de un archivo del sitio, según lo que es."""
    return de_html(contenido) if nombre.endswith('.html') else de_guion(contenido)
