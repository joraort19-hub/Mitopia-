"""Los cambios de la v26.8, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/v268
_V268 = CarpetaDeVersion(CARPETA)

recurso = _V268.recurso      # texto de recursos/<nombre>
dato = _V268.dato            # contenido de datos/<nombre>.json
