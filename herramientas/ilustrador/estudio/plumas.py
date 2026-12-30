"""Plumas, alitas y penachos: cada pluma con su cañón, y cada ala por capas, de las largas a las chiquitas del hombro."""
import numpy as np

from flores import Pincel
from lamina import curva, densa, gira
from naturaleza import de_tabla


def pluma(L, x, y, largo, ancho, giro, mat, tinta=3.6, comba=.10, sombra=(1, 5, 4, .30), barbas=4):
    """Pluma redonda que nace en ``(x, y)`` y crece hacia ``giro`` (0 es a la derecha)."""
    f = lambda p: gira(np.asarray(p, float) + [x, y], giro, (x, y))
    m = largo * comba
    q = curva([(0, -ancho * .16), (largo * .34, -ancho * .50 - m * .6), (largo * .80, -ancho * .44 - m), (largo, -m * .5), (largo * .84, ancho * .42 - m * .6), (largo * .36, ancho * .46), (0, ancho * .16)], True, 9)
    z = L.forma(f(q), mat, tinta=tinta, sombra=sombra, filo=(ancho * .09, .16, .12))
    eje = curva([(0, 0), (largo * .4, -m * .35), (largo * .86, -m * .62)])
    L.tinta(f(eje), tinta * .75, de_tabla(mat, .20), dentro=z, opaco=.75, vivo=0, punta=(.02, .6))
    for i in range(barbas):
        u = .34 + .52 * i / max(barbas - 1, 1)
        p = eje[int(u * (len(eje) - 1))]
        for s in (-1, 1):
            L.tinta(f([p, p + [largo * .10, s * ancho * .26]]), tinta * .55, de_tabla(mat, .28), dentro=z, opaco=.50, vivo=0, punta=(.1, .7))
    return z


def alita(L, x, y, k, mat, desde=-70, hasta=30, espejo=1, capas=((7, 250, 62), (6, 176, 58), (5, 108, 50)), tinta=4.0, hombro=True):
    """Ala abierta como abanico; ``espejo`` = -1 la voltea."""
    for j, (n, largo, ancho) in enumerate(capas):
        for i in range(n - 1, -1, -1):
            u = i / max(n - 1, 1)
            g = desde + (hasta - desde) * u
            l = largo * k * (1 - .42 * u**1.4)
            o = np.array([x + espejo * k * (12 + 60 * u) * .55, y + k * 34 * u - k * 10 * j * .3])
            pluma(L, *o, l, ancho * k * (1 - .18 * u), g if espejo > 0 else 180 - g, mat[j % len(mat)] if isinstance(mat, (list, tuple)) else mat, tinta, comba=.10 * espejo, sombra=(1, 6, 5, .28))
    if hombro:
        q = curva(np.array([(-26, 26), (-20, -22), (26, -44), (64, -26), (66, 20), (30, 50)]) * k * [espejo, 1] + [x, y], True, 9)
        L.forma(q, mat[0] if isinstance(mat, (list, tuple)) else mat, tinta=tinta, sombra=(1, 5, 4, .3), filo=(5, .16, .14))


def penacho(L, eje, alto, mat, n=26, tinta=3.6, inclina=-10, mats=None):
    """Cresta de plumas esponjosas a lo largo de una línea."""
    e = densa(np.asarray(eje, float), cada=3)
    t = np.gradient(e, axis=0)
    for i in range(n):
        u = i / (n - 1)
        j = int(u * (len(e) - 1))
        g = np.degrees(np.arctan2(t[j, 1], t[j, 0])) - 90 + inclina
        h = alto * (.74 + .26 * np.sin(np.pi * u)) * (1 + .07 * np.sin(i * 2.4))
        pluma(L, *e[j], h, h * .40, g, (mats or (mat,))[i % len(mats or (mat,))], tinta, comba=.14, barbas=3)


def follaje(L, zonas, colores, n=260, largo=34, ancho=13, semilla=1, tinta=2.0, color_tinta='#23431c', cuelga=.25):
    """Copa de hojitas: ``zonas`` son óvalos ``(x, y, a, b)``; las de abajo van a la sombra y las de arriba a la luz."""
    r = np.random.default_rng(semilla)
    x0, x1 = min(z[0] - z[2] for z in zonas) - largo, max(z[0] + z[2] for z in zonas) + largo
    y0, y1 = min(z[1] - z[3] for z in zonas) - largo, max(z[1] + z[3] for z in zonas) + largo
    P = Pincel(L, x0, y0, x1 - x0, y1 - y0)
    area = np.array([a * b for _, _, a, b in zonas], float)
    lista = []
    for i in range(n):
        x, y, a, b = zonas[r.choice(len(zonas), p=area / area.sum())]
        g, q = r.uniform(0, 2 * np.pi), np.sqrt(r.uniform(0, 1))
        dx, dy = q * np.cos(g), q * np.sin(g)
        lista.append((q, x + a * dx, y + b * dy, np.degrees(np.arctan2(dy + cuelga, dx)) + r.uniform(-38, 38), np.clip(.5 - .42 * dy - .18 * dx + r.uniform(-.16, .16), 0, .999), r.uniform(.8, 1.2)))
    for q, x, y, g, luz, s in sorted(lista, key=lambda w: -w[0] + .6 * (1 - w[4])):
        l, w = largo * s, ancho * s
        h = gira(curva([(0, 0), (l * .35, -w * .55), (l * .75, -w * .36), (l, 0), (l * .75, w * .36), (l * .35, w * .55)], True, 4) + [x, y], g, (x, y))
        P.forma(h, colores[int(luz * len(colores))], tinta, color_tinta)
        P.raya(gira(np.array([(l * .12, 0), (l * .85, 0)]) + [x, y], g, (x, y)), color_tinta, tinta * .45, .55)
    return P.pon()
