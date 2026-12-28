"""El acomodo: que cada ilustración se vea completa en su marco.

El mapa del Centro mide 4:3 y los de las otras tierras 3:2; en los marcos que comparten salía cortado de abajo. Aquí se
hace su versión en 3:2: el mapa entero al centro y, a los lados, él mismo desenfocado. La portada del Gran Tablero, que
también era 4:3, la hace ``completa/tablero.py``.

Los retratos chicos de los Mitpets (``img/especies/<especie>.svg``: logros, Adoptar, anfitriones y noticias) eran la cabeza con
el pecho cortado; ahora son el Mitpet entero. Los que quedaban con el nombre de una especie retirada ya no los usa nadie y salen.
"""
import base64
import glob
import io
import os

from PIL import Image, ImageFilter

from comun import imagenes, parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

CALIDAD = 84
MAPA = 'img/isla-2x.webp'
MAPA_EN_TRES_MEDIOS = (('img/isla-3x2-480.webp', 480, 320), ('img/isla-3x2.webp', 960, 640))

RETRATOS = 'img/especies'
RETRATO, ORILLA_DEL_RETRATO = 320, 8         # en pixeles; en la página se dibuja en un cuadro de 160
MOLDE_DEL_RETRATO = (
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 160 160" width="160" height="160">'
    '<image width="160" height="160" xlink:href="data:image/webp;base64,%s"/></svg>')

# Páginas que enseñan el mapa del Centro en un marco 3:2: (página, qué es, antes, ahora).
MAPA_EN_PAGINAS = (
    ('mapa.html', 'la tarjeta del Centro',
     '<img src="img/isla-480.webp" srcset="img/isla-480.webp 480w, img/isla.webp 960w, img/isla-2x.webp 1920w" sizes="(max-width:700px) 94vw, 340px" width="480" height="320"',
     '<img src="img/isla-3x2-480.webp" srcset="img/isla-3x2-480.webp 480w, img/isla-3x2.webp 960w" sizes="(max-width:700px) 94vw, 340px" width="480" height="320"'),
    ('juegos.html', 'la Aventura del Centro', '<img src="img/isla-480.webp" width="480" height="320"', '<img src="img/isla-3x2-480.webp" width="480" height="320"'),
)
PLATILLOS = (
    ('la fila de platillos', '<div class="tarjetas" style="grid-template-columns:repeat(auto-fill,minmax(190px,1fr))"><a class="tarjeta" data-plato=',
     '<div class="platos282"><a class="tarjeta" data-plato='),
)
DE_LOS_PLATILLOS = ' style="height:auto;max-width:100%;max-height:none"'

PORTADA_DEL_TABLERO = (
    ('la portada del Gran Tablero',
     '<div class="centro" style="padding:20px;background:#000"><img src="img/juegos/tablero.webp" srcset="img/juegos/tablero.webp 320w, '
     'img/juegos/tablero-2x.webp 640w, img/juegos/tablero-3x.webp 960w" sizes="320px" width="320" height="240" alt="Vista del juego El Gran Tablero" '
     'style="border-radius:8px">',
     '<div class="portada-juego"><img src="img/juegos/tablero-2x.webp" srcset="img/juegos/tablero.webp 320w, img/juegos/tablero-2x.webp 640w, '
     'img/juegos/tablero-3x.webp 960w, img/juegos/tablero-4x.webp 1280w, img/juegos/tablero-6x.webp 1920w" sizes="(max-width:1000px) 96vw, 920px" '
     'width="640" height="360" alt="Portada de El Gran Tablero" fetchpriority="high">'),
)

# Los letreros de cada rincón del árbol se acomodan sobre el dibujo solo si está dentro de un «lienzo», como en los mapas.
ARBOL = (
    ('el dibujo del árbol', '<div class="mapa arbol-m"><img ', '<div class="mapa arbol-m"><div class="lienzo"><img '),
    ('el fin del dibujo del árbol', '</map></div><div class="caja" id="reglamento">', '</map></div></div><div class="caja" id="reglamento">'),
)
CON_LA_PORTADA_CHICA = ('isla.html', 'juegos.html')
ALTO_DE_LA_PORTADA = ('width="320" height="240"', 'width="320" height="180"')

configura = sin_opciones


def en_forma(dibujo: Image.Image, ancho: int, alto: int) -> Image.Image:
    """El dibujo entero, centrado en un lienzo de otra forma; lo que sobra a los lados se llena con él mismo, desenfocado."""
    lleno = max(ancho / dibujo.width, alto / dibujo.height)
    fondo = dibujo.resize((round(dibujo.width * lleno), round(dibujo.height * lleno)), Image.LANCZOS)
    x, y = (fondo.width - ancho) // 2, (fondo.height - alto) // 2
    fondo = fondo.crop((x, y, x + ancho, y + alto)).filter(ImageFilter.GaussianBlur(ancho / 60))
    entero = imagenes.que_quepa(dibujo, round(dibujo.width * min(ancho / dibujo.width, alto / dibujo.height)))
    fondo.paste(entero, ((ancho - entero.width) // 2, (alto - entero.height) // 2))
    return fondo


def _exporta_el_mapa(sitio: Sitio) -> None:
    dibujo = imagenes.abre(sitio.ruta(MAPA), 'RGB')
    for destino, ancho, alto in MAPA_EN_TRES_MEDIOS:
        imagenes.guarda_webp(en_forma(dibujo, ancho, alto), sitio.ruta(destino), CALIDAD)


def de_cuerpo_entero(mitpet: Image.Image) -> Image.Image:
    """El Mitpet completo, de pie sobre la orilla de abajo de un cuadro transparente."""
    entero = imagenes.que_quepa(imagenes.sin_orilla_transparente(mitpet), RETRATO - 2 * ORILLA_DEL_RETRATO)
    cuadro = Image.new('RGBA', (RETRATO, RETRATO))
    cuadro.paste(entero, ((RETRATO - entero.width) // 2, RETRATO - ORILLA_DEL_RETRATO - entero.height))
    return cuadro


def _retratos_enteros(sitio: Sitio) -> None:
    for retrato in glob.glob(sitio.ruta(RETRATOS + '/*.svg')):
        dibujo = os.path.splitext(retrato)[0] + '.webp'
        if not os.path.exists(dibujo):
            os.remove(retrato)
            continue
        en_memoria = io.BytesIO()
        de_cuerpo_entero(imagenes.abre(dibujo, 'RGBA')).save(en_memoria, 'WEBP', quality=CALIDAD, method=6)
        with open(retrato, 'w', encoding='utf-8') as archivo:
            archivo.write(MOLDE_DEL_RETRATO % base64.b64encode(en_memoria.getvalue()).decode())


def _comedor(pagina: str) -> str:
    return parches.aplica_cambios(pagina.replace(DE_LOS_PLATILLOS, ''), PLATILLOS)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    _exporta_el_mapa(sitio)
    _retratos_enteros(sitio)
    for pagina, que_es, antes, ahora in MAPA_EN_PAGINAS:
        sitio.cambia(pagina, lambda texto: parches.aplica_cambios(texto, ((que_es, antes, ahora),)))
    for pagina in CON_LA_PORTADA_CHICA:
        sitio.cambia(pagina, lambda texto: texto.replace(*ALTO_DE_LA_PORTADA))
    sitio.cambia('juego-tablero.html', lambda texto: parches.aplica_cambios(texto, PORTADA_DEL_TABLERO))
    sitio.cambia('comedor.html', _comedor)
    sitio.cambia('arbol.html', lambda texto: parches.aplica_cambios(texto, ARBOL))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'acomodo', recurso('acomodo.css')))
    sitio.cambia(sitio.unico('nuevo.*.css'), lambda hoja: parches.pon_bloque(hoja, 'mirador', recurso('mirador.css')))
    print('acomodo: mapas, retratos, portadas y marcos al día')
