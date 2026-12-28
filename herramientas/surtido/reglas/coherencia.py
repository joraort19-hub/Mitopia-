"""El revisor de coherencia: qué tiene que cumplir todo lo que hay en Mitopía para poder publicarse.

 dibujo   todo producto, tienda y lugar tiene su dibujo, y se ve
 uso      todo sirve para algo: una comida alimenta, un objeto trabaja en la maleta y en el duelo con la familia que le
          toca, un pincel pinta y una pieza tiene su sitio en el cuarto
 tienda   cada cosa se vende donde el reparto dice; ninguna tienda está vacía, y la que promete algo en su letrero lo vende
 nombre   todo tiene nombre y no hay dos cosas que se llamen igual

Cada regla recibe solo lo que mira (lo junta ``cambios/revisa.py``) y devuelve lo que falla, con cómo se arregla.
"""
import json
import re
from collections.abc import Callable, Iterable
from typing import NamedTuple

from comun.productos import Clave
from reglas.reparto import EN_SU_PUESTO, Reparto, Tablas
from reglas.tabla import tabla_del_sitio

DIBUJO, USO, TIENDA, NOMBRE = 'dibujo', 'uso', 'tienda', 'nombre'
SOLIDEZ_MINIMA = .01                                  # la parte de su cuadro que un dibujo pinta de verdad; lo más ligero de hoy pinta el doble
CON_VITRINA_PROPIA = 'propia'                         # la forma de la Mueblería, que no usa el mostrador de las demás
MOSTRADOR = 'id="surtido-dyn"'


class Falla(NamedTuple):
    regla: str
    cosa: str
    que: str                                          # qué le falta y cómo se arregla


class Dibujo(NamedTuple):
    cosa: str
    archivo: str
    solidez: float | None                             # de 0 a 1; None si no hay archivo


class Letrero(NamedTuple):
    """Una zona de un mapa que se toca. Cada lugar tiene dos, el letrero y su dibujo."""
    tierra: str
    nombre: str
    direccion: str


class Objeto(NamedTuple):
    nombre: str
    giro: str                                         # '' si ninguna regla de datos/accesorios.json lo reconoce
    familia: str                                      # la de tesoros/base.js


# ---- dibujo ----

def sin_dibujo(dibujos: Iterable[Dibujo]) -> list[Falla]:
    fallas = []
    for cosa, archivo, solidez in dibujos:
        if solidez is None:
            fallas.append(Falla(DIBUJO, cosa, 'no tiene dibujo: falta %s' % archivo))
        elif solidez < SOLIDEZ_MINIMA:
            fallas.append(Falla(DIBUJO, cosa, 'su dibujo está vacío o borrado en %s' % archivo))
    return fallas


# ---- uso ----

def comidas_sin_uso(alimentan: dict[str, bool]) -> list[Falla]:
    return [Falla(USO, nombre, 'no alimenta: dale hambre, energía, felicidad o limpieza (datos.*.js)') for nombre, da in alimentan.items() if not da]


def objetos_sin_uso(objetos: Iterable[Objeto], familias: dict[str, list[str]], con_efecto: dict[str, set[str]]) -> list[Falla]:
    """``familias``: ``{giro: familias que le van}``; ``con_efecto``: ``{«maleta»: familias que ahí hacen algo, «duelo»: …}``."""
    fallas = []
    for nombre, giro, familia in objetos:
        if not giro:
            fallas.append(Falla(USO, nombre, 'no se sabe qué clase de objeto es: anótalo en datos/accesorios.json'))
        elif familia not in familias[giro]:
            fallas.append(Falla(USO, nombre, 'es del giro «%s», pero en la maleta y en el duelo trabaja como «%s»: añade su palabra a la familia que le '
                                             'toca (FAMILIAS, en tesoros/base.js)' % (giro, familia)))
        fallas += [Falla(USO, nombre, 'su familia «%s» no hace nada en %s' % (familia, donde)) for donde, suyas in con_efecto.items() if familia not in suyas]
    return fallas


def pinceles_sin_uso(colores: dict[str, str | None]) -> list[Falla]:
    return [Falla(USO, nombre, 'no tiene color con qué pintar («pinc», en datos.*.js)') for nombre, color in colores.items() if not color]


def piezas_sin_uso(sitios: dict[str, str], del_cuarto: set[str]) -> list[Falla]:
    return [Falla(USO, nombre, 'su sitio, «%s», no existe en el cuarto' % sitio) for nombre, sitio in sitios.items() if sitio not in del_cuarto]


# ---- tienda ----

def _quien_vende(tabla: dict) -> dict[Clave, list[str]]:
    venden: dict[Clave, list[str]] = {}
    for tienda, dato in tabla['tiendas'].items():
        for giro, ids in dato['vende'].items():
            for id_ in ids.split():
                venden.setdefault((tabla['giros'][giro][0], id_), []).append(tienda)
    return venden


def fuera_de_su_tienda(reparto: Reparto, publicada: dict) -> list[Falla]:
    """Lo que el sitio vende en una tienda y el reparto en otra. Pasa si alguien toca el catálogo y no vuelve a correr «reparto»."""
    publicada = {**publicada, 'giros': {**tabla_del_sitio(reparto)['giros'], **publicada['giros']}}
    hoy, debe = _quien_vende(publicada), {clave: reparto.tiendas_de(clave) for clave in reparto.productos}
    fallas = []
    for clave in dict.fromkeys([*debe, *hoy]):
        se_vende, le_toca = sorted(hoy.get(clave, ())), sorted(debe.get(clave, ()))
        if se_vende != le_toca:
            nombre = reparto.productos[clave].nombre if clave in reparto.productos else clave[1]
            fallas.append(Falla(TIENDA, nombre, 'el sitio lo vende en «%s» y le toca en «%s»: corre «aplica.py reparto»'
                                % (', '.join(se_vende) or 'ninguna', ', '.join(le_toca) or 'ninguna')))
    return fallas


def tiendas_vacias(reparto: Reparto) -> list[Falla]:
    return [Falla(TIENDA, clave, 'no tiene nada que vender') for clave in reparto.vacias()]


def sin_precio(reparto: Reparto) -> list[Falla]:
    return [Falla(TIENDA, producto.nombre, 'se vende sin precio') for clave, producto in reparto.productos.items()
            if reparto.tiendas_de(clave) and producto.precio <= 0]


def casas_que_no_existen(tablas: Tablas) -> list[Falla]:
    existen = {tienda['clave'] for tienda in tablas.tiendas} | {EN_SU_PUESTO}
    return [Falla(TIENDA, giro['nombre'], 'su casa «%s» no es ninguna tienda (datos/giros.json)' % casa)
            for clase in tablas.giros.values() if isinstance(clase, dict) for giro in clase.values() for casa in giro['casa'] if casa not in existen]


def letreros_que_no_cumplen(lugares: dict, tiendas: dict, prometen: dict[str, list[str]]) -> list[Falla]:
    """Un lugar llamado «Juguetería…» tiene que ser una tienda que venda juguetes. ``prometen``: ``{«Nevería|Heladería»: [giros]}``."""
    fallas = []
    for clave, lugar in lugares.items():
        vende = tiendas[clave]['vende'] if clave in tiendas else {}
        for nombres, giros in prometen.items():
            faltan = [giro for giro in giros if giro not in vende]
            if faltan and re.match(r'(?:%s)(?!\w)' % nombres, lugar['nombre']):
                fallas.append(Falla(TIENDA, lugar['nombre'], 'por su nombre tendría que vender «%s», y no lo vende' % '», «'.join(faltan)))
    return fallas


def letreros_que_llevan_a_otra_parte(letreros: Iterable[Letrero], tiendas: dict) -> list[Falla]:
    """El letrero de una tienda abre esa tienda y no otra página. Las del Centro tienen la suya; las demás comparten y se piden con «?en=»."""
    por_nombre = {(tienda['tierra'], tienda['nombre']): (clave, tienda['pagina']) for clave, tienda in tiendas.items()}
    fallas = []
    for tierra, nombre, direccion in letreros:
        clave, pagina = por_nombre.get((tierra, nombre), ('', ''))
        suya = pagina if pagina == clave + '.html' else '%s?en=%s' % (pagina, clave)
        if clave and direccion != suya:
            fallas.append(Falla(TIENDA, nombre, 'su letrero en el mapa abre %s y tiene que abrir %s' % (direccion, suya)))
    return fallas


def paginas_sin_mostrador(tiendas: dict, pagina: Callable[[str], str | None]) -> list[Falla]:
    """``pagina(nombre)`` da el HTML de una página, o None si no existe."""
    return [Falla(TIENDA, tienda['nombre'], 'su página, %s, no existe o no enseña lo que vende (%s)' % (tienda['pagina'], MOSTRADOR))
            for tienda in tiendas.values() if tienda['forma'] != CON_VITRINA_PROPIA and MOSTRADOR not in (pagina(tienda['pagina']) or '')]


# ---- nombre ----

def nombres_que_fallan(nombres: dict[str, str]) -> list[Falla]:
    """``nombres``: ``{«acc:farol»: «Farol»}``. Dos nombres que solo cambian en mayúsculas o espacios son el mismo."""
    fallas, vistos = [], {}
    for clave, nombre in nombres.items():
        limpio = nombre.strip()
        if not limpio:
            fallas.append(Falla(NOMBRE, clave, 'no tiene nombre'))
        elif vistos.setdefault(limpio.casefold(), clave) != clave:
            fallas.append(Falla(NOMBRE, limpio, 'hay dos con ese nombre: %s y %s' % (vistos[limpio.casefold()], clave)))
    return fallas


# ---- la Biblia ----

def biblia_atrasada(de_hoy: dict, publicada: dict) -> list[Falla]:
    """La Biblia dice para qué sirve cada cosa y por qué se vende donde se vende: tiene que contar lo de hoy."""
    de_hoy = json.loads(json.dumps(de_hoy))           # como queda al publicarse: las tuplas son listas
    atrasados = [apartado for apartado in de_hoy if de_hoy[apartado] != publicada.get(apartado)]
    return [Falla(USO, 'La Biblia de Mitopía', 'no cuenta lo de hoy en %s: corre «aplica.py biblia»' % ', '.join(atrasados))] if atrasados else []
