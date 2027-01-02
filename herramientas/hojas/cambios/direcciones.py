"""Cambia en todo el sitio las direcciones de las páginas que ahora son una hoja de otra o que ya no están.

En las páginas, los módulos y los datos, «sopa.html?accion=x» pasa a «comedor.html?hoja=sopa&accion=x». También las direcciones que
un módulo arma con una clave (`juego-${clave}.html`). Las listas de qué cambia salen de ``datos/paginas.json`` y ``datos/salen.json``.

Además deja, para quien llegue con una dirección de antes, la tabla de ``direcciones.js`` (la usan sw.js y 404.html).

Borra también las páginas que se quitan (``datos/salen.json``). Se corre después de ``junta`` y se puede correr varias veces: una
dirección de hoy no cambia.
"""
import glob
import os
import re

from comun import hojas
from comun.sitio import SE_COMPILAN, Sitio

from cambios import CARPETA, dato, recurso

# Donde hay direcciones que alguien puede abrir. Lo que se arma solo no está: sale de su fuente.
_DEL_SITIO = ('*.html', '*.js', 'manifest.json', 'trenza/**/*.js', 'tesoros/**/*.js', 'secretos/**/*.js', 'anillos/**/*.js', 'sucesos/**/*.js')
_NO_SE_TOCAN = {*SE_COMPILAN, 'sw.js', 'direcciones.js'}
# Las herramientas que siguen trabajando: su fuente, sus recursos y sus datos. Las de versiones viejas ya cumplieron y son historia.
VIGENTES = ('acabados', 'anillos', 'avisos-y-errores', 'centro', 'cimientos', 'coherencia', 'confianza', 'copa', 'ilustraciones', 'ilustrador',
            'juegos3d', 'mapa-vivo', 'paisaje-sonoro', 'paquetes', 'pieles', 'pociones', 'portal', 'primera-pantalla', 'secretos', 'sin-cuarto',
            'sucesos', 'surtido', 'taller', 'tesoros', 'trenza', 'v260', 'v266', 'v268', 'viajeros', 'voz')
_DE_LAS_HERRAMIENTAS = ('LEEME.md', '*.json', 'recursos/**/*.*', 'src/**/*.*', 'prueba/**/*.mjs', 'pruebas/**/*.*js', 'datos/**/*.json')
# De qué está hecha una versión o una página que ya salió: son nombres de archivo, no direcciones.
_NI_ESTAS = re.compile(r'node_modules|/datos/(?:paginas|version)\.json$|\.(?:png|webp|woff2|svg)$')


def configura(argumentos) -> None:
    argumentos.add_argument('--solo-el-sitio', action='store_true', help='no cambia las herramientas')


def del_sitio(sitio: Sitio) -> list[str]:
    """Los archivos del sitio que llevan direcciones y se pueden reescribir."""
    return [archivo for patron in _DEL_SITIO for archivo in sitio.archivos(patron) if archivo not in _NO_SE_TOCAN]


def de_las_herramientas(cambio) -> int:
    """Aplica ``cambio(texto) → texto`` a las fuentes, recursos y datos de las herramientas vigentes. Dice cuántos cambiaron."""
    cuantos = 0
    for ruta in _las_de_las_herramientas():
        with open(ruta, encoding='utf-8') as archivo:
            antes = archivo.read()
        ahora = cambio(antes)
        if ahora != antes:
            cuantos += 1
            with open(ruta, 'w', encoding='utf-8') as archivo:
                archivo.write(ahora)
    return cuantos


def mudadas(sitio: Sitio) -> dict[str, str]:
    """{archivo de antes: dirección de hoy}, en orden."""
    tabla, paginas = {}, dato('paginas')
    for pagina, suya in paginas.items():
        lista = suya.get('hojas') or [(clave, clave, suya['hojas_de'].replace('*', clave)) for clave in hojas.hojas_de(sitio.lee(pagina))]
        for lugar, (clave, _, archivo, *_) in enumerate(lista):
            hoy = hojas.direccion(pagina, clave, not lugar and not suya.get('sin_portada'))
            if archivo and archivo not in paginas:
                tabla[archivo] = hoy
    tabla.update(dato('salen'))
    return dict(sorted(tabla.items()))


class Traductor:
    """Cambia las direcciones de antes por las de hoy en cualquier texto."""

    def __init__(self, tabla: dict[str, str]):
        self.tabla = tabla
        nombres = '|'.join(sorted((re.escape(archivo[:-5]) for archivo in tabla), key=len, reverse=True))
        self._fijas = re.compile(r'(?<![\w/$}.*-])(%s)\.html(\?)?' % nombres)
        # `juego-${clave}.html`, 'aventura-' + tierra + '.html'
        self._armadas = re.compile(r'(?<![\w/-])(juego|aventura)-(\$\{[^{}]+\}|["\'] ?\+ ?[\w.()]+ ?\+ ?["\'])\.html(\?)?')

    def _fija(self, hallada: re.Match) -> str:
        hoy = self.tabla[hallada.group(1) + '.html']
        return hoy + (('&' if '?' in hoy else '?') if hallada.group(2) else '')

    def __call__(self, texto: str) -> str:
        texto = self._fijas.sub(self._fija, texto)
        return self._armadas.sub(lambda h: '%s.html?hoja=%s%s' % (h.group(1), h.group(2), '&' if h.group(3) else ''), texto)


def _las_de_las_herramientas() -> list[str]:
    raiz = os.path.dirname(CARPETA)
    rutas = [ruta for nombre in VIGENTES for patron in _DE_LAS_HERRAMIENTAS for ruta in glob.glob(os.path.join(raiz, nombre, patron), recursive=True)]
    return sorted(ruta for ruta in set(rutas) if not _NI_ESTAS.search(ruta))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    for archivo in dato('salen'):
        if sitio.existe(archivo):
            sitio.borra(archivo)
    tabla = mudadas(sitio)
    traduce = Traductor(tabla)
    cuantas = sum(sitio.cambia(archivo, traduce) for archivo in del_sitio(sitio))
    if not opciones.solo_el_sitio:
        cuantas += de_las_herramientas(traduce)
    lista = ',\n'.join('    "%s": "%s"' % par for par in tabla.items())
    sitio.escribe('direcciones.js', recurso('direcciones.js').replace('{/*mudadas*/}', '{\n%s\n  }' % lista))
    print('direcciones: %d de antes; cambiaron en %d archivos' % (len(tabla), cuantas))
