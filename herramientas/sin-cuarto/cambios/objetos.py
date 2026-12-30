"""Las piezas que se hicieron para el Cuarto pasan a la colección, con sus precios y sus dibujos de siempre.

``datos/objetos.json`` dice de cada una su familia, su nombre, su precio, su rareza y su tierra. Este paso deja:

 1. Las hojas de iconos de cada familia (``img/objetos/accesorios-<familia>-0.webp``, ``-1.webp``…), hechas con los dibujos que
    ya están en ``img/objetos/arte``. Con ``--sin-hojas`` solo se escriben las tablas.
 2. Los objetos en el catálogo (``catalogo.*.js`` y ``datos-obj.*.js``), cada uno en la lista de su familia: así la familia
    está escrita y no hay que adivinarla por el nombre (``tesoros/base.js``).
 3. En el portal, que su dibujo grande se ve al mirarlos de cerca (``dibujo-propio``).
 4. En ``datos.*.js``, el nombre con el que se ve cada una de esas listas («Relojes») y la clave de la copia del catálogo.

Desde aquí son accesorios como los demás: van en la maleta, pelean en el duelo, se sueñan, se regalan y se cambian.
Se puede volver a correr: no duplica nada.
"""
from concurrent.futures import ProcessPoolExecutor

from comun import catalogo, coleccion, parches, portal
from comun.sitio import Sitio

from cambios import dato, los_objetos

HOJA = 0
_DATOS = 'window.MDAT='


def configura(argumentos) -> None:
    argumentos.add_argument('--sin-hojas', action='store_true', help='no vuelve a armar las hojas de iconos')


def con_los_nombres(tabla: dict, nombres: dict[str, str]) -> None:
    """Suma a «ran» (cómo se llama cada lista de objetos) las de las familias."""
    coleccion.pon_las_filas(tabla['ran'], [[familia, nombre] for familia, nombre in nombres.items()])


def ejecuta(opciones) -> None:
    sitio, por_familia = Sitio(opciones.sitio), los_objetos()
    if not opciones.sin_hojas:
        with ProcessPoolExecutor() as varios:
            hojas = [(familia, *hoja) for familia, piezas in por_familia.items() for hoja in coleccion.por_hojas(list(piezas), HOJA)]
            for hecha in [varios.submit(coleccion.arma_la_hoja, sitio.raiz, *hoja) for hoja in hojas]:
                hecha.result()
    portal.cambia_los_datos('dibujo-propio', lambda tabla: tabla.update({id_: 1 for piezas in por_familia.values() for id_ in piezas}))
    datos = sitio.unico('datos.[0-9a-f]*.js')
    rarezas = parches.lee_tabla(sitio.lee(datos), _DATOS)['rz']
    filas = {familia: coleccion.filas(piezas, rarezas, HOJA) for familia, piezas in por_familia.items()}
    sitio.cambia(sitio.unico('catalogo.*.js'), lambda guion: coleccion.en_el_catalogo(guion, filas))
    sitio.cambia(sitio.unico('datos-obj.*.js'), lambda guion: coleccion.a_la_vista(guion, filas))
    sitio.cambia(datos, lambda guion: catalogo.con_la_clave_de_la_copia(
        parches.cambia_tabla(guion, _DATOS, lambda tabla: con_los_nombres(tabla, dato('familias'))), dato('version')['version']))
    print('objetos: %d en %d familias' % (sum(map(len, filas.values())), len(filas)))
