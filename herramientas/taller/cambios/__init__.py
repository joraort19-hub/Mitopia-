"""Los cambios del taller, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/taller
_TALLER = CarpetaDeVersion(CARPETA)

recurso = _TALLER.recurso      # texto de recursos/<nombre>
dato = _TALLER.dato            # contenido de datos/<nombre>.json


def sin_opciones(argumentos) -> None:
    """Para los pasos que no tienen opciones propias."""
