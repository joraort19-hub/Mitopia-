"""Los cambios de la v25.9, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

_V259 = CarpetaDeVersion(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

recurso = _V259.recurso      # texto de recursos/<nombre>
dato = _V259.dato            # contenido de datos/<nombre>.json
