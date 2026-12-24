"""Muebles premium (fichas «Objetos premium» cuyo objeto es una pieza del cuarto, m24_…): su dibujo nuevo.

Cada mueble conserva su id, nombre, precio, tienda y lugar en el cuarto; cambia su dibujo. datos/premium.json
trae solo los que estrenan dibujo (los que se quedaron con el que ya tenían no están) y dice, por ficha:
  objeto   id de la pieza en el juego
  halo     color del resplandor que pide la ficha

Escribe img/objetos/arte/<id>.webp y su resplandor img/objetos/fx/<id>.webp; en portal.js, la proporción de cada
pieza (MB243) y la caja de su resplandor (FX244); en la hoja de estilos, recursos/muebles.css.
"""
import os

from PIL import Image, ImageFilter

from comun import datos, imagenes, parches
from comun.sitio import Sitio

LADO = 560
CALIDAD_DEL_DIBUJO = 88
CALIDAD_DEL_HALO = 80

# Resplandor: cuánto se sale del dibujo y qué tan difuso es (partes de su lado mayor), y su opacidad máxima (0 a 255).
HALO_MARGEN = 0.16
HALO_DIFUSO = 0.07
HALO_OPACIDAD = 150
HALO_REDUCCION = 4               # se calcula a un cuarto del tamaño: es difuso y así cuesta dieciséis veces menos



def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def resplandor(dibujo: Image.Image, color: str) -> tuple[Image.Image, list[float]]:
    """Halo del color de la ficha alrededor de la silueta del dibujo.

    Devuelve la imagen del halo y su caja ``[izquierda, arriba, ancho, alto]`` en % del dibujo, que es como
    portal.js coloca la capa de efecto detrás de cada pieza (tabla FX244).
    """
    margen = round(max(dibujo.size) * HALO_MARGEN)
    silueta = Image.new('L', (dibujo.width + 2 * margen, dibujo.height + 2 * margen), 0)
    silueta.paste(dibujo.getchannel('A'), (margen, margen))
    chica = silueta.resize((max(1, silueta.width // HALO_REDUCCION), max(1, silueta.height // HALO_REDUCCION)), Image.BILINEAR)
    difusa = chica.filter(ImageFilter.GaussianBlur(max(dibujo.size) * HALO_DIFUSO / HALO_REDUCCION))
    opacidad = difusa.point(lambda valor: min(HALO_OPACIDAD, valor * HALO_OPACIDAD // 140)).resize(silueta.size, Image.BILINEAR)
    halo = Image.new('RGBA', silueta.size, color)
    halo.putalpha(opacidad)
    caja = [-100 * margen / dibujo.width, -100 * margen / dibujo.height,
            100 * silueta.width / dibujo.width, 100 * silueta.height / dibujo.height]
    return halo, [round(valor, 1) for valor in caja]


def exporta(sitio: Sitio, carpeta_arte: str, muebles: dict, cruce: dict) -> dict:
    """Guarda dibujo y resplandor de cada mueble. Devuelve ``{objeto: {'aspecto': ancho ÷ alto, 'halo': caja}}``."""
    medidas = {}
    for ficha, dato in sorted(muebles.items()):
        original = imagenes.abre(os.path.join(carpeta_arte, cruce[ficha]['archivo']), 'RGBA')
        dibujo = imagenes.que_quepa(imagenes.sin_orilla_transparente(original), LADO)
        halo, caja = resplandor(dibujo, dato['halo'])
        imagenes.guarda_webp(dibujo, sitio.ruta('img/objetos/arte/%s.webp' % dato['objeto']), CALIDAD_DEL_DIBUJO)
        imagenes.guarda_webp(halo, sitio.ruta('img/objetos/fx/%s.webp' % dato['objeto']), CALIDAD_DEL_HALO)
        medidas[dato['objeto']] = {'aspecto': round(dibujo.width / dibujo.height, 3), 'halo': caja}
    return medidas


def pon_las_medidas(portal: str, medidas: dict) -> str:
    """Lleva a las tablas de portal.js la proporción y la caja del resplandor de cada mueble con dibujo nuevo."""
    def proporciones(tabla: list) -> None:   # MB243: [id, nombre, precio, zona, escala, tienda, familia, ancho ÷ alto]
        for fila in tabla:
            if fila[0] in medidas:
                fila[7] = medidas[fila[0]]['aspecto']

    def sin_las_nuevas(tabla: dict) -> None:
        for objeto in medidas:
            tabla.pop(objeto, None)

    portal = parches.cambia_tabla(portal, 'MB243=', proporciones)
    portal = parches.cambia_tabla(portal, 'var FX244=', lambda tabla: tabla.update({objeto: medida['halo'] for objeto, medida in medidas.items()}))
    # v24.6 corrige aparte (tabla ASP) la proporción de sus 20 piezas por capas y esa corrección se aplica después
    # de MB243: la pieza que estrena dibujo sale de ASP para que valga su proporción nueva.
    return parches.cambia_tabla(portal, 'var ASP=', sin_las_nuevas)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    muebles = {ficha: dato for ficha, dato in datos.lee('premium').items() if dato['objeto'].startswith('m24_')}
    if opciones.arte:
        medidas = exporta(sitio, opciones.arte, muebles, datos.lee('cruce'))
        sitio.cambia('portal.js', lambda portal: pon_las_medidas(portal, medidas))
    sitio.cambia(sitio.unico('portal.*.css'), lambda estilos: parches.pon_bloque(estilos, 'muebles', datos.recurso('muebles.css')))
    print('muebles: %d%s' % (len(muebles), '' if opciones.arte else ' (sin --arte: solo los estilos)'))
