"""El buscador solo ofrece páginas que existen.

Qué pasaba: la lista de páginas del buscador (catalogo.*.js, tabla «pags») quedó como estaba en la v24.4. Ofrecía
53 páginas que ya no existen (las regiones de antes y secciones viejas de la Boutique) y, al quitar el Vestidor,
una más: tocar cualquiera de esos resultados llevaba a una página de error.

Qué se cambia:
 1. catalogo.*.js: de «pags» salen las páginas que no están en el sitio, e «idx.pag» (el texto por el que se
    busca cada una) se renumera igual. Lo demás del catálogo (objetos, bazar, misiones) queda intacto.
 2. datos.*.js: sube «ver», la clave con la que cada navegador guarda su copia del catálogo. Con la clave de
    antes seguiría usando la lista vieja.

El catálogo va comprimido (gzip en base 64). Se vuelve a comprimir igual que el original, así que correr el paso
sobre un catálogo que ya está al día deja el archivo idéntico.
"""
import base64
import gzip
import json
import re
from typing import Callable

from comun import parches
from comun.sitio import Sitio

from cambios import dato

_CATALOGO = re.compile(r'^MDAT\.cat="([A-Za-z0-9+/=]+)";\n$')
_CLAVE_DE_LA_COPIA = re.compile(r'"ver":"[\d.]+"')
COMPRESION_DEL_ORIGINAL = 9


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def lee_el_catalogo(guion: str) -> dict:
    """El catálogo que trae ``catalogo.*.js`` dentro de ``MDAT.cat``."""
    envuelto = _CATALOGO.match(guion)
    if not envuelto:
        raise parches.ParcheNoAplica('catalogo.*.js no tiene la forma MDAT.cat="…";')
    return json.loads(gzip.decompress(base64.b64decode(envuelto.group(1))))


def escribe_el_catalogo(catalogo: dict) -> str:
    """El texto de ``catalogo.*.js`` para un catálogo. Sin fecha en el gzip: el mismo catálogo da el mismo archivo."""
    comprimido = gzip.compress(parches.json_compacto(catalogo).encode('utf-8'), COMPRESION_DEL_ORIGINAL, mtime=0)
    return 'MDAT.cat="%s";\n' % base64.b64encode(comprimido).decode('ascii')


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


def pon_la_clave_de_la_copia(datos_js: str, version: str) -> str:
    """Deja ``"ver":"<versión>"`` en datos.*.js. Debe haber una sola clave."""
    cambiado, halladas = _CLAVE_DE_LA_COPIA.subn('"ver":"%s"' % version, datos_js)
    if halladas != 1:
        raise parches.ParcheNoAplica('clave de la copia del catálogo: se esperaba 1 y hay %d' % halladas)
    return cambiado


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
