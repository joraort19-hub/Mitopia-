"""Los cambios de la v25.7, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

_V257 = CarpetaDeVersion(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

recurso = _V257.recurso      # texto de recursos/<nombre>
dato = _V257.dato            # contenido de datos/<nombre>.json
