"""El acomodo: que cada ilustración se vea completa en su marco.

El mapa del Centro mide 4:3 y los de las otras tierras 3:2; en los marcos que comparten salía cortado de abajo. Aquí se
hace su versión en 3:2: el mapa entero al centro y, a los lados, él mismo desenfocado. La portada del Gran Tablero, que
también era 4:3, la hace ``completa/tablero.py``.
"""
from PIL import Image, ImageFilter

from comun import imagenes, parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

CALIDAD = 84
MAPA = 'img/isla-2x.webp'
MAPA_EN_TRES_MEDIOS = (('img/isla-3x2-480.webp', 480, 320), ('img/isla-3x2.webp', 960, 640))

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


def _comedor(pagina: str) -> str:
    return parches.aplica_cambios(pagina.replace(DE_LOS_PLATILLOS, ''), PLATILLOS)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    _exporta_el_mapa(sitio)
    for pagina, que_es, antes, ahora in MAPA_EN_PAGINAS:
        sitio.cambia(pagina, lambda texto: parches.aplica_cambios(texto, ((que_es, antes, ahora),)))
    for pagina in CON_LA_PORTADA_CHICA:
        sitio.cambia(pagina, lambda texto: texto.replace(*ALTO_DE_LA_PORTADA))
    sitio.cambia('juego-tablero.html', lambda texto: parches.aplica_cambios(texto, PORTADA_DEL_TABLERO))
    sitio.cambia('comedor.html', _comedor)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'acomodo', recurso('acomodo.css')))
    sitio.cambia(sitio.unico('nuevo.*.css'), lambda hoja: parches.pon_bloque(hoja, 'mirador', recurso('mirador.css')))
    print('acomodo: mapas, portadas y marcos al día')
