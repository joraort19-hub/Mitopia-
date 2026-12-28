"""Los avatares: la «Galería de autor» y los «Retratos de bolsillo», en ``img/avatares/``.

 1. Las doce obras grandes de JROV, cada una en su técnica (origami, vitral, gis, grafiti…). De cada una salen tres archivos:
    ``<id>.webp`` para verla en grande, ``<id>-m.webp`` para su cuadro en la galería y ``<id>-c.webp``, un acercamiento a la
    cara, que es lo que se alcanza a ver en el círculo de la barra.
 2. Los cuarenta y un personajes de la hoja de retratos: ``<id>-c.webp``, sin cortarles orejas ni alas (retratos.py).

Qué archivo es cada quien, y dónde tiene la cara, está en datos/avatares.json. Cómo se llaman y cómo se ganan, en la tabla
del portal (herramientas/portal/src/datos/avatares.json). La hoja de estilos es recursos/avatares.css.
"""
import glob
import os

from PIL import Image

from comun import imagenes, parches
from comun.sitio import Sitio

from cambios import dato, recurso, retratos, sin_opciones

CARPETA = 'img/avatares'
GRANDE, MEDIANO, CHICO = 1000, 440, 256
CALIDAD = 86

configura = sin_opciones


def _dibujo(arte: str, nombre: str) -> str:
    """La ruta de un dibujo por su nombre, sin importar lo que la descarga le puso delante."""
    hallados = glob.glob(os.path.join(arte, '**', '*%s.*' % nombre), recursive=True)
    if len(hallados) != 1:
        raise SystemExit('avatares: se esperaba un dibujo «%s» y hay %d' % (nombre, len(hallados)))
    return hallados[0]


def la_cara(obra: Image.Image, cara: list[float]) -> Image.Image:
    """El cuadro de la obra que se ve en chico: centro y lado, en partes de su ancho."""
    x, y, lado = (round(parte * obra.width) for parte in cara)
    izquierda = min(max(x - lado // 2, 0), obra.width - lado)
    arriba = min(max(y - lado // 2, 0), obra.height - lado)
    return obra.crop((izquierda, arriba, izquierda + lado, arriba + lado))


def _centros(hoja: dict) -> list[tuple[int, int]]:
    centros = [(x, y) for y in hoja['renglones'] for x in hoja['columnas']]
    return centros + [(x, hoja['ultimo_renglon']['y']) for x in hoja['ultimo_renglon']['columnas']]


def dibuja(sitio: Sitio, arte: str) -> int:
    """Escribe todos los dibujos y devuelve cuántos avatares son."""
    avatares = dato('avatares')

    def guarda(imagen: Image.Image, nombre: str, lado: int) -> None:
        imagenes.guarda_webp(imagen.resize((lado, lado), Image.LANCZOS), sitio.ruta('%s/%s.webp' % (CARPETA, nombre)), CALIDAD)

    for clave, obra in avatares['obras'].items():
        entera = imagenes.abre(_dibujo(arte, obra['archivo']), 'RGB')
        guarda(entera, clave, GRANDE)
        guarda(entera, clave + '-m', MEDIANO)
        guarda(la_cara(entera, obra['cara']), clave + '-c', CHICO)

    hoja = avatares['hoja']
    lamina = imagenes.abre(_dibujo(arte, hoja['archivo']), 'RGB')
    for clave, centro in zip(hoja['retratos'], _centros(hoja), strict=True):
        if clave in hoja['solo_el_circulo']:
            retrato = retratos.solo_el_circulo(lamina, centro, hoja['radio'])
        else:
            retrato = retratos.recorta(lamina, centro, hoja['radio'], hoja['medio'])
        guarda(retrato, clave + '-c', CHICO)
    return len(avatares['obras']) + len(hoja['retratos'])


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    if opciones.arte:
        print('avatares: %d dibujados' % dibuja(sitio, opciones.arte))
    sitio.cambia(sitio.unico('portal.*.css'), lambda estilos: parches.pon_bloque(estilos, 'avatares', recurso('avatares.css')))
    sitio.cambia('avatares.html', lambda pagina: parches.aplica_cambios(pagina, (
        ('lo que promete la página', 'Gana avatares al lograr metas. El que elijas aparece junto a tu nombre en la barra de arriba y en el libro de visitas.',
         'El avatar que elijas te acompaña junto a tu nombre: en la barra de arriba, en tu pasaporte y en el libro de visitas.'),
    )))
    print('avatares: página y estilos al día')
