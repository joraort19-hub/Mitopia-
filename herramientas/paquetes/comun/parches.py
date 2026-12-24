"""Cambios seguros y repetibles sobre el texto de un archivo del sitio.

El sitio publicado está armado y comprimido: no hay fuente ordenada que volver a compilar, así que cada mejora
se aplica como un cambio exacto. Estas funciones garantizan dos cosas: que el cambio caiga donde se esperaba
(si el texto de partida no está, fallan en vez de adivinar) y que se pueda volver a correr sin duplicar nada.
"""
import json
from typing import Callable

_decodificador = json.JSONDecoder()


class ParcheNoAplica(Exception):
    """El archivo no tiene el texto que el cambio esperaba encontrar."""


def json_compacto(objeto) -> str:
    """JSON sin espacios y con acentos tal cual, como va dentro de los archivos del sitio."""
    return json.dumps(objeto, ensure_ascii=False, separators=(',', ':'))


def reemplaza(texto: str, viejo: str, nuevo: str, veces: int = 1) -> str:
    """Cambia ``viejo`` por ``nuevo`` exactamente ``veces`` veces. Si el cambio ya estaba hecho, no toca nada."""
    if texto.count(nuevo) == veces and (viejo in nuevo or viejo not in texto):
        return texto
    hallados = texto.count(viejo)
    if hallados != veces:
        raise ParcheNoAplica('«%s…» aparece %d veces y se esperaban %d' % (viejo[:60], hallados, veces))
    return texto.replace(viejo, nuevo)


def quita_entre(texto: str, inicio: str, fin: str) -> str:
    """Quita el tramo que va de ``inicio`` a ``fin`` (ambos incluidos). Sin ``inicio`` devuelve el texto igual."""
    desde = texto.find(inicio)
    if desde < 0:
        return texto
    hasta = texto.find(fin, desde)
    if hasta < 0:
        raise ParcheNoAplica('hay «%s» pero no su cierre «%s»' % (inicio[:40], fin[:40]))
    return texto[:desde] + texto[hasta + len(fin):]


def pon_bloque(texto: str, nombre: str, contenido: str) -> str:
    """Deja al final del texto un bloque con marcas ``/* <nombre> */ … /* fin <nombre> */``.

    Si el bloque ya existía lo sustituye: correr dos veces deja un solo bloque. Sirve para CSS y para JavaScript.
    """
    abre, cierra = '/* %s */\n' % nombre, '/* fin %s */\n' % nombre
    sin_bloque = quita_entre(texto, abre, cierra).rstrip('\n')
    return '%s\n%s%s\n%s' % (sin_bloque, abre, contenido.strip('\n'), cierra)


def pon_bloque_antes(texto: str, ancla: str, nombre: str, contenido: str) -> str:
    """Como ``pon_bloque``, pero el bloque queda justo antes de ``ancla`` (que debe aparecer una sola vez)."""
    abre, cierra = '/* %s */\n' % nombre, '/* fin %s */\n' % nombre
    sin_bloque = quita_entre(texto, abre, cierra)
    if sin_bloque.count(ancla) != 1:
        raise ParcheNoAplica('«%s…» aparece %d veces y se esperaba 1' % (ancla[:60], sin_bloque.count(ancla)))
    donde = sin_bloque.index(ancla)
    return '%s%s%s\n%s%s' % (sin_bloque[:donde], abre, contenido.strip('\n'), cierra, sin_bloque[donde:])


def _tramo_de_tabla(texto: str, marca: str) -> tuple[object, int, int]:
    if texto.count(marca) != 1:
        raise ParcheNoAplica('«%s» aparece %d veces y se esperaba 1' % (marca, texto.count(marca)))
    inicio = texto.index(marca) + len(marca)
    tabla, largo = _decodificador.raw_decode(texto[inicio:])
    return tabla, inicio, inicio + largo


def lee_tabla(texto: str, marca: str):
    """Lee la tabla JSON escrita justo después de ``marca`` (por ejemplo ``'var FX244='``)."""
    return _tramo_de_tabla(texto, marca)[0]


def cambia_tabla(texto: str, marca: str, cambio: Callable[[object], None]) -> str:
    """Aplica ``cambio(tabla)`` a la tabla JSON que sigue a ``marca`` y la vuelve a escribir en su lugar."""
    tabla, inicio, fin = _tramo_de_tabla(texto, marca)
    cambio(tabla)
    return texto[:inicio] + json_compacto(tabla) + texto[fin:]
