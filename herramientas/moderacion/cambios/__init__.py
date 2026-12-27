"""Los cambios de moderación, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/moderacion
_MODERACION = CarpetaDeVersion(CARPETA)

recurso = _MODERACION.recurso      # texto de recursos/<nombre>
dato = _MODERACION.dato            # contenido de datos/<nombre>.json
