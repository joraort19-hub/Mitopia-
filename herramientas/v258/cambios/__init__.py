"""Los cambios de la v25.8, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

_V258 = CarpetaDeVersion(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

recurso = _V258.recurso      # texto de recursos/<nombre>
dato = _V258.dato            # contenido de datos/<nombre>.json
