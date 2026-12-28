"""Los cambios de los acabados, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/acabados
_ACABADOS = CarpetaDeVersion(CARPETA)

recurso = _ACABADOS.recurso    # texto de recursos/<nombre>
dato = _ACABADOS.dato          # contenido de datos/<nombre>.json

HOJA = 'portal.[0-9a-f]*.css'  # la hoja de estilo principal, con su huella


def sin_opciones(argumentos) -> None:
    """Para los pasos que no tienen opciones propias."""
