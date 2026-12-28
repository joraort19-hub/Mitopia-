"""Los objetos de las tierras: las 61 fichas n25 que JROV ya ilustró, sus quince instrumentos y dos tesoros más.

``datos/objetos.json`` dice, por objeto, qué dibujo es el suyo, cómo se llama, de qué tierra viene, qué tan raro es y por
qué existe; el precio sale de la rareza. «redibujadas» son piezas que ya estaban y estrenan dibujo.

Con eso este paso deja:

 1. Los dibujos en ``img/objetos/arte/``, el resplandor de cada pieza en ``img/objetos/fx/`` y el icono de cada accesorio
    en la hoja 3 de su ranura (``accesorios-<ranura>-3.webp``): las hojas que ya había no se tocan.
 2. Las piezas en los datos del portal (``muebles``, ``rareza-de-muebles``, ``resplandores``).
 3. Los accesorios en las tres copias del catálogo: ``catalogo``, ``datos-obj`` y ``obj-<ranura>``.
 4. ``historias.js``: la Biblia de Mitopía cuenta en la ficha de cada objeto por qué existe.

Qué tienda vende cada uno lo dicen las tablas de ``herramientas/surtido/datos``: después de este paso se corre su lista.
Se puede volver a correr: no duplica nada.
"""
import os
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

from comun import catalogo, imagenes, parches, portal
from comun.sitio import Sitio
from comun.texto import sin_acentos
from pasos.accesorios import CELDA_DEL_ICONO, LADO_DEL_DIBUJO, icono
from pasos.muebles import CALIDAD_DEL_DIBUJO, CALIDAD_DEL_HALO, LADO, con_su_proporcion, resplandor

from cambios import dato, recurso

HOJA = 3                                              # la hoja de iconos que estrena este paso, en cada ranura
COLUMNAS = 16                                         # las que tiene toda hoja de accesorios (MDAT.hojas)
HISTORIAS = 'historias.js'
ARTE = 'img/objetos/arte/%s.webp'
DE_LEYENDA = ('Legendario', 'Ultra raro', 'Ultra legendario')     # salen de uno en uno en la vitrina de su tienda
FAMILIA = {
    'isla': 'Recuerdos del Centro de Mitopía', 'aurora': 'Recuerdos de Aldea Aurora', 'draco': 'Recuerdos de Isla Draco',
    'oasis': 'Recuerdos del Oasis Espejismo', 'cempasuchil': 'Recuerdos de Pueblo Cempasúchil', 'dulce': 'Recuerdos de Villa Dulce',
    'heroes': 'Recuerdos de la Ciudad de los Héroes',
}


def configura(argumentos) -> None:
    argumentos.add_argument('--solo', type=lambda ids: ids.split(','), help='exporta nada más estos dibujos (ids separados por comas); las tablas van completas')


# ---- los dibujos

def _dibujo(carpeta_arte: str, ficha: dict) -> Image.Image:
    return imagenes.sin_orilla_transparente(imagenes.abre(os.path.join(carpeta_arte, ficha['archivo'] + '.png'), 'RGBA'))


def exporta_una_pieza(raiz: str, carpeta_arte: str, id_: str, ficha: dict) -> tuple[str, float, list[float]]:
    """El dibujo y el resplandor de una pieza. Devuelve ``(id, ancho ÷ alto, caja del resplandor)``."""
    sitio, dibujo = Sitio(raiz), imagenes.que_quepa(_dibujo(carpeta_arte, ficha), LADO)
    halo, caja = resplandor(dibujo, ficha['halo'])
    imagenes.guarda_webp(dibujo, sitio.ruta(ARTE % id_), CALIDAD_DEL_DIBUJO)
    imagenes.guarda_webp(halo, sitio.ruta('img/objetos/fx/%s.webp' % id_), CALIDAD_DEL_HALO)
    return id_, round(dibujo.width / dibujo.height, 3), caja


def exporta_un_accesorio(raiz: str, carpeta_arte: str, id_: str, ficha: dict) -> None:
    dibujo = imagenes.que_quepa(_dibujo(carpeta_arte, ficha), LADO_DEL_DIBUJO)
    imagenes.guarda_webp(dibujo, Sitio(raiz).ruta(ARTE % id_), CALIDAD_DEL_DIBUJO)


def arma_la_hoja(raiz: str, ranura: str, ids: list[str]) -> None:
    """La hoja de iconos de una ranura, en el orden de sus filas, con los dibujos ya exportados."""
    sitio, renglones = Sitio(raiz), -(-len(ids) // COLUMNAS)
    hoja = Image.new('RGBA', (COLUMNAS * CELDA_DEL_ICONO, renglones * CELDA_DEL_ICONO), (0, 0, 0, 0))
    for lugar, id_ in enumerate(ids):
        hoja.paste(icono(imagenes.abre(sitio.ruta(ARTE % id_), 'RGBA')), (lugar % COLUMNAS * CELDA_DEL_ICONO, lugar // COLUMNAS * CELDA_DEL_ICONO))
    imagenes.guarda_webp(hoja, sitio.ruta('img/objetos/accesorios-%s-%d.webp' % (ranura, HOJA)), CALIDAD_DEL_DIBUJO)


def exporta(sitio: Sitio, carpeta_arte: str, piezas: dict, accesorios: dict, por_ranura: dict[str, list[str]], solo: list[str] | None) -> dict:
    """Los dibujos, varios a la vez. Devuelve ``{id: (ancho ÷ alto, caja del resplandor)}`` de las piezas exportadas."""
    toca = [id_ for id_ in (*piezas, *accesorios) if solo is None or id_ in solo]
    with ProcessPoolExecutor() as varios:
        de_piezas = [varios.submit(exporta_una_pieza, sitio.raiz, carpeta_arte, id_, piezas[id_]) for id_ in toca if id_ in piezas]
        for hecho in [varios.submit(exporta_un_accesorio, sitio.raiz, carpeta_arte, id_, accesorios[id_]) for id_ in toca if id_ in accesorios]:
            hecho.result()
        for hoja in [varios.submit(arma_la_hoja, sitio.raiz, ranura, ids) for ranura, ids in por_ranura.items() if set(ids) & set(toca)]:
            hoja.result()
        return {id_: (aspecto, caja) for id_, aspecto, caja in (pieza.result() for pieza in de_piezas)}


# ---- las tablas

def pon_las_filas(tabla: list, filas: list) -> None:
    """Cambia en ``tabla`` las filas que ya estaban (las reconoce por su id) y agrega al final las nuevas."""
    lugar_de = {fila[0]: lugar for lugar, fila in enumerate(tabla)}
    for fila in filas:
        if fila[0] in lugar_de:
            tabla[lugar_de[fila[0]]] = fila
        else:
            tabla.append(fila)


def filas_de_las_piezas(piezas: dict, precios: dict, aspectos: dict[str, float]) -> list:
    """Cada pieza como la lee el portal: [id, nombre, precio, zona, escala, fuente, familia, ancho ÷ alto]."""
    return [[id_, ficha['nombre'], precios[ficha['rareza']], ficha['zona'], ficha['escala'], 't:' + ficha['tierra'],
             ficha.get('familia') or FAMILIA[ficha['tierra']], aspectos[id_]] for id_, ficha in piezas.items()]


def filas_de_los_accesorios(ids: list[str], accesorios: dict, precios: dict, rarezas: list[str]) -> list:
    """Cada accesorio como lo lee el catálogo: [id, nombre, cientos de MP, rareza, [tierra], premio, fuente, hoja, columna, fila]."""
    filas = []
    for lugar, id_ in enumerate(ids):
        ficha = accesorios[id_]
        fuente = 'z' if ficha['rareza'] in DE_LEYENDA else 't:' + ficha['tierra']
        filas.append([id_, ficha['nombre'], precios[ficha['rareza']] // 100, rarezas.index(ficha['rareza']), [ficha['tierra']], 0, fuente,
                      HOJA, lugar % COLUMNAS, lugar // COLUMNAS])
    return filas


def _suma_los_que_faltan(lista: list, nuevos: list) -> None:
    lista.extend(nuevo for nuevo in nuevos if nuevo not in lista)


def con_los_accesorios(guion: str, filas: dict[str, list]) -> str:
    """El catálogo comprimido con esos accesorios: en su ranura, en el buscador y, los de leyenda, en la caravana."""
    todo = catalogo.lee(guion)
    for ranura, suyas in filas.items():
        pon_las_filas(todo['acc'][ranura], suyas)
        pon_las_filas(todo['idx']['acc'], [[fila[0], sin_acentos(fila[1])] for fila in suyas])
        _suma_los_que_faltan(todo['bazar'], [fila[0] for fila in suyas if fila[6] == 'z'])
    return catalogo.escribe(todo)


def con_las_filas(guion: str, filas: dict[str, list]) -> str:
    """Lo mismo en ``datos-obj.*.js`` y en ``obj-<ranura>.*.js``, que llevan las tablas a la vista. Cambia las ranuras que traiga."""
    for ranura, suyas in filas.items():
        marca = 'MDAT.mete("%s",' % ranura
        if marca in guion:
            guion = parches.cambia_tabla(guion, marca, lambda tabla: pon_las_filas(tabla, suyas))
    de_leyenda = [fila[0] for suyas in filas.values() for fila in suyas if fila[6] == 'z']
    return parches.cambia_tabla(guion, 'MDAT.bazar=', lambda lista: _suma_los_que_faltan(lista, de_leyenda))


def las_historias(objetos: dict) -> str:
    """El contenido de historias.js: ``{'pz:<id>': 'por qué existe'}`` y el apartado que lo cuenta en la Biblia."""
    textos = {'%s:%s' % (clase, id_): ficha['historia'] for clase, tabla in (('pz', objetos['piezas']), ('acc', objetos['accesorios'])) for id_, ficha in tabla.items()}
    return recurso(HISTORIAS).replace('/*HISTORIAS*/', parches.json_compacto(textos))


def ejecuta(opciones) -> None:
    sitio, objetos = Sitio(opciones.sitio), dato('objetos')
    piezas, accesorios, precios = objetos['piezas'], objetos['accesorios'], objetos['precios']
    por_ranura: dict[str, list[str]] = {}
    for id_, ficha in accesorios.items():
        por_ranura.setdefault(ficha['ranura'], []).append(id_)

    aspectos = {fila[0]: fila[7] for fila in portal.lee_los_datos('muebles')}
    if opciones.arte:
        redibujadas = objetos['redibujadas']
        medidas = exporta(sitio, opciones.arte, piezas | redibujadas, accesorios, por_ranura, opciones.solo)
        aspectos |= {id_: aspecto for id_, (aspecto, _caja) in medidas.items()}
        portal.cambia_los_datos('muebles', lambda tabla: con_su_proporcion(tabla, {id_: {'aspecto': aspectos[id_]} for id_ in redibujadas}))
        portal.cambia_los_datos('resplandores', lambda cajas: cajas.update({id_: caja for id_, (_aspecto, caja) in medidas.items()}))
    portal.cambia_los_datos('muebles', lambda tabla: pon_las_filas(tabla, filas_de_las_piezas(piezas, precios, aspectos)))
    portal.cambia_los_datos('rareza-de-muebles', lambda tabla: tabla.update({id_: ficha['rareza'] for id_, ficha in piezas.items()}))
    portal.cambia_los_datos('dibujo-propio', lambda tabla: tabla.update(dict.fromkeys(accesorios, 1)))

    guion_de_los_datos = sitio.unico('datos.[0-9a-f]*.js')
    rarezas = parches.lee_tabla(sitio.lee(guion_de_los_datos), 'window.MDAT=')['rz']
    filas = {ranura: filas_de_los_accesorios(ids, accesorios, precios, rarezas) for ranura, ids in por_ranura.items()}
    sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: con_los_accesorios(guion, filas))
    for guion in (sitio.unico('datos-obj.*.js'), *sitio.archivos('obj-*.js')):
        sitio.cambia(guion, lambda texto: con_las_filas(texto, filas))
    sitio.cambia(guion_de_los_datos, lambda guion: catalogo.con_la_clave_de_la_copia(guion, dato('version')['version']))
    sitio.escribe(HISTORIAS, las_historias(objetos))
    print('objetos: %d piezas y %d accesorios%s' % (len(piezas), len(accesorios), '' if opciones.arte else ' (sin --arte: solo las tablas)'))
