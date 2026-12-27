"""Los cambios de la v26.6, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/v266
HERRAMIENTAS = os.path.dirname(CARPETA)
_V266 = CarpetaDeVersion(CARPETA)

recurso = _V266.recurso      # texto de recursos/<nombre>
dato = _V266.dato            # contenido de datos/<nombre>.json
