"""Las figuras que salen al paso en Trineo veloz: muñeco de nieve, tronco, roca, estrella y farol."""

import materiales  # noqa: F401 (registra lanas, carbón y fierro)
from lamina import Lamina, elipse
from orfebre import estrella


def estrella_dorada(px=768):
    """La estrella que se recoge: dorada, de frente y sin cara."""
    L = Lamina(768, 768, px, semilla=97)
    L.brillo(elipse(384, 396, 250, 250), 44, '#ffe27a', .40)
    estrella(L, 384, 402, 318, 'oro-vivo', 9, hondo=.54, sombra=None)
    L.brillo(elipse(318, 300, 60, 26, -40), 14, '#ffffff', .55)
    for x, y, s in ((286, 262, 30), (520, 470, 20), (404, 178, 16)):
        L.destello(x, y, s, '#ffffff')
    return L


