"""Los cambios de la Trenza, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/trenza
_TRENZA = CarpetaDeVersion(CARPETA)

recurso = _TRENZA.recurso      # texto de recursos/<nombre>
dato = _TRENZA.dato            # contenido de datos/<nombre>.json

CARPETA_EN_EL_SITIO = 'trenza'
