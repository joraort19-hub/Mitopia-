"""El buscador solo ofrece páginas que existen.

Qué pasaba: la lista de páginas del buscador (catalogo.*.js, tabla «pags») quedó como estaba en la v24.4. Ofrecía
53 páginas que ya no existen (las regiones de antes y secciones viejas de la Boutique) y, al quitar el Vestidor,
una más: tocar cualquiera de esos resultados llevaba a una página de error.

Qué se cambia:
 1. catalogo.*.js: de «pags» salen las páginas que no están en el sitio, e «idx.pag» (el texto por el que se
    busca cada una) se renumera igual. Lo demás del catálogo (objetos, bazar, misiones) queda intacto.
 2. datos.*.js: sube «ver», la clave con la que cada navegador guarda su copia del catálogo. Con la clave de
    antes seguiría usando la lista vieja.

El catálogo se lee y se escribe con ``comun.catalogo``: correr el paso sobre un catálogo que ya está al día deja el
archivo idéntico.
"""
from typing import Callable

from comun.catalogo import con_la_clave_de_la_copia as pon_la_clave_de_la_copia
from comun.catalogo import escribe as escribe_el_catalogo
from comun.catalogo import lee as lee_el_catalogo
from comun.sitio import Sitio

from cambios import dato


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def quita_las_paginas_que_faltan(catalogo: dict, existe: Callable[[str], bool]) -> list[str]:
    """Saca de «pags» e «idx.pag» las páginas que no existen y devuelve cuáles eran.

    «pags» es ``[[archivo, título], …]``; «idx.pag» es ``[[número en pags, texto para buscar], …]``.
    """
    paginas = catalogo['pags']
    quedan = [numero for numero, (archivo, _) in enumerate(paginas) if existe(archivo.split('?')[0].split('#')[0])]
    numero_nuevo = {viejo: nuevo for nuevo, viejo in enumerate(quedan)}
    faltaban = [archivo for numero, (archivo, _) in enumerate(paginas) if numero not in numero_nuevo]
    catalogo['pags'] = [paginas[numero] for numero in quedan]
    catalogo['idx']['pag'] = [[numero_nuevo[numero], texto]
                              for numero, texto in catalogo['idx']['pag'] if numero in numero_nuevo]
    return faltaban


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    faltaban: list[str] = []

    def cambio(guion: str) -> str:
        catalogo = lee_el_catalogo(guion)
        faltaban.extend(quita_las_paginas_que_faltan(catalogo, sitio.existe))
        return escribe_el_catalogo(catalogo)

    sitio.cambia(sitio.unico('catalogo.*.js'), cambio)
    version = dato('version')['version']
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda datos_js: pon_la_clave_de_la_copia(datos_js, version))
    print('buscador: %d páginas que ya no existen salieron de la lista' % len(faltaban))
