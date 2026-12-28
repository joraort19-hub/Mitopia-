"""Los cambios de la v28.3, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/sin-cuarto
_VERSION = CarpetaDeVersion(CARPETA)

recurso = _VERSION.recurso      # texto de recursos/<nombre>
dato = _VERSION.dato            # contenido de datos/<nombre>.json


def los_objetos() -> dict[str, dict]:
    """``{familia: {id: {nombre, precio, rareza, tierra}}}``: las piezas que decoraban el Cuarto."""
    return {familia: piezas for familia, piezas in dato('objetos').items() if familia != '_'}
