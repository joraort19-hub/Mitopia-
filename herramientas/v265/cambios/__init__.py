"""Los cambios de la v26.5, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/v265
_V265 = CarpetaDeVersion(CARPETA)

recurso = _V265.recurso      # texto de recursos/<nombre>
dato = _V265.dato            # contenido de datos/<nombre>.json
