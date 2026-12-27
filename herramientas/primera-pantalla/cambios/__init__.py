"""Los cambios de «Lo primero que se ve en el celular», un módulo por mejora.

Cada uno tiene ``configura(argumentos)`` y ``ejecuta(opciones)``. Aquí queda lo que comparten: leer un recurso o un
dato de esta carpeta y el lugar de portal.js donde van los bloques de código nuevos.
"""
import os

from comun.version import CarpetaDeVersion

CARPETA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))    # herramientas/primera-pantalla
_CARPETA = CarpetaDeVersion(CARPETA)

recurso = _CARPETA.recurso      # texto de recursos/<nombre>
dato = _CARPETA.dato            # contenido de datos/<nombre>.json

# Los bloques de código van al nivel principal de portal.js, justo antes de esta línea (igual que $menus o $aventura).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'

# En pantallas hasta de este ancho el portal se acomoda como en el celular (el mismo corte que usa su hoja de estilo).
ANCHO_DE_CELULAR = 820


def al_cargar(codigo: str) -> str:
    """La línea que corre ``codigo`` cuando la página ya está pintada por el portal (va al final de un bloque)."""
    return ('(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})'
            '(function(){try{%s}catch(e){console.error(e)}});\n' % codigo)
