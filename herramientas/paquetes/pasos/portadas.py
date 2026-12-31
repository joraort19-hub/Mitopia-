"""Portadas de los juegos (fichas «jue-<juego>»): la ilustración de cada juego donde antes iba su captura.

1. img/juegos/<juego>.webp, -2x, -3x, -4x y -6x: la portada en 16:9 a 320, 640, 960, 1280 y 1920 px de ancho.
2. Tarjetas de juego (juegos.html, isla.html y ciudad-*.html): marco 16:9 que la portada llena; las tarjetas
   de juego van más anchas que las de objetos (recursos/portadas.css).
3. Pantalla de inicio de cada juego con portada (juego-<juego>.html): la portada a todo lo ancho y «¡Jugar!» encima.
4. El portal: miniatura de la portada en el Salón de la fama y miniaturas nítidas en el torneo.
5. Hoja de estilo: recursos/portadas.css.

El Gran Tablero no tiene portada: su tarjeta conserva su imagen y el marco la recorta a 16:9.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
import os
import re

from comun import datos, hojas, imagenes, parches
from comun.sitio import Sitio

PROPORCION = 16 / 9
# sufijo del archivo → ancho en px (el alto sale de la proporción)
TAMANOS = {'': 320, '-2x': 640, '-3x': 960, '-4x': 1280, '-6x': 1920}
CALIDAD = 82
PAGINAS_CON_TARJETAS = ('juegos.html', 'isla.html', 'ciudad-*.html')

MEDIDA_EN_TARJETA = '(max-width:520px) 46vw, 300px'
MEDIDA_AL_INICIO = '(max-width:1000px) 96vw, 920px'

_MARCO_DE_TARJETA = re.compile(r'<div class="marco-obj[^"]*"[^>]*><img src="img/juegos/([a-z0-9]+)\.webp"[^>]*></div>')
_INICIO_DE_JUEGO = re.compile(
    r'<div class="(?:centro|portada-juego)"[^>]*><img src="img/juegos/[^"]*"[^>]*alt="(?:Vista del juego|Portada de) ([^"]*)"[^>]*>'
    r'(<p><button id="jugar"[^>]*>.*?</button></p>)</div>')

def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _srcset(juego: str, sufijos) -> str:
    return ', '.join('img/juegos/%s%s.webp %dw' % (juego, sufijo, TAMANOS[sufijo]) for sufijo in sufijos)


# ---------------------------------------------------------------- 1. imágenes

def exporta_portadas(sitio: Sitio, carpeta_arte: str, portadas: dict) -> None:
    for juego, ficha in sorted(portadas.items()):
        portada = imagenes.recorta_al_centro(imagenes.abre(os.path.join(carpeta_arte, ficha['archivo']), 'RGB'), PROPORCION)
        for sufijo, ancho in TAMANOS.items():
            imagenes.guarda_webp(imagenes.a_lo_ancho(portada, ancho), sitio.ruta('img/juegos/%s%s.webp' % (juego, sufijo)), CALIDAD)


# ---------------------------------------------------------------- 2. tarjetas

def marco_de_tarjeta(juego: str, con_portada: bool) -> str:
    """El marco de una tarjeta de juego. Sin portada la imagen sigue siendo la captura 4:3 de siempre."""
    alto = 180 if con_portada else 240
    return ('<div class="marco-obj portada"><img src="img/juegos/%s.webp" srcset="%s" sizes="%s" alt="" '
            'width="320" height="%d" loading="lazy"></div>' % (juego, _srcset(juego, ('', '-2x', '-3x')), MEDIDA_EN_TARJETA, alto))


def pon_las_tarjetas(sitio: Sitio, juegos_con_portada: set[str]) -> int:
    cambiadas = 0
    for patron in PAGINAS_CON_TARJETAS:
        for pagina in sitio.archivos(patron):
            cambiadas += sitio.cambia(pagina, lambda html: _MARCO_DE_TARJETA.sub(
                lambda marco: marco_de_tarjeta(marco.group(1), marco.group(1) in juegos_con_portada), html))
    return cambiadas


# ---------------------------------------------------------------- 3. pantalla de inicio

def pagina_de(juego: str) -> str:
    return 'juego.html?hoja=%s' % juego


def inicio_de_juego(juego: str, nombre: str, boton: str) -> str:
    return ('<div class="portada-juego"><img src="img/juegos/%s-2x.webp" srcset="%s" sizes="%s" width="640" height="360" '
            'alt="Portada de %s" fetchpriority="high">%s</div>' % (juego, _srcset(juego, TAMANOS), MEDIDA_AL_INICIO, nombre, boton))


def pon_los_inicios(sitio: Sitio, juegos_con_portada: set[str]) -> int:
    cambiados = 0
    for juego in sorted(juegos_con_portada):
        def cambio(html: str, juego: str = juego) -> str:
            nuevo, hallados = _INICIO_DE_JUEGO.subn(
                lambda inicio: inicio_de_juego(juego, inicio.group(1), inicio.group(2)), html)
            if hallados != 1:
                raise parches.ParcheNoAplica('%s: no se encontró su pantalla de inicio' % pagina_de(juego))
            return nuevo
        cambiados += hojas.cambia(sitio, pagina_de(juego), cambio)
    return cambiados


# ---------------------------------------------------------------- 4. estilos

def pon_los_estilos(sitio: Sitio) -> None:
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'portadas', datos.recurso('portadas.css')))


# ---------------------------------------------------------------- el paso

def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    portadas = datos.fichas_de('jue-')
    sin_pagina = [juego for juego in portadas if not hojas.existe(sitio, pagina_de(juego))]
    if sin_pagina:
        raise FileNotFoundError('portadas de juegos que no existen: ' + ', '.join(sin_pagina))
    if opciones.arte:
        exporta_portadas(sitio, opciones.arte, portadas)
    tarjetas = pon_las_tarjetas(sitio, set(portadas))
    inicios = pon_los_inicios(sitio, set(portadas))
    pon_los_estilos(sitio)
    print('portadas: %d juegos · %d páginas con tarjetas y %d pantallas de inicio cambiaron' % (len(portadas), tarjetas, inicios))
