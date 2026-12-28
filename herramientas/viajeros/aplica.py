"""Lo que acompaña a quien viaja por Mitopía (v28.4): la lupa de coleccionista con la historia de cada objeto, los marcos de
avatar, la tarjeta de viajero, los personajes del mapa, las calcomanías y el retrato de familia. Ver LEEME.md.

Uso:  python3 -I aplica.py <paso> [--sitio <raíz del sitio>] [opciones del paso]
      python3 -I aplica.py --help          lista los pasos
"""
import argparse
import importlib
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
HERRAMIENTAS = os.path.dirname(AQUI)
# «cambios» es de esta carpeta; «comun» (parches, sitio) y «pasos.cierre» se comparten con herramientas/paquetes.
sys.path[:0] = [AQUI, os.path.join(HERRAMIENTAS, 'paquetes')]

RAIZ_DEL_SITIO = os.path.dirname(HERRAMIENTAS)

# En el orden en que se corren.
PASOS = {
    'historias': 'historias.js: la historia de cada producto, para la lupa y el Códice',
    'marcos': 'img/marcos: los marcos de avatar',
    'personajes': 'img/personajes: los 41 retratos como figura suelta y como calcomanía',
    'cuadros': 'img/foto/familia-*.svg: los marcos del retrato de familia',
    'en_linea': 'la tarjeta de viajero en el perfil y en la Plaza',
    'estilos': 'los estilos de la lupa, los marcos, la tarjeta, los personajes, las calcomanías y el retrato',
}


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    pasos = argumentos.add_subparsers(dest='paso', required=True, metavar='<paso>')
    for nombre, ayuda in PASOS.items():
        modulo = importlib.import_module('cambios.' + nombre)
        del_paso = pasos.add_parser(nombre, help=ayuda, description=modulo.__doc__,
                                    formatter_class=argparse.RawDescriptionHelpFormatter)
        del_paso.add_argument('--sitio', default=RAIZ_DEL_SITIO, help='raíz del sitio (por omisión, este repositorio)')
        modulo.configura(del_paso)
        del_paso.set_defaults(ejecuta=modulo.ejecuta)
    opciones = argumentos.parse_args()
    opciones.ejecuta(opciones)


if __name__ == '__main__':
    main()
