"""Integra a Mitopía las ilustraciones de los paquetes de 30 fichas. Un paso por tarea; ver LEEME.md.

Uso:  python3 integra.py <paso> [--sitio <raíz del sitio>] [--arte <carpeta con p01 p02…>] [opciones del paso]
      python3 integra.py --help          lista los pasos
"""
import argparse
import importlib
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)          # los pasos importan «comun» también con python3 -I

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(AQUI))

# En el orden en que se corren.
PASOS = {
    'cruza': 'archivo de cada ficha → datos/cruce.json',
    'interiores': 'escenas de los lugares en sus tamaños',
    'lugares': 'lugares.js, sus estilos y los letreros de los mapas',
    'portadas': 'portadas de los juegos',
    'escudos': 'escudos de las tierras',
    'muebles': 'dibujos nuevos de los muebles premium del cuarto',
    'accesorios': 'dibujos nuevos de los accesorios premium',
    'cierre': 'noticia, versión y manifiesto sin conexión',
}


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    pasos = argumentos.add_subparsers(dest='paso', required=True, metavar='<paso>')
    for nombre, ayuda in PASOS.items():
        modulo = importlib.import_module('pasos.' + nombre)
        del_paso = pasos.add_parser(nombre, help=ayuda, description=modulo.__doc__,
                                    formatter_class=argparse.RawDescriptionHelpFormatter)
        del_paso.add_argument('--sitio', default=RAIZ_DEL_SITIO, help='raíz del sitio (por omisión, este repositorio)')
        del_paso.add_argument('--arte', help='carpeta con una subcarpeta pNN por paquete')
        modulo.configura(del_paso)
        del_paso.set_defaults(ejecuta=modulo.ejecuta)
    opciones = argumentos.parse_args()
    opciones.ejecuta(opciones)


if __name__ == '__main__':
    main()
