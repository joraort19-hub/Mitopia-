"""Los pasos del Ilustrador, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/ilustrador
_ILUSTRADOR = CarpetaDeVersion(CARPETA)

recurso = _ILUSTRADOR.recurso   # texto de recursos/<nombre>
dato = _ILUSTRADOR.dato         # contenido de datos/<nombre>.json


def sin_opciones(argumentos) -> None:
    """Para los pasos que no piden nada más que el sitio."""
