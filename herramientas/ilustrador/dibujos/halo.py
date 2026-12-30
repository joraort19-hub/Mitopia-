"""Halo de cristal de mar: aro inclinado, con dos orillas parejas y dieciséis señas de mar inventadas que brillan desde adentro."""
import cv2
import numpy as np

from lamina import Lamina, curva, elipse, espiral
from personaje import cel, tinte

CENTRO, GIRO, ACHATA, CANTO = np.array([1200., 900.]), -27, .60, np.array([30., 78.])


def _plano(p):
    """De la vista de frente a la inclinada: así las señas quedan grabadas en el aro y no pegadas encima."""
    g = np.radians(GIRO)
    p = np.asarray(p, float) * [1, ACHATA]
    return p @ np.array([[np.cos(g), np.sin(g)], [-np.sin(g), np.cos(g)]]) + CENTRO


def _circulo(r):
    return _plano(elipse(0, 0, r, n=220))


SENAS = [  # trazos en un cuadro de -1 a 1, con la cabeza hacia afuera
    [[(-.9, .1), (-.45, -.45), (0, .1), (.45, -.45), (.9, .1)], [(-.9, .65), (-.45, .1), (0, .65), (.45, .1), (.9, .65)]],  # olas
    [espiral(0, 0, .85, .12, 200, 1.6)],  # caracol
    [[(0, -.9), (.62, .25), (.35, .8), (-.35, .8), (-.62, .25), (0, -.9)], [(-.2, .42), (.05, .55)]],  # gota
    [[(0, .9), (0, -.8)], [(0, .3), (-.6, -.15), (-.6, -.6)], [(0, 0), (.6, -.4), (.6, -.8)]],  # coral
    [[(-.95, 0), (-.2, -.55), (.55, 0), (-.2, .55), (-.95, 0)], [(.5, 0), (.95, -.5)], [(.5, 0), (.95, .5)]],  # pez
    [elipse(-.35, .35, .48, n=30), elipse(.5, -.1, .32, n=26), elipse(-.05, -.68, .2, n=20)],  # burbujas
    [[(-.8, .7), (-.75, -.2), (0, -.85), (.75, -.2), (.8, .7)], [(-.35, .7), (-.25, 0), (0, -.35), (.25, 0), (.35, .7)], [(-.8, .7), (.8, .7)]],  # concha
    [elipse(0, 0, .8, n=40, de=-60, a=200), elipse(.28, -.12, .55, n=34, de=-40, a=180)],  # luna
]


def halo(px=1600):
    fuera, dentro = 985, 640
    L = Lamina(2400, 1820, px, 2)
    cara, hueco = _circulo(fuera), _circulo(dentro)
    orilla = cv2.convexHull(np.float32(np.concatenate([cara, cara + CANTO])))[:, 0].astype(float)
    # canto de afuera
    canto = L.mancha(orilla)
    L.halo(canto, 46, '#59dfe8', .75)
    tinte(L, canto, '#2ba6bd', '#0e5877', (-.3, .95))
    L.tinta(cara + CANTO * .55, 12, '#5fdbe6', cerrada=True, dentro=canto, opaco=.55, vivo=0)
    L.tinta(orilla, 17, '#0b3f58', cerrada=True, vivo=.35)
    # pared de adentro, y el hueco se vacía después
    pared = L.mancha(hueco)
    L.pon(pared, '#134f73')
    tinte(L, pared, '#135379', '#2f97b6', (.2, .97))
    L.tinta(hueco + CANTO, 26, '#63d5e4', cerrada=True, dentro=pared, opaco=.8, vivo=0)
    vacio = L.mancha(hueco + CANTO * .98, margen=6)
    vacio.m = L.cruce(vacio, pared)
    v = L.c[vacio.y0:vacio.y0 + vacio.alto, vacio.x0:vacio.x0 + vacio.ancho]
    v *= (1 - vacio.m)[..., None]
    L.tinta(hueco + CANTO, 11, '#0b3f58', cerrada=True, dentro=pared, vivo=0)
    # cara grabada
    frente = L.mancha(cara, menos=(hueco,))
    tinte(L, frente, '#3cc6d3', '#1787a2', (.45, .9))
    for k in range(9):
        a = np.radians(k * 40 + 12)
        L.brillo(_plano(elipse(812 * np.cos(a), 812 * np.sin(a), 110, 74, np.degrees(a) + 90)), 34, '#67efe9' if k % 2 else '#136f8e', .32)
    franja = L.mancha(_circulo(918), menos=(_circulo(708),))
    L.pon(franja, '#0f6c89', .42)
    for r, g in ((950, 40), (676, 38)):
        L.tinta(_circulo(r), g, '#8ff5ee', cerrada=True, dentro=frente, vivo=0)
        L.tinta(_circulo(r) - [4, 7], g * .36, '#f2fffd', cerrada=True, dentro=frente, vivo=0, opaco=.9)
    for r in (918, 706):
        L.tinta(_circulo(r), 7, '#0f5f7c', cerrada=True, vivo=0, opaco=.8)
    for r in (fuera, dentro):
        L.tinta(_circulo(r), 15, '#0b4a64', cerrada=True, vivo=0)
    # señas
    for k in range(16):
        a = 2 * np.pi * k / 16 + .1
        e, m = np.array([np.sin(a), -np.cos(a)]), np.array([np.cos(a), np.sin(a)])
        for luz, grueso, color, opaco in ((True, 40, '#49e9ee', .55), (False, 15, '#f3ffff', 1)):
            for trazo in SENAS[k * 5 % 8]:
                t = np.array(trazo, float) * [80, 88]
                q = _plano(e * 812 + np.outer(t[:, 0], m) - np.outer(t[:, 1], e))
                q = curva(q) if len(q) < 12 else q
                if luz:
                    z = L.linea(q, grueso, punta=None)
                    z.m = cv2.GaussianBlur(z.m, (0, 0), 9 * L.e)
                    L.pon(z, color, opaco, dentro=frente)
                else:
                    L.tinta(q, grueso, color, dentro=frente, punta=(.12, .12), vivo=0)
    # reflejos del cristal y burbujas
    for a0, a1, r, g in ((196, 246, 966, 15), (20, 52, 966, 12), (212, 236, 690, 10)):
        L.tinta(_plano(elipse(0, 0, r, n=60, de=a0, a=a1)), g, '#ffffff', dentro=frente, opaco=.9, vivo=0)
    for x, y, r in ((238, 640, 26), (320, 520, 15), (2130, 1190, 30), (2050, 1310, 17), (420, 1660, 15), (1690, 1500, 20), (1010, 210, 14), (196, 1010, 14)):
        L.brillo(elipse(x, y, r * 1.6), 16, '#7ff3f2', .5)
        cel(L, elipse(x, y, r), '#d9fffc', '#58d6e2', '#1c7f9a', 7, (-r * .2, -r * .25, '#35b4cb', .7))
        L.brillo(elipse(x - r * .3, y - r * .35, r * .22), 2, '#ffffff', 1)
    return L.encuadra()
