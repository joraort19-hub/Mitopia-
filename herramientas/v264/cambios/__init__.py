"""Los cambios de la v26.4, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/v264
_V264 = CarpetaDeVersion(CARPETA)

recurso = _V264.recurso      # texto de recursos/<nombre>
dato = _V264.dato            # contenido de datos/<nombre>.json
