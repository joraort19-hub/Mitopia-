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

    «pags» es ``[[archivo, título], …]``; «idx.pag» es ``[[número en pags, texto para buscar], …]``.
    """
    catalogo = lee(guion)
    archivos = [pagina[0] for pagina in catalogo['pags']]
    if archivo not in archivos:
        archivos.append(archivo)
        catalogo['pags'].append([archivo, titulo])
    numero = archivos.index(archivo)
    catalogo['pags'][numero] = [archivo, titulo]
    buscador = catalogo['idx']['pag']
    lugar = next((lugar for lugar, (de_la_pagina, _) in enumerate(buscador) if de_la_pagina == numero), len(buscador))
    buscador[lugar:lugar + 1] = [[numero, palabras]]
    return escribe(catalogo)


def sin_pagina(guion: str, archivo: str) -> str:
    """El catálogo sin esa página en el buscador. Las que iban detrás cambian de número en «pags» y en «idx.pag»."""
    catalogo = lee(guion)
    archivos = [pagina[0] for pagina in catalogo['pags']]
    if archivo not in archivos:
        return guion
    sale = archivos.index(archivo)
    del catalogo['pags'][sale]
    catalogo['idx']['pag'] = [[numero - (numero > sale), palabras] for numero, palabras in catalogo['idx']['pag'] if numero != sale]
    return escribe(catalogo)


def con_la_clave_de_la_copia(datos_js: str, version: str) -> str:
    """Deja ``"ver":"<versión>"`` en datos.*.js. Debe haber una sola clave, y nunca baja: repetir el paso de una versión
    anterior no hace que los navegadores se queden con una copia vieja del catálogo."""
    halladas = _CLAVE_DE_LA_COPIA.findall(datos_js)
    if len(halladas) != 1:
        raise parches.ParcheNoAplica('clave de la copia del catálogo: se esperaba 1 y hay %d' % len(halladas))
    mas_nueva = max(halladas[0], version, key=lambda una: [int(parte) for parte in una.split('.')])
    return _CLAVE_DE_LA_COPIA.sub('"ver":"%s"' % mas_nueva, datos_js)
