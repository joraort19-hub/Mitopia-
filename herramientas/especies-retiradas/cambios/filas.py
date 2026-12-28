"""Rehace las filas de cinco Mitpets donde salía una especie retirada (img/criaturas/e-<tema de página>.webp).

Se ven en el estandarte del tema «Clásico», una por cada tema de página, y la de «mercado» también en la mesa del Comedor de
los Gigantes. En datos/filas.json está quién va en cada una; de paso salen las especies que se habían despedido en la
v24.4 y la v25.0, que ahí seguían pintadas. Las filas que no están en la tabla no llevaban a ninguna y quedan como estaban.

Solo hace falta volver a correrlo si cambia la tabla o un dibujo de img/especies/. Pide Pillow.
"""
from comun.sitio import Sitio

from cambios import dato


def configura(argumentos) -> None:
    """Este paso no pide opciones propias."""


def ejecuta(opciones) -> None:
    from ilustracion import fila                    # solo este paso y «panaderia» necesitan bibliotecas de imagen
    sitio, filas = Sitio(opciones.sitio), dato('filas')
    for tema, criaturas in filas.items():
        fila.exporta(sitio.ruta('img/especies'), criaturas, sitio.ruta('img/criaturas/e-%s.webp' % tema))
    print('filas: %d rehechas' % len(filas))
