"""Los Anillos del Gran Árbol: con cada versión que se cierra, al árbol le sale un anillo y en Mitopía se abre un tema nuevo.

``al_dia`` la corre el cierre de cada versión, después de poner su noticia, así que nadie tiene que hacer nada a mano:

 · ``anillos/anillos.js`` gana un anillo por versión nueva, con lo que se cuenta de ella, su grueso (según lo larga que es la
   noticia) y la palabra que le toca de la frase del árbol.
 · ``anillos/agenda.js`` abre lo que sigue: un capítulo del gran misterio, una leyenda o un paquete de rumores. Lo que
   todavía no toca queda con fecha, para que el mundo avance aunque pasen días sin una versión.
 · ``anillos/lugares.js`` dice cómo se llama y en qué página está cada lugar que se nombra. Si uno ya no existe, la versión
   no se cierra.

Los dos primeros archivos son también la memoria: de ahí se lee qué ya se abrió. Lo que un jugador ya pudo ver nunca se
cierra ni cambia de fecha. Se puede correr varias veces: con las mismas noticias, el resultado es el mismo.

Los textos están en ``herramientas/anillos/datos`` (ver su LEEME.md, que dice cómo sumar un capítulo, una leyenda o rumores).
"""
import datetime
import hashlib
import html
import json
import math
import os
import re
from typing import NamedTuple

from comun import datos, parches
from comun.sitio import Sitio
from pasos import heraldo

CARPETA = 'anillos'
PAGINA = 'cuaderno.html'                      # el Cuaderno de misterios, donde está su hoja
ANILLOS, AGENDA, LUGARES = (CARPETA + '/' + nombre for nombre in ('anillos.js', 'agenda.js', 'lugares.js'))
AL_MANIFIESTO = (PAGINA, CARPETA + '/*.js', CARPETA + '/*.css', CARPETA + '/misterios/*.js', CARPETA + '/rumores/*.js')

_DATOS = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'anillos', 'datos')
_GENERADO = '// ARCHIVO GENERADO al cerrar cada versión (herramientas/paquetes/pasos/anillos.py). %s\n\n'
_LOS_ANILLOS, _LAS_EPOCAS, _ABRE, _EL_NUEVO = ('export const %s = ' % nombre for nombre in ('ANILLOS', 'EPOCAS', 'ABRE', 'NUEVO'))
_LOS_LUGARES = 'export const LUGARES = '


class Serie(NamedTuple):
    """Una clase de temas que se abren de uno en uno."""
    nombre: str
    ids: list[str]
    al_estrenar: int          # cuántos se abren el primer día
    minimo: int               # días que descansa entre uno y otro, aunque salgan muchas versiones
    maximo: int               # días que tarda en abrir el siguiente si no sale ninguna versión


class Corte(NamedTuple):
    """Lo que hizo ``al_dia``, para contarlo al cerrar."""
    nuevos: int               # anillos nuevos
    abiertos: list[str]       # temas que abrieron con esta versión
    reserva: dict[str, int]   # cuántos quedan sin abrir de cada serie
    palabras: int             # cuántas palabras le quedan a la frase del árbol


def _dato(nombre: str):
    with open(os.path.join(_DATOS, nombre + '.json'), encoding='utf-8') as archivo:
        return json.load(archivo)


def las_series() -> tuple[Serie, ...]:
    """En orden de importancia: si a dos les toca el mismo día, abre primero la que va antes."""
    return (Serie('capítulos', [capitulo['id'] for capitulo in _dato('misterios')], 1, 3, 7),
            Serie('leyendas', [leyenda['id'] for leyenda in _dato('leyendas') if not leyenda.get('oculta')], 3, 2, 4),
            Serie('paquetes de rumores', [paquete['id'] for paquete in _dato('rumores')], 1, 3, 5))


# ---------- fechas ----------
def _mas(fecha: str, dias: int) -> str:
    return (datetime.date.fromisoformat(fecha) + datetime.timedelta(days=dias)).isoformat()


def _dias_entre(una: str, otra: str) -> int:
    return (datetime.date.fromisoformat(otra) - datetime.date.fromisoformat(una)).days


# ---------- los anillos ----------
def _grueso(palabras: int) -> int:
    """De 1 a 5: una noticia corta deja un anillo delgado."""
    return max(1, min(5, round(math.log2(max(palabras, 1) / 20)) + 1))


def _lo_que_se_cuenta(version: str, cronicas: dict, usadas: set[str]) -> str:
    """Lo que Rulito cuenta de una versión sin crónica propia: siempre la misma para esa versión y, mientras alcancen, sin repetir."""
    sueltas = [suelta for suelta in cronicas['sin_contar'] if suelta not in usadas] or cronicas['sin_contar']
    return sueltas[int(hashlib.sha256(version.encode()).hexdigest(), 16) % len(sueltas)]


def con_los_nuevos(registrados: list[dict], noticias: list[heraldo.Noticia]) -> list[dict]:
    """La lista de anillos con uno más por cada versión que no estaba. Los que ya estaban conservan su lugar y su palabra."""
    cronicas, frase = _dato('anillos'), _dato('frase-del-arbol')['frase'].split()
    epocas = datos.lee('novedades')['epocas'] | cronicas['epocas']
    de_la_noticia = {'%d.%d' % noticia.version: noticia for noticia in noticias}
    entregas = {entrega.numero: entrega for entrega in reversed(heraldo.las_entregas(noticias))}
    ya_estaban = {anillo['v']: anillo for anillo in registrados}
    orden = [version for version in ya_estaban if version in entregas] + [version for version in entregas if version not in ya_estaban]
    anillos, usadas = [], {anillo['c'] for anillo in registrados}
    for lugar, version in enumerate(orden):
        entrega, noticia = entregas[version], de_la_noticia.get(version)
        cuenta = cronicas['contados'].get(version)
        cronica = cuenta or ya_estaban.get(version, {}).get('c') or _lo_que_se_cuenta(version, cronicas, usadas)
        usadas.add(cronica)
        cuanto_dice = heraldo.sin_etiquetas(noticia.cuerpo) if noticia else ' '.join(entrega.cambios)
        anillos.append({
            'v': version, 'f': noticia.fecha if noticia else '',
            't': html.unescape(heraldo.sin_etiquetas(entrega.titulo or epocas[version.split('.')[0]])),
            'e': entrega.enlace, 'c': cronica, 'p': frase[lugar] if lugar < len(frase) else '',
            'g': _grueso(len(cuanto_dice.split())), 'k': int(bool(cuenta))})
    return anillos


# ---------- la agenda ----------
def _abiertos(serie: Serie, abre: dict[str, str], hoy: str) -> list[str]:
    return [una for una in serie.ids if abre.get(una, '9') <= hoy]


def abre_lo_que_sigue(abre: dict[str, str], series: tuple[Serie, ...], hoy: str) -> list[str]:
    """Con una versión nueva abre un tema: el de la serie que más se ha pasado de su descanso. Cambia ``abre`` y dice cuál."""
    listas = []
    for serie in series:
        abiertos = _abiertos(serie, abre, hoy)
        if len(abiertos) < len(serie.ids):
            espera = _dias_entre(max(abre[una] for una in abiertos), hoy) - serie.minimo if abiertos else 0
            if espera >= 0:
                listas.append((espera / serie.minimo, serie.ids[len(abiertos)]))
    if not listas:
        return []
    elegido = max(listas, key=lambda lista: lista[0])[1]
    abre[elegido] = hoy
    return [elegido]


def estrena(series: tuple[Serie, ...], hoy: str) -> dict[str, str]:
    """La agenda del primer día. Los rumores ya llevan tres días corriendo: así se pueden comparar desde que se llega."""
    abre = {una: hoy for serie in series for una in serie.ids[:serie.al_estrenar]}
    abre[series[-1].ids[0]] = _mas(hoy, -3)
    return abre


def reparte_la_reserva(abre: dict[str, str], series: tuple[Serie, ...], hoy: str) -> dict[str, str]:
    """Lo ya abierto, tal cual, y lo que falta con su fecha: cada serie sigue a su paso desde lo último que abrió."""
    agenda = {}
    for serie in series:
        abiertos = _abiertos(serie, abre, hoy)
        agenda |= {una: abre[una] for una in abiertos}
        fecha = max([abre[una] for una in abiertos], default=hoy)
        for una in serie.ids[len(abiertos):]:
            fecha = max(_mas(fecha, serie.maximo), _mas(hoy, 1))
            agenda[una] = fecha
    return agenda


# ---------- los lugares ----------
def _los_nombrados() -> set[str]:
    vida = _dato('vida')
    sueltos = [paso for historia in vida['historias'] for paso in historia['pasos']] + vida['de_la_version']
    sueltos += [suelto for rato in vida['del_dia'].values() for suelto in rato]
    return ({lugar for lugar, _ in sueltos} | {pista['lugar'] for capitulo in _dato('misterios') for pista in capitulo['pistas']}
            | {rumor['lugar'][0] for paquete in _dato('rumores') for rumor in paquete['rumores'] if 'lugar' in rumor})


def los_lugares(sitio: Sitio) -> dict[str, dict]:
    """Los lugares que se nombran: los de los secretos y los que solo tienen página (datos/lugares.json)."""
    conocidos = parches.lee_tabla(sitio.lee('secretos/tablas.js'), _LOS_LUGARES) | _dato('lugares')
    nombrados = sorted(_los_nombrados())
    perdidos = [lugar for lugar in nombrados
                if lugar not in conocidos or not sitio.existe(re.split('[?#]', conocidos[lugar]['pagina'])[0])]
    if perdidos:
        raise parches.ParcheNoAplica('los Anillos nombran lugares que ya no existen: ' + ', '.join(perdidos))
    return {lugar: {parte: conocidos[lugar][parte] for parte in ('tierra', 'nombre', 'pagina')} for lugar in nombrados}


# ---------- lo que corre el cierre ----------
def _lee(sitio: Sitio, archivo: str, marca: str, si_no_hay):
    return parches.lee_tabla(sitio.lee(archivo), marca) if sitio.existe(archivo) else si_no_hay


def _filas(lista: list[dict]) -> str:
    return '[\n%s\n]' % ',\n'.join(json.dumps(fila, ensure_ascii=False) for fila in lista)


def al_dia(sitio: Sitio) -> Corte:
    """Suma los anillos de las versiones nuevas, abre lo que sigue y deja al corriente los tres archivos."""
    noticias, series = heraldo.todas(sitio), las_series()
    registrados = _lee(sitio, ANILLOS, _LOS_ANILLOS, [])
    anillos = con_los_nuevos(registrados, noticias)
    nuevos, hoy = len(anillos) - len(registrados), max(noticia.fecha for noticia in noticias)
    abre = _lee(sitio, AGENDA, _ABRE, {})
    abiertos = []
    if not abre:
        abre = estrena(series, hoy)
        abiertos = list(abre)
    elif nuevos:
        abiertos = abre_lo_que_sigue(abre, series, hoy)
    abre = reparte_la_reserva(abre, series, hoy)

    ultimo = anillos[-1]
    epocas = {epoca: nombre for epoca, nombre in (datos.lee('novedades')['epocas'] | _dato('anillos')['epocas']).items()
              if any(anillo['v'].split('.')[0] == epoca for anillo in anillos)}
    sitio.escribe(ANILLOS, _GENERADO % 'Un anillo por versión: v versión, f fecha, t título, e su noticia, c lo que se cuenta, '
                  'p su palabra, g qué tan grueso y k si tiene crónica propia.'
                  + '%s%s;\n\n%s%s;\n' % (_LAS_EPOCAS, json.dumps(epocas, ensure_ascii=False, indent=1), _LOS_ANILLOS, _filas(anillos)))
    sitio.escribe(AGENDA, _GENERADO % 'Cuándo abre cada tema, y el anillo más nuevo.'
                  + '%s%s;\n\n%s%s;\n' % (_ABRE, json.dumps(abre, indent=1), _EL_NUEVO,
                                         json.dumps({parte: ultimo[parte] for parte in 'vft'}, ensure_ascii=False)))
    sitio.escribe(LUGARES, _GENERADO % 'Los lugares que se nombran.' + '%s%s;\n' % (
        _LOS_LUGARES, json.dumps(los_lugares(sitio), ensure_ascii=False, indent=1)))
    reserva = {serie.nombre: len(serie.ids) - len(_abiertos(serie, abre, hoy)) for serie in series}
    return Corte(nuevos, abiertos, reserva, max(0, len(_dato('frase-del-arbol')['frase'].split()) - len(anillos)))


def dilo(corte: Corte) -> str:
    """Lo que imprime el cierre: qué abrió y cuánto queda guardado."""
    aviso = '' if all(corte.reserva.values()) and corte.palabras > 10 else \
        ' OJO: algo se está acabando; en herramientas/anillos/LEEME.md dice cómo sumar más.'
    return 'anillos: %d nuevos · abre: %s · en reserva: %s y %d palabras.%s' % (
        corte.nuevos, ', '.join(corte.abiertos) or 'nada más',
        ', '.join('%d %s' % (cuantos, nombre) for nombre, cuantos in corte.reserva.items()), corte.palabras, aviso)
