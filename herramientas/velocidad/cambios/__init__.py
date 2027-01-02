"""Los pasos de velocidad, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/velocidad
_VELOCIDAD = CarpetaDeVersion(CARPETA)

recurso = _VELOCIDAD.recurso     # texto de recursos/<nombre>
dato = _VELOCIDAD.dato           # contenido de datos/<nombre>.json
