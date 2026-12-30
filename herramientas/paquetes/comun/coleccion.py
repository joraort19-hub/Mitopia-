"""Los objetos de colección en el sitio: sus hojas de iconos y las tablas donde el portal los lee.

Una fila del catálogo es ``[id, nombre, cientos de MP, lugar de su rareza en MDAT.rz, [tierras], premio, fuente, hoja, columna,
fila]``. La lista a la que pertenece (``espalda``, ``relojes``…) da nombre a su hoja: ``accesorios-<lista>-<hoja>.webp``.
"""
from PIL import Image

from comun import catalogo, imagenes, parches
from comun.sitio import Sitio
from comun.texto import sin_acentos
from pasos.accesorios import CALIDAD, CELDA_DEL_ICONO, icono

COLUMNAS = 16                                         # las que tiene toda hoja de objetos (MDAT.hojas)
POR_HOJA = 3 * COLUMNAS                               # una lista más larga sigue en la hoja que viene: así cada página baja solo lo que enseña
ARTE = 'img/objetos/arte/%s.webp'
HOJA_DE_ICONOS = 'img/objetos/accesorios-%s-%d.webp'
DE_LEYENDA = ('Legendario', 'Ultra raro', 'Ultra legendario', 'Único en su tipo')     # salen de uno en uno en la vitrina de su tienda
POR_CIEN = 100                                        # en el catálogo, los precios van en cientos


def por_hojas(ids: list[str], primera: int) -> list[tuple[int, list[str]]]:
    """Las hojas que ocupa una lista a partir de ``primera``: ``[(número de hoja, sus ids)]``."""
    return [(primera + desde // POR_HOJA, ids[desde:desde + POR_HOJA]) for desde in range(0, len(ids), POR_HOJA)]


def arma_la_hoja(raiz: str, lista: str, hoja: int, ids: list[str]) -> None:
    """Una hoja de iconos de una lista, en el orden de ``ids``, con los dibujos de img/objetos/arte."""
    sitio, renglones = Sitio(raiz), -(-len(ids) // COLUMNAS)
    lienzo = Image.new('RGBA', (COLUMNAS * CELDA_DEL_ICONO, renglones * CELDA_DEL_ICONO), (0, 0, 0, 0))
    for lugar, id_ in enumerate(ids):
        lienzo.paste(icono(imagenes.abre(sitio.ruta(ARTE % id_), 'RGBA')), (lugar % COLUMNAS * CELDA_DEL_ICONO, lugar // COLUMNAS * CELDA_DEL_ICONO))
    imagenes.guarda_webp(lienzo, sitio.ruta(HOJA_DE_ICONOS % (lista, hoja)), CALIDAD)


def filas(objetos: dict[str, dict], rarezas: list[str], hoja: int) -> list[list]:
    """Cada objeto (``{id: {nombre, precio, rareza, tierra}}``) como lo lee el catálogo, en el orden de sus hojas de iconos."""
    return [[id_, ficha['nombre'], ficha['precio'] // POR_CIEN, rarezas.index(ficha['rareza']), [ficha['tierra']], 0,
             'z' if ficha['rareza'] in DE_LEYENDA else 't:' + ficha['tierra'],
             hoja + lugar // POR_HOJA, lugar % COLUMNAS, lugar % POR_HOJA // COLUMNAS]
            for lugar, (id_, ficha) in enumerate(objetos.items())]


def pon_las_filas(tabla: list, nuevas: list) -> None:
    """Cambia en ``tabla`` las filas que ya estaban (las reconoce por su id) y agrega al final las nuevas."""
    lugar_de = {fila[0]: lugar for lugar, fila in enumerate(tabla)}
    for fila in nuevas:
        if fila[0] in lugar_de:
            tabla[lugar_de[fila[0]]] = fila
        else:
            tabla.append(fila)


def _de_leyenda(por_lista: dict[str, list]) -> list[str]:
    return [fila[0] for suyas in por_lista.values() for fila in suyas if fila[6] == 'z']


def _suma_los_que_faltan(lista: list, nuevos: list) -> None:
    lista.extend(nuevo for nuevo in nuevos if nuevo not in lista)


def en_el_catalogo(guion: str, por_lista: dict[str, list]) -> str:
    """``catalogo.*.js`` con esos objetos: en su lista, en el buscador y, los de leyenda, en la caravana de Kiko."""
    todo = catalogo.lee(guion)
    for lista, suyas in por_lista.items():
        pon_las_filas(todo['acc'].setdefault(lista, []), suyas)
        pon_las_filas(todo['idx']['acc'], [[fila[0], sin_acentos(fila[1])] for fila in suyas])
    _suma_los_que_faltan(todo['bazar'], _de_leyenda(por_lista))
    return catalogo.escribe(todo)


def a_la_vista(guion: str, por_lista: dict[str, list]) -> str:
    """Lo mismo en ``datos-obj.*.js``, que lleva las tablas sin comprimir. Una lista nueva se agrega antes de la de la caravana."""
    marca_de_la_caravana = 'MDAT.bazar='
    for lista, suyas in por_lista.items():
        marca = 'MDAT.mete("%s",' % lista
        if marca in guion:
            guion = parches.cambia_tabla(guion, marca, lambda tabla, suyas=suyas: pon_las_filas(tabla, suyas))
        else:
            guion = parches.reemplaza(guion, marca_de_la_caravana, '%s%s);%s' % (marca, parches.json_compacto(suyas), marca_de_la_caravana))
    return parches.cambia_tabla(guion, marca_de_la_caravana, lambda lista: _suma_los_que_faltan(lista, _de_leyenda(por_lista)))
