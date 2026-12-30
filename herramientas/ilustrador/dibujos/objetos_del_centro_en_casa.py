"""Objetos grandes del Centro de Mitopía: móvil de semillas, alfombra mapa, teatrino, cama nido, farol, hamaca y puerta secreta."""
import numpy as np

import materiales  # noqa: F401 (registra telas, maderas y felpas)
from adornos import cadena, corazon
from lamina import TAU, Lamina, caja, curva, densa, elipse, gira, normales
from naturaleza import corteza, de_tabla, musgo, pasto
from objetos_del_centro import NEGRO, hojita
from objetos_del_centro_de_mesa import _margarita
from orfebre import Torno, estrella, perla, torneado, tubos


def bellota(L, x, y, k, giro=0, mat='nuez', capa='nogal', tinta=5.0, sombra=(3, 10, 9, .36)):
    """Bellota que cuelga de su rabito, en ``(x, y)``: capuchón de escamas y nuez con brillo."""
    f = lambda p: gira(np.asarray(p, float) * k, giro) + [x, y]
    z = L.forma(f(curva([(-62, 70), (-60, 130), (-34, 182), (0, 214), (34, 182), (60, 130), (62, 70)], True, 11, picos=(3, ))), mat, tinta=tinta, sombra=sombra, filo=(7 * k, .18, .16))
    for u in (-30, 0, 30):
        L.tinta(f(curva([(u, 84), (u, 130), (u * .5, 180)])), tinta * .5, de_tabla(mat, .14), dentro=z, opaco=.5, vivo=0, punta=(.1, .5))
    L.pon(L.mancha(f(elipse(-30, 124, 9, 24))), '#ffffff', .6, z)
    zc = L.forma(f(curva([(-76, 72), (-80, 42), (-54, 8), (0, -8), (54, 8), (80, 42), (76, 72), (36, 86), (0, 90), (-36, 86)], True, 10)), capa, tinta=tinta, sombra=(1, 6, 5, .35), filo=(6 * k, .18, .16))
    for i, yy in enumerate((66, 44, 24, 6)):
        a = (78, 76, 62, 40)[i]
        for j in range(-3, 4):
            xx = (j + .5 * (i % 2)) * 25
            if abs(xx) < a:
                L.tinta(f(curva([(xx - 13, yy - 14), (xx - 10, yy + 4), (xx, yy + 10), (xx + 10, yy + 4), (xx + 13, yy - 14)])), tinta * .55, de_tabla(capa, .04), dentro=zc, opaco=.75, vivo=0, punta=(.1, .1))
    L.cinta(f([(0, 0), (-2, -20), (3, -36)]), [18 * k, 14 * k, 16 * k], capa, tinta * .8, None)
    return z


def movil(px=1024):
    """Móvil de rama en aro con seis semillas aladas y una bellota al centro."""
    L = Lamina(1240, 1420, px, semilla=211, origen=(-20, -20))
    cx, cy, a, b = 600, 380, 440, 118
    aro = lambda de, h, n=80: elipse(cx, cy, a, b, 0, n, de=de, a=h)
    arriba = np.array([cx, 60.0])
    corteza(L, aro(176, 364), [36, 40, 36], 'cuero', 5.4, (0, 6, 5, .25), vetas=2, semilla=3)              # la mitad de atrás
    for g in (204, 336):
        L.tinta(np.array([arriba, aro(g, g + 1, 2)[0]]), 7, '#7a5a34', vivo=0, punta=None)
    def semilla(x, y, k, giro):
        """Dos alas de papel con sus venas y la semilla en medio, como hélice de arce."""
        L.tinta(np.array([(x, y - 34 * k), (x, y - 12 * k)]), 6, '#7a5a34', vivo=0, punta=None)
        for s in (-1, 1):
            f = lambda p: gira(np.asarray(p, float) * [s * k, k], giro) + [x, y]
            z = L.forma(f(curva([(4, 0), (40, -34), (110, -52), (168, -30), (172, 12), (120, 40), (50, 28)], True, 11)), 'tela-crema', tinta=4.6, sombra=(1, 8, 7, .3), filo=(5 * k, .16, .12))
            for q in ([(14, 0), (70, -28), (128, -34)], [(14, 2), (80, -10), (156, -12)], [(14, 6), (76, 10), (146, 14)], [(14, 8), (60, 20), (108, 28)]):
                L.tinta(f(curva(q)), 3, '#b08a50', dentro=z, vivo=0, opaco=.65, punta=(.02, .5))
        L.forma(gira(curva(np.array([(-30, 0), (-20, -26), (0, -32), (20, -26), (30, 0), (18, 34), (0, 46), (-18, 34)]) * k, True, 9), giro) + [x, y], 'pelo-crema', tinta=4.6, sombra=(1, 6, 5, .35), filo=(5, .2, .16))
        L.pon(L.mancha(elipse(x - 9 * k, y - 10 * k, 6 * k, 10 * k)), '#ffffff', .7)
    # las de atrás cuelgan del fondo del aro
    for g, largo, k, gg in ((214, 300, .66, -12), (326, 250, .66, 14)):
        x, y = aro(g, g + 1, 2)[0]
        L.tinta(np.array([(x, y), (x, y + largo)]), 5, '#7a5a34', vivo=0, punta=None)
        semilla(x, y + largo + 30, k, gg)
    # bellota al centro
    L.cinta(np.array([arriba, (cx, 700)]), [8, 8], 'cordel', 2.6, None)
    bellota(L, cx, 740, 1.22, 0, tinta=5.6)
    hojita(L, cx + 6, 706, 100, -28, tinta=4)
    hojita(L, cx - 6, 706, 84, 206, 'olivo', tinta=4)
    for g in (30, 150):
        L.tinta(np.array([arriba, aro(g, g + 1, 2)[0]]), 7, '#7a5a34', vivo=0, punta=None)
    corteza(L, aro(-6, 186), [36, 44, 48, 44, 36], 'cuero', 6, (2, 14, 12, .38), vetas=4, nudos=2, semilla=5)
    for g, largo, k, gg in ((166, 420, .90, 10), (122, 610, .96, -8), (60, 500, .96, 9), (14, 330, .90, -10)):
        x, y = aro(g, g + 1, 2)[0]
        L.forma(elipse(x, y, 17, 27), 'cordel', tinta=3.6, sombra=(0, 4, 3, .3))
        L.tinta(np.array([(x, y + 22), (x, y + largo)]), 6, '#7a5a34', vivo=0, punta=None)
        semilla(x, y + largo + 34, k, gg)
    for i, g in enumerate(np.linspace(-172, 176, 21)):                                                 # hojitas a lo largo de la rama
        x, y = aro(g, g + 1, 2)[0]
        frente = g > 0
        hojita(L, x, y - (14 if frente else 8), 74 if frente else 52, (-118 if i % 2 else -52) + (10 if i % 3 else -10), ('pasto', 'olivo')[i % 3 == 0], tinta=3.8 if frente else 3)
    for g in (42, 96, 148):
        x, y = aro(g, g + 1, 2)[0]
        perla(L, x, y - 8, 15, 'corazon', 3.8, (0, 5, 4, .3))
    L.forma(elipse(*arriba, 34, 34), 'oro-vivo', menos=[elipse(*arriba, 17, 17)], tinta=5, sombra=(1, 7, 6, .35), filo=(5, .22, .16))
    for x, y, s in ((cx - 250, 560, 18), (cx + 240, 620, 18), (cx + 90, 1180, 16)):
        L.destello(x, y, s, '#fff1b8')
    return L.encuadra()


def alfombra(px=1024):
    """Alfombra ovalada con el mapa bordado del Centro: el Gran Árbol en medio, el río y un botón en cada edificio."""
    L = Lamina(1560, 1120, px, semilla=212, origen=(-20, -20))
    cx, cy, a, b = 750, 530, 640, 420
    r = np.random.default_rng(5)
    for i in range(150):                                                                               # flecos
        g = i * TAU / 150
        p, v = np.array([cx + a * np.cos(g), cy + b * np.sin(g)]), np.array([np.cos(g) / a, np.sin(g) / b])
        v /= np.linalg.norm(v)
        n = np.array([-v[1], v[0]])
        l = r.uniform(56, 68)
        L.cinta(curva([p - v * 14, p + v * l * .55 + n * r.uniform(-6, 6), p + v * l + n * r.uniform(-9, 9)]), [15, 17, 9], 'pelo-crema', 3, (1, 7, 6, .22))
    z = L.forma(elipse(cx, cy, a, b, 0, 200), 'algodon-crema', vol='placa', tinta=6.4, sombra=(2, 14, 12, .3), filo=(12, .16, .14))
    for f, m, w in ((.945, 'pasto', 20), (.885, 'sol', 12)):                                               # cenefa de puntadas
        q = elipse(cx, cy, a * f, b * f, 0, 300)
        for p in range(0, 300, 4):
            c = q[[p, (p + 1) % 300, (p + 2) % 300, (p + 3) % 300]]
            L.cinta(np.array([c[0], c[2]]), [w, w], m, 2.4, (0, 3, 2, .22), dentro=z)
    isla = curva([(cx - 470, cy + 30), (cx - 430, cy - 120), (cx - 300, cy - 190), (cx - 170, cy - 270), (cx + 20, cy - 262), (cx + 180, cy - 296), (cx + 330, cy - 210), (cx + 440, cy - 110), (cx + 476, cy + 30), (cx + 400, cy + 150),
                  (cx + 270, cy + 210), (cx + 130, cy + 272), (cx - 60, cy + 250), (cx - 220, cy + 276), (cx - 360, cy + 190)], True, 11)
    zi = L.forma(isla, 'tela-verde', tinta=5.6, sombra=(1, 7, 6, .3), dentro=z, filo=(8, .16, .14))
    e = densa(isla, True, 26)                                                                           # pespunte de la orilla
    c0 = np.array([cx, cy])
    for p, q in zip(e[::2], np.roll(e, -1, 0)[::2]):
        L.tinta(np.array([c0 + (p - c0) * .955, c0 + (q - c0) * .955]), 5, '#fff8d8', dentro=zi, vivo=0, opaco=.95, punta=(.1, .1))
    puntada = lambda q, color, w=4.6, cada=22: [L.tinta(np.array([m, n]), w, color, dentro=zi, vivo=0, opaco=.95, punta=(.1, .1)) for d in [densa(curva(q, n=16), cada=cada)] for m, n in zip(d[:-1:2], d[1::2])]
    for q in ([(cx - 380, cy + 40), (cx - 250, cy + 20), (cx - 110, cy + 90)], [(cx + 100, cy + 110), (cx + 200, cy + 60), (cx + 360, cy + 50)], [(cx - 230, cy - 130), (cx - 130, cy - 90), (cx - 90, cy - 20)], [(cx + 110, cy - 60), (cx + 200, cy - 130), (cx + 300, cy - 140)], [(cx - 10, cy + 130), (cx - 60, cy + 190), (cx - 180, cy + 200)]):
        puntada(q, '#c98a3c', 7)
    rio = curva([(cx + 80, cy - 300), (cx + 60, cy - 200), (cx + 150, cy - 40), (cx + 120, cy + 60), (cx + 200, cy + 160), (cx + 180, cy + 290)], n=20)
    L.cinta(rio, [44, 46, 40, 46, 52, 66], 'tela-celeste', 4.6, (0, 4, 4, .25), dentro=zi)
    for d in (-9, 9):
        n = normales(densa(rio, cada=20))
        ee = densa(rio, cada=20) + n * d
        for p, q in zip(ee[(d > 0)::2][:-1], ee[1 + (d > 0)::2]):
            L.tinta(np.array([p, q]), 4, '#ffffff', dentro=zi, vivo=0, opaco=.9, punta=(.1, .1))
    # el Gran Árbol, de lana gorda
    T = lambda q: np.asarray(q, float) + [cx - 30, cy - 10]
    zt = L.forma(T(curva([(-34, -40), (34, -40), (36, 60), (74, 116), (28, 104), (0, 124), (-28, 104), (-74, 116), (-36, 60)], True, 9, picos=(3, 5, 7))), 'cuero', tinta=5, sombra=(1, 7, 6, .3), filo=(6, .18, .16))
    for x in (-16, 0, 16):
        L.tinta(T(curva([(x, -30), (x * 1.1, 40), (x * 1.8, 100)])), 3.6, de_tabla('cuero', .1), dentro=zt, vivo=0, opaco=.7, punta=(.1, .3))
    copa_ = [(-120, -60, 74), (118, -56, 74), (-70, -130, 84), (74, -132, 84), (0, -176, 80), (0, -84, 96)]
    for x, y, rr in copa_:
        o = T([(x, y)])[0]
        zz = L.forma(elipse(*o, rr, rr * .92), 'pasto', tinta=5, sombra=(1, 8, 7, .3), filo=(7, .16, .14))
        for j in range(3):                                                                               # vueltas de lana
            L.tinta(elipse(*o, rr * (.78 - .24 * j), rr * (.70 - .22 * j), de=30 + 60 * j, a=330 + 60 * j), 4.4, '#2f7a24', dentro=zz, vivo=0, opaco=.45, punta=(.1, .1))
    for x, y in ((-96, -96), (-20, -176), (60, -108), (110, -44), (-52, -56), (18, -92)):
        perla(L, *T([(x, y)])[0], 13, 'corazon', 3.4, (0, 4, 3, .3))
    # casitas bordadas, cada una con su botón
    for x, y, techo, boton in ((-382, -20, 'corazon', 'pluma-rosa'), (-250, -170, 'tela-morada', 'sol'), (300, -170, 'corazon', 'tela-celeste'), (380, 20, 'tela-morada', 'pluma-rosa'), (290, 130, 'corazon', 'sol'), (-230, 170, 'tela-celeste', 'pluma-rosa'), (40, 200, 'corazon', 'tela-celeste')):
        o = np.array([cx + x, cy + y])
        L.forma(o + np.array([(-38, 0), (38, 0), (38, 46), (-38, 46)], float), 'tela-crema', tinta=4.2, sombra=(1, 6, 5, .28), filo=(4, .16, .14))
        L.forma(o + curva([(-54, 4), (0, -52), (54, 4)], True, 6, picos=(0, 1, 2)), techo, tinta=4.4, sombra=(0, 5, 4, .28), filo=(5, .18, .14))
        c = o + [0, 24]
        L.forma(elipse(*c, 20, 20), boton, tinta=3.8, sombra=(0, 4, 3, .32), filo=(4, .24, .16))
        L.tinta(elipse(*c, 13, 13), 2.4, de_tabla(boton, .15), cerrada=True, vivo=0, opaco=.7)
        for dx, dy in ((-4.6, -4.6), (4.6, -4.6), (-4.6, 4.6), (4.6, 4.6)):
            L.pon(L.mancha(elipse(c[0] + dx, c[1] + dy, 2.6, 2.6)), NEGRO)
    for x, y in ((-330, 96), (-318, -96), (400, -66), (210, -220), (-120, 226), (230, 206), (-420, 50)):    # matitas
        L.cinta(np.array([(cx + x, cy + y + 22), (cx + x, cy + y)], float), [9, 8], 'cuero', 2.8, None)
        L.forma(elipse(cx + x, cy + y - 10, 22, 24), 'olivo', tinta=3.6, sombra=(1, 5, 4, .28))
    for g in (28, 152, 208, 332):                                                                         # estrellas en la cenefa crema
        estrella(L, cx + a * .81 * np.cos(np.radians(g)), cy + b * .81 * np.sin(np.radians(g)), 21, 'pluma-rosa', 3.4, sombra=(0, 4, 3, .28))
    return L.encuadra()


def _titere(L, x, y, k, mat, tipo):
    """Títere de guante asomado: cabeza, orejas y dos bracitos que saludan."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    m = dict(tinta=5, sombra=(2, 8, 7, .32), filo=(7 * k, .16, .13))
    claro = 'felpa-blanca'
    L.forma(f(curva([(-64, 60), (-50, 10), (50, 10), (64, 60), (74, 180), (-74, 180)], True, 9)), mat, **m)
    for s in (-1, 1):
        L.forma(f(curva([(s * 44, 44), (s * 92, 4), (s * 112, -30), (s * 134, -26), (s * 136, 4), (s * 108, 50), (s * 62, 92)], True, 10)), mat, **m)
        L.forma(f(elipse(s * 120, -14, 13, 13)), claro, tinta=2.6, sombra=None)
    for s in (-1, 1):
        if tipo == 'conejo':
            q, w = curva([(s * 20, -120), (s * 18, -210), (s * 44, -250), (s * 70, -206), (s * 58, -112)], True, 10), curva([(s * 32, -130), (s * 32, -200), (s * 44, -226), (s * 56, -198), (s * 48, -126)], True, 10)
        else:
            q, w = elipse(s * 66, -124, 34, 34), elipse(s * 66, -124, 18, 18)
        L.forma(f(q), mat, **m)
        L.forma(f(w), claro, tinta=2.8, sombra=None)
    L.forma(f(curva([(0, -148), (74, -128), (98, -58), (72, 8), (0, 30), (-72, 8), (-98, -58), (-74, -128)], True, 12)), mat, **m)
    L.forma(f(elipse(0, -18, 40, 28)), claro, tinta=3, sombra=None)
    for s in (-1, 1):
        L.pon(L.mancha(f(elipse(s * 40, -58, 13, 17))), NEGRO)
        L.pon(L.mancha(f(elipse(s * 40 - 4, -64, 5.4, 6.4))), '#ffffff')
        L.brillo(f(elipse(s * 66, -26, 14, 9)), 5 * k, '#ff5a7a', .8)
        L.tinta(f(curva([(0, -14), (s * 9, -4), (s * 20, -10)])), 4 * k, NEGRO, vivo=0, punta=(.1, .3))
    L.forma(f(curva([(-10, -30), (10, -30), (0, -18)], True, 7)), 'corazon', tinta=2.8, sombra=None)
    for s in (-1, 1):                                                                                     # corbatín
        L.forma(f(curva([(0, 40), (s * 34, 20), (s * 38, 62)], True, 8, picos=(0, ))), 'sol', tinta=3.6, sombra=(0, 4, 3, .3))
    perla(L, *f((0, 41)), 10 * k, 'corazon', 3)


def teatrino(px=1024):
    """Teatrino de madera con telón recogido, arco de estrellas y dos títeres de peluche asomados."""
    L = Lamina(1240, 1460, px, semilla=213, origen=(-20, -20))
    cx = 600
    madera = 'sol'
    m = dict(tinta=6, sombra=(4, 14, 12, .38), filo=(8, .18, .15))
    # patas y fondo
    for s in (-1, 1):
        L.forma(curva([(cx + s * 380 - 70, 1360), (cx + s * 380 - 40, 1310), (cx + s * 380 + 40, 1310), (cx + s * 380 + 70, 1360), (cx + s * 380 + 66, 1380), (cx + s * 380 - 66, 1380)], True, 8, picos=(1, 2)), 'cuero', **m)
    L.forma(caja(cx - 330, 330, 660, 560, 6), 'noche', vol='placa', tinta=4, sombra=None)
    L.brillo(elipse(cx, 620, 230, 190), 80, '#7a6af0', .6)
    for i, (x, y) in enumerate(((-230, 420), (-120, 500), (60, 430), (200, 470), (-10, 380), (250, 580), (-260, 590))):
        estrella(L, cx + x, y, (13, 9, 11)[i % 3], 'oro-vivo', 2.6, sombra=None)
    _titere(L, cx - 128, 700, 1.02, 'pluma-rosa', 'conejo')
    _titere(L, cx + 136, 716, 1.02, 'tela-verde', 'oso')
    # telón recogido a los lados
    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [cx, 0]
        q = curva([(340, 310), (110, 310), (150, 440), (250, 560), (316, 640), (340, 640)], True, 11, picos=(0, 1, 4, 5))
        z = L.forma(f(q), 'corazon', tinta=5.6, sombra=(s * -4, 14, 12, .42), filo=(7, .18, .14))
        for u in (.15, .34, .53, .72, .90):                                                               # pliegues
            L.tinta(f(curva([(110 + 230 * u, 316), (170 + 166 * u, 450), (318 + 14 * u, 632)])), 6, '#7a1024', dentro=z, vivo=0, opaco=.6, punta=(.05, .2))
            L.tinta(f(curva([(122 + 230 * u, 316), (181 + 160 * u, 450), (322 + 14 * u, 632)])), 4, '#ffb0b8', dentro=z, vivo=0, opaco=.5, punta=(.1, .4))
        q = curva([(300, 640), (344, 640), (346, 760), (344, 880), (258, 880), (286, 760)], True, 9, picos=(0, 1, 3, 4))
        z = L.forma(f(q), 'corazon', tinta=5.6, sombra=(s * -4, 10, 9, .4), filo=(7, .18, .14))
        for u in (0, .5):
            L.tinta(f(curva([(312 + 20 * u, 648), (302 + 26 * u, 760), (280 + 40 * u, 876)])), 5, '#7a1024', dentro=z, vivo=0, opaco=.6, punta=(.05, .2))
        L.cinta(f(curva([(276, 634), (316, 654), (350, 642)])), [26, 28, 26], 'oro-vivo', 4.6, (0, 7, 6, .38))
        for d in (-9, 0, 9):                                                                               # borla
            L.cinta(f(curva([(290 + d * .3, 660), (288 + d, 700), (288 + d * 1.6, 740)])), [8, 11, 7], 'oro-vivo', 2.8, None)
        perla(L, *f((290, 662)), 14, 'oro-vivo', 4)
    # guardamalleta
    n = 6
    for i in range(n):
        a, b = cx - 330 + 660 * i / n, cx - 330 + 660 * (i + 1) / n
        z = L.forma(curva([(a, 306), (b, 306), (b, 368), ((a + b) / 2, 420), (a, 368)], True, 9, picos=(0, 1, 2, 4)), 'corazon', tinta=5.4, sombra=(0, 10, 9, .4), filo=(6, .18, .14))
        L.tinta(curva([(a, 358), ((a + b) / 2, 408), (b, 358)]), 9, '#ffcf3f', dentro=z, vivo=0, punta=None)
    # postes
    for s in (-1, 1):
        x = cx + s * 380
        zp = L.forma(caja(x - 56, 292, 112, 1040, 14), madera, **m)
        for y in (420, 640, 1160):
            L.forma(np.array([(x, y - 44), (x + 26, y), (x, y + 44), (x - 26, y)], float), 'tela-celeste', tinta=3.8, sombra=(0, 4, 3, .3))
        for d in (-34, 34):
            L.tinta(np.array([(x + d, 320), (x + d, 1310)]), 3, de_tabla(madera, .18), dentro=zp, vivo=0, opaco=.6, punta=None)
    # mostrador y panel de abajo
    zb = L.forma(caja(cx - 330, 900, 660, 420, 8), madera, tinta=6, sombra=(0, 10, 9, .3), filo=(8, .18, .15))
    for i in range(1, 6):
        x = cx - 330 + 110 * i
        L.tinta(np.array([(x, 950), (x, 1318)]), 4.4, de_tabla(madera, .10), dentro=zb, vivo=0, opaco=.8, punta=None)
        L.tinta(np.array([(x + 5, 950), (x + 5, 1318)]), 3, '#fff6cc', dentro=zb, vivo=0, opaco=.7, punta=None)
    ro = elipse(cx, 1132, 150, 130)
    L.forma(ro, 'tela-celeste', tinta=5.4, sombra=(1, 9, 8, .35), filo=(8, .18, .15))
    L.tinta(elipse(cx, 1132, 126, 107), 5, '#ffffff', cerrada=True, vivo=0, opaco=.8)
    for s, mm, h in ((-1, 'crema', 0), (1, 'corazon', 1)):                                                  # las dos máscaras del teatro
        f = lambda p: gira(np.asarray(p, float), s * 12) + [cx + s * 46, 1130 + h * 8]
        L.forma(f(curva([(-54, -50), (0, -60), (54, -50), (52, 10), (0, 66), (-52, 10)], True, 11, picos=(0, 2))), mm, tinta=4.8, sombra=(2, 7, 6, .35), filo=(5, .18, .15))
        for d in (-1, 1):
            L.pon(L.mancha(f(curva([(d * 22 - 13, -14), (d * 22, -28), (d * 22 + 13, -14), (d * 22, -18)], True, 8) if s < 0 else elipse(d * 22, -18, 9, 12))), NEGRO)
        L.pon(L.mancha(f(curva([(-24, 14), (0, 22), (24, 14), (0, 42)], True, 9, picos=(0, 2)) if s < 0 else curva([(-20, 34), (0, 14), (20, 34), (0, 26)], True, 9, picos=(0, 2)))), NEGRO)
    L.forma(caja(cx - 456, 876, 912, 66, 18), 'cuero', **m)
    L.tinta(np.array([(cx - 430, 896), (cx + 430, 896)]), 4, de_tabla('cuero', .9), vivo=0, opaco=.7, punta=(.02, .02))
    # arco de estrellas
    arco_ = np.concatenate([curva([(cx - 470, 312), (cx - 450, 210), (cx - 270, 190), (cx - 150, 90), (cx, 50), (cx + 150, 90), (cx + 270, 190), (cx + 450, 210), (cx + 470, 312)], n=12)])
    za = L.forma(arco_, 'tela-celeste', tinta=6.4, sombra=(3, 14, 12, .4), filo=(10, .2, .15))
    c0 = np.array([cx, 230.0])
    L.tinta(c0 + (arco_ - c0) * [.94, .86], 5, '#ffffff', dentro=za, vivo=0, opaco=.75, punta=(.02, .02))
    estrella(L, cx, 186, 78, 'oro-vivo', 6)
    for s in (-1, 1):
        for x, y, rr in ((160, 214, 36), (270, 250, 27), (372, 262, 32)):
            estrella(L, cx + s * x, y, rr, 'oro-vivo', 4.4, giro=s * 10)
        perla(L, cx + s * 466, 214, 27, 'corazon', 5.4)
    L.cinta(np.array([(cx - 476, 310), (cx + 476, 310)], float), [36, 36], 'cuero', 5.6, (0, 9, 8, .38))
    r = np.random.default_rng(4)
    for i in range(12):                                                                                     # confeti de aplausos
        x, y = cx + r.uniform(-560, 560), r.uniform(20, 180)
        if abs(x - cx) > 230:
            L.forma(gira(caja(-10, -6, 20, 12, 3), r.uniform(0, 180)) + [x, y], ('corazon', 'sol', 'pasto', 'pluma-rosa')[i % 4], vol='placa', tinta=2.8, sombra=None)
    return L.encuadra()


def cama(px=1024):
    """Cama redonda de nido, tejida con ramitas y hojas; almohada de luna y manta de estrellas doblada."""
    L = Lamina(1480, 1080, px, semilla=214, origen=(-20, -20))
    cx, cy, a, b = 710, 560, 600, 250
    r = np.random.default_rng(6)
    L.sombra(L.mancha(elipse(cx, 930, 540, 60)), 0, 0, 20, .22)
    def varas(de, h, alto0, alto1, n, dentro=None):
        """Ramitas cruzadas que siguen el óvalo del nido."""
        for i in range(n):
            u = i / (n - 1)
            g = de + (h - de) * r.uniform(0, 1)
            w = r.uniform(26, 58)
            t = np.radians(np.linspace(g - w * .5, g + w * .5, 26))
            k = alto0 + (alto1 - alto0) * u + np.linspace(-1, 1, 26) * r.uniform(-34, 34)
            R = 1 + .05 * np.sin(np.pi * np.clip((k - alto0) / (alto1 - alto0 + 1), 0, 1))
            q = np.stack([cx + a * R * np.cos(t), cy + b * R * np.sin(t) + k], 1)
            L.cinta(q, [15, 22, 14], ('cuero', 'nuez', 'madera-clara', 'nogal')[i % 4], 3.4, (1, 6, 5, .32), dentro=dentro)
    # borde de atrás
    L.forma(elipse(cx, cy, a + 8, b + 8), 'nogal', tinta=6, sombra=None)
    varas(186, 354, -36, 6, 40)
    for g in np.linspace(192, 348, 15):
        x, y = cx + a * np.cos(np.radians(g)), cy + b * np.sin(np.radians(g)) - 26
        hojita(L, x, y, 92, -90 + (g - 270) * .7 + r.uniform(-16, 16), ('pasto', 'olivo')[int(g) % 2], tinta=4)
    # colchón
    zc = L.forma(elipse(cx, cy + 26, a - 78, b - 40), 'algodon-crema', tinta=5.6, sombra=None, filo=(10, .16, .12))
    for g in np.arange(0, 360, 24):                                                                        # capitoné
        t = np.radians(g)
        L.tinta(np.array([(cx + 150 * np.cos(t), cy + 26 + 62 * np.sin(t)), (cx + (a - 92) * np.cos(t), cy + 26 + (b - 52) * np.sin(t))]), 3.6, '#c8a878', dentro=zc, vivo=0, opaco=.5, punta=(.2, .1))
    # almohada de luna
    P = lambda p: gira(np.asarray(p, float), -16) + [cx - 214, cy - 76]
    luna = np.concatenate([elipse(0, 0, 190, 158, de=38, a=322, n=80), curva([(150, -97), (52, -58), (24, 0), (52, 58), (150, 97)], n=12)[1:-1]])
    zl = L.forma(P(luna), 'sol', tinta=6.4, sombra=(4, 18, 15, .4), filo=(12, .18, .14), redondo=16)
    e = densa(P(luna * .90), True, 20)
    for p, q in zip(e[::2], np.roll(e, -1, 0)[::2]):
        L.tinta(np.array([p, q]), 4, '#fffbe0', dentro=zl, vivo=0, opaco=.9, punta=(.1, .1))
    for x in (-128, -64):                                                                                   # duerme
        L.tinta(P(curva([(x - 22, -16), (x, -2), (x + 22, -16)])), 7, NEGRO, vivo=0, punta=(.15, .15))
    L.brillo(P(elipse(-148, 22, 20, 13)), 7, '#ff8a6a', .7)
    L.brillo(P(elipse(-40, 24, 20, 13)), 7, '#ff8a6a', .7)
    L.tinta(P(curva([(-108, 20), (-96, 30), (-84, 20)])), 5.6, NEGRO, vivo=0, punta=(.2, .2))
    # manta doblada, que cae sobre el borde
    manta = curva([(cx + 60, cy - 60), (cx + 270, cy - 120), (cx + 480, cy - 40), (cx + 560, cy + 110), (cx + 500, cy + 330), (cx + 300, cy + 372), (cx + 130, cy + 330), (cx + 110, cy + 120)], True, 12, picos=(4, 6))
    # borde de adelante
    frente = np.concatenate([elipse(cx, cy, a + 10, b + 10, de=0, a=180, n=90), elipse(cx, cy + 210, a - 70, b - 20, de=180, a=0, n=90)])
    zf = L.forma(frente, 'nogal', tinta=7, sombra=(4, 18, 15, .4), filo=(10, .16, .16))
    varas(6, 174, 24, 196, 96, zf)
    L.tinta(frente, 7, de_tabla('nogal', 0), cerrada=True, vivo=.4)
    varas(2, 178, -4, 22, 26)
    zm = L.forma(manta, 'tela-celeste', tinta=6.4, sombra=(4, 18, 15, .42), filo=(12, .2, .15))
    for q in ([(cx + 250, cy - 104), (cx + 230, cy + 60), (cx + 250, cy + 340)], [(cx + 420, cy - 64), (cx + 420, cy + 90), (cx + 400, cy + 330)]):
        L.tinta(curva(q), 8, '#2f7fb8', dentro=zm, vivo=0, opaco=.4, punta=(.1, .3))
        L.tinta(curva(q) + [8, 0], 5, '#e8f8ff', dentro=zm, vivo=0, opaco=.5, punta=(.1, .4))
    for x, y, rr, g in ((160, 0, 26, 8), (330, -30, 28, -10), (480, 50, 25, 14), (190, 170, 27, -8), (340, 130, 30, 6), (470, 210, 25, -12), (230, 300, 23, 10), (380, 280, 25, 0)):
        t5, r5 = np.radians(np.arange(10) * 36 - 90 + g), np.where(np.arange(10) % 2, rr * .5, rr)
        L.forma(curva(np.stack([cx + x + r5 * np.cos(t5), cy + y + r5 * np.sin(t5)], 1), True, 5), 'algodon-crema', tinta=3.4, sombra=(0, 3, 2, .22), dentro=zm)
    dob = curva([(cx + 44, cy - 44), (cx + 270, cy - 132), (cx + 498, cy - 44)])                              # dobladillo de arriba
    L.cinta(dob + [0, 14], [44, 56, 44], 'algodon-crema', 5.4, (0, 10, 9, .35), filo=(6, .18, .13))
    orla = curva([(cx + 508, cy + 330), (cx + 300, cy + 380), (cx + 126, cy + 334)])
    for p in densa(orla, cada=24):
        L.cinta(np.array([p + [0, -8], p + [0, 30]]), [15, 11], 'algodon-crema', 3, (0, 4, 3, .25))
    # hojas y bayas metidas en el tejido
    for g in (18, 34, 74, 96, 114, 132, 150, 168):
        x, y = cx + (a + 6) * np.cos(np.radians(g)), cy + (b + 6) * np.sin(np.radians(g)) + 16
        if cx + 100 < x < cx + 520:
            continue
        for d in (-34, 26):
            hojita(L, x, y, 104, (200 if x < cx else -20) + d + (12 if g % 4 else -30), ('pasto', 'olivo')[d > 0], tinta=4.4)
        perla(L, x, y, 15, 'corazon', 4, (0, 5, 4, .3))
    for x, y, rr in ((cx - 60, 190, 22), (cx + 20, 120, 30), (cx + 116, 40, 40)):
        q = np.array([(-1, -.9), (.9, -.9), (-.8, .9), (1, .9)]) * rr + [x, y]
        L.tinta(q, rr * .52, '#4a7ac0', vivo=0, punta=None)
        L.tinta(q, rr * .28, '#eaf6ff', vivo=0, punta=None)
    return L.encuadra()


def farol(px=1024):
    """Farol de bronce en forma de bellota, con ventanas de hoja, una semilla de luz y su cadena de enredadera."""
    L = Lamina(1000, 1500, px, semilla=215, origen=(-60, -20))
    cx = 440
    L.brillo(elipse(cx, 900, 420, 420), 90, '#e6ffb8', .6)
    # cadena de enredadera
    L.forma(elipse(cx, 60, 44, 44), 'bronce', menos=[elipse(cx, 60, 23, 23)], tinta=5.6, sombra=(2, 8, 7, .35), filo=(6, .24, .18))
    tubos(L, cadena(np.array([(cx, 96), (cx, 446)], float), 0, largo=62, ancho=42, grueso=7.5), 'bronce', 3.6, (2, 8, 7, .35))
    t = np.linspace(0, 1, 120)
    for f0, frente in ((0, 0), (np.pi, 1)):
        q = np.stack([cx + 30 * np.sin(t * 15 + f0), 110 + 340 * t], 1)
        L.cinta(q, [11, 13, 11], 'olivo', 3.6, (1, 5, 4, .3))
        for i in range(4, 116, 11):
            s = 1 if np.sin(t[i] * 15 + f0) > 0 else -1
            hojita(L, *q[i], 62, (-34 if s > 0 else 214) + 8 * (i % 3), ('pasto', 'olivo')[i % 2], tinta=3.6)
    # nuez de vidrio con su armazón de bronce
    k = .20
    perfil = [(292, 720), (290, 860), (250, 1010), (164, 1150), (60, 1240), (26, 1270)]
    p = curva(perfil, n=20)
    T = Torno(cx, [tuple(v) for v in p], k)
    z = torneado(L, T, 'bronce', 7, (4, 20, 17, .4))
    L.brillo(elipse(cx, 900, 240, 220), 60, '#ffe9a0', .35)
    for g in (-62, 0, 62):                                                                                    # ventanas en hoja
        n = 26
        v = np.linspace(.10, .74, n)
        w = 27 * np.sin(np.pi * np.linspace(0, 1, n)**.8)**.8
        izq = np.array([T.punto(u, g - d) for u, d in zip(v, w)])
        der = np.array([T.punto(u, g + d) for u, d in zip(v, w)])
        hoja_ = np.concatenate([izq, der[::-1]])
        o = hoja_.mean(0)
        L.forma(o + (hoja_ - o) * [1.13, 1.07], 'oro-vivo', tinta=4.8, sombra=(1, 6, 5, .35), filo=(5, .24, .18), dentro=z)
        zv = L.mancha(hoja_)
        d = np.clip(np.hypot((zv.xy[0] - cx) / 250, (zv.xy[1] - 920) / 210), 0, 1)[..., None]
        L.pon(zv, np.array([1, .99, .82]) * (1 - d) + np.array([1, .72, .26]) * d, 1, z)
        if g == 0:                                                                                              # la semilla de luz
            L.brillo(elipse(cx, 930, 70, 82), 26, '#c8ff90', .9)
            L.forma(curva([(cx, 846), (cx + 44, 900), (cx + 48, 960), (cx, 1004), (cx - 48, 960), (cx - 44, 900)], True, 12, picos=(0, )), 'pasto', tinta=4.4, sombra=None, dentro=zv, filo=(6, .2, .1), sube=.14)
            L.pon(L.mancha(elipse(cx - 15, 910, 10, 20, 16)), '#ffffff', .9)
            hojita(L, cx, 852, 46, -58, tinta=3.2)
            hojita(L, cx, 852, 40, -128, 'olivo', tinta=3.2)
        nervio = np.array([T.punto(u, g) for u in v])
        if g:
            L.tinta(nervio, 5, '#7a4a1a', dentro=zv, vivo=0, opaco=.85, punta=(.02, .1))
            for i in (6, 11, 16):
                for s in (-1, 1):
                    L.tinta(np.array([nervio[i], T.punto(v[i] - .09, g + s * w[i] * .9)]), 3.6, '#7a4a1a', dentro=zv, vivo=0, opaco=.8, punta=(.02, .2))
        L.tinta(hoja_, 4.4, '#5a3010', cerrada=True, vivo=.2, dentro=z)
    for g in (-31, 31, -88, 88):                                                                               # remaches de las costillas
        for u in (.12, .34, .56, .76):
            perla(L, *T.punto(u, g), 7.5, 'oro-vivo', 2.6, None)
    perla(L, cx, 1282, 30, 'oro-vivo', 5.4)
    perla(L, cx, 1326, 17, 'pasto', 4)
    # capuchón de escamas
    capa = curva([(18, 440), (60, 462), (170, 500), (290, 590), (344, 690), (340, 724), (306, 742)], n=16)
    C = Torno(cx, [tuple(v) for v in capa], k)
    zc = torneado(L, C, 'bronce', 7, (3, 16, 14, .42))
    for i, u in enumerate(np.linspace(.18, .88, 6)):
        m = 6 + i
        for j in range(m + 1):
            g0 = -90 + (j - .5 + .5 * (i % 2)) * 180 / m
            q = np.array([C.punto(np.clip(u + d, 0, 1), np.clip(g0 + e * 180 / m, -90, 90)) for e, d in ((0, -.05), (.10, .05), (.5, .115), (.90, .05), (1, -.05))])
            L.tinta(curva(q), 5, de_tabla('bronce', .04), dentro=zc, vivo=0, opaco=.8, punta=(.1, .1))
            L.tinta(curva(q) + [0, 6], 3, de_tabla('bronce', .9), dentro=zc, vivo=0, opaco=.5, punta=(.2, .2))
    aro_ = np.array([C.punto(.97, g) for g in np.linspace(-92, 92, 90)])
    L.cinta(aro_, [26, 34, 36, 34, 26], 'oro-vivo', 5.4, (0, 10, 9, .4), filo=(5, .24, .16))
    L.cinta(np.array([(cx, 412), (cx, 456)], float), [40, 54], 'bronce', 5.6, (1, 7, 6, .35))
    hojita(L, cx + 14, 446, 120, -22, tinta=4.4)
    hojita(L, cx - 14, 446, 120, 202, 'olivo', tinta=4.4)
    for x, y, s in ((cx - 330, 900, 22), (cx + 330, 830, 24), (cx + 250, 1180, 18), (cx - 250, 1200, 16)):
        L.destello(x, y, s, '#f4ffd0')
    return L.encuadra()


def _pajarito(L, x, y, k, espejo=1):
    f = lambda p: np.asarray(p, float) * [espejo * k, k] + [x, y]
    m = dict(tinta=4.6, sombra=(1, 7, 6, .32), filo=(6 * k, .16, .13))
    for q in ([(-60, -30), (-128, -6), (-150, 22), (-96, 18)], [(-60, -20), (-120, 20), (-128, 48), (-80, 30)]):
        L.forma(f(curva(q, True, 9)), 'tela-celeste', **m)
    for d in (-12, 14):
        L.cinta(f([(d, 34), (d + 4, 60)]), [8 * k, 8 * k], 'zanahoria', 3, None)
    L.forma(f(curva([(-74, -26), (-40, -66), (10, -112), (64, -108), (86, -66), (66, -10), (26, 38), (-30, 38), (-68, 10)], True, 12)), 'tela-celeste', **m)
    L.forma(f(curva([(34, -20), (62, -30), (54, 0), (22, 32), (-12, 34), (6, 4)], True, 10)), 'felpa-blanca', tinta=0, sombra=None)
    L.forma(f(curva([(-54, -28), (0, -40), (22, -14), (-10, 14), (-60, 12), (-88, 2)], True, 10, picos=(5, ))), 'tela-marina', tinta=4.2, sombra=(0, 5, 4, .3), filo=(5 * k, .16, .13))
    L.forma(f(curva([(82, -78), (118, -66), (82, -54)], True, 8, picos=(1, ))), 'sol', tinta=4, sombra=None)
    L.pon(L.mancha(f(elipse(52, -78, 10, 13))), NEGRO)
    L.pon(L.mancha(f(elipse(49, -83, 4, 5))), '#ffffff')
    L.brillo(f(elipse(62, -54, 11, 7)), 4 * k, '#ff6b8a', .8)
    for g in (-30, 0, 30):
        L.cinta(f(gira(np.array([(20, -110), (14, -140)], float), g, (20, -108))), [9 * k, 5 * k], 'tela-celeste', 2.8, None)


def hamaca(px=1024):
    """Hamaca tejida entre dos ramas en flor, con cojín de hoja y un pajarito posado."""
    L = Lamina(1880, 1200, px, semilla=216, origen=(-110, -40))
    cx = 830
    ramas = {-1: curva([(20, 60), (120, 150), (190, 250), (330, 300), (440, 280)]), 1: curva([(1650, 60), (1550, 150), (1470, 250), (1330, 300), (1220, 280)])}
    P = lambda u, v: np.array([400 + 860 * u, 470 + 4 * u * (1 - u) * (110 + 310 * np.sin(np.pi * .5 * v)) + 30 * v])   # u de lado a lado, v del canto de atrás (0) al de adelante (1)
    for s, n0 in ((-1, np.array([250, 296.0])), (1, np.array([1410, 296.0]))):                                 # cuerdas que se abren en abanico
        u = 0 if s < 0 else 1
        for v in np.linspace(0, 1, 9):
            L.cinta(curva([n0, (n0 + P(u, v)) / 2 + [0, 10], P(u, v)]), [9, 8], 'cordel', 2.8, None)
    at, ad = (np.array([P(u, v) for u in np.linspace(v, 1 - v, 70)]) for v in (0, 1))
    z = L.forma(np.concatenate([at, ad]), 'pluma-rosa', tinta=6, sombra=(4, 22, 18, .36), filo=(10, .18, .14))
    for i, u in enumerate(np.linspace(0, 1, 31)):                                                                # franjas y malla
        q = np.array([P(u, v) for v in np.linspace(0, 1, 24)])
        if i % 5 == 2:
            L.tinta(q, 19, '#fff6e6', dentro=z, vivo=0, opaco=.95, punta=None)
        L.tinta(q, 3.2, '#c0508a', dentro=z, vivo=0, opaco=.55, punta=None)
    for v in np.linspace(.08, .94, 12):
        q = np.array([P(u, v) + [0, 3 * np.sin(u * 180)] for u in np.linspace(0, 1, 120)])
        L.tinta(q, 3, '#c0508a', dentro=z, vivo=0, opaco=.5, punta=None)
        L.tinta(q + [0, 4], 2.4, '#ffffff', dentro=z, vivo=0, opaco=.5, punta=None)
    L.cinta(at, [20, 24, 20], 'pluma-rosa', 4.6, (0, 9, 8, .3), filo=(5, .2, .14))
    # cojín de hoja, hundido en la tela
    C = lambda p: gira(np.asarray(p, float), -9) + [cx + 70, 742]
    hojaq = curva([(-250, 26), (-170, -78), (-20, -112), (140, -78), (246, 0), (140, 78), (-20, 104), (-170, 88)], True, 13, picos=(0, 4))
    zc = L.forma(C(hojaq), 'pasto', tinta=6.4, sombra=(4, 18, 15, .42), filo=(12, .18, .15))
    L.tinta(C(curva([(-236, 22), (0, -6), (232, 0)])), 7, '#2f7a24', dentro=zc, vivo=0, opaco=.75, punta=(.02, .2))
    for x in (-150, -70, 10, 90, 160):
        for s in (-1, 1):
            L.tinta(C(curva([(x, 4), (x + 34, s * 34), (x + 80, s * 74)])), 5, '#2f7a24', dentro=zc, vivo=0, opaco=.55, punta=(.02, .4))
    L.cinta(ad[::-1], [22, 28, 22], 'pluma-rosa', 5, (0, 10, 9, .38), filo=(5, .2, .14))
    # flecos con borlas en el canto de adelante
    for i, u in enumerate(np.linspace(.05, .95, 23)):
        p = P(u, 1) + [0, 8]
        L.cinta(np.array([p, p + [0, 34]]), [9, 8], 'algodon-crema', 2.8, None)
        for d in (-7, 0, 7):
            L.cinta(np.array([p + [d * .4, 34], p + [d, 66]]), [9, 7], ('algodon-crema', 'pluma-rosa')[i % 2], 2.6, None)
        perla(L, *(p + [0, 34]), 8.5, 'sol', 2.8, None)
    for s in (-1, 1):                                                                                             # travesaños
        u = 0 if s < 0 else 1
        L.cinta(np.array([P(u, 0) - [0, 26], P(u, 1) + [0, 26]]), [30, 30], 'cuero', 5.4, (2, 9, 8, .38), filo=(5, .2, .16))
        for v in (0, 1):
            perla(L, *(P(u, v) + [0, -30 if not v else 30]), 17, 'oro-vivo', 4.4)
    # ramas, flores y nudos
    for s, q in ramas.items():
        corteza(L, q, [104, 88, 74, 56, 30], 'cuero', 6.6, (3, 16, 14, .4), vetas=6, nudos=2, semilla=4 + s)
        for u, g, l in ((.12, -60, 110), (.26, 40, 100), (.30, -110, 120), (.5, -70, 120), (.62, 50, 90), (.74, -120, 110), (.86, -50, 110), (.99, 10, 120), (.99, -50, 100), (.99, 60, 90)):
            hojita(L, *q[int(u * (len(q) - 1))], l, g if s < 0 else 180 - g, ('pasto', 'olivo')[int(l) % 20 == 0], tinta=4.4)
        n0 = np.array([250, 262.0]) if s < 0 else np.array([1410, 262.0])
        for d in (-14, 4, 22):
            L.cinta(curva([n0 + [d - 4, -52], n0 + [d + 10, 0], n0 + [d - 2, 44]]), [17, 19, 17], 'cordel', 3.6, (1, 6, 5, .35))
        L.forma(elipse(*(n0 + [2, 42]), 27, 23), 'cordel', tinta=4.4, sombra=(1, 7, 6, .35))
        for u, rr, mm in ((.10, 44, 'pluma-rosa'), (.40, 52, 'pluma-rosa'), (.80, 46, 'corazon')):
            x, y = q[int(u * (len(q) - 1))]
            _margarita(L, x, y - 30, rr, mm, 'sol', 6, giro=10 * s + 20)
    _pajarito(L, 1330, 238, 1.10, -1)
    for x, y, g, mm in ((560, 330, 24, 'pasto'), (760, 250, -30, 'pluma-rosa'), (1010, 340, 60, 'pasto'), (900, 180, 10, 'pluma-rosa'), (300, 860, -20, 'pluma-rosa'), (1400, 880, 40, 'pasto')):
        if mm == 'pasto':
            hojita(L, x, y, 60, g, tinta=3.6)
        else:
            L.forma(gira(curva([(-26, 0), (0, -18), (28, -4), (6, 16)], True, 8, picos=(0, )), g) + [x, y], mm, tinta=3.4, sombra=None)
    return L.encuadra()


def puerta(px=1024):
    """Puerta redonda entre raíces; se entreabre y deja ver una escalera de luz."""
    L = Lamina(1560, 1560, px, semilla=217, origen=(-20, -20))
    cx, cy, R = 750, 760, 330
    r = np.random.default_rng(9)
    piso = 1330
    L.sombra(L.mancha(elipse(cx, piso + 40, 640, 60)), 0, 0, 20, .22)
    # tronco
    tronco = curva([(cx - 430, 120), (cx - 200, 60), (cx + 180, 66), (cx + 420, 130), (cx + 440, 420), (cx + 470, 800), (cx + 560, 1120), (cx + 690, 1330), (cx + 420, 1380), (cx + 150, 1390), (cx - 150, 1390), (cx - 420, 1380), (cx - 690, 1330), (cx - 560, 1120), (cx - 470, 800), (cx - 440, 420)], True, 13, picos=(7, 12))
    z = L.forma(tronco, 'cuero', tinta=8, sombra=(4, 20, 18, .4), filo=(16, .16, .18))
    for i in range(34):                                                                                            # corteza
        x = cx - 420 + 840 * (i + .5) / 34
        s = (x - cx) / 430
        y0, y1 = r.uniform(110, 420), r.uniform(780, 1340)
        t = np.linspace(0, 1, 40)
        q = np.stack([x + s * 130 * t**2.6 + 11 * np.sin(t * 9 + i * 1.7), y0 + (y1 - y0) * t], 1)
        L.tinta(q, r.uniform(5, 8), de_tabla('cuero', .05), dentro=z, vivo=0, opaco=.75, punta=(.2, .3))
        L.tinta(q + [6, 0], 3.4, de_tabla('cuero', .86), dentro=z, vivo=0, opaco=.45, punta=(.2, .3))
    tapa = elipse(cx, 106, 424, 74)
    zt = L.forma(tapa, 'madera-clara', vol=(0, -.1, 1), tinta=6.4, sombra=None)
    for u in (.86, .70, .54, .38, .22):
        L.tinta(elipse(cx + 10, 106, 424 * u, 74 * u), 4, '#a8763a', cerrada=True, dentro=zt, vivo=0, opaco=.75)
    # raíces por delante
    for s in (-1, 1):
        for q, w in (([(cx + s * 380, 900), (cx + s * 470, 1130), (cx + s * 610, 1290), (cx + s * 730, 1350)], [40, 110, 90, 34]), ([(cx + s * 360, 1010), (cx + s * 400, 1210), (cx + s * 470, 1350), (cx + s * 540, 1420)], [30, 104, 84, 30])):
            corteza(L, curva(q), w, 'cuero', 6.6, (3, 14, 12, .38), vetas=5, semilla=int(w[1]) + s, nace=.25)
    # hueco: la escalera de luz
    L.forma(elipse(cx, cy, R + 74, R + 74), 'nogal', tinta=7, sombra=(2, 14, 12, .4), filo=(12, .2, .18))
    for g in np.arange(0, 360, 20):                                                                               # dovelas del marco
        c, s = np.cos(np.radians(g)), np.sin(np.radians(g))
        L.tinta(np.array([(cx + (R + 6) * c, cy + (R + 6) * s), (cx + (R + 72) * c, cy + (R + 72) * s)]), 5, de_tabla('nogal', .04), vivo=0, opaco=.85, punta=None)
    zh = L.mancha(elipse(cx, cy, R, R))
    d = np.clip(np.hypot(zh.xy[0] - cx - 40, zh.xy[1] - cy + 90) / (R * 1.15), 0, 1)[..., None]
    L.pon(zh, np.array([1, .99, .86]) * (1 - d) + np.array([.98, .74, .30]) * d)
    for i in range(7):                                                                                              # escalones que suben hacia la luz
        u = i / 6
        w, y = 250 - 150 * u, cy + 300 - 330 * u**.86
        h = 46 - 22 * u
        x = cx + 40 * u
        c = '#f3c25a' if i % 2 else '#f7cf74'
        L.pon(L.mancha(np.array([(x - w, y), (x + w, y), (x + w, y + h), (x - w, y + h)])), c, 1, zh)
        L.pon(L.mancha(np.array([(x - w, y), (x + w, y), (x + w - 14, y - h * .36), (x - w + 14, y - h * .36)])), '#fff6cc', 1, zh)
        L.tinta(np.array([(x - w, y), (x + w, y)]), 4.4 - 2 * u, '#a8661a', dentro=zh, vivo=0, opaco=.75, punta=None)
    L.brillo(elipse(cx + 40, cy - 90, 130, 120), 46, '#ffffff', .95)
    for g in range(-60, 61, 20):
        a = np.radians(g - 90)
        p = np.array([cx + 40, cy - 90])
        L.pon(L.mancha(np.array([p, p + 400 * np.array([np.cos(a - .05), np.sin(a - .05)]), p + 400 * np.array([np.cos(a + .05), np.sin(a + .05)])])), '#ffffff', .30, zh)
    L.tinta(elipse(cx, cy, R, R), 7, '#4a2408', cerrada=True, vivo=.2)
    # hoja de la puerta, abierta hacia la izquierda: se ve angosta
    ap = .62
    f = lambda p: np.stack([cx - R + 8 + (np.asarray(p, float)[:, 0] + R) * ap, cy + np.asarray(p, float)[:, 1] * (1 + .05 * (np.asarray(p, float)[:, 0] + R) / R)], 1)
    disco = elipse(0, 0, R - 6, R - 6, 0, 120)
    L.forma(f(disco) + [22, 5], 'nogal', tinta=6, sombra=(14, 16, 16, .45))
    zp = L.forma(f(disco), 'cuero', tinta=6.6, sombra=None, filo=(10, .2, .16), vol='placa')
    for i, x in enumerate(np.linspace(-R, R, 8)[1:-1]):
        L.tinta(f([(x, -R), (x, 0), (x, R)]), 5.6, de_tabla('cuero', .05), dentro=zp, vivo=0, opaco=.85, punta=None)
        L.tinta(f([(x + 8, -R), (x + 8, 0), (x + 8, R)]), 3.4, de_tabla('cuero', .92), dentro=zp, vivo=0, opaco=.55, punta=None)
    for y in (-170, 170):                                                                                              # herrajes
        q = f(curva([(-R + 4, y), (-60, y), (110, y - 4), (150, y - 34)]))
        L.cinta(q, [36, 32, 24, 12], 'bronce', 5, (1, 7, 6, .38))
        L.cinta(f(curva([(100, y), (140, y + 10), (158, y + 34)])), [22, 18, 10], 'bronce', 4.6, None)
        for x in (-R + 40, -130, 0):
            perla(L, *f([(x, y)])[0], 9, 'oro-vivo', 3)
    # cerradura de hoja y aldaba
    o = f([(206, 10)])[0]
    L.forma(curva(np.array([(0, -92), (38, -40), (40, 24), (0, 84), (-40, 24), (-38, -40)]) + o, True, 11, picos=(0, 3)), 'oro-vivo', tinta=5.4, sombra=(2, 9, 8, .4), filo=(6, .24, .18))
    L.tinta(np.array([o + [0, -76], o + [0, -22]]), 4, de_tabla('oro-vivo', .1), vivo=0, opaco=.8, punta=(.3, .1))
    L.pon(L.mancha(elipse(o[0], o[1] + 2, 11, 11)), NEGRO)
    L.pon(L.mancha(np.array([o + [-5, 4], o + [5, 4], o + [9, 34], o + [-9, 34]])), NEGRO)
    corazon_ = f([(-60, 0)])[0]
    L.forma(corazon(0, 0, 40) * [.72, 1] + corazon_, 'sol', tinta=5, sombra=None)
    # escalones de musgo
    for i, (w, y) in enumerate(((250, 1130), (330, 1210), (410, 1296))):
        zq = L.forma(curva([(cx - w, y), (cx, y - 14), (cx + w, y), (cx + w + 14, y + 40), (cx + w, y + 86), (cx, y + 96), (cx - w, y + 86), (cx - w - 14, y + 40)], True, 9), 'piedra', tinta=6, sombra=(2, 12, 10, .4), filo=(8, .18, .16))
        for x in np.linspace(-w * .6, w * .6, 3):
            L.tinta(np.array([(cx + x + 20 * i, y + 30), (cx + x + 8 + 20 * i, y + 90)]), 4, de_tabla('piedra', .06), dentro=zq, vivo=0, opaco=.6, punta=(.2, .2))
        musgo(L, curva([(cx - w - 4, y + 10), (cx, y - 4), (cx + w + 4, y + 10)]), 3.4, .7, semilla=i + 2)
    # hongos faroles
    for x, y, k, mm in ((cx - 520, 1290, 1.15, 'corazon'), (cx + 520, 1284, 1.2, 'corazon'), (cx + 610, 1356, .74, 'pluma-rosa'), (cx - 612, 1360, .74, 'pluma-rosa')):
        L.brillo(elipse(x, y - 110 * k, 140 * k, 120 * k), 40 * k, '#fff0a0', .75)
        g = lambda p: np.asarray(p, float) * k + [x, y]
        zs = L.forma(g(curva([(-26, -96), (26, -96), (30, -20), (42, 40), (-42, 40), (-30, -20)], True, 9)), 'algodon-crema', tinta=5, sombra=(2, 9, 8, .35), filo=(6, .16, .14))
        L.pon(L.mancha(g(elipse(0, -96, 40, 30))), '#fff0a0', .9, zs)
        zg = L.forma(g(curva([(-110, -88), (-84, -160), (0, -196), (84, -160), (110, -88), (56, -72), (0, -68), (-56, -72)], True, 11)), mm, tinta=5.6, sombra=(1, 9, 8, .35), filo=(8, .2, .14))
        for a, b, rr in ((-58, -118, 15), (-14, -164, 14), (38, -130, 18), (4, -100, 10), (80, -100, 11)):
            L.pon(L.mancha(g(elipse(a, b, rr, rr * .86))), '#fff8e6', 1, zg)
    # musgo, hojas y pasto
    for q in ([(cx - 424, 150), (cx - 300, 168), (cx - 170, 178)], [(cx + 180, 178), (cx + 310, 168), (cx + 424, 152)], [(cx - 270, cy - 300), (cx - 120, cy - 392), (cx + 60, cy - 400), (cx + 200, cy - 356)]):
        musgo(L, curva(q), 3.6, .9, semilla=int(q[0][0]) % 17)
    for x, y, g in ((cx - 400, 130, -120), (cx - 370, 140, -70), (cx + 390, 140, -50), (cx + 360, 146, -110), (cx + 210, cy - 356, -30), (cx + 190, cy - 366, -76), (cx - 280, cy - 296, -140)):
        hojita(L, x, y, 104, g, ('pasto', 'olivo')[g % 20 == 0], tinta=4.4)
    for i, x in enumerate((cx - 690, cx - 450, cx + 440, cx + 700, cx - 440, cx + 380)):
        pasto(L, x, 1410 - (i % 2) * 20, 62, 7, 44, 9, tinta=3, semilla=i)
    for x, y, s in ((cx + 60, cy + 40, 24), (cx + 220, cy - 180, 22), (cx + 250, cy + 130, 18), (cx + 420, cy + 260, 20), (cx - 470, 980, 18), (cx + 150, 1090, 16)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()
