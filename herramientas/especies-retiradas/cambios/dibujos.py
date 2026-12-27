"""Rehace las dos ilustraciones donde aparecían especies retiradas, con dibujos del propio JROV.

- La Panadería: un montaje de su lámina con «Pompón Dulce» detrás del mostrador y el letrero con su nombre
  (ilustracion/panaderia.py). Pide la lámina original, que no está en este repositorio porque pesa mucho y es de JROV.
- El Comedor de los Gigantes: la fila de cinco Mitpets que se acercan a la mesa (ilustracion/comedor.py).

Solo hace falta volver a correrlo si cambia alguno de esos dibujos: lo que produce ya está en img/. Pide Pillow con
AVIF, numpy, scipy y opencv, y la letra Merriweather Bold en .ttf (licencia OFL) para el letrero.
"""
from comun.sitio import Sitio


def configura(argumentos) -> None:
    argumentos.add_argument('--lamina', required=True, help='«imagen del tendero-panaderia…», el original de JROV (3061 × 1312)')
    argumentos.add_argument('--letra', required=True, help='Merriweather Bold, en .ttf')


def ejecuta(opciones) -> None:
    from ilustracion import comedor, panaderia          # solo este paso necesita las bibliotecas de imagen
    sitio = Sitio(opciones.sitio)
    panaderia.exporta(panaderia.monta(opciones.lamina, sitio.ruta('img/especies/pintados/pompon-dulce.webp'), opciones.letra),
                      sitio.ruta('img/tenderos22'))
    comedor.exporta(sitio.ruta('img/especies'), sitio.ruta('img/criaturas/e-mercado.webp'))
    print('dibujos: la Panadería y la fila del Comedor')
