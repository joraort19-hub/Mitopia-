"""Los cambios de la v26.7, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

_V267 = CarpetaDeVersion(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

recurso = _V267.recurso      # texto de recursos/<nombre>
dato = _V267.dato            # contenido de datos/<nombre>.json
