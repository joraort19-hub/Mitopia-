"""El patio de la piñata sin su piñata: la red pinta lo que había detrás (se corre una sola vez, fuera del sitio).

    LAMA=big-lama.pt python patio.py <raíz del sitio> <carpeta con los dibujos de JROV>
"""
import os
import sys

import numpy as np
from PIL import Image

import relleno

ILUSTRACIONES = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path += [ILUSTRACIONES, os.path.join(os.path.dirname(ILUSTRACIONES), 'paquetes')]

from cambios.pinata import separa                      # noqa: E402  (hace falta la ruta de arriba)

CIELO = (255, 231, 189)                               # la luz de la tarde, detrás de lo transparente


def principal(sitio: str, arte: str) -> None:
    escena = Image.open(os.path.join(arte, 'nuevo', 'pin-escena.png')).convert('RGBA')
    patio, _, hueco = separa(escena)
    alfa = np.asarray(patio)[..., 3]
    entera = Image.new('RGBA', patio.size, CIELO)
    entera.alpha_composite(escena.resize(patio.size, Image.LANCZOS))
    pintada = relleno.pinta(np.asarray(entera.convert('RGB')), hueco).clip(0, 255).astype(np.uint8)
    Image.fromarray(np.dstack([pintada, alfa]), 'RGBA').save(os.path.join(sitio, 'img', 'fiestas', 'patio-de-la-pinata.webp'), quality=86, method=6)


if __name__ == '__main__':
    principal(*sys.argv[1:])
