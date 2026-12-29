"""El farolito que cuelga de tu rama: uno de los faroles que JROV pintó dentro del Gran Árbol, recortado por su contorno."""
import os

from PIL import Image, ImageDraw

from comun import imagenes
from comun.sitio import Sitio

ORIGINAL = 'nuevo/El Gran Árbol por dentro.jpeg'
CAJA = (797, 1485, 891, 1628)                 # el farol de la planta baja, en puntos del original
CALIDAD = 90
FINO = 8                                      # el recorte se traza más grande y se reduce, para que la orilla quede suave

# En puntos de la caja: la argolla (centro y radio) y la silueta, por dentro de su tinta.
ARGOLLA = ((45.2, 31.4), 6.9)
SILUETA = [(41, 37.5), (37.8, 39.2), (37.4, 41.4), (39.6, 44.6), (15.6, 63), (15.8, 65), (22, 67.4), (27, 109), (23.4, 111), (23.4, 113.2), (27, 115.8), (34.4, 120), (40.4, 126), (41.6, 129.4),
           (44, 132.2), (46, 132.6), (48, 132.2), (51.2, 129), (52, 126), (57, 120), (65.6, 115.4), (68.6, 113.2), (68.6, 111), (64.8, 109), (69.6, 67.4), (74.8, 65), (75, 63.2),
           (54.6, 44.6), (54.8, 41.6), (52.6, 39.2), (50, 37.5)]
TINTA, GRUESO = '#2f1c10', 1.3


def _figura(tamano: tuple[int, int], de_mas: float) -> Image.Image:
    """La silueta del farol, engordada `de_mas` puntos."""
    ancho, alto = tamano
    forma = Image.new('L', (ancho * FINO, alto * FINO), 0)
    lapiz = ImageDraw.Draw(forma)
    (x, y), radio = ARGOLLA
    lapiz.ellipse([parte * FINO for parte in (x - radio - de_mas, y - radio - de_mas, x + radio + de_mas, y + radio + de_mas)], fill=255)
    puntos = [(x * FINO, y * FINO) for x, y in SILUETA]
    lapiz.polygon(puntos, fill=255)
    if de_mas:
        lapiz.line([*puntos, puntos[0], puntos[1]], fill=255, width=round(de_mas * 2 * FINO), joint='curve')
    return forma.resize(tamano, Image.LANCZOS)


def recorta(arbol: Image.Image) -> Image.Image:
    farol = arbol.crop(CAJA)
    lienzo = Image.new('RGBA', farol.size, TINTA)
    lienzo.putalpha(_figura(farol.size, GRUESO))
    farol.putalpha(_figura(farol.size, 0))
    return imagenes.sin_orilla_transparente(Image.alpha_composite(lienzo, farol))


def exporta(raiz: str, carpeta_arte: str) -> None:
    farol = recorta(imagenes.abre(os.path.join(carpeta_arte, ORIGINAL), 'RGBA'))
    imagenes.guarda_webp(farol, Sitio(raiz).ruta('img/farolito.webp'), CALIDAD)
