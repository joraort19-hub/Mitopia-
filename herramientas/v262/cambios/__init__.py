"""Los cambios de la v26.2, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

_V262 = CarpetaDeVersion(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

recurso = _V262.recurso      # texto de recursos/<nombre>
dato = _V262.dato            # contenido de datos/<nombre>.json
