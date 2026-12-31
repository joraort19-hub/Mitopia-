"""Las hojas de Mitopía: páginas que se juntan en una, con pestañas, y las direcciones de antes, que se siguen abriendo.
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
    'junta': 'cada página que se junta pasa a ser una hoja de otra, y su archivo se borra',
    'direcciones': 'las direcciones de hoy en todo el sitio, y la tabla de las de antes',
    'lugares': 'los lugares que ahora abren otra página, en su mapa y en todo enlace',
    'textos': 'los textos que nombraban algo que ya no está, con datos/textos.json',
    'fiestas': 'la cinta de cada una de las doce fiestas y el recuadro del Heraldo',
    'menu': 'el menú de todas las páginas, con datos/menu.json',
    'marco': 'pref.js, hojas.js, 404.html, sw.js y los estilos de las pestañas',
    'cierre': 'noticia, versión y copia sin conexión (siempre al final)',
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
