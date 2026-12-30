"""Mitopía propia y original (v31.1): aplica al sitio lo que la hace suya.
Un paso por tema; ver LEEME.md.

Uso:  python3 aplica.py <paso> [--sitio <raíz del sitio>] [opciones del paso]
      python3 aplica.py --help          lista los pasos
"""
import argparse
import importlib
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
HERRAMIENTAS = os.path.dirname(AQUI)
# «cambios» es de esta carpeta; «comun» (parches, sitio) y «pasos» (páginas, cierre) se comparten con herramientas/paquetes.
sys.path[:0] = [AQUI, os.path.join(HERRAMIENTAS, 'paquetes')]

RAIZ_DEL_SITIO = os.path.dirname(HERRAMIENTAS)

# En el orden en que se corren.
PASOS = {
    'mapas': 'los mapas del Centro y de Coralina sin la multitud ni el pez, con sus letreros nuevos',
    'lema': 'un solo lema en las páginas, en la pestaña y en lo que se ve al compartir',
    'estandartes': 'el lema en los seis estandartes que traían pintado otro',
    'nombres': 'la Poza de los Tintes, la Rama que Regala y el Caracolario, en las páginas y en las fuentes de donde salen',
    'hilos': 'tres hilos, nueve tierras: el hilo de cada una y lo que solo hay ahí',
    'textos': 'el pie, los Términos y los créditos: lo que sí se puede decir de los dibujos',
}


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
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
