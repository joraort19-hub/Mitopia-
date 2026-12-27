"""Los cambios de confianza, familias y novedades, un módulo por tema. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/confianza
_CONFIANZA = CarpetaDeVersion(CARPETA)

recurso = _CONFIANZA.recurso      # texto de recursos/<nombre>
dato = _CONFIANZA.dato            # contenido de datos/<nombre>.json
