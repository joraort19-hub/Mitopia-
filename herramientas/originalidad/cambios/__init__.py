"""Los cambios de la 31.1, la 32.1, la 33.2 y la 33.3, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/originalidad
_ORIGINALIDAD = CarpetaDeVersion(CARPETA)

recurso = _ORIGINALIDAD.recurso      # texto de recursos/<nombre>
dato = _ORIGINALIDAD.dato            # contenido de datos/<nombre>.json
