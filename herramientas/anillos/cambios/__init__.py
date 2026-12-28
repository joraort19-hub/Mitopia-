"""Los cambios de los Anillos, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/anillos
_ANILLOS = CarpetaDeVersion(CARPETA)

recurso = _ANILLOS.recurso      # texto de recursos/<nombre>
dato = _ANILLOS.dato            # contenido de datos/<nombre>.json

CARPETA_EN_EL_SITIO = 'anillos'
