"""Lo que comparten las viñetas del mundo: el pedacito de suelo donde pasa la escena, notas, latidos y destellos con orilla."""
import cv2
import numpy as np

from lamina import Lamina, curva, elipse, gira
from personaje import Pieza, coloca


def terron(L, y=742, ancho=430, hondo=128, mat='loma', mat_tierra='madera-clara', tinta=8, cx=500):
    """Pedazo de suelo visto un poco desde arriba, con el canto de tierra por abajo. Devuelve la zona de encima."""
    x0, x1 = cx - ancho, cx + ancho
    tierra = curva([(x0 + 14, y + 26), (x0 + 70, y + hondo * .72), (cx - ancho * .5, y + hondo), (cx, y + hondo * 1.12), (cx + ancho * .5, y + hondo), (x1 - 70, y + hondo * .72), (x1 - 14, y + 26), (cx, y - 10)], True, 14)
    L.forma(tierra, mat_tierra, tinta=tinta, sombra=None, redondo=.6)
    arriba = curva([(x0, y + 10), (x0 + 120, y - 44), (cx, y - 74), (x1 - 120, y - 44), (x1, y + 10), (x1 - 70, y + 44), (cx + ancho * .55, y + 58), (cx + ancho * .2, y + 82), (cx - ancho * .15, y + 66), (cx - ancho * .5, y + 74), (x0 + 60, y + 44)], True, 14)
    return L.forma(arriba, mat, tinta=tinta, sombra=(0, 9, 8, .35), redondo=.6)


def nota(L, x, y, k=1.0, mat='oro-vivo', doble=False, giro=0, tinta=5):
    """Nota musical gordita; ``doble`` la une con otra."""
    f = lambda p: gira(np.asarray(p, float) * k, giro) + [x, y]
    if doble:
        L.forma(f([(-30, -92), (52, -108), (52, -82), (-30, -66)]), mat, vol='placa', bisel=6 * k, tinta=tinta, sombra=(1, 5, 4, .28))
    for dx in ((-30, 52) if doble else (0, )):
        dy = -14 if dx > 0 else 0
        L.cinta(f([(dx, dy), (dx, dy - 88)]), [11 * k, 11 * k], mat, tinta=tinta, sombra=(1, 5, 4, .28))
        L.forma(f(elipse(dx - 19, dy + 2, 25, 18, -20)), mat, tinta=tinta, sombra=(1, 5, 4, .28))
    if not doble:
        L.forma(f(curva([(2, -92), (36, -66), (40, -28), (30, -48), (4, -60)], True, 8, picos=(0, 2, 4))), mat, tinta=tinta, sombra=(1, 5, 4, .28))


def ondas(L, x, y, radios, desde, hasta, color, grueso=9, opaco=1.0, aplasta=1.0):
    """Arcos de sonido o de calor que se abren desde (x, y); se adelgazan al alejarse."""
    for i, r in enumerate(radios):
        L.tinta(elipse(x, y, r, r * aplasta, de=desde, a=hasta, n=40), grueso * (1 - .16 * i), color, punta=(.25, .25), opaco=opaco * (1 - .14 * i))


def luna_menguante(x, y, r, grosor=.52, giro=0, n=90):
    """Contorno de una luna delgada, con sus dos puntas; ``giro`` 0 la abre a la derecha."""
    c = np.array([r * grosor, 0])
    k = r * .90
    fuera, dentro = elipse(0, 0, r, n=n * 4), elipse(*c, k, n=n * 4)
    fuera = fuera[np.linalg.norm(fuera - c, axis=1) >= k]
    dentro = dentro[np.linalg.norm(dentro, axis=1) <= r]
    fuera, dentro = [q[np.argsort(np.unwrap(np.mod(np.arctan2(q[:, 1], q[:, 0] - d), 2 * np.pi)))] for q, d in ((fuera, 0), (dentro, r * grosor))]
    return gira(np.concatenate([fuera, dentro[::-1]]), giro) + [x, y]


def en_chico(L, dibujo, x, y, alto, giro=0, espejo=False, trazo=1.7, sombra=(4, 10, 9, .36), dentro=None):
    """Pone otro dibujo terminado, de ``alto`` puntos, con el centro de su base en (x, y); ``trazo`` le engorda la línea para que no se vea más delgada."""
    antes, Lamina.trazo = Lamina.trazo, trazo
    try:
        c = dibujo(int(alto * L.e / 2) + 8).c
    finally:
        Lamina.trazo = antes
    ys, xs = np.nonzero(c[..., 3].max(1) > .5)[0], np.nonzero(c[..., 3].max(0) > .5)[0]
    c = c[max(ys[0] - 3, 0):ys[-1] + 4, max(xs[0] - 3, 0):xs[-1] + 4]
    if espejo:
        c = cv2.flip(c, 1)
    h, w = c.shape[:2]
    coloca(L, Pieza(np.ascontiguousarray(c)), (w / 2, h), (x, y), giro, alto / h, sombra=sombra, dentro=dentro)
