"""Qué vende cada tienda, del lado de quien juega.

Qué deja este paso en el sitio:
 1. datos.*.js: la tabla ``MDAT.surtido`` (``reglas/tabla.py``), que sale de ``datos/`` y del catálogo publicado.
 2. El portal: el bloque «surtido» (``portal/src/economia/surtido.js`` y ``tiendas.js``): un solo pintor para todas
    las tiendas y una sola regla para comprar. Sustituye al surtido del Bazar, al de los puestos de las tierras, a los
    «Manjares de leyenda» y a las piezas de autor de cada puesto, que decidían cada uno por su cuenta.
 3. Todo lo que manda a comprar algo (el buscador, los encargos de los tenderos, la receta del día, el Cuarto) dice la
    tienda donde se vende de verdad.
 4. El libro del día anota lo que se compra en un mostrador como compra en tienda, esté en la página que esté.
 5. La hoja de estilos lleva ``recursos/surtido.css``.

Se puede volver a correr: no duplica nada.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso, reparto_de_hoy
from reglas.tabla import tabla_del_sitio

BLOQUE = 'surtido'
TABLA = 'MDAT.surtido='                                # dónde queda la tabla, en datos.*.js

def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def con_la_tabla(datos: str, tabla: dict) -> str:
    return parches.pon_bloque(datos, BLOQUE, '%s%s;' % (TABLA, parches.json_compacto(tabla)))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    tabla = tabla_del_sitio(reparto_de_hoy(sitio))
    sitio.cambia(sitio.unico('datos.*.js'), lambda datos: con_la_tabla(datos, tabla))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('surtido.css')))
    print('reparto: %d tiendas · %d giros' % (len(tabla['tiendas']), len(tabla['giros'])))
