"""Los cambios de la v26.0, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

_V260 = CarpetaDeVersion(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

recurso = _V260.recurso      # texto de recursos/<nombre>
dato = _V260.dato            # contenido de datos/<nombre>.json
