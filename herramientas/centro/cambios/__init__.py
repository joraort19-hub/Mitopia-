"""Los cambios de moderación y Centro de mando, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/centro
_CENTRO = CarpetaDeVersion(CARPETA)

recurso = _CENTRO.recurso      # texto de recursos/<nombre>
dato = _CENTRO.dato            # contenido de datos/<nombre>.json
