"""Mitopía propia y original (v31.1, v32.1 y v33.2): aplica al sitio lo que la hace suya.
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
    'zonas': 'lo que se toca en el mapa del Centro, en el lugar nuevo de cada edificio',
    'mapas': 'los ocho mapas retocados en todos sus tamaños, y el Centro también de noche',
    'lema': 'un solo lema en las páginas, en la pestaña y en lo que se ve al compartir',
    'estandartes': 'el lema en los seis estandartes que traían pintado otro',
    'letreros': 'los letreros pintados de los veinte interiores más viejos, sin la palabra «Interior», y los que llevan nombre nuevo',
    'nombres': 'la Poza de los Tintes, la Rama que Regala y el Caracolario, en las páginas y en las fuentes de donde salen',
    'hilos': 'tres hilos, nueve tierras: el hilo de cada una y lo que solo hay ahí',
    'textos': 'el pie, los Términos y los créditos: lo que sí se puede decir de los dibujos',
    'revisa': 'el control de originalidad: dice qué falta antes de publicar, sin cambiar nada',
    'cierre': 'la noticia, la versión del pie y la copia sin conexión; siempre al final',
}


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    pasos = argumentos.add_subparsers(dest='paso', required=True, metavar='<paso>')
    elegido = next((palabra for palabra in sys.argv[1:] if palabra in PASOS), None)
    for nombre, ayuda in PASOS.items():
        del_paso = pasos.add_parser(nombre, help=ayuda, formatter_class=argparse.RawDescriptionHelpFormatter)
        if nombre != elegido:         # solo se carga el que se pide: los que no tocan dibujos corren sin las bibliotecas de imagen
            continue
        modulo = importlib.import_module('cambios.' + nombre)
        del_paso.description = modulo.__doc__
        del_paso.add_argument('--sitio', default=RAIZ_DEL_SITIO, help='raíz del sitio (por omisión, este repositorio)')
        modulo.configura(del_paso)
        del_paso.set_defaults(ejecuta=modulo.ejecuta)
    opciones = argumentos.parse_args()
    opciones.ejecuta(opciones)


if __name__ == '__main__':
    main()
