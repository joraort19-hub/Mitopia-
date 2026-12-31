"""El revisor de la Carta: dice si algo del sitio o del servidor rompe una de sus tres promesas. No cambia nada.

El cierre de cada versión lo corre solo (``herramientas/paquetes/pasos/cierre.py``): si una promesa se rompe, la versión no
se cierra y aquí se ve cuál, dónde y cómo se arregla. Las reglas están en ``reglas/promesas.py``.

``datos/vendidos.json`` recuerda todo lo que se ha vendido en Mitopía: contra esa lista se mira si algo desapareció. Lo nuevo
se le suma con el paso ``inventario``, y el revisor avisa si falta sumarlo.
"""
from datetime import date

from comun import portal, productos
from comun.productos import ACCESORIO, Clave
from comun.sitio import Sitio

from cambios import dato, recurso
from reglas import promesas

DEL_SITIO = ('*.html', '*.js')
DEL_SERVIDOR = ('supabase/*.sql', 'supabase/functions/*/*.js')
CON_DEVOLUCION = 'objetos-retirados'                  # la tabla del portal con lo que se devuelve por cada accesorio que se fue
# Las cosas que cambiaron de clase sin dejar de existir: las piezas del Cuarto son objetos de colección, con su mismo id (v28.3).
CAMBIARON_DE_CLASE = {'pz': ACCESORIO}


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def vendidos() -> set[Clave]:
    return {(CAMBIARON_DE_CLASE.get(tipo, tipo), id_) for tipo, ids in dato('vendidos').items() for id_ in ids}


def en_el_catalogo(sitio: Sitio) -> set[Clave]:
    return {producto.clave for producto in productos.lee(sitio)}


def _contenidos(sitio: Sitio, patrones: tuple[str, ...]) -> dict[str, str]:
    return {archivo: sitio.lee(archivo) for patron in patrones for archivo in sitio.archivos(patron)}


def fallas_de(sitio: Sitio) -> list[promesas.Falla]:
    anotados, hay = vendidos(), en_el_catalogo(sitio)
    return [
        *promesas.borran_partidas(_contenidos(sitio, DEL_SERVIDOR)),
        *promesas.cobran(_contenidos(sitio, DEL_SITIO)),
        *promesas.desaparecidos(anotados, hay, set(portal.lee_los_datos(CON_DEVOLUCION))),
        *promesas.sin_anotar(anotados, hay),
        *promesas.mal_anunciado(dato('carta').get('cambio'), recurso('carta.html'), date.today()),
    ]


def ejecuta(opciones) -> None:
    fallas = fallas_de(Sitio(opciones.sitio))
    if not fallas:
        print('revisa: la Carta se cumple. Nadie borra partidas, nada cobra y ningún objeto falta.')
        return
    for falla in fallas:
        print('✗ %s · %s: %s' % falla)
    raise SystemExit('revisa: %d cosas rompen la Carta de Mitopía. Así no se puede cerrar la versión.' % len(fallas))
