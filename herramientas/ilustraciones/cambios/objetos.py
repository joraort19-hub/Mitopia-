"""Los objetos de las tierras: las 61 fichas n25 que JROV ya ilustró, sus quince instrumentos y dos tesoros más.

``datos/objetos.json`` dice, por objeto, qué dibujo es el suyo, cómo se llama, de qué tierra viene, qué tan raro es y por
qué existe; el precio sale de la rareza. «redibujadas» son piezas que ya estaban y estrenan dibujo; «redibujados», accesorios.

Con eso este paso deja:

 1. Los dibujos en ``img/objetos/arte/``, el resplandor de cada pieza en ``img/objetos/fx/`` y el icono de cada accesorio
    en la hoja 3 de su ranura (``accesorios-<ranura>-3.webp``). De las hojas que ya había solo cambia la celda de lo redibujado.
 2. Los accesorios en las tres copias del catálogo: ``catalogo``, ``datos-obj`` y ``obj-<ranura>``.
 3. La historia de cada objeto se queda en ``datos/objetos.json``: de ahí la toma ``../viajeros`` (paso «historias»).

Las piezas llegaron para el Cuarto; desde la v28.3 son objetos de colección y a su familia las pasa
``herramientas/sin-cuarto`` (paso «objetos»), que se corre después. Qué tienda vende cada uno lo dicen las tablas de
``herramientas/surtido/datos``. Se puede volver a correr: no duplica nada.
"""
import os
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

from comun import catalogo, coleccion, imagenes, parches, portal
from comun.resplandor import CALIDAD_DEL_DIBUJO, CALIDAD_DEL_HALO, LADO, resplandor
from comun.sitio import Sitio
from pasos.accesorios import CALIDAD, LADO_DEL_DIBUJO, catalogo as donde_esta, icono, pon_el_icono

from cambios import dato, recurso

HOJA = 3                                              # la hoja de iconos que estrena este paso, en cada ranura


def configura(argumentos) -> None:
    argumentos.add_argument('--solo', type=lambda ids: ids.split(','), help='exporta nada más estos dibujos (ids separados por comas); las tablas van completas')


# ---- los dibujos

def _dibujo(carpeta_arte: str, ficha: dict) -> Image.Image:
    return imagenes.sin_orilla_transparente(imagenes.abre(os.path.join(carpeta_arte, ficha['archivo'] + '.png'), 'RGBA'))


def exporta_una_pieza(raiz: str, carpeta_arte: str, id_: str, ficha: dict) -> tuple[str, list[float]]:
    """El dibujo y el resplandor de una pieza. Devuelve ``(id, caja del resplandor)``."""
    sitio, dibujo = Sitio(raiz), imagenes.que_quepa(_dibujo(carpeta_arte, ficha), LADO)
    halo, caja = resplandor(dibujo, ficha['halo'])
    imagenes.guarda_webp(dibujo, sitio.ruta(coleccion.ARTE % id_), CALIDAD_DEL_DIBUJO)
    imagenes.guarda_webp(halo, sitio.ruta('img/objetos/fx/%s.webp' % id_), CALIDAD_DEL_HALO)
    return id_, caja


def exporta_un_accesorio(raiz: str, carpeta_arte: str, id_: str, ficha: dict) -> None:
    dibujo = imagenes.que_quepa(_dibujo(carpeta_arte, ficha), LADO_DEL_DIBUJO)
    imagenes.guarda_webp(dibujo, Sitio(raiz).ruta(coleccion.ARTE % id_), CALIDAD_DEL_DIBUJO)


def exporta(sitio: Sitio, carpeta_arte: str, piezas: dict, accesorios: dict, por_ranura: dict[str, dict], solo: list[str] | None) -> dict:
    """Los dibujos, varios a la vez. Devuelve ``{id: caja del resplandor}`` de las piezas exportadas."""
    toca = [id_ for id_ in (*piezas, *accesorios) if solo is None or id_ in solo]
    with ProcessPoolExecutor() as varios:
        de_piezas = [varios.submit(exporta_una_pieza, sitio.raiz, carpeta_arte, id_, piezas[id_]) for id_ in toca if id_ in piezas]
        for hecho in [varios.submit(exporta_un_accesorio, sitio.raiz, carpeta_arte, id_, accesorios[id_]) for id_ in toca if id_ in accesorios]:
            hecho.result()
        for hoja in [varios.submit(coleccion.arma_la_hoja, sitio.raiz, ranura, HOJA, list(suyos)) for ranura, suyos in por_ranura.items() if set(suyos) & set(toca)]:
            hoja.result()
        return dict(pieza.result() for pieza in de_piezas)


def redibuja(sitio: Sitio, carpeta_arte: str, accesorios: dict, solo: list[str] | None) -> None:
    """Los accesorios que ya estaban y estrenan dibujo: el suyo en grande y su celda en la hoja de iconos donde ya vivían."""
    lugares, hojas = donde_esta(sitio), {}
    for id_ in (id_ for id_ in accesorios if solo is None or id_ in solo):
        exporta_un_accesorio(sitio.raiz, carpeta_arte, id_, accesorios[id_])
        lugar = lugares[id_]
        hojas.setdefault(coleccion.HOJA_DE_ICONOS % (lugar['ranura'], lugar['hoja']), {})[id_] = (lugar['columna'], lugar['fila'])
    for archivo, suyos in hojas.items():
        hoja = imagenes.abre(sitio.ruta(archivo), 'RGBA')
        cambios = [pon_el_icono(hoja, *celda, icono(imagenes.abre(sitio.ruta(coleccion.ARTE % id_), 'RGBA'))) for id_, celda in suyos.items()]
        if any(cambios):
            imagenes.guarda_webp(hoja, sitio.ruta(archivo), CALIDAD)


# ---- las tablas

def ejecuta(opciones) -> None:
    sitio, objetos = Sitio(opciones.sitio), dato('objetos')
    piezas, accesorios, precios = objetos['piezas'], objetos['accesorios'], objetos['precios']
    por_ranura: dict[str, dict] = {}
    for id_, ficha in accesorios.items():
        por_ranura.setdefault(ficha['ranura'], {})[id_] = ficha | {'precio': precios[ficha['rareza']]}

    if opciones.arte:
        cajas = exporta(sitio, opciones.arte, piezas | objetos['redibujadas'], accesorios, por_ranura, opciones.solo)
        redibuja(sitio, opciones.arte, objetos['redibujados'], opciones.solo)
        portal.cambia_los_datos('resplandores', lambda tabla: tabla.update(cajas))
    portal.cambia_los_datos('dibujo-propio', lambda tabla: tabla.update(dict.fromkeys(accesorios, 1)))

    guion_de_los_datos = sitio.unico('datos.[0-9a-f]*.js')
    rarezas = parches.lee_tabla(sitio.lee(guion_de_los_datos), 'window.MDAT=')['rz']
    filas = {ranura: coleccion.filas(suyos, rarezas, HOJA) for ranura, suyos in por_ranura.items()}
    sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: coleccion.en_el_catalogo(guion, filas))
    sitio.cambia(sitio.unico('datos-obj.*.js'), lambda guion: coleccion.a_la_vista(guion, filas))
    for archivo in sitio.archivos('obj-*.js'):                 # las ranuras con más objetos llevan, además, la suya aparte
        ranura = archivo.removeprefix('obj-').split('.')[0]
        if ranura in filas:
            sitio.cambia(archivo, lambda guion, suya={ranura: filas[ranura]}: coleccion.a_la_vista(guion, suya))
    sitio.cambia(guion_de_los_datos, lambda guion: catalogo.con_la_clave_de_la_copia(guion, dato('version')['version']))
    print('objetos: %d piezas y %d accesorios%s' % (len(piezas), len(accesorios), '' if opciones.arte else ' (sin --arte: solo las tablas)'))
