"""Los pasos de las tres ruedas, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/tres-ruedas
_TRES_RUEDAS = CarpetaDeVersion(CARPETA)

recurso = _TRES_RUEDAS.recurso     # texto de recursos/<nombre>
dato = _TRES_RUEDAS.dato           # contenido de datos/<nombre>.json
