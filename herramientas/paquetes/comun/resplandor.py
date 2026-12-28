"""El resplandor de un objeto: la luz del color de su ficha que se ve detrás de su dibujo al mirarlo de cerca.

Va en ``img/objetos/fx/<id>.webp`` y su caja en ``resplandores.json``, en los datos del portal. Los objetos que JROV dibujó por
capas (v24.4 y v24.6) traen el suyo, pintado; a los demás se les hace aquí.
"""
from PIL import Image, ImageFilter

LADO = 560                       # el lado mayor del dibujo grande de un objeto con resplandor
CALIDAD_DEL_DIBUJO = 88
CALIDAD_DEL_HALO = 80

# Cuánto se sale del dibujo y qué tan difuso es (partes de su lado mayor), y su opacidad máxima (0 a 255).
HALO_MARGEN = 0.16
HALO_DIFUSO = 0.07
HALO_OPACIDAD = 150
HALO_REDUCCION = 4               # se calcula a un cuarto del tamaño: es difuso y así cuesta dieciséis veces menos


def resplandor(dibujo: Image.Image, color: str) -> tuple[Image.Image, list[float]]:
    """Halo del color de la ficha alrededor de la silueta del dibujo.

    Devuelve la imagen del halo y su caja ``[izquierda, arriba, ancho, alto]`` en % del dibujo, que es como
    el portal coloca la capa de efecto detrás de cada pieza (resplandores.json).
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
