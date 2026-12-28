"""Las ilustraciones de JROV en el sitio (v28.2): avatares, objetos de las tierras, el cuarto, el mundo y las pantallas
especiales. Un paso por tema; ver LEEME.md.

Uso:  python3 aplica.py <paso> [--sitio <raíz del sitio>] [--arte <carpeta con los dibujos>] [opciones del paso]
      python3 aplica.py --help          lista los pasos
"""
import argparse
import importlib
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
HERRAMIENTAS = os.path.dirname(AQUI)
# «cambios» es de esta carpeta; «comun» (parches, sitio, imágenes) y «pasos» (cierre) se comparten con herramientas/paquetes.
sys.path[:0] = [AQUI, os.path.join(HERRAMIENTAS, 'paquetes')]

RAIZ_DEL_SITIO = os.path.dirname(HERRAMIENTAS)

# En el orden en que se corren.
PASOS = {
    'avatares': 'la galería de autor y los retratos de bolsillo, en img/avatares/, con la página Avatares',
    'objetos': 'los objetos de las tierras y los instrumentos: piezas para el Cuarto y accesorios, con su historia en la Biblia',
    'completos': 'los objetos de la espalda que se veían cortados por abajo, ya completos',
    'dibujos': 'lo que viste el mundo: partículas, cielos, sorpresas, puestos, fiestas, pantallas, papel de carta y estudios del Modo foto',
    'acomodo': 'que cada ilustración se vea completa: retratos, interiores, portadas, mapas, tarjetas y mirador',
    'jardin': 'la escena del jardín: sus estilos (los dibujos los hace completa/jardin.py)',
    'cierre': 'noticia, versión en el pie y copia sin conexión; siempre al final',
}


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    pasos = argumentos.add_subparsers(dest='paso', required=True, metavar='<paso>')
    for nombre, ayuda in PASOS.items():
        modulo = importlib.import_module('cambios.' + nombre)
        del_paso = pasos.add_parser(nombre, help=ayuda, description=modulo.__doc__,
                                    formatter_class=argparse.RawDescriptionHelpFormatter)
        del_paso.add_argument('--sitio', default=RAIZ_DEL_SITIO, help='raíz del sitio (por omisión, este repositorio)')
        del_paso.add_argument('--arte', help='carpeta con los dibujos de JROV; sin ella solo se ponen el código y los estilos')
        modulo.configura(del_paso)
        del_paso.set_defaults(ejecuta=modulo.ejecuta)
    opciones = argumentos.parse_args()
    opciones.ejecuta(opciones)


if __name__ == '__main__':
    main()
