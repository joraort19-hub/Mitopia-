"""Vuelve a rotular la placa del centro del mapa del mundo: «Isla del Gran Árbol» pasa a «Centro de Mitopía».

El nombre de cada tierra va pintado en el mapa (img/mapa-central*.webp), en placas de pergamino rotuladas por
código con Fredoka seminegra. Este guion borra el letrero viejo de la placa del centro y escribe el nuevo con la
misma letra, el mismo tamaño y sobre el mismo renglón; la placa, su borde y el resto del mapa no cambian.

Se corre una sola vez, sobre el mapa de la v26.3, y deja los tres tamaños en recursos/mapa/. El paso «nombre»
los copia al sitio. No se corre sobre un mapa ya rotulado: cada guardado en WebP pierde un poco de nitidez.

Uso:  python3 -I placa.py [--sitio <raíz del sitio>]
"""
import argparse
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(AQUI))
SALIDA = os.path.join(AQUI, 'recursos', 'mapa')

LETRERO = 'Centro de Mitopía'
FUENTE = 'fuentes/fredoka-600.woff2'

# Medidas sobre el mapa al doble (1920 × 1080). Salieron de medir el letrero viejo: Fredoka seminegra de 32.5
# puntos calza con él letra por letra.
INTERIOR = (804, 656, 1128, 701)      # el pergamino de la placa, sin su borde: izquierda, arriba, derecha, abajo
CUERPO_DE_LETRA = 32.5
RENGLON = 690                         # donde se apoyan las letras
TINTA = (52, 37, 18)
SUAVIZADO = 0.45                      # el mapa es una pintura: sus letras no tienen el filo de una letra recién dibujada
CLARO = 200                           # de aquí para arriba, un punto es pergamino y no tinta

# Cada tamaño publicado: (archivo, cuántas veces cabe en el mapa al doble, calidad con la que se guardó).
TAMANOS = (('mapa-central-2x.webp', 1, 88), ('mapa-central.webp', 2, 86), ('mapa-central-480.webp', 4, 84))
MARGEN = 8                            # puntos alrededor de la placa que se vuelven a tomar al achicar; múltiplo de 4


def placa_rotulada(mapa: Image.Image) -> Image.Image:
    """La placa del centro con el letrero nuevo, recortada del mapa al doble (con su margen)."""
    izquierda, arriba, derecha, abajo = INTERIOR
    interior = np.asarray(mapa.crop(INTERIOR)).astype(float)
    brillo = interior.mean(axis=2)
    limpias = (brillo > CLARO).all(axis=0)          # columnas sin tinta: de ahí sale el color del pergamino
    if limpias.sum() < 8:
        raise ValueError('la placa no tiene pergamino libre de donde tomar el color: ¿ya se rotuló este mapa?')
    pergamino = np.median(interior[:, limpias], axis=1)             # un color por renglón: conserva su degradado
    lienzo = np.repeat(pergamino[:, None, :], derecha - izquierda, axis=1).round().astype(np.uint8)

    letra = ImageFont.truetype(os.path.join(RAIZ_DEL_SITIO, FUENTE), CUERPO_DE_LETRA)
    tinta = Image.new('L', (derecha - izquierda, abajo - arriba), 0)
    ImageDraw.Draw(tinta).text(((derecha - izquierda) / 2, RENGLON - arriba), LETRERO, font=letra, fill=255, anchor='ms')
    tinta = tinta.filter(ImageFilter.GaussianBlur(SUAVIZADO))

    rotulada = mapa.copy()
    rotulada.paste(Image.fromarray(lienzo), (izquierda, arriba))
    rotulada.paste(Image.new('RGB', tinta.size, TINTA), (izquierda, arriba), tinta)
    return rotulada.crop((izquierda - MARGEN, arriba - MARGEN, derecha + MARGEN, abajo + MARGEN))


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('--sitio', default=RAIZ_DEL_SITIO, help='raíz del sitio con el mapa de la v26.3')
    opciones = argumentos.parse_args()
    imagenes = os.path.join(os.path.abspath(opciones.sitio), 'img')
    placa = placa_rotulada(Image.open(os.path.join(imagenes, TAMANOS[0][0])).convert('RGB'))
    esquina = (INTERIOR[0] - MARGEN, INTERIOR[1] - MARGEN)
    os.makedirs(SALIDA, exist_ok=True)
    for archivo, veces, calidad in TAMANOS:
        mapa = Image.open(os.path.join(imagenes, archivo)).convert('RGB')
        parche = placa.resize((placa.width // veces, placa.height // veces), Image.LANCZOS) if veces > 1 else placa
        mapa.paste(parche, (esquina[0] // veces, esquina[1] // veces))
        mapa.save(os.path.join(SALIDA, archivo), quality=calidad, method=6)
        print('%s: %d × %d' % (archivo, mapa.width, mapa.height))


if __name__ == '__main__':
    main()
