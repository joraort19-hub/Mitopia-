"""Comparación de nombres: el mismo nombre escrito con o sin acentos, mayúsculas o signos."""
import re
import unicodedata


def sin_acentos(texto: str) -> str:
    """Devuelve el texto en minúsculas y sin marcas diacríticas («Árbol» → «arbol»)."""
    descompuesto = unicodedata.normalize('NFD', texto.lower())
    return ''.join(letra for letra in descompuesto if unicodedata.category(letra) != 'Mn')


def _solo_letras_y_numeros(texto: str, separador: str) -> str:
    return re.sub(r'[^a-z0-9]+', separador, sin_acentos(texto)).strip(separador)


def comparable(texto: str) -> str:
    """Forma de un nombre que sirve para compararlo: «Bolas de nieve (Aldea Aurora)» → «bolas de nieve aldea aurora».

    Cualquier signo cuenta como espacio, también los caracteres de uso privado que deja un PDF al copiar
    (el paréntesis de las fichas se copia como U+E081).
    """
    return _solo_letras_y_numeros(texto, ' ')


def clave(texto: str) -> str:
    """Clave con guiones para direcciones y nombres de archivo: «Templo de las Musas» → «templo-de-las-musas»."""
    return _solo_letras_y_numeros(texto, '-')
