"""Los cambios de la v28.1, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/cimientos
_CIMIENTOS = CarpetaDeVersion(CARPETA)

recurso = _CIMIENTOS.recurso      # texto de recursos/<nombre>
dato = _CIMIENTOS.dato            # contenido de datos/<nombre>.json
