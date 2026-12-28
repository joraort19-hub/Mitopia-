"""Cambios seguros y repetibles sobre el texto de un archivo del sitio.

El sitio publicado está armado y comprimido: no hay fuente ordenada que volver a compilar, así que cada mejora
se aplica como un cambio exacto. Estas funciones garantizan dos cosas: que el cambio caiga donde se esperaba
(si el texto de partida no está, fallan en vez de adivinar) y que se pueda volver a correr sin duplicar nada.
"""
import json
import re
from typing import Callable

_decodificador = json.JSONDecoder()


class ParcheNoAplica(Exception):
    """El archivo no tiene el texto que el cambio esperaba encontrar."""


def json_compacto(objeto) -> str:
    """JSON sin espacios y con acentos tal cual, como va dentro de los archivos del sitio."""
    return json.dumps(objeto, ensure_ascii=False, separators=(',', ':'))


def json_legible(valor) -> str:
    """Un renglón por dato y las listas sencillas en uno solo, como lo deja Prettier en el portal."""
    texto = json.dumps(valor, ensure_ascii=False, indent=2)
    return re.sub(r'\[\s+([^\[\]{}]+?)\s+\]', lambda lista: '[%s]' % re.sub(r'\s+', ' ', lista.group(1)), texto) + '\n'


def reemplaza(texto: str, viejo: str, nuevo: str, veces: int = 1) -> str:
    """Cambia ``viejo`` por ``nuevo`` exactamente ``veces`` veces. Si el cambio ya estaba hecho, no toca nada."""
    if texto.count(nuevo) == veces and (viejo in nuevo or viejo not in texto):
        return texto
    hallados = texto.count(viejo)
    if hallados != veces:
        raise ParcheNoAplica('«%s…» aparece %d veces y se esperaban %d' % (viejo[:60], hallados, veces))
    return texto.replace(viejo, nuevo)


# Un cambio exacto: (qué es, texto de antes, texto nuevo).
Cambio = tuple[str, str, str]


def aplica_cambios(texto: str, cambios: tuple[Cambio, ...]) -> str:
    """Aplica en orden una lista de cambios exactos. Si uno no encuentra su texto de partida, dice cuál fue."""
    for que_es, viejo, nuevo in cambios:
        try:
            texto = reemplaza(texto, viejo, nuevo)
        except ParcheNoAplica as error:
            raise ParcheNoAplica('%s: %s' % (que_es, error)) from None
    return texto


def quita(texto: str, sobra: str) -> str:
    """Quita la única aparición de ``sobra``. Si ya no está, devuelve el texto igual."""
    hallados = texto.count(sobra)
    if hallados > 1:
        raise ParcheNoAplica('«%s…» aparece %d veces y se esperaba 1' % (sobra[:60], hallados))
    return texto.replace(sobra, '')


def sustituye_entre(texto: str, inicio: str, fin: str, nuevo: str) -> str:
    """Deja ``nuevo`` como lo único que hay entre ``inicio`` y ``fin``, que se conservan.

    ``inicio`` debe aparecer una sola vez; ``fin`` es su primera aparición después de ``inicio``.
    """
    if texto.count(inicio) != 1:
        raise ParcheNoAplica('«%s…» aparece %d veces y se esperaba 1' % (inicio[:60], texto.count(inicio)))
    desde = texto.index(inicio) + len(inicio)
    hasta = texto.find(fin, desde)
    if hasta < 0:
        raise ParcheNoAplica('después de «%s…» no está «%s…»' % (inicio[:40], fin[:40]))
    return texto[:desde] + nuevo + texto[hasta:]


def quita_entre(texto: str, inicio: str, fin: str) -> str:
    """Quita el tramo que va de ``inicio`` a ``fin`` (ambos incluidos). Sin ``inicio`` devuelve el texto igual."""
    desde = texto.find(inicio)
    if desde < 0:
        return texto
    hasta = texto.find(fin, desde)
    if hasta < 0:
        raise ParcheNoAplica('hay «%s» pero no su cierre «%s»' % (inicio[:40], fin[:40]))
    return texto[:desde] + texto[hasta + len(fin):]


def sin_lineas(texto: str, comienzos: tuple[str, ...]) -> str:
    """El texto sin las líneas que empiezan así. Sirve para jubilar estilos: en las hojas del sitio, una regla por línea."""
    return ''.join(linea for linea in texto.splitlines(keepends=True) if not linea.startswith(comienzos))


def _marcas_de_bloque(nombre: str) -> tuple[str, str]:
    return '/* %s */\n' % nombre, '/* fin %s */\n' % nombre


def _renueva_bloque(texto: str, abre: str, cierra: str, bloque: str) -> str | None:
    """Si el bloque ya está en el texto lo sustituye donde está; si no está, devuelve ``None``."""
    desde = texto.find(abre)
    if desde < 0:
        return None
    hasta = texto.find(cierra, desde)
    if hasta < 0:
        raise ParcheNoAplica('hay «%s» pero no su cierre «%s»' % (abre.strip(), cierra.strip()))
    return texto[:desde] + bloque + texto[hasta + len(cierra):]


def pon_bloque(texto: str, nombre: str, contenido: str) -> str:
    """Deja en el texto un bloque con marcas ``/* <nombre> */ … /* fin <nombre> */``; la primera vez, al final.

    Si el bloque ya existía lo sustituye donde está: volver a correr un paso deja un solo bloque y no cambia
    el orden de los bloques (en una hoja de estilo, el orden decide qué regla gana). Sirve para CSS y JavaScript.
    """
    abre, cierra = _marcas_de_bloque(nombre)
    bloque = '%s%s\n%s' % (abre, contenido.strip('\n'), cierra)
    renovado = _renueva_bloque(texto, abre, cierra, bloque)
    return renovado if renovado is not None else '%s\n%s' % (texto.rstrip('\n'), bloque)


def pon_bloque_antes(texto: str, ancla: str, nombre: str, contenido: str) -> str:
    """Como ``pon_bloque``, pero la primera vez el bloque queda justo antes de ``ancla`` (que debe estar una vez)."""
    abre, cierra = _marcas_de_bloque(nombre)
    bloque = '%s%s\n%s' % (abre, contenido.strip('\n'), cierra)
    renovado = _renueva_bloque(texto, abre, cierra, bloque)
    if renovado is not None:
        return renovado
    if texto.count(ancla) != 1:
        raise ParcheNoAplica('«%s…» aparece %d veces y se esperaba 1' % (ancla[:60], texto.count(ancla)))
    donde = texto.index(ancla)
    return texto[:donde] + bloque + texto[donde:]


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
