"""El fondo del portal: el mapa del mundo ampliado al doble, img/fondo/central-3840.webp. Se corre cada vez que cambia el mapa del
mundo; luego se borran `img/fondo/lados-*` y `../puertas-abiertas/aplica.py peso` las vuelve a sacar: son las que baja la gente.

Amplía con el modelo de Real-ESRGAN que respeta la línea (ver ../ilustrador/estudio/ampliar.py).

Uso:  python3 fondo.py <carpeta con los modelos de Real-ESRGAN para ncnn>
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
IMAGENES = os.path.join(AQUI, '..', '..', 'img')
sys.path.insert(0, os.path.join(AQUI, '..', 'ilustrador', 'estudio'))
from ampliar import al_doble  # noqa: E402

CALIDAD = 86


def arma(modelos: str) -> None:
    with Image.open(os.path.join(IMAGENES, 'mapa-central-2x.webp')) as imagen:
        mapa = np.asarray(imagen.convert('RGB'))
    fondo = Image.fromarray(al_doble(mapa, modelos))
    fondo.save(os.path.join(IMAGENES, 'fondo', 'central-%d.webp' % fondo.width), quality=CALIDAD, method=6)


if __name__ == '__main__':
    opciones = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    opciones.add_argument('modelos', help='carpeta con los .param y .bin')
    arma(opciones.parse_args().modelos)
