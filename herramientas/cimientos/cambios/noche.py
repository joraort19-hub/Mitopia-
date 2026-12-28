"""Lo que no se leía, casi todo de noche. Con el tema Bosque dorado (el principal) es como lo ve cualquiera después de las ocho.

Qué deja este paso en el sitio: el bloque «noche legible» de pieles.css (``recursos/noche.pieles.css``). Lo de los tesoros (el
Duelo, la maleta, el Libro de resonancias, las botellas y el Jardín) va con sus demás estilos, en
``../tesoros/recursos/tesoros/tesoros.css``, y lo pone su paso ``modulos``.

``pruebas/noche_navegador.cjs`` abre todas las páginas de noche y dice qué texto no se distingue de su fondo.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import recurso


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    Sitio(opciones.sitio).cambia('pieles.css', lambda hoja: parches.pon_bloque(hoja, 'noche legible', recurso('noche.pieles.css')))
    print('noche: los papeles claros conservan su tinta y los botones sin clase, su dorado')
