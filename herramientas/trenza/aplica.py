"""La Trenza de Mitopía: aplica al sitio la historia que une cada objeto, cada lugar y cada personaje.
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
    'revisa': 'los textos: que cada nudo se pueda resolver y que ningún objeto, lugar o personaje se quede sin historia',
    'modulos': 'la carpeta trenza/ del sitio: historias, módulos y hoja de estilos',
    'dibujos': 'su icono y lo que llevan sus medallas',
    'estilos': 'los estilos de lo que la Trenza pone en los lugares, en la lupa y con los personajes',
    'paginas': 'la página de la Trenza y las entradas a ella (menú, «Ir a», Ayuda, buscador y mapa del sitio)',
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
