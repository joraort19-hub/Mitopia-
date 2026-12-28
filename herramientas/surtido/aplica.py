"""Qué vende cada tienda, el Códice de Mitopía y el revisor de coherencia (v27.2): aplica al sitio los cambios de esta versión. Un paso por tema; ver LEEME.md.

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
    'reparto': 'la tabla de qué vende cada tienda y lo que el portal hace con ella: pintar, comprar, buscar y encargar',
    'paginas': 'las páginas de las tiendas: huecos, mostradores, la Farmacia, el Baúl de las mareas, mapas y enlaces',
    'codice': 'el Códice de Mitopía: una ficha de cada objeto, comida, tienda y lugar (después de «paquetes/integra.py lugares»)',
    'dibujos': 'los dibujos que se veían borrados, rehechos con el arte de JROV (recursos/dibujos)',
    'revisa': 'el revisor de coherencia: no cambia nada, dice qué falta. El cierre de cualquier versión pasa por él',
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
