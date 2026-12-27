"""Los cambios de la v26.1, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

_V261 = CarpetaDeVersion(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

recurso = _V261.recurso      # texto de recursos/<nombre>
dato = _V261.dato            # contenido de datos/<nombre>.json
