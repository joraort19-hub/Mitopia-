"""Los pasos de los Mitpets pintados, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/mitpets-pintados
_PINTADOS = CarpetaDeVersion(CARPETA)

recurso = _PINTADOS.recurso     # texto de recursos/<nombre>
dato = _PINTADOS.dato           # contenido de datos/<nombre>.json
