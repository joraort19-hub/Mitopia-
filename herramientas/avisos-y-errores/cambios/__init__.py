"""Los cambios de «Avisos que no se enciman y errores con salida», un módulo por mejora.

Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``. Aquí queda lo que comparten: leer un recurso o un
dato de esta carpeta y el lugar de portal.js donde van los bloques de código nuevos.
"""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/avisos-y-errores
_CARPETA = CarpetaDeVersion(CARPETA)

recurso = _CARPETA.recurso      # texto de recursos/<nombre>
dato = _CARPETA.dato            # contenido de datos/<nombre>.json

# Los bloques de código van al nivel principal de portal.js, justo antes de esta línea (igual que $menus o $aventura).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'
