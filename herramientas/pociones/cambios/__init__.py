"""Los cambios de las pociones, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/pociones
_POCIONES = CarpetaDeVersion(CARPETA)

recurso = _POCIONES.recurso    # texto de recursos/<nombre>
dato = _POCIONES.dato          # contenido de datos/<nombre>.json


def sin_opciones(argumentos) -> None:
    """Para los pasos que no tienen opciones propias."""
