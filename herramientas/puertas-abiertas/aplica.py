"""Mitopía de puertas abiertas: lo que hace que cualquiera llegue, entienda y se quede (v33). Un paso por tema; ver LEEME.md.

Uso:  python3 aplica.py <paso> [--sitio <raíz del sitio>] [opciones del paso]
      python3 aplica.py --help          lista los pasos
"""
import argparse
import importlib
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
HERRAMIENTAS = os.path.dirname(AQUI)
# «cambios» es de esta carpeta; «comun» (parches, sitio) y «pasos» (cierre) se comparten con herramientas/paquetes.
sys.path[:0] = [AQUI, os.path.join(HERRAMIENTAS, 'paquetes')]

RAIZ_DEL_SITIO = os.path.dirname(HERRAMIENTAS)

# En el orden en que se corren.
PASOS = {
    'cabecera': 'la cabecera de dos renglones en todas las páginas, con sus estilos y los de cada tema',
    'refugio': 'los nueve Mitpets para empezar y los que se ganan explorando, en la página de adoptar',
    'portada': 'la portada de quien llega: la escena, la frase y el botón',
    'tierras': 'el mapa de cada tierra a la vista al abrir su página, con sus botones grandes debajo',
    'prueba': 'la prueba con personas: cómo participar y, en el Centro de mando, la invitación y lo que contaron',
    'letra': 'una letra para leer y otra para títulos, incluidas en el sitio, y cinco tamaños (14 px el menor)',
    'peso': 'cada imagen del tamaño en que se ve, y la copia sin red que solo guarda lo que se usa',
    'cierre': 'noticia, versión y copia sin conexión; siempre al final',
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
