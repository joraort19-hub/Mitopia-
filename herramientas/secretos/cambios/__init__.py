"""Los cambios de los secretos, un módulo por paso. Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/secretos
_SECRETOS = CarpetaDeVersion(CARPETA)

recurso = _SECRETOS.recurso      # texto de recursos/<nombre>
dato = _SECRETOS.dato            # contenido de datos/<nombre>.json

CARPETA_EN_EL_SITIO = 'secretos'
DIBUJOS_EN_EL_SITIO = 'img/secretos'


def las_historias() -> dict[str, dict]:
    """Las historias de cada tierra, en el orden de datos/tierras.json: { tierra: { lugar: historia } }."""
    return {tierra: dato('historias/' + tierra) for tierra in dato('tierras')}
