"""Moderación y Centro de mando (mejora 30 y opciones 14 a 27 y 29): aplica al sitio los cambios de esta versión. Un paso por tema; ver LEEME.md.

Uso:  python3 aplica.py <paso> [--sitio <raíz del sitio>] [opciones del paso]
      python3 aplica.py --help          lista los pasos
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
    'reglamento': 'la página del Reglamento, con «Tus reportes», y sus enlaces por todo el mundo',
    'mundo': 'lo que JROV decide y vale para todos: avisos, premio doble, destacados, cierres y mantenimiento',
    'respuesta': 'la respuesta a quien reporta',
    'economia': 'las palancas (interés, ruedas), el premio doble y el libro del día',
    'heraldo': 'las noticias que JROV escribe, la encuesta y el buzón',
    'conteos': 'los conteos anónimos y los errores de las páginas',
    'mando': 'el Centro de mando: cola de reportes, silencio, alertas, partidas congeladas y las pestañas nuevas',
    'celular': 'los avisos en el celular de JROV: resumen de cada mañana y reporte grave',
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
