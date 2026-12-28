"""Los cambios de «Lo primero que se ve en el celular», un módulo por mejora.

Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``. Aquí queda lo que comparten: leer un recurso o un
dato de esta carpeta.
"""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/primera-pantalla
_CARPETA = CarpetaDeVersion(CARPETA)

recurso = _CARPETA.recurso      # texto de recursos/<nombre>
dato = _CARPETA.dato            # contenido de datos/<nombre>.json

# En pantallas hasta de este ancho el portal se acomoda como en el celular (el mismo corte que usa su hoja de estilo).
ANCHO_DE_CELULAR = 820
