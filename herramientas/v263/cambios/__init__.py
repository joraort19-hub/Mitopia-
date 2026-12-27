"""Los cambios de la v26.3, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/v263
_V263 = CarpetaDeVersion(CARPETA)

recurso = _V263.recurso      # texto de recursos/<nombre>
dato = _V263.dato            # contenido de datos/<nombre>.json
