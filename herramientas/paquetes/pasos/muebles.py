"""Muebles premium (fichas «Objetos premium» cuyo objeto es una pieza del cuarto, m24_…): su dibujo nuevo.

Cada mueble conserva su id, nombre, precio y tienda; cambia su dibujo. datos/premium.json dice, por ficha:
  objeto   id de la pieza en el juego
  halo     color del resplandor que pide la ficha
  lugar    (opcional) zona del cuarto, si el dibujo nuevo ya no va donde iba: piso, repisa, techo o tapete
  escala   (opcional) tamaño en el cuarto, si cambia

Escribe img/objetos/arte/<id>.webp y su resplandor img/objetos/fx/<id>.webp; en portal.js, la proporción de cada
pieza (MB243), la caja de su resplandor (FX244) y el reacomodo del cuarto para las piezas que cambian de zona
(recursos/muebles.cuarto.js); en la hoja de estilos, recursos/muebles.css.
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

# portal.js, módulo del cuarto: (qué es, texto de antes, texto nuevo)
CAMBIOS_EN_EL_CUARTO = (
    ('una pieza no se dibuja en una zona que no le toca',
     'var pieza=function(m,v){var L=LUG[v-1];if(!L)return"";',
     'var pieza=function(m,v){var L=LUG[v-1];if(!L||!cabeEnLaZona(m[3],L[3]))return"";'),
    ('al entrar al cuarto se reacomoda lo que cambió de zona',
     'M.cuarto=function(){var a=p("#cuarto-dyn");if(!a)return;retira();',
     'M.cuarto=function(){var a=p("#cuarto-dyn");if(!a)return;retira();reacomodaElCuarto();'),
)
ANCLA_DEL_CUARTO = 'var retira=function(){if(!x||!c||!c.clasico)return;'
# v24.6 corregía aparte la proporción de 20 piezas; con su dibujo nuevo la proporción ya va en MB243 y esto sobra.
PROPORCIONES_DE_V246 = ('/* las piezas redibujadas cambian de proporción: se actualiza su ancho/alto */\n'
                        'var ASP={};MB243.forEach(function(m){ASP[m[0]]&&(m[7]=ASP[m[0]])});\n')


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


def pon_las_medidas(portal: str, muebles: dict, medidas: dict) -> str:
    """Lleva a las tablas de portal.js la proporción, la zona, la escala y la caja del resplandor de cada mueble."""
    por_objeto = {dato['objeto']: dato for dato in muebles.values()}

    def filas(tabla: list) -> None:      # MB243: [id, nombre, precio, zona, escala, tienda, familia, ancho ÷ alto]
        for fila in tabla:
            if fila[0] in medidas:
                dato = por_objeto[fila[0]]
                fila[3] = dato.get('lugar', fila[3])
                fila[4] = dato.get('escala', fila[4])
                fila[7] = medidas[fila[0]]['aspecto']

    def sin_las_nuevas(tabla: dict) -> None:
        for objeto in medidas:
            tabla.pop(objeto, None)

    portal = parches.cambia_tabla(portal, 'MB243=', filas)
    portal = parches.cambia_tabla(portal, 'var FX244=', lambda tabla: tabla.update({objeto: medida['halo'] for objeto, medida in medidas.items()}))
    if 'var ASP=' in portal:
        portal = parches.cambia_tabla(portal, 'var ASP=', sin_las_nuevas)
        portal = portal.replace(PROPORCIONES_DE_V246, '')
    return portal


def pon_el_reacomodo(portal: str) -> str:
    """Código del cuarto para las piezas que cambian de zona con su dibujo nuevo."""
    portal = parches.pon_bloque_antes(portal, ANCLA_DEL_CUARTO, 'muebles · cuarto', datos.recurso('muebles.cuarto.js'))
    for _que_es, viejo, nuevo in CAMBIOS_EN_EL_CUARTO:
        portal = parches.reemplaza(portal, viejo, nuevo)
    return portal


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    muebles = {ficha: dato for ficha, dato in datos.lee('premium').items() if dato['objeto'].startswith('m24_')}
    if opciones.arte:
        medidas = exporta(sitio, opciones.arte, muebles, datos.lee('cruce'))
        sitio.cambia('portal.js', lambda portal: pon_las_medidas(portal, muebles, medidas))
    sitio.cambia('portal.js', pon_el_reacomodo)
    sitio.cambia(sitio.unico('portal.*.css'), lambda estilos: parches.pon_bloque(estilos, 'muebles', datos.recurso('muebles.css')))
    print('muebles: %d%s' % (len(muebles), '' if opciones.arte else ' (sin --arte: solo el código y los estilos)'))
