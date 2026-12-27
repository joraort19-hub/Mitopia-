"""Los cambios de la v26.1, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/v261
HERRAMIENTAS = os.path.dirname(CARPETA)
_V261 = CarpetaDeVersion(CARPETA)

recurso = _V261.recurso      # texto de recursos/<nombre>
dato = _V261.dato            # contenido de datos/<nombre>.json
