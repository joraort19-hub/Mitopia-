"""Los cambios de viajeros, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/viajeros
_VIAJEROS = CarpetaDeVersion(CARPETA)

recurso = _VIAJEROS.recurso      # texto de recursos/<nombre>
dato = _VIAJEROS.dato            # contenido de datos/<nombre>.json


def sin_opciones(argumentos) -> None:
    """Para los pasos que no tienen opciones propias."""
