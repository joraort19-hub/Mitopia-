"""El Ilustrador: lleva al sitio las ilustraciones que Claude dibuja con código a partir de las de JROV. Ver LEEME.md.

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
    'dibujos': 'los originales, en los tamaños del sitio (datos/dibujos.json dice a dónde va cada uno)',
    'detalles': 'los estilos de los detalles del mundo en sus páginas, y fuera los de las figuras a las que relevan',
    'nitidez': 'los dibujos se suavizan al achicarse: fuera la regla de los iconos de pixeles',
    'temas': 'las hojas de estilo de los temas pintados pieza por pieza (sus dibujos los corta cose.py)',
    'fondos': 'las escenas para fondo de pantalla de foto.html?hoja=fondos',
    'cierre': 'noticia, versión y manifiesto sin conexión',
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
