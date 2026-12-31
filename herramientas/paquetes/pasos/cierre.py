"""Cierre de una versión: lo último que se corre, cuando el sitio ya tiene todo lo demás.

 0. Los revisores: el de coherencia (herramientas/surtido, paso «revisa»), que no haya nada sin dibujo, sin uso o en una
    tienda que no le corresponde; el de la voz (herramientas/voz, paso «revisa»), que los textos y la noticia nueva sigan la
    guía de cómo habla Mitopía; el de la Carta (herramientas/cimientos, paso «revisa»), que se cumplan sus promesas, y el de
    originalidad (herramientas/originalidad, paso «revisa»), que cada dibujo diga de dónde salió y esté comparado. Si alguno
    encuentra algo, la versión no se cierra y no se escribe nada.
 1. Noticia de la versión (recursos/noticia.html) en noticias.html y en la portada, que conserva las más nuevas. Desde la
    v27.5, además, El Heraldo queda ordenado (pasos/heraldo.py): la noticia entra a la página de su mes y a «Qué hay de nuevo».
    Al Gran Árbol le sale un anillo y se abre un tema nuevo (pasos/anillos.py). El Mapa del sitio se vuelve a armar
    (pasos/mapa_del_sitio.py), con la página del mes si es nueva, y el buscador queda con las páginas de hoy (pasos/buscador.py).
 2. El portal: se arma otra vez desde herramientas/portal/src, con la versión nueva en el pie y, si hay dibujos nuevos con
    los que se hacen los retratos, otra clave para los que cada navegador tiene guardados: los viejos ya no valen.
 3. sw.js: huella de cada archivo del manifiesto sin conexión, los archivos nuevos que entran a él
    (datos/version.json) y nombre nuevo de la copia; version.json y LEEME.txt.

La versión y lo que entra al manifiesto se leen de datos/version.json. Se puede correr varias veces. Si una versión se cierra
después de otra mayor (la 27.4 sobre la 27.5), entra su noticia y el sitio sigue diciendo la mayor.

``cierra`` hace esos pasos con los datos que le den: la usa también el cierre de otras versiones (herramientas/v256).
"""
import hashlib
import json
import os
import re
import subprocess
import sys

from comun import catalogo, datos, parches, portal
from comun.sitio import Sitio
from pasos import anillos, buscador, heraldo, mapa_del_sitio

_HERRAMIENTAS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# Cada uno es una orden que recibe la noticia por la entrada estándar y termina mal si encuentra algo. Van en su propio
# proceso: cada herramienta llama «cambios» y «reglas» a sus carpetas, y aquí ya están las de quien cierra.
REVISORES = (
    (os.path.join(_HERRAMIENTAS, 'surtido', 'aplica.py'), 'revisa'),
    (os.path.join(_HERRAMIENTAS, 'voz', 'aplica.py'), 'revisa', '--con-noticia'),
    (os.path.join(_HERRAMIENTAS, 'cimientos', 'aplica.py'), 'revisa'),
    (os.path.join(_HERRAMIENTAS, 'originalidad', 'aplica.py'), 'revisa'),
)

_ARTICULO = re.compile(r'<article class="noticia[^>]*\bid="(n[\d-]+)".*?</article>', re.S)
_COPIA_SIN_CONEXION = re.compile(r"CACHE='mitopia-clasica-[0-9a-f]+'")
_VERSION_EN_EL_LEEME = re.compile(r'\(v\d+\.\d+\)')


class NoSePuedeCerrar(Exception):
    """Un revisor encontró algo mal en el sitio o en la noticia."""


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


def pasa_por_los_revisores(sitio: Sitio, noticia: str, revisores=REVISORES) -> None:
    """Lanza ``NoSePuedeCerrar``, con todo lo que hay que arreglar, si algún revisor encuentra algo."""
    encontrado = []
    for revisor in revisores:
        revision = subprocess.run([sys.executable, '-I', *revisor, '--sitio', sitio.raiz], input=noticia,
                                  capture_output=True, text=True, encoding='utf-8')
        if revision.returncode:
            encontrado.append(revision.stdout + revision.stderr)
    if encontrado:
        raise NoSePuedeCerrar('la versión no se cerró:\n' + ''.join(encontrado))


def la_mas_alta(sitio: Sitio, version: str) -> str:
    """La versión que dice el sitio al cerrar ``version``: si ya tenía una mayor, se queda esa y el número nunca baja."""
    ya_dice = json.loads(sitio.lee('version.json'))['version'] if sitio.existe('version.json') else version
    return max(version, ya_dice, key=lambda una: tuple(map(int, una.split('.'))))


def cierra(sitio: Sitio, de_la_version: dict, noticia: str, retratos_nuevos: bool) -> str:
    """Cierra la versión en el sitio y devuelve su huella. Antes pasa por los revisores.

    ``de_la_version`` es el contenido de un ``datos/version.json``: «version», «noticias_en_la_portada» y
    «al_manifiesto» (patrones de los archivos nuevos que entran a la copia sin conexión).
    ``retratos_nuevos``: la versión cambia dibujos con los que se arman los retratos de las criaturas, así que
    los retratos que cada navegador tiene guardados dejan de valer.
    """
    pasa_por_los_revisores(sitio, noticia)
    del_sitio = la_mas_alta(sitio, de_la_version['version'])
    sitio.cambia('noticias.html', lambda html: pon_la_noticia(html, noticia))
    sitio.cambia('index.html', lambda html: pon_la_noticia(html, noticia, de_la_version['noticias_en_la_portada']))
    al_manifiesto = list(de_la_version['al_manifiesto'])
    if heraldo.lo_tiene(sitio):
        heraldo.al_dia(sitio)
        al_manifiesto += heraldo.AL_MANIFIESTO
    if sitio.existe(anillos.ANILLOS):
        print(anillos.dilo(anillos.al_dia(sitio)))
        al_manifiesto += anillos.AL_MANIFIESTO
    if sitio.existe(mapa_del_sitio.PAGINA):
        mapa_del_sitio.al_dia(sitio)
        buscador.al_dia(sitio)
    # Una versión puede traer objetos o páginas nuevas: quien ya usó el buscador tiene que bajar el catálogo de hoy.
    sitio.cambia(sitio.unico('datos.[0-9a-f]*.js'), lambda guion: catalogo.con_la_clave_de_la_copia(guion, del_sitio))
    portal.pon_la_version(del_sitio, retratos_nuevos)
    portal.arma(sitio)
    sitio.cambia('LEEME.txt', lambda leeme: _VERSION_EN_EL_LEEME.sub('(v%s)' % del_sitio, leeme, count=1))
    huella = pon_el_manifiesto(sitio, al_manifiesto)
    sitio.escribe('version.json', json.dumps({'version': del_sitio, 'huella': huella}))
    return huella


def ejecuta(opciones) -> None:
    de_la_version = datos.lee('version')
    noticia = llena_la_noticia(datos.recurso('noticia.html'), de_la_version['version'], opciones.fecha, opciones.hora)
    huella = cierra(Sitio(opciones.sitio), de_la_version, noticia, retratos_nuevos=True)
    print('cierre: v%s · huella %s' % (de_la_version['version'], huella))
