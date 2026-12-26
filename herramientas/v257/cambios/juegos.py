"""Motor nuevo de los juegos 3D: compila ``herramientas/juegos3d`` y reemplaza la carpeta ``juegos3d/`` del sitio.

La fuente y lo que cambió en ella están en ``herramientas/juegos3d`` (ver su LEEME.md). Este paso solo compila:
necesita Node y haber corrido antes ``npm install`` en esa carpeta. Los archivos compilados llevan en el nombre
la huella de su contenido; el cierre de la versión pone al día con ellos la copia sin conexión.
"""
import os
import subprocess
import sys

_JUEGOS_3D = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'juegos3d')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    if not os.path.isdir(os.path.join(_JUEGOS_3D, 'node_modules')):
        raise FileNotFoundError('falta correr «npm install» en %s' % _JUEGOS_3D)
    destino = os.path.join(os.path.abspath(opciones.sitio), 'juegos3d')
    subprocess.run([sys.executable, '-I', os.path.join(_JUEGOS_3D, 'build.py'), '--a', destino], check=True)
