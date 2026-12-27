"""Rehace la lámina de la Panadería: un montaje con «Pompón Dulce» detrás del mostrador y el letrero con su nombre.

Los dos dibujos son del propio JROV (ilustracion/panaderia.py). Pide la lámina original, que no está en este repositorio
porque pesa mucho y es de JROV.

Solo hace falta volver a correrlo si cambia alguno de esos dibujos: lo que produce ya está en img/tenderos22/. Pide Pillow
con AVIF, numpy, scipy y opencv, y la letra Merriweather Bold en .ttf (licencia OFL) para el letrero.
"""
from comun.sitio import Sitio


def configura(argumentos) -> None:
    argumentos.add_argument('--lamina', required=True, help='«imagen del tendero-panaderia…», el original de JROV (3061 × 1312)')
    argumentos.add_argument('--letra', required=True, help='Merriweather Bold, en .ttf')


def ejecuta(opciones) -> None:
    from ilustracion import panaderia               # solo este paso y «filas» necesitan bibliotecas de imagen
    sitio = Sitio(opciones.sitio)
    panaderia.exporta(panaderia.monta(opciones.lamina, sitio.ruta('img/especies/pintados/pompon-dulce.webp'), opciones.letra),
                      sitio.ruta('img/tenderos22'))
    print('panaderia: su lámina, en todos los tamaños')
