"""La baldosa del Calendario de Mitopía en la portada: un recorte del mapa de Pueblo Cempasúchil, de JROV.

Queda en ``recursos/dibujos/`` y el paso «fallas» la pone en el sitio.

Uso:  python3 dibujos.py [--sitio <raíz del sitio>]
"""
import argparse
import os

from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
BALDOSA = os.path.join(AQUI, 'recursos', 'dibujos', 'baldosa-fiestas.webp')
MAPA_CON_FIESTA = 'img/ciudad-cempasuchil-2x.webp'
RECORTE = (642, 359, 1120, 632)      # el árbol de la ofrenda, los músicos y el papel picado, sin letreros; 7:4, como las demás

if __name__ == '__main__':
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('--sitio', default=os.path.dirname(os.path.dirname(AQUI)), help='raíz del sitio')
    mapa = Image.open(os.path.join(argumentos.parse_args().sitio, MAPA_CON_FIESTA)).convert('RGB')
    mapa.crop(RECORTE).save(BALDOSA, quality=92, method=6)
    print('dibujos: ' + os.path.basename(BALDOSA))
