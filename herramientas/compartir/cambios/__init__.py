"""Los pasos de la imagen para compartir, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/compartir
_COMPARTIR = CarpetaDeVersion(CARPETA)

recurso = _COMPARTIR.recurso     # texto de recursos/<nombre>
dato = _COMPARTIR.dato           # contenido de datos/<nombre>.json
LETRERO = os.path.join(CARPETA, 'recursos', 'letrero.webp')
