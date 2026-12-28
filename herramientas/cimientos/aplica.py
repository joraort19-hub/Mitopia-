"""Cimientos para durar (v28.1): aplica al sitio los cambios de esta carpeta. Ver LEEME.md.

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
    'carta': 'La Carta de Mitopía, sus enlaces y su resumen en Acerca de',
    'noche': 'lo que no se leía de noche con el tema Bosque dorado',
    'inventario': 'suma lo que se vende hoy a la lista de todo lo que se ha vendido (cada vez que haya objetos nuevos)',
    'cierre': 'noticia, versión y copia sin conexión (siempre al final)',
    'revisa': 'dice si algo del sitio rompe una promesa de la Carta (no cambia nada; lo corre solo cada cierre)',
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
