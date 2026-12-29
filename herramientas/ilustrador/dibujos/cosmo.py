"""Cosmo en pose de duelo: flota de cabeza, tan tranquilo, y hace girar cuatro cartas de luz a su alrededor."""
import cv2
import numpy as np

from lamina import Lamina, caja, curva, elipse, gira
from personaje import cel, chispa, coloca

NOCHE = '#0d1440'
C = np.array([840., 850.])
RX, RY = 770, 815


def _orbita(a):
    a = np.radians(a)
    return C + np.stack([RX * np.cos(a), RY * np.sin(a)], -1)


def _estela(L, a, largo=64):
    """El rastro que deja cada carta: una cinta de luz que se adelgaza hacia atrás."""
    t = _orbita(np.linspace(a - largo, a, 60))
    for ancho, color, op in ((120, '#6fb8ff', .20), (74, '#7fe0ff', .34), (34, '#c9f6ff', .75), (11, '#ffffff', .95)):
        z = L.linea(t, ancho, punta=(1.0, 0), minimo=.02)
        z.m = cv2.GaussianBlur(z.m, (0, 0), max(ancho * .09, 1) * L.e)
        X, Y = z.xy
        avance = (np.degrees(np.arctan2((Y - C[1]) / RY, (X - C[0]) / RX)) - (a - largo)) % 360
        z.m *= np.clip(avance / largo, 0, 1)**1.4 * (avance < largo + 20)
        L.pon(z, color, op)


def _carta(L, a, ancho=226):
    """Carta de luz: marco claro, noche adentro y la estrella de su pecho."""
    p, giro, alto = _orbita(a), a - 90 + 74, ancho * 1.38
    f = lambda q: gira(np.asarray(q, float), giro) + p
    r = lambda w, h, e: f(caja(-w / 2, -h / 2, w, h, e))
    L.brillo(r(ancho * 1.12, alto * 1.08, 40), 34, '#7fe6ff', .85)
    cel(L, r(ancho, alto, 34), '#f4feff', '#a9e4ff', NOCHE, 13, cae=(6, 12, 9, .28))
    z = cel(L, r(ancho * .78, alto * .82, 22), '#5f86f5', '#8d5fe6', '#3a48b8', 6, rumbo=(.2, .98))
    for i, (x, y) in enumerate(((-.27, -.30), (.24, -.33), (-.24, .30), (.28, .27), (.02, -.36), (-.02, .36))):
        L.pon(L.mancha(f(elipse(x * ancho, y * alto, 5 - i % 3))), '#dff8ff', .95)
    L.brillo(f(elipse(0, 0, ancho * .25)), 16, '#ffe99a', .75)
    k = np.where(np.arange(10) % 2, .50, 1.0) * ancho * .275
    b = np.arange(10) * np.pi / 5
    cel(L, f(np.stack([k * np.sin(b), -k * np.cos(b)], 1)), '#fff4b8', '#ffcf5c', '#6a4310', 7, sombra=(-6, -7, '#f0a93e', 1.6, .8))
    L.tinta(f(caja(-ancho * .39, -alto * .41, ancho * .78, alto * .82, 22)), 4, '#ffffff', cerrada=True, vivo=0, opaco=.8)
    brillo = f(curva([(-ancho * .42, -alto * .20), (-ancho * .42, -alto * .43), (-ancho * .22, -alto * .455)], False))
    L.tinta(brillo, 9, '#ffffff', punta=(.4, .4))


def cosmo(T, px=1600):
    L = Lamina(2060, 2060, px, 2, origen=(-190, -180))
    T = T.sin([(1030, 1235), (1140, 1330), (1130, 1385), (1050, 1375), (1034, 1340)], [(280, 960), (430, 960), (430, 1080), (280, 1080)],
                                      [(1320, 500), (1470, 500), (1470, 660), (1320, 660)], [(1108, 1500), (1130, 1500), (1130, 1530), (1116, 1530)])
    vueltas = (6, 87, 186, 289)
    g = np.random.default_rng(9)
    for a in vueltas:
        _estela(L, a)
    for _ in range(90): # polvo de estrellas: más junto a la órbita
        x, y = _orbita(g.uniform(0, 360)) + g.normal(0, 60, 2)
        r = g.uniform(2, 7)
        L.brillo(elipse(x, y, r), r * 1.2, '#aeeaff', .7)
        L.pon(L.mancha(elipse(x, y, r * .7)), g.choice(['#ffffff', '#fff0a8', '#bff3ff']))
    # al revés, una boca cerrada parece triste: abierta de par en par se lee la alegría
    T.retoca([(680, 880), (840, 880), (840, 935), (760, 945), (680, 935)], '#5f9bdc', 5)
    coloca(L, T, (840, 850), giro=171, k=1.0, sombra=(8, 16, 14, .22))
    de = lambda q: gira(np.asarray(q, float) - C, 171) + C
    for x, y in ((622, 905), (930, 925)):
        z = L.mancha(de(elipse(x, y, 58, 34)), margen=40)
        z.m = cv2.GaussianBlur(z.m, (0, 0), 14 * L.e)
        L.pon(z, '#e58be0', .55)
    boca = de(curva([(686, 868), (760, 880), (838, 864), (826, 930), (768, 962), (706, 934)], True, 8, (0, 2)))
    z = cel(L, boca, '#3a1f6e', '#23124d', NOCHE, 13)
    L.pon(L.mancha(de(elipse(768, 958, 44, 30))), '#ff8fb0', dentro=z)
    L.tinta(boca, 13, NOCHE, cerrada=True, vivo=0)
    for a in vueltas:
        _carta(L, a)
    for a, d, r in ((60, 40, 46), (48, -90, 26), (160, 70, 54), (250, 20, 48), (262, -70, 24), (338, 60, 42), (350, -40, 26), (140, -120, 22), (330, -130, 24)):
        x, y = _orbita(a) + (_orbita(a) - C) / 780 * d
        chispa(L, x, y, r)
    return L.encuadra(.03)
