"""Los cambios de la despedida de las tres especies, un módulo por paso.

Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``. Aquí queda lo que comparten: leer un recurso o un
dato de esta carpeta, y la equivalencia entre cada especie que se va y la que recibe a sus Mitpets.
"""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/especies-retiradas
_CARPETA = CarpetaDeVersion(CARPETA)

recurso = _CARPETA.recurso      # texto de recursos/<nombre>
dato = _CARPETA.dato            # contenido de datos/<nombre>.json

RETIRADAS: dict[str, dict[str, str]] = dato('especies')                  # id → su nombre y quién la recibe
SUCESORA = {vieja: datos['pasa_a'] for vieja, datos in RETIRADAS.items()}
