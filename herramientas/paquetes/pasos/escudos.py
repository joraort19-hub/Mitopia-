"""Escudos de las tierras (fichas «esc-<tierra>»): el emblema de cada tierra donde se la nombra.

1. img/escudos/esc-<tierra>-64, -128 y -256.webp: el escudo recortado a su dibujo, en lienzo cuadrado.
2. Páginas: encabezado de cada tierra y del mapa del mundo, tarjetas «Todas las tierras» del mapa y
   títulos por tierra del Salón de juegos.
3. El portal: la función $escudo (herramientas/portal/src/mundo/tierras.js) y sus usos: sellos del pasaporte, fama por
   tierra, torneo de la semana y el letrero «Hoy en…».
4. Hoja de estilo: recursos/escudos.css.

lugares.js pinta el escudo en la pastilla de cada lugar por su cuenta (se carga antes que portal.js).

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
import os
import re

from PIL import Image

from comun import datos, imagenes, parches
from comun.sitio import Sitio

LADOS = (64, 128, 256)
CALIDAD = 90

LADO_EN_ENCABEZADO = 48
LADO_EN_TARJETA = 44
LADO_EN_TITULO = 30

_HUECO_DEL_ENCABEZADO = re.compile(
    r'(<div class="titulo-pag"><a class="volver"[^>]*>.*?</a><div>.*?</div>)<span>(?:<img class="escudo"[^>]*>)?</span></div>')
_ESCUDO = r'(?:<img class="escudo"[^>]*>)?'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


# ---------------------------------------------------------------- 1. imágenes

def en_lienzo_cuadrado(dibujo: Image.Image) -> Image.Image:
    """Centra el dibujo en un lienzo transparente cuadrado del tamaño de su lado mayor."""
    lado = max(dibujo.size)
    lienzo = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    lienzo.paste(dibujo, ((lado - dibujo.width) // 2, (lado - dibujo.height) // 2))
    return lienzo


def exporta_escudos(sitio: Sitio, carpeta_arte: str, escudos: dict) -> None:
    for tierra, ficha in sorted(escudos.items()):
        original = imagenes.abre(os.path.join(carpeta_arte, ficha['archivo']), 'RGBA')
        escudo = en_lienzo_cuadrado(imagenes.sin_orilla_transparente(original))
        for lado in LADOS:
            imagenes.guarda_webp(imagenes.a_lo_ancho(escudo, lado), sitio.ruta('img/escudos/esc-%s-%d.webp' % (tierra, lado)), CALIDAD)


# ---------------------------------------------------------------- 2. páginas

def escudo_html(tierra: str, lado: int) -> str:
    """La misma imagen que arma $escudo en portal.js, para las páginas que ya traen el escudo escrito."""
    base = 'img/escudos/esc-%s-' % tierra
    fuentes = ', '.join('%s%d.webp %dw' % (base, ancho, ancho) for ancho in LADOS)
    return ('<img class="escudo" src="%s64.webp" srcset="%s" sizes="%dpx" width="%d" height="%d" alt="">'
            % (base, fuentes, lado, lado, lado))


def pon_el_encabezado(sitio: Sitio, tierra: str, pagina: str) -> None:
    def cambio(html: str) -> str:
        nuevo, hallados = _HUECO_DEL_ENCABEZADO.subn(
            lambda encabezado: '%s<span>%s</span></div>' % (encabezado.group(1), escudo_html(tierra, LADO_EN_ENCABEZADO)), html)
        if hallados != 1:
            raise parches.ParcheNoAplica('%s: no se encontró el hueco del encabezado' % pagina)
        return nuevo
    sitio.cambia(pagina, cambio)


def pon_las_tarjetas_del_mapa(sitio: Sitio, tierra_de_la_pagina: dict[str, str]) -> None:
    """Tarjetas «Todas las tierras» de mapa.html: el escudo abre el rótulo de cada una."""
    tarjeta = re.compile(r'(<a class="tierra" href="([^"]+)"[^>]*><img[^>]*><span[^>]*>)' + _ESCUDO)

    def con_escudo(hallazgo: re.Match) -> str:
        tierra = tierra_de_la_pagina.get(hallazgo.group(2))
        return hallazgo.group(1) + (escudo_html(tierra, LADO_EN_TARJETA) if tierra else '')
    sitio.cambia('mapa.html', lambda html: tarjeta.sub(con_escudo, html))


def pon_los_titulos_del_salon(sitio: Sitio, tierra_de_la_pagina: dict[str, str]) -> None:
    """juegos.html: cada caja «<h2><a href="<tierra>">…» lleva el escudo de su tierra."""
    titulo = re.compile(r'<h2>' + _ESCUDO + r'(<a href="([^"]+)">)')

    def con_escudo(hallazgo: re.Match) -> str:
        tierra = tierra_de_la_pagina.get(hallazgo.group(2))
        return '<h2>%s%s' % (escudo_html(tierra, LADO_EN_TITULO) if tierra else '', hallazgo.group(1))
    sitio.cambia('juegos.html', lambda html: titulo.sub(con_escudo, html))


# ---------------------------------------------------------------- 3. estilos

def pon_los_estilos(sitio: Sitio) -> None:
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'escudos', datos.recurso('escudos.css')))


# ---------------------------------------------------------------- el paso

def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    escudos = datos.fichas_de('esc-')
    tierras = {tierra: dato for tierra, dato in datos.lee('tierras').items() if tierra in escudos}
    sin_tierra = sorted(set(escudos) - set(tierras))
    if sin_tierra:
        raise ValueError('escudos de tierras que no están en datos/tierras.json: ' + ', '.join(sin_tierra))
    if opciones.arte:
        exporta_escudos(sitio, opciones.arte, escudos)

    tierra_de_la_pagina = {dato['pagina']: tierra for tierra, dato in tierras.items()}
    for pagina, tierra in tierra_de_la_pagina.items():
        pon_el_encabezado(sitio, tierra, pagina)
    pon_las_tarjetas_del_mapa(sitio, tierra_de_la_pagina)
    pon_los_titulos_del_salon(sitio, tierra_de_la_pagina)
    pon_los_estilos(sitio)
    print('escudos: %d tierras' % len(tierras))
