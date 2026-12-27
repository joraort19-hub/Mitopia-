"""Los cambios de los tesoros, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/tesoros
_TESOROS = CarpetaDeVersion(CARPETA)

recurso = _TESOROS.recurso      # texto de recursos/<nombre>
dato = _TESOROS.dato            # contenido de datos/<nombre>.json
