"""Los cambios de la v27.2 (qué vende cada tienda, la Biblia y el revisor), un módulo por tema. Cada uno tiene
``configura(argumentos)`` y ``ejecuta(opciones)``."""
import os

from comun import productos
from comun.sitio import Sitio
from comun.version import CarpetaDeVersion

from reglas.reparto import Reparto, tablas_de

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/surtido
_SURTIDO = CarpetaDeVersion(CARPETA)

recurso = _SURTIDO.recurso      # texto de recursos/<nombre>
dato = _SURTIDO.dato            # contenido de datos/<nombre>.json


def reparto_de_hoy(sitio: Sitio) -> Reparto:
    """El reparto de hoy: las tablas de ``datos/`` sobre el catálogo que publica el sitio."""
    return Reparto(productos.lee(sitio), tablas_de(dato))
