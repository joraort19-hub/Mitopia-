"""Los cambios de «una sola voz», un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/voz
_VOZ = CarpetaDeVersion(CARPETA)

recurso = _VOZ.recurso      # texto de recursos/<nombre>
dato = _VOZ.dato            # contenido de datos/<nombre>.json
