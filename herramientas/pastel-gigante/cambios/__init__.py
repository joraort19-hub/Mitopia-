"""Los cambios de la salida del Pastel gigante, un módulo por paso.

Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``. Aquí queda lo que comparten: leer un recurso o un
dato de esta carpeta.
"""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/pastel-gigante
_CARPETA = CarpetaDeVersion(CARPETA)

recurso = _CARPETA.recurso      # texto de recursos/<nombre>
dato = _CARPETA.dato            # contenido de datos/<nombre>.json
