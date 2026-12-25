"""Cierre de una versión: lo último que se corre, cuando el sitio ya tiene todo lo demás.

 1. Noticia de la versión (recursos/noticia.html) en noticias.html y en la portada, que conserva las más nuevas.
 2. portal.js: el pie dice la versión nueva y cambia la clave de los retratos guardados (hay dibujos nuevos
    de accesorios, así que los retratos viejos ya no valen).
 3. sw.js: huella de cada archivo del manifiesto sin conexión, los archivos nuevos que entran a él
    (datos/version.json) y nombre nuevo de la copia; version.json y LEEME.txt.

La versión y lo que entra al manifiesto se leen de datos/version.json. Se puede correr varias veces.

``cierra`` hace esos pasos con los datos que le den: la usa también el cierre de otras versiones (herramientas/v256).
"""
import hashlib
import json
import re

from comun import datos, parches
from comun.sitio import Sitio

_ARTICULO = re.compile(r'<article class="noticia[^>]*\bid="(n[\d-]+)".*?</article>', re.S)
_PIE = re.compile(r'5\\\.\[\d+\]\)/,"v25\.\d+"\)')              # …|5\.[0123])/,"v25.4")
# La función vigente que arma la clave de un retrato guardado (más arriba queda otra, antigua, que esta sustituye).
_CLAVE_DE_RETRATOS = re.compile(r'(?<=aa=function\(a,e\)\{var t=a\.needs\|\|\{\};return De\(\[)"a\d{3}"')
_COPIA_SIN_CONEXION = re.compile(r"CACHE='mitopia-clasica-[0-9a-f]+'")
_VERSION_EN_EL_LEEME = re.compile(r'\(v\d+\.\d+\)')


def configura(argumentos) -> None:
    argumentos.add_argument('--fecha', required=True, help='fecha de la noticia, AAAA-MM-DD')
    argumentos.add_argument('--hora', required=True, help='hora de la noticia, HH:MM (hora de Mitopía)')


def _uno(patron: re.Pattern, nuevo: str, texto: str, que_es: str) -> str:
    """Sustituye la única aparición de ``patron``; si no hay exactamente una, falla en vez de adivinar."""
    cambiado, hallados = patron.subn(lambda _: nuevo, texto)
    if hallados != 1:
        raise parches.ParcheNoAplica('%s: se esperaba 1 y hay %d' % (que_es, hallados))
    return cambiado


def pon_la_noticia(html: str, noticia: str, cuantas: int | None = None) -> str:
    """Deja la noticia como la primera de la página. Con ``cuantas``, la página conserva solo las más nuevas."""
    nueva = _ARTICULO.match(noticia).group(1)
    ya_puesta = next((articulo for articulo in _ARTICULO.finditer(html) if articulo.group(1) == nueva), None)
    if ya_puesta:
        html = html[:ya_puesta.start()] + html[ya_puesta.end():]
    primera = _ARTICULO.search(html)
    if not primera:
        raise parches.ParcheNoAplica('la página no tiene noticias junto a las que poner la nueva')
    html = html[:primera.start()] + noticia + html[primera.start():]
    if cuantas:
        for sobrante in reversed(list(_ARTICULO.finditer(html))[cuantas:]):
            html = html[:sobrante.start()] + html[sobrante.end():]
    return html


def pon_la_version_en_el_pie(portal: str, version: str) -> str:
    """El pie de cada página dice la versión nueva (portal.js reescribe ahí cualquiera de las anteriores)."""
    mayor, menor = version.split('.')
    if mayor != '25' or not 1 <= int(menor) <= 9:
        raise ValueError('el pie del portal reconoce las versiones 25.1 a 25.9; para otra hay que ampliar su patrón')
    anteriores = ''.join(str(numero) for numero in range(int(menor)))
    return _uno(_PIE, '5\\.[%s])/,"v%s")' % (anteriores, version), portal, 'versión del pie')


def pon_la_clave_de_los_retratos(portal: str, version: str) -> str:
    """Clave nueva para los retratos guardados en cada navegador: los de versiones anteriores se vuelven a dibujar."""
    return _uno(_CLAVE_DE_RETRATOS, '"a%s"' % version.replace('.', ''), portal, 'clave de los retratos')


def pon_la_version_en_el_portal(portal: str, version: str) -> str:
    """La versión en el pie y en la clave de los retratos: el cierre de una versión que trae dibujos nuevos."""
    return pon_la_clave_de_los_retratos(pon_la_version_en_el_pie(portal, version), version)


def pon_el_manifiesto(sitio: Sitio, entran: list[str]) -> str:
    """Pone al día sw.js y devuelve la huella de la versión (cambia si cambia cualquier archivo del manifiesto)."""
    huella = ''

    def cambio(trabajador: str) -> str:
        nonlocal huella

        def al_dia(manifiesto: dict) -> None:
            for patron in entran:
                for archivo in sitio.archivos(patron):
                    manifiesto.setdefault(archivo, '')
            for archivo in list(manifiesto):
                if not sitio.existe(archivo):
                    del manifiesto[archivo]
                    continue
                with open(sitio.ruta(archivo), 'rb') as contenido:
                    manifiesto[archivo] = hashlib.sha256(contenido.read()).hexdigest()[:8]

        trabajador = parches.cambia_tabla(trabajador, 'const MAN=', al_dia)
        manifiesto = parches.json_compacto(parches.lee_tabla(trabajador, 'const MAN='))
        huella = hashlib.sha256(manifiesto.encode()).hexdigest()[:10]
        return _uno(_COPIA_SIN_CONEXION, "CACHE='mitopia-clasica-%s'" % huella, trabajador, 'nombre de la copia sin conexión')

    sitio.cambia('sw.js', cambio)
    return huella


def llena_la_noticia(plantilla: str, version: str, fecha: str, hora: str) -> str:
    """La noticia de la versión, con su identificador («n25-6») y su fecha y hora de publicación."""
    return plantilla.strip().format(id='n' + version.replace('.', '-'), fecha=fecha, hora=hora)


def cierra(sitio: Sitio, de_la_version: dict, noticia: str, retratos_nuevos: bool) -> str:
    """Cierra la versión en el sitio y devuelve su huella.

    ``de_la_version`` es el contenido de un ``datos/version.json``: «version», «noticias_en_la_portada» y
    «al_manifiesto» (patrones de los archivos nuevos que entran a la copia sin conexión).
    ``retratos_nuevos``: la versión cambia dibujos con los que se arman los retratos de las criaturas, así que
    los retratos que cada navegador tiene guardados dejan de valer.
    """
    version = de_la_version['version']
    en_el_portal = pon_la_version_en_el_portal if retratos_nuevos else pon_la_version_en_el_pie
    sitio.cambia('noticias.html', lambda html: pon_la_noticia(html, noticia))
    sitio.cambia('index.html', lambda html: pon_la_noticia(html, noticia, de_la_version['noticias_en_la_portada']))
    sitio.cambia('portal.js', lambda portal: en_el_portal(portal, version))
    sitio.cambia('LEEME.txt', lambda leeme: _VERSION_EN_EL_LEEME.sub('(v%s)' % version, leeme, count=1))
    huella = pon_el_manifiesto(sitio, de_la_version['al_manifiesto'])
    sitio.escribe('version.json', json.dumps({'version': version, 'huella': huella}))
    return huella


def ejecuta(opciones) -> None:
    de_la_version = datos.lee('version')
    noticia = llena_la_noticia(datos.recurso('noticia.html'), de_la_version['version'], opciones.fecha, opciones.hora)
    huella = cierra(Sitio(opciones.sitio), de_la_version, noticia, retratos_nuevos=True)
    print('cierre: v%s · huella %s' % (de_la_version['version'], huella))
