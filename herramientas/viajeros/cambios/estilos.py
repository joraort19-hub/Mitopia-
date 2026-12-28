"""Los estilos de esta versión, un bloque por cosa. Van en ``portal.*.css`` porque sus piezas salen en cualquier página."""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso, sin_opciones

configura = sin_opciones

BLOQUES = ('lupa', 'marcos', 'tarjeta', 'personajes', 'calcomanias', 'familia')


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)

    def con_los_bloques(hoja: str) -> str:
        for bloque in BLOQUES:
            hoja = parches.pon_bloque(hoja, bloque, recurso(bloque + '.css'))
        return hoja

    sitio.cambia(sitio.unico('portal.[0-9a-f]*.css'), con_los_bloques)
    print('estilos: %s' % ', '.join(BLOQUES))
