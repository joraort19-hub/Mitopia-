"""Los sucesos sorpresa (v30.2): fuera lo que iba encima de los mapas y de los lugares, y avisos de lo que va pasando.
Aplica al sitio los cambios de esta carpeta. Ver LEEME.md.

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
    'encimados': 'fuera los estilos de lo que iba encima de los mapas y de los lugares',
    'estilos': 'los estilos de «Hoy por aquí» y de los sucesos sorpresa',
    'ayuda': 'la explicación de «Hoy por aquí» y de los sucesos sorpresa en la página de Ayuda',
    'modulos': 'la carpeta sucesos/ del sitio: el reparto, la tarjeta y el mazo',
    'cierre': 'noticia, versión y copia sin conexión (siempre al final)',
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
