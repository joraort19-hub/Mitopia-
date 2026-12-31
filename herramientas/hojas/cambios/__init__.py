"""Los cambios de las hojas, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/hojas
_HOJAS = CarpetaDeVersion(CARPETA)

recurso = _HOJAS.recurso      # texto de recursos/<nombre>
dato = _HOJAS.dato            # contenido de datos/<nombre>.json
