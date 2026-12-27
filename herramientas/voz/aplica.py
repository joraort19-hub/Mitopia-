"""Una sola voz (propuestas P8 y P9): la guía de cómo habla Mitopía y la corrección de todos sus textos. Un paso por tema; ver LEEME.md.

Uso:  python3 aplica.py <paso> [--sitio <raíz del sitio>] [opciones del paso]
      python3 aplica.py --help          lista los pasos
"""
import argparse
import importlib
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
HERRAMIENTAS = os.path.dirname(AQUI)
# «cambios» y «reglas» son de esta carpeta; «comun» (parches, sitio) y «pasos.cierre» se comparten con herramientas/paquetes.
sys.path[:0] = [AQUI, os.path.join(HERRAMIENTAS, 'paquetes')]

RAIZ_DEL_SITIO = os.path.dirname(HERRAMIENTAS)

# En el orden en que se corren.
PASOS = {
    'fechas': 'fechas y horas dichas igual en todas las páginas («27 de diciembre, 7:12 a. m.»)',
    'lugares': 'los nombres de las tierras con su artículo en las frases que se arman solas',
    'fallas': 'el anuncio del adviento que no se quitaba, las cuentas y rarezas que no coincidían y lo que sobraba en la raíz',
    'letrero': 'los fondos de página con el letrero «Centro de Mitopía»',
    'sitio': 'el Mapa del sitio y el menú, con los nombres de verdad y sin páginas de menos',
    'estilo': '«Cómo habla Mitopía» en la página Guía de estilo',
    'textos': 'la tabla de correcciones, en todo el sitio y en lo que lo arma',
    'revisa': 'dice qué texto se sale de la guía; no cambia nada',
    'cierre': 'noticia, versión y manifiesto sin conexión',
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
