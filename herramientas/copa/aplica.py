"""La Copa del Gran Árbol (v29.1): el Estadio, la llave de cada día, los duelos en vivo, los premios de la primera edición y el
Códice de Mitopía. Aplica al sitio los cambios de esta carpeta. Ver LEEME.md.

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
    'modulos': 'los módulos de la Copa, en tesoros/copa; sus dibujos, en img/duelo, y su tabla para el portal',
    'paginas': 'las cinco páginas de la Copa, la sala del Duelo y su lugar en el mapa del sitio',
    'estilos': 'la hoja de la campaña: lo que se ve de la Copa en las demás páginas',
    'buscador': 'los nombres de hoy en el buscador: objetos, comidas, pinceles y páginas',
    'anuncios': 'los caminos que llegan a la Copa: el menú, la Ayuda y el buscador',
    'letrero': 'el mapa de Isla Draco, con el letrero «Sala de los Vitrales»',
    'cierre': 'la noticia, la versión y la copia sin conexión; siempre al final',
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
