"""Los cambios de «Mitopía de puertas abiertas», un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os
from pathlib import Path

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/puertas-abiertas
PORTAL = Path(CARPETA).parent / 'portal'                               # la fuente de portal.js
_VERSION = CarpetaDeVersion(CARPETA)

recurso = _VERSION.recurso      # texto de recursos/<nombre>
dato = _VERSION.dato            # contenido de datos/<nombre>.json
