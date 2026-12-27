"""El catálogo del sitio (``catalogo.*.js``), donde vive la lista de páginas del buscador.

Va comprimido (gzip en base 64) dentro de ``MDAT.cat`` y cada navegador guarda su copia con la clave «ver» de
``datos.*.js``: quien cambia el catálogo cambia también esa clave.
"""
import base64
import gzip
import json
import re

from comun import parches

_ENVUELTO = re.compile(r'^MDAT\.cat="([A-Za-z0-9+/=]+)";\n$')
_CLAVE_DE_LA_COPIA = re.compile(r'"ver":"([\d.]+)"')
COMPRESION_DEL_ORIGINAL = 9


def lee(guion: str) -> dict:
    """El catálogo que trae ``catalogo.*.js`` dentro de ``MDAT.cat``."""
    envuelto = _ENVUELTO.match(guion)
    if not envuelto:
        raise parches.ParcheNoAplica('catalogo.*.js no tiene la forma MDAT.cat="…";')
    return json.loads(gzip.decompress(base64.b64decode(envuelto.group(1))))


def escribe(catalogo: dict) -> str:
    """El texto de ``catalogo.*.js`` para un catálogo. Sin fecha en el gzip: el mismo catálogo da el mismo archivo."""
    comprimido = gzip.compress(parches.json_compacto(catalogo).encode('utf-8'), COMPRESION_DEL_ORIGINAL, mtime=0)
    return 'MDAT.cat="%s";\n' % base64.b64encode(comprimido).decode('ascii')


def con_pagina(guion: str, archivo: str, titulo: str, palabras: str) -> str:
    """El catálogo con esa página en el buscador, que la encuentra por ``palabras`` (en minúsculas y sin acentos).

    «pags» es ``[[archivo, título], …]``; «idx.pag» es ``[[número en pags, texto para buscar], …]``. Una página que ya
    estaba se queda en su lugar: si nada cambió, el catálogo sale idéntico.
    """
    catalogo = lee(guion)
    archivos = [pagina[0] for pagina in catalogo['pags']]
    if archivo not in archivos:
        archivos.append(archivo)
        catalogo['pags'].append([archivo, titulo])
    numero = archivos.index(archivo)
    catalogo['pags'][numero] = [archivo, titulo]
    para_buscar = catalogo['idx']['pag']
    lugar = next((cual for cual, entrada in enumerate(para_buscar) if entrada[0] == numero), len(para_buscar))
    para_buscar[lugar:lugar + 1] = [[numero, palabras]]
    return escribe(catalogo)


def _en_orden(version: str) -> tuple:
    return tuple(int(parte) for parte in version.split('.'))


def con_la_clave_de_la_copia(datos_js: str, version: str) -> str:
    """Deja ``"ver":"<versión>"`` en datos.*.js. Debe haber una sola clave.

    La clave no retrocede: volver a correr el paso de una versión vieja no toca la que puso una más nueva.
    """
    halladas = _CLAVE_DE_LA_COPIA.findall(datos_js)
    if len(halladas) != 1:
        raise parches.ParcheNoAplica('clave de la copia del catálogo: se esperaba 1 y hay %d' % len(halladas))
    return _CLAVE_DE_LA_COPIA.sub('"ver":"%s"' % max(halladas[0], version, key=_en_orden), datos_js)
