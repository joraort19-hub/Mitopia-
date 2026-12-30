"""Objetos del Centro de Mitopía para la repisa: pecera, cubeta, florero, cochinito, grimorio y bicicleta."""
import numpy as np

import materiales  # noqa: F401 (registra telas, maderas y plumas)
from adornos import corazon, monyo
from lamina import TAU, Lamina, caja, curva, elipse, gira
from naturaleza import de_tabla, piedra
from objetos_del_centro import NEGRO, hojita, resorte
from orfebre import Torno, estrella, perla, torneado, trenza
from plumas import alita
from vidrio import concha, esfera


def _pez(L, x, y, k):
    """Pez Sonrisa: redondo, naranja, con cachetes y aletas de velo."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    m = dict(sombra=(1, 6, 5, .3), filo=(6 * k, .16, .13))
    aleta = 'zanahoria'
    for q, venas in (([(88, 4), (150, -58), (214, -84), (206, -26), (178, 6), (208, 44), (206, 92), (146, 64)], ((120, 4, 196, -62), (120, 6, 176, 6), (120, 10, 194, 70))),
                     ([(-34, -78), (0, -136), (66, -132), (78, -84), (52, -58)], ((0, -80, 20, -118), (28, -78, 50, -116)))):
        z = L.forma(f(curva(q, True, 10)), aleta, tinta=5, **m)
        for a, b, c, d in venas:
            L.tinta(f([(a, b), (c, d)]), 3.2, de_tabla(aleta, .12), dentro=z, opaco=.6, vivo=0, punta=(.05, .5))
    z = L.forma(f(curva([(-128, 0), (-104, -66), (-30, -94), (50, -80), (108, -18), (110, 18), (54, 76), (-26, 90), (-102, 62)], True, 12)), 'zanahoria', tinta=5.6, **m)
    for u, w in ((10, 34), (70, 22)):                                                                  # franjas blancas
        L.forma(f(curva([(u - w * .5, -110), (u + w * .5, -110), (u + w * .9, 0), (u + w * .5, 110), (u - w * .5, 110), (u - w * .1, 0)], True, 9)), 'felpa-blanca', tinta=3.6, sombra=None, dentro=z)
    L.forma(f(curva([(24, 24), (78, 40), (92, 84), (48, 78), (10, 52)], True, 9)), aleta, tinta=4.4, **m)
    for s, a in ((-1, 0), (1, 0)):
        ex, ey = -72 + s * 25, -12 + a
        L.pon(L.mancha(f(elipse(ex, ey, 14, 19))), NEGRO)
        L.pon(L.mancha(f(elipse(ex - 4, ey - 7, 5.6, 6.6))), '#ffffff')
        L.pon(L.mancha(f(elipse(ex + 5, ey + 9, 3, 3.4))), '#ffffff', .9)
        L.brillo(f(elipse(-72 + s * 44, 16, 12, 8)), 4 * k, '#ff6b8a', .8)
    b = curva([(-90, 14), (-72, 20), (-54, 14), (-60, 34), (-72, 40), (-84, 34)], True, 8, picos=(0, 2))
    L.forma(f(b), 'corazon', tinta=3.2, sombra=None, color_tinta=NEGRO)


def pecera(px=1024):
    """Pecera redonda sobre un tronco, con piedritas de colores, algas y el Pez Sonrisa."""
    L = Lamina(1160, 1300, px, semilla=201, origen=(-20, -20))
    cx, cy, R = 560, 540, 410
    # tronco
    T = Torno(cx, [(300, 900), (316, 930), (322, 1080), (352, 1160)], .22)
    zt = torneado(L, T, 'cuero', 6.4, (5, 20, 16, .42))
    r = np.random.default_rng(7)
    for i, g in enumerate(np.linspace(-84, 84, 19)):                                                   # corteza
        v = np.linspace(r.uniform(.02, .3), r.uniform(.7, 1), 24)
        q = np.array([T.punto(u, g + 3 * np.sin(u * 9 + i)) for u in v])
        L.tinta(q, 5.4, de_tabla('cuero', .04), dentro=zt, opaco=.75, vivo=0, punta=(.2, .3))
        L.tinta(q + [4, 0], 2.8, de_tabla('cuero', .85), dentro=zt, opaco=.5, vivo=0, punta=(.2, .3))
    for g, h in ((-38, 1040), (46, 1090)):
        x, y = T.punto(T.en(h), g)
        for a in (30, 19, 9):
            L.tinta(elipse(x, y, a * .8, a), 3.6, de_tabla('cuero', .04), cerrada=True, dentro=zt, vivo=0, opaco=.8)
    zc = L.forma(elipse(cx, 900, 300, 66), 'madera-clara', vol=(0, 0, 1), tinta=5, sombra=None)
    for a in (.84, .66, .48):
        L.tinta(elipse(cx, 900, 300 * a, 66 * a), 3, '#a8763a', cerrada=True, dentro=zc, vivo=0, opaco=.7)
    for x, y, g in ((cx - 300, 1120, 200), (cx + 312, 1120, -20), (cx + 290, 1128, 20)):
        hojita(L, x, y, 92, g, tinta=4)
    L.sombra(L.mancha(elipse(cx, 900, 250, 50)), 0, 10, 12, .35)
    # vidrio y agua
    k, rb = .17, 250
    yb = cy - np.sqrt(R**2 - rb**2)
    boca = np.degrees(np.arcsin((cy - yb) / R))
    z = L.mancha(np.concatenate([elipse(cx, cy, R, R, 0, 120, de=-boca, a=180 + boca), elipse(cx, yb, rb, rb * k, de=180, a=360)[1:-1]]))
    L.pon(z, '#e6f8ff', .92)
    nivel = cy - 170
    a = np.degrees(np.arcsin(170 / R))
    medio = np.sqrt(R**2 - 170**2) - 20
    agua = np.concatenate([elipse(cx, cy, R - 20, R - 20, de=-a, a=180 + a), elipse(cx, nivel, medio, medio * .16, de=180, a=360)[1:-1]])
    za = L.mancha(agua)
    t = np.clip((za.xy[1] - nivel) / (R + 160), 0, 1)[..., None]
    L.pon(za, np.array([.66, .90, 1.0]) * (1 - t) + np.array([.24, .62, .90]) * t, 1, z)
    L.brillo(elipse(cx - 60, cy - 20, 200, 130), 60, '#e8fbff', .55)
    L.pon(L.mancha(elipse(cx, nivel, medio, medio * .16)), '#d8f6ff', .95, z)
    L.tinta(elipse(cx, nivel, medio, medio * .16), 4, '#4aa8d8', cerrada=True, dentro=z, vivo=0, opaco=.7)
    L.tinta(elipse(cx - 40, nivel + 4, medio * .6, medio * .08, de=20, a=160), 5, '#ffffff', dentro=z, vivo=0, opaco=.9, punta=(.3, .3))
    # algas
    for x, alto, gg, mat in ((cx - 236, 330, 1, 'pasto'), (cx - 180, 250, -1, 'olivo'), (cx + 226, 360, -1, 'pasto'), (cx + 284, 210, 1, 'olivo')):
        b = cy + 290 - abs(x - cx) * .22
        e = np.stack([x + gg * 20 * np.sin(np.linspace(0, 7, 40)), b - np.linspace(0, alto, 40)], 1)
        for i, u in enumerate(np.linspace(.12, .92, 7)):
            p = e[int(u * 39)]
            hojita(L, *p, 74 * (1 - u * .35), (-28 if i % 2 else -152), mat, .42)
        L.cinta(e, [13, 6], mat, 3.4, None)
        hojita(L, *e[-1], 60, -90 + gg * 12, mat, .42)
    _pez(L, cx + 6, cy + 20, 1.12)
    # piedritas
    lista = []
    for i in range(80):
        x, y = cx + r.uniform(-.92, .92) * R * .72, cy + r.uniform(.60, .93) * R
        if ((x - cx) / (R - 46))**2 + ((y - cy) / (R - 46))**2 < 1:
            lista.append((y, x, r.uniform(24, 36), i))
    for y, x, a, i in sorted(lista):
        piedra(L, x, y, a, ('pluma-rosa', 'tela-celeste', 'crema', 'amatista-clara', 'sol')[i % 5], 3.6, semilla=i, sombra=(1, 4, 3, .3), dentro=z)
    for x, y, a in ((cx - 170, cy - 30, 17), (cx - 196, cy - 86, 12), (cx - 160, cy - 124, 9), (cx + 250, cy - 90, 13), (cx + 224, cy - 130, 9)):   # burbujas
        L.pon(L.mancha(elipse(x, y, a, a)), '#ffffff', .45)
        L.tinta(elipse(x, y, a, a), 3, '#2f86b8', cerrada=True, vivo=0, opaco=.85)
        L.pon(L.mancha(elipse(x - a * .3, y - a * .35, a * .3, a * .24)), '#ffffff')
    esfera(L, z, cx, cy, R, boca)
    # boca
    L.pon(L.mancha(elipse(cx, yb, rb, rb * k)), '#d8f0fa', .95)
    L.pon(L.mancha(elipse(cx, yb + 8, rb - 26, (rb - 26) * k)), '#9ccfe8', .9)
    L.forma(elipse(cx, yb, rb + 20, (rb + 20) * k + 8), 'cristal', menos=[elipse(cx, yb + 2, rb - 16, (rb - 16) * k)], tinta=5.6, sombra=(1, 8, 7, .25))
    L.tinta(elipse(cx, yb + 3, rb + 2, rb * k + 2, de=200, a=300), 7, '#ffffff', vivo=0, opaco=.9, punta=(.3, .3))
    return L.encuadra()


def cubeta(px=1024):
    """Cubeta de playa llena de conchas, con una estrella de mar asomada y su palita."""
    L = Lamina(1240, 1240, px, semilla=202, origen=(-20, -20))
    cx, boca, base = 560, 560, 1090
    k = .20
    r0, r1 = 372, 270
    # asa caída hacia atrás
    L.cinta(curva([(cx - 372, boca - 10), (cx - 350, boca - 250), (cx - 190, boca - 400), (cx, boca - 436), (cx + 190, boca - 400), (cx + 350, boca - 250), (cx + 372, boca - 10)]), [26, 26], 'crema', 5.6, (4, 14, 12, .3))
    L.cinta(curva([(cx - 100, boca - 432), (cx, boca - 440), (cx + 100, boca - 432)]), [52, 60, 52], 'corazon', 5.6, (2, 9, 8, .35), filo=(6, .18, .15))
    # pala clavada entre las conchas
    P = lambda p: gira(np.asarray(p, float), 24) + [cx + 236, boca - 130]
    L.cinta(P([(0, 150), (0, -10), (0, -190)]), [40, 36, 40], 'sol', 5.6, (4, 12, 10, .35), filo=(6, .18, .15))
    L.forma(P(curva([(-70, -190), (70, -190), (86, -262), (50, -312), (-50, -312), (-86, -262)], True, 9)), 'sol', menos=[P(curva([(-38, -218), (38, -218), (48, -260), (28, -284), (-28, -284), (-48, -260)], True, 8))], tinta=5.6, sombra=(4, 12, 10, .35), filo=(6, .18, .15))
    # por dentro
    L.forma(elipse(cx, boca, r0, r0 * k), 'tela-celeste', vol=(0, -.3, .9), tinta=5, sombra=None, sube=-.25)
    # conchas del montón, de atrás hacia adelante
    for x, y, a, g, m in ((-250, -20, 104, -24, 'pluma-rosa'), (-80, -70, 118, -8, 'nacar'), (130, -50, 112, 14, 'pluma-rosa'), (262, 10, 98, 30, 'nacar'), (-300, 40, 92, -38, 'nacar'), (-170, 34, 116, -12, 'pluma-rosa'), (176, 50, 116, 16, 'pluma-rosa'), (10, 46, 122, 2, 'nacar'), (300, 62, 84, 34, 'pluma-rosa')):
        concha(L, cx + x, boca + y + 30, a, m, g, 60, 8, 4.4, (2, 8, 7, .38))
    for x, y, a in ((-228, 6, 24), (92, 20, 26), (236, 30, 20)):
        perla(L, cx + x, boca + y, a, 'crema', 4, (1, 6, 5, .35))
    # estrella de mar que saluda
    E = lambda p: gira(np.asarray(p, float), -10) + [cx - 86, boca - 150]
    t = np.linspace(0, TAU, 200, endpoint=False) - np.pi / 2
    R = 96 + 74 * np.maximum(np.cos((t + np.pi / 2) * 5), -.35) * 1.0
    cuerpo = np.stack([R * np.cos(t) * 1.10, R * np.sin(t) * 1.10], 1)
    ze = L.forma(E(cuerpo), 'zanahoria', tinta=6, sombra=(3, 12, 10, .4), filo=(9, .16, .14))
    for g in np.arange(5) * 72 - 90:
        v = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        for d in (92, 122, 150):
            L.pon(L.mancha(E(elipse(*(v * d), 7.5 - d * .02, 7.5 - d * .02))), '#ffe2b8', .95, ze)
    for s in (-1, 1):
        L.pon(L.mancha(E(elipse(s * 27, -14, 11, 15))), NEGRO)
        L.pon(L.mancha(E(elipse(s * 27 - 4, -20, 4.6, 5.4))), '#ffffff')
        L.brillo(E(elipse(s * 48, 10, 13, 9)), 5, '#ff5a7a', .8)
    L.forma(E(curva([(-18, 10), (0, 16), (18, 10), (12, 30), (0, 36), (-12, 30)], True, 8, picos=(0, 2))), 'corazon', tinta=3.4, sombra=None, color_tinta=NEGRO)
    for x, y, a, g, m in ((-206, 74, 98, -20, 'nacar'), (74, 84, 104, 8, 'pluma-rosa'), (232, 78, 88, 24, 'nacar'), (-62, 92, 90, -6, 'pluma-rosa')):
        concha(L, cx + x, boca + y + 26, a, m, g, 60, 8, 4.4, (2, 8, 7, .38))
    # cubeta
    T = Torno(cx, [(r0, boca), (r0 - 34, boca + 180), (r1 + 6, base - 40), (r1, base)], k)
    v = np.linspace(-90, 90, 90)
    frente = np.concatenate([np.array([T.punto(0, g) for g in v]), np.array([T.punto(1, g) for g in v[::-1]])])
    z = L.forma(frente, 'tela-celeste', tinta=6.8, sombra=(6, 22, 18, .42), filo=(10, .18, .15))
    for h0, h1, c in ((boca + 236, boca + 400, '#fff8ef'), ):                                          # franja con olas
        a = np.array([T.punto(T.en(h0), g) + [0, 14 * np.sin(np.radians(g * 8))] for g in np.linspace(-90, 90, 140)])
        b = np.array([T.punto(T.en(h1), g) + [0, 14 * np.sin(np.radians(g * 8))] for g in np.linspace(90, -90, 140)])
        L.forma(np.concatenate([a, b]), 'crema', tinta=0, sombra=None, dentro=z, vol='placa')
        for q in (a, b):
            L.tinta(q, 5, '#2f7fae', dentro=z, vivo=0, punta=None)
    for g, m in ((-52, 'corazon'), (0, 'sol'), (52, 'corazon')):
        x, y = T.punto(T.en(boca + 320), g)
        c = np.cos(np.radians(g))
        g5, r5 = np.radians(np.arange(10) * 36 - 90), np.where(np.arange(10) % 2, 28, 56)
        L.forma(curva(np.stack([x + r5 * np.cos(g5) * c, y + r5 * np.sin(g5)], 1), True, 5), m, tinta=4.4, sombra=(0, 4, 3, .3))
    L.tinta(np.array([T.punto(u, -62) for u in np.linspace(.05, .42, 20)]), 16, '#ffffff', dentro=z, vivo=0, opaco=.75, punta=(.2, .4))
    borde_ = np.array([T.punto(0, g) for g in np.linspace(-92, 92, 90)])
    L.cinta(borde_, [40, 44, 44, 44, 40], 'tela-celeste', 6.4, (0, 10, 8, .4), filo=(6, .22, .14))
    for s in (-1, 1):
        L.forma(elipse(cx + s * (r0 + 2), boca + 4, 30, 34), 'crema', tinta=5.4, sombra=(2, 8, 7, .35), filo=(5, .2, .15))
        perla(L, cx + s * (r0 + 2), boca + 2, 12, 'corazon', 3.4)
    concha(L, cx + 440, base + 26, 92, 'pluma-rosa', 24, 60, 8, 4.6, (3, 12, 10, .38))
    concha(L, cx + 350, base + 60, 70, 'nacar', -20, 60, 8, 4.2, (3, 10, 9, .38))
    L.destello(cx - 250, boca - 90, 24, '#ffffff')
    L.destello(cx + 210, boca + 20, 20, '#ffffff')
    return L.encuadra()


def _tulipan(L, x, y, k, giro=0, mat='corazon'):
    f = lambda p: gira(np.asarray(p, float) * k, giro) + [x, y]
    m = dict(tinta=4.4, sombra=(1, 6, 5, .32), filo=(5, .16, .13))
    for s in (-1, 1):
        L.forma(f(curva([(s * 6, 0), (s * 46, -26), (s * 62, -78), (s * 44, -130), (s * 14, -92), (0, -40)], True, 9, picos=(3, ))), mat, **m)
    L.forma(f(curva([(0, 4), (-38, -20), (-44, -74), (0, -138), (44, -74), (38, -20)], True, 10, picos=(3, ))), mat, **m)
    L.tinta(f(curva([(0, -12), (-3, -60), (0, -112)])), 3.4, de_tabla(mat, .14), opaco=.55, vivo=0, punta=(.2, .5))


def _margarita(L, x, y, r, mat='felpa-blanca', centro='sol', petalos=11, giro=0, aplasta=1.0):
    for i in range(petalos):
        g = giro + i * 360 / petalos
        q = gira(curva([(r * .18, 0), (r * .5, -r * .20), (r * .92, -r * .17), (r * 1.02, 0), (r * .92, r * .17), (r * .5, r * .20)], True, 8), g) * [1, aplasta] + [x, y]
        L.forma(q, mat, tinta=3.4, sombra=(1, 4, 3, .25), color_tinta='#8a7ab0' if mat == 'felpa-blanca' else None)
    z = L.forma(elipse(x, y, r * .32, r * .32 * aplasta), centro, tinta=3.6, sombra=(0, 4, 3, .3))
    for i in range(12):
        a = i * 2.4
        L.pon(L.mancha(elipse(x + r * .25 * np.sqrt(i / 12) * np.cos(a), y + r * .25 * np.sqrt(i / 12) * np.sin(a) * aplasta, r * .028, r * .028)), '#b8741a', .85, z)


def _campanilla(L, x, y, k, giro=0, mat='amatista-clara'):
    f = lambda p: gira(np.asarray(p, float) * k, giro) + [x, y]
    L.forma(f(curva([(-14, 0), (14, 0), (34, 40), (44, 92), (72, 124), (40, 122), (22, 142), (0, 122), (-22, 142), (-40, 122), (-72, 124), (-44, 92), (-34, 40)], True, 8, picos=(4, 6, 8, 10))), mat, tinta=4.4, sombra=(1, 6, 5, .32), filo=(5, .16, .13))
    for s in (-1, 0, 1):
        L.tinta(f(curva([(s * 6, 14), (s * 14, 60), (s * 24, 108)])), 3, de_tabla(mat, .16), opaco=.5, vivo=0, punta=(.2, .4))
    L.forma(f(curva([(-18, 4), (0, -14), (18, 4), (10, 22), (0, 12), (-10, 22)], True, 7)), 'pasto', tinta=3.2, sombra=None)


def florero(px=1024):
    """Regadera rosa de florero, de la que brotan tulipanes, margaritas y una campanilla."""
    L = Lamina(1420, 1440, px, semilla=203, origen=(-20, -20))
    cx, boca, base = 640, 800, 1280
    tallo = lambda q, w=17, m='pasto': L.cinta(curva(q), [w, w * .8], m, 3.8, (2, 7, 6, .3))
    # el asa, por detrás
    L.cinta(curva([(cx - 200, 900), (cx - 360, 850), (cx - 440, 960), (cx - 400, 1120), (cx - 250, 1190)]), [44, 44], 'pluma-rosa', 6, (4, 14, 12, .36), filo=(6, .2, .15))
    # ramo: primero los tallos
    flores = [((cx - 200, 400), -18, 't'), ((cx - 60, 250), -4, 't'), ((cx + 130, 320), 12, 't'), ((cx - 290, 580), -34, 'm'), ((cx + 40, 480), 4, 'm'), ((cx + 250, 560), 28, 'm'), ((cx - 120, 610), -8, 'm'), ((cx + 330, 390), 0, 'c')]
    for (x, y), g, t in flores:
        if t == 'c':
            tallo([(cx + 60, boca + 40), (cx + 170, 560), (cx + 230, 370), (cx + 290, 324), (cx + 330, 392)], 15)
        else:
            tallo([(cx + (x - cx) * .22, boca + 40), (cx + (x - cx) * .62, (y + boca) / 2), (x, y)], 17)
    for x, y, a, g in ((cx - 130, boca - 20, 250, -118), (cx + 130, boca - 20, 250, -58), (cx - 170, boca, 210, -158), (cx + 170, boca, 200, -18), (cx, boca - 30, 260, -84), (cx + 60, boca - 20, 200, -36), (cx - 60, boca - 20, 200, -140)):
        hojita(L, x, y, a, g, ('pasto', 'olivo')[int(a) % 4 // 2], .30, 4.2, .14)
    for (x, y), g, t in flores:
        if t == 't':
            _tulipan(L, x, y, 1.14, g, 'corazon' if x != cx - 60 else 'pluma-rosa')
        elif t == 'm':
            _margarita(L, x, y, 86, giro=g)
        else:
            _campanilla(L, x, y, 1.02, -6)
    # pico con su roseta
    pico = curva([(cx + 190, 1130), (cx + 330, 1080), (cx + 420, 930), (cx + 500, 820)])
    L.cinta(pico, [96, 70, 54, 48], 'pluma-rosa', 6.4, (4, 14, 12, .36), filo=(8, .2, .15))
    P = lambda p: gira(np.asarray(p, float), 38) + [cx + 512, 800]
    L.forma(P(np.array([(-30, 24), (30, 24), (78, -52), (-78, -52)], float)), 'pluma-rosa', tinta=6, sombra=(3, 10, 9, .36), filo=(6, .2, .15))
    zr = L.forma(P(elipse(0, -52, 82, 30)), 'sol', vol=(-.1, -.4, .9), tinta=5.4, sombra=None)
    for x, y in ((-48, 0), (-24, -9), (-24, 9), (0, 0), (24, -9), (24, 9), (48, 0), (0, -17), (0, 17)):
        L.pon(L.mancha(P(elipse(x, -52 + y, 6.4, 4))), '#8a5a10', 1, zr)
    # cuerpo de lata
    k = .19
    T = Torno(cx, [(214, boca), (208, boca + 40), (246, boca + 110), (268, boca + 260), (272, base - 60), (286, base - 26), (286, base)], k)
    v = np.linspace(-90, 90, 90)
    frente = np.concatenate([np.array([T.punto(0, g) for g in v]), np.array([T.punto(u, 90) for u in np.linspace(0, 1, 50)])[1:-1], np.array([T.punto(1, g) for g in v[::-1]]), np.array([T.punto(u, -90) for u in np.linspace(1, 0, 50)])[1:-1]])
    z = L.forma(frente, 'pluma-rosa', tinta=6.8, sombra=(6, 22, 18, .42), filo=(10, .20, .16))
    for h in (boca + 104, base - 56):
        q = np.array([T.punto(T.en(h), g) for g in v])
        L.tinta(q, 5, '#b8447e', dentro=z, vivo=0, opaco=.8, punta=(.02, .02))
        L.tinta(q + [0, 6], 3.4, '#ffe8f4', dentro=z, vivo=0, opaco=.9, punta=(.02, .02))
    for g in np.linspace(-72, 72, 7):                                                                # lunares y corazones
        for j, h in enumerate((boca + 180, boca + 300)):
            x, y = T.punto(T.en(h), g + 12 * j)
            c = np.cos(np.radians(g + 12 * j))
            if c < .2:
                continue
            q = corazon(0, 0, 21) if j else elipse(0, 0, 17, 17)
            L.pon(L.mancha(q * [c, 1] + [x, y]), '#fff8ef', .95, z)
    L.tinta(np.array([T.punto(u, -58) for u in np.linspace(.30, .78, 30)]), 18, '#ffffff', dentro=z, vivo=0, opaco=.7, punta=(.2, .4))
    L.cinta(np.array([T.punto(0, g) for g in np.linspace(-93, 93, 90)]), [34, 40, 40, 40, 34], 'pluma-rosa', 6, (0, 9, 8, .4), filo=(6, .22, .15))
    for g in np.linspace(-70, 70, 9):
        x, y = T.punto(0, g)
        perla(L, x, y + 2, 8, 'oro-vivo', 2.8, None)
    monyo(L, (cx - 424, 940), 1.02, 'amatista-clara', giro=-22, tinta=4.6)
    for x, y, g, m in ((cx - 420, 700, 20, 'corazon'), (cx + 440, 640, -40, 'pluma-rosa'), (cx + 400, 1240, 60, 'corazon')):   # pétalos sueltos
        L.forma(gira(curva([(-26, 0), (0, -18), (28, -4), (6, 16)], True, 8, picos=(0, )), g) + [x, y], m, tinta=3.6, sombra=(1, 5, 4, .25))
    return L.encuadra()


def cochinito(px=1024):
    """Cochinito de porcelana con alas y corona; una moneda entra por el lomo y otras esperan a sus pies."""
    L = Lamina(1340, 1240, px, semilla=204, origen=(-20, -20))
    cx, cy = 640, 650
    p, m = 'pluma-rosa', dict(tinta=6.4, sombra=(4, 16, 13, .38), filo=(10, .16, .14))
    L.sombra(L.mancha(elipse(cx, 1090, 420, 44)), 0, 0, 16, .22)
    # colita y ala de atrás
    t = np.linspace(0, 1, 60)
    cola = np.stack([cx + 380 + 96 * t + 34 * np.cos(t * TAU * 1.5), cy - 60 - 40 * t + 38 * np.sin(t * TAU * 1.5)], 1)
    L.cinta(cola, [30, 26, 20, 14], p, 5, (2, 8, 7, .3))
    alita(L, cx + 60, cy - 200, .86, 'pluma-blanca', desde=-96, hasta=-10, tinta=4.4, hombro=False)
    for x, d in ((-196, 0), (246, 0)):                                                               # patas del otro lado
        L.forma(curva([(cx + x - 58, 900), (cx + x + 58, 900), (cx + x + 52, 1040), (cx + x - 52, 1040)], True, 9, picos=(2, 3)), p, tinta=6, sombra=None, sube=-.16)
    cuerpo = curva([(cx - 330, cy + 10), (cx - 300, cy - 190), (cx - 130, cy - 300), (cx + 90, cy - 312), (cx + 300, cy - 220), (cx + 400, cy - 20), (cx + 366, cy + 190), (cx + 190, cy + 310), (cx - 60, cy + 328), (cx - 250, cy + 240)], True, 14)
    L.forma(cuerpo, p, **m)
    L.brillo(gira(elipse(cx + 60, cy - 226, 130, 36), 6, (cx + 60, cy - 226)), 12, '#ffffff', .75)
    for x in (-150, 210):                                                                             # patas de este lado con pezuña
        q = curva([(cx + x - 70, 880), (cx + x + 70, 880), (cx + x + 74, 1000), (cx + x + 66, 1084), (cx + x - 66, 1084), (cx + x - 74, 1000)], True, 10, picos=(3, 4))
        zp = L.forma(q, p, tinta=6, sombra=(2, 8, 7, .25), filo=(8, .16, .14))
        L.forma(curva([(cx + x - 90, 1040), (cx + x, 1052), (cx + x + 90, 1040), (cx + x + 90, 1110), (cx + x - 90, 1110)], True, 8), 'oro-vivo', tinta=4.4, sombra=None, dentro=zp)
        L.tinta(np.array([(cx + x, 1052), (cx + x, 1084)]), 4.4, de_tabla('oro-vivo', .06), vivo=0, punta=None)
        L.brillo(elipse(cx + x, 884, 80, 26), 12, de_tabla(p, .60), .8)
    # flor pintada en la panza
    _margarita(L, cx + 214, cy + 110, 66, 'pluma-celeste', 'sol', 8)
    for g in (150, 30):
        hojita(L, cx + 214 + 60 * np.cos(np.radians(g)), cy + 110 + 60 * np.sin(np.radians(g)), 74, g, 'pasto', tinta=3.6)
    # cara
    X, Y = cx - 190, cy - 20
    for s, g in ((-1, -30), (1, 26)):
        o = lambda q: gira(np.asarray(q, float), g) + [X + s * 126, Y - 180]
        L.forma(o(curva([(-66, 40), (-54, -40), (s * 26, -124), (60, -34), (62, 40)], True, 10, picos=(2, ))), p, tinta=6, sombra=(2, 8, 7, .32), filo=(7, .16, .13))
        L.forma(o(curva([(-36, 26), (-28, -26), (s * 16, -78), (34, -22), (36, 26)], True, 9, picos=(2, ))), 'corazon', tinta=3.6, sombra=None, sube=.12)
    cara = curva([(X - 214, Y + 10), (X - 176, Y - 130), (X - 60, Y - 198), (X + 80, Y - 194), (X + 190, Y - 116), (X + 212, Y + 26), (X + 150, Y + 150), (X, Y + 200), (X - 150, Y + 150)], True, 13)
    L.forma(cara, p, tinta=6.4, sombra=(5, 12, 12, .28), filo=(9, .18, .14))
    for s in (-1, 1):
        ex, ey = X - 6 + s * 94, Y - 34
        L.pon(L.mancha(elipse(ex, ey, 25, 33)), NEGRO)
        L.pon(L.mancha(elipse(ex, ey + 12, 17, 16)), '#a84a7a', .85)
        L.pon(L.mancha(elipse(ex - 8, ey - 13, 10, 12)), '#ffffff')
        L.pon(L.mancha(elipse(ex + 9, ey + 15, 5, 6)), '#ffffff', .95)
        for d in (0, 1):
            L.tinta(curva([(ex + s * (18 + d * 6), ey - 20 + d * 14), (ex + s * (32 + d * 6), ey - 30 + d * 12), (ex + s * (42 + d * 4), ey - 32 + d * 12)]), 5, NEGRO, vivo=0, punta=(.05, .6))
        L.brillo(elipse(X - 6 + s * 138, Y + 36, 34, 22), 10, '#ff5a94', .7)
    h = L.forma(elipse(X - 6, Y + 48, 84, 62), 'pluma-rosa', tinta=5.4, sombra=(1, 8, 7, .32), filo=(7, .2, .16), sube=.06)
    for s in (-1, 1):
        L.pon(L.mancha(elipse(X - 6 + s * 30, Y + 48, 13, 21)), '#a83c74', 1, h)
        L.pon(L.mancha(elipse(X - 6 + s * 30 + 2, Y + 54, 8, 13)), '#7a1e50', 1, h)
    L.brillo(elipse(X - 30, Y + 12, 28, 9), 5, '#ffffff', .8)
    L.tinta(curva([(X - 60, Y + 120), (X - 6, Y + 144), (X + 48, Y + 120)]), 6.4, NEGRO, vivo=0, punta=(.2, .2))
    # corona
    c = lambda q: gira(np.asarray(q, float), -8) + [X + 6, Y - 192]
    co = np.array([(-88, 10), (-100, -84), (-54, -42), (-34, -112), (0, -52), (34, -112), (54, -42), (100, -84), (88, 10)], float)
    q = np.concatenate([co, curva([(88, 10), (0, 32), (-88, 10)], n=12)[1:-1]])
    L.forma(c(q), 'oro-vivo', tinta=5.6, sombra=(2, 10, 9, .4), filo=(7, .22, .16), bisel=14)
    L.cinta(c(curva([(-90, 8), (0, 30), (90, 8)])), [22, 24, 22], 'oro-vivo', 4.4, (0, 5, 4, .35))
    for x, y, mm in ((-100, -88, 'corazon'), (-34, -116, 'tela-celeste'), (34, -116, 'corazon'), (100, -88, 'tela-celeste')):
        perla(L, *c((x, y)), 13, mm, 3.8)
    L.forma(c(corazon(0, -8, 17)), 'corazon', tinta=3.4, sombra=(0, 3, 3, .3))
    # ala de este lado, sobre el lomo
    alita(L, cx + 150, cy - 140, 1.04, 'pluma-blanca', desde=-74, hasta=26, tinta=4.8)
    # ranura con su moneda a medio entrar
    ran = curva([(cx - 30, cy - 296), (cx + 30, cy - 302), (cx + 90, cy - 296)])
    L.cinta(ran, [20, 24, 20], 'granate', 4, None)
    zm = L.mancha(np.array([(cx - 60, cy - 500), (cx + 120, cy - 500), (cx + 120, cy - 298), (cx - 60, cy - 298)]))
    mon = elipse(cx + 30, cy - 336, 62, 62)
    L.forma(mon, 'oro-vivo', tinta=5, sombra=None, dentro=zm, filo=(6, .22, .16), bisel=10)
    L.tinta(elipse(cx + 30, cy - 336, 46, 46), 3.4, de_tabla('oro-vivo', .1), cerrada=True, dentro=zm, vivo=0, opaco=.8)
    estrella(L, cx + 30, cy - 342, 25, 'oro-claro', 3, sombra=None)
    # monedas a sus pies
    for x, y, n in ((cx - 420, 1096, 3), (cx + 440, 1090, 5), (cx + 560, 1120, 2), (cx + 30, 1124, 1)):
        for i in range(n):
            T = Torno(x + (i % 2) * 6 - 3, [(76, y - 26 * i - 26), (78, y - 26 * i - 20), (78, y - 26 * i - 4), (76, y - 26 * i)], .32)
            torneado(L, T, 'oro-vivo', 4.4, (2, 6, 5, .35))
            for g in np.linspace(-80, 80, 15):
                a = T.punto(.2, g)
                L.tinta(np.array([a, a + [0, 15]]), 2.4, de_tabla('oro-vivo', .1), vivo=0, opaco=.6, punta=None)
        y0 = y - 26 * n
        L.forma(elipse(x + ((n - 1) % 2) * 6 - 3, y0, 76, 76 * .32), 'oro-vivo', vol=(0, -.1, 1), tinta=4, sombra=None, sube=.10)
        L.tinta(elipse(x + ((n - 1) % 2) * 6 - 3, y0, 56, 56 * .32), 3, de_tabla('oro-vivo', .12), cerrada=True, vivo=0, opaco=.8)
    for x, y, s in ((cx - 20, cy - 470, 22), (cx + 130, cy - 430, 18), (cx - 330, 300, 20)):
        L.destello(x, y, s, '#fff6c0')
    return L.encuadra()


def grimorio(px=1024):
    """Grimorio lila que flota abierto, con ojo de luna en la tapa, dibujos en sus páginas y separador de estrella."""
    L = Lamina(1480, 1180, px, semilla=205, origen=(-20, -20))
    cx = 720
    L.brillo(elipse(cx, 470, 520, 330), 80, '#c9a7ff', .55)
    pag = lambda s, u, v: np.array([cx + s * (18 + 520 * u), 720 - 92 * np.sin(np.pi * (.10 + .74 * u)) - (v - .5) * 400 - 40 * u])   # u hacia afuera, v de abajo a arriba
    # tapas abiertas en V, vistas por detrás de las hojas
    for s in (-1, 1):
        t = np.array([(cx, 960), (cx + s * 300, 880), (cx + s * 590, 830), (cx + s * 600, 810), (cx + s * 600, 380), (cx + s * 584, 356), (cx + s * 300, 430), (cx, 512)], float)
        L.forma(t, 'tela-morada', tinta=7, sombra=(6, 26, 22, .35), filo=(10, .2, .16))
        for y in (826, 380):                                                                          # esquineros
            v = 1 if y > 600 else -1
            L.forma(np.array([(cx + s * 604, y + v * 8), (cx + s * 520, y + v * 30), (cx + s * 604, y - v * 78)], float), 'oro-vivo', tinta=5, sombra=(1, 6, 5, .35), filo=(5, .22, .16))
            perla(L, cx + s * 580, y - v * 2, 9, 'corazon', 3)
    L.cinta(np.array([(cx, 506), (cx, 970)], float), [56, 56], 'tela-morada', 6.4, None)
    # canto de las hojas y hojas
    for s in (-1, 1):
        for j in range(5, -1, -1):
            q = np.array([pag(s, u, 0) + [s * j * 5, 26 + j * 7] for u in np.linspace(0, 1, 40)])
            w = np.array([pag(s, u, 1) + [s * j * 5, 26 + j * 7] for u in np.linspace(1, 0, 40)])
            L.forma(np.concatenate([q, w]), 'crema', vol='placa', tinta=3.4 if j else 5, sombra=(0, 6, 5, .2) if j == 5 else None)
        L.brillo(np.array([pag(s, u, v) + [0, 26] for u, v in ((.0, .04), (.10, .04), (.10, .96), (.0, .96))]), 16, '#b08ab0', .55)
        L.brillo(np.array([pag(s, u, v) + [0, 26] for u, v in ((.36, .1), (.6, .1), (.6, .9), (.36, .9))]), 30, '#ffffff', .6)
    H = lambda s, u, v: pag(s, u, v) + [0, 26]
    # página izquierda: el Gran Árbol y renglones
    a = lambda q: np.array([H(-1, .52 - x, y) for x, y in q])
    L.cinta(a([(0, .30), (.01, .42), (0, .55)]), [30, 22, 26], 'cuero', 4, None)
    for x, y, r in ((-.13, .64, 52), (.13, .64, 52), (0, .74, 66), (-.07, .60, 44), (.08, .60, 44)):
        L.forma(elipse(*a([(x, y)])[0], r, r * .86), 'pasto', tinta=4, sombra=(1, 5, 4, .25))
    for x, y in ((-.12, .66), (.05, .78), (.13, .62), (-.02, .64)):
        perla(L, *a([(x, y)])[0], 9, 'corazon', 2.6, None)
    for y, d in ((.20, .0), (.13, .12), (.90, .22)):
        q = np.array([H(-1, u, y) for u in np.linspace(.20 + d * .3, .86 - d, 40)])
        q = q + np.stack([np.zeros(40), 4 * np.sin(np.arange(40) * 1.5)], 1)
        L.tinta(q, 5, '#7a5a9a', vivo=0, opaco=.8, punta=(.02, .02))
    # página derecha: frasco, luna y renglones
    b = lambda x, y: H(1, x, y)
    c = b(.34, .56)
    L.forma(curva(np.array([(-16, -74), (16, -74), (16, -34), (52, 20), (40, 58), (-40, 58), (-52, 20), (-16, -34)]) + c, True, 7, picos=(0, 1)), 'tela-celeste', tinta=4.6, sombra=(1, 5, 4, .25))
    L.pon(L.mancha(curva(np.array([(-44, 10), (0, 18), (44, 10), (38, 52), (-38, 52)]) + c, True, 8)), '#ff8fc6')
    L.forma(caja(c[0] - 20, c[1] - 92, 40, 22, 7), 'cuero', tinta=4, sombra=None)
    c = b(.72, .66)
    l = np.concatenate([elipse(*c, 58, 58, de=60, a=300), curva([c + [29, -50], c + [-12, 0], c + [29, 50]], n=16)[1:-1]])
    L.forma(l, 'sol', tinta=4.6, sombra=(1, 5, 4, .25))
    estrella(L, c[0] + 44, c[1] - 8, 20, 'oro-vivo', 3.2, sombra=None)
    for y, d, u0 in ((.24, .0, .14), (.16, .1, .14), (.08, .28, .14), (.92, .3, .2)):
        q = np.array([H(1, u, y) for u in np.linspace(u0, .88 - d, 40)]) + np.stack([np.zeros(40), 4 * np.sin(np.arange(40) * 1.4)], 1)
        L.tinta(q, 5, '#7a5a9a', vivo=0, opaco=.8, punta=(.02, .02))
    # separador de estrella
    L.cinta(curva([(cx + 6, 540), (cx + 14, 760), (cx - 6, 930), (cx + 20, 1040)]), [30, 30, 30, 26], 'pluma-rosa', 4.8, (3, 9, 8, .35), filo=(4, .18, .14))
    estrella(L, cx + 22, 1066, 46, 'oro-vivo', 5)
    # ojo de luna: medallón que cierra el lomo
    m = (cx, 470)
    L.forma(elipse(*m, 92, 92), 'oro-vivo', tinta=6, sombra=(2, 12, 10, .4), filo=(8, .22, .16))
    zo = L.forma(elipse(*m, 72, 72), 'teja-morada', tinta=4.4, sombra=None)
    ojo = curva([(cx - 58, 470), (cx, 428), (cx + 58, 470), (cx, 512)], True, 12, picos=(0, 2))
    zq = L.forma(ojo, 'crema', tinta=4.6, sombra=None, dentro=zo)
    L.forma(elipse(cx, 470, 33, 33), 'sol', tinta=4, sombra=None, dentro=zq)
    L.pon(L.mancha(elipse(cx + 9, 466, 23, 23)), '#4a2c86', 1, zq)
    L.pon(L.mancha(elipse(cx - 12, 458, 8, 9)), '#ffffff', 1, zq)
    # signos de luz que salen de las hojas
    for i, (x, y, k) in enumerate(((cx - 380, 250, 1), (cx - 200, 150, 1.2), (cx + 30, 210, 1), (cx + 230, 120, 1.15), (cx + 400, 240, 1))):
        c = np.array([x, y], float)
        L.brillo(elipse(x, y, 60 * k, 60 * k), 18, '#e2c8ff', .75)
        trazos = ([(-20, 24), (0, -28), (20, 24)], [(-26, 0), (0, -26), (26, 0), (0, 26), (-26, 0)], [(0, -30), (0, 30)], [(-22, -20), (22, -20), (-22, 22), (22, 22)], [(-20, -26), (-20, 26), (20, 0), (-20, -26)])[i]
        L.tinta(np.array(trazos, float) * k + c, 13, '#8a5cd6', vivo=0, punta=None)
        L.tinta(np.array(trazos, float) * k + c, 7, '#fff8d0', vivo=0, punta=None)
        if i in (0, 2):
            L.tinta(np.array([(-18, 4), (18, 4)], float) * k + c, 13, '#8a5cd6', vivo=0, punta=None)
            L.tinta(np.array([(-18, 4), (18, 4)], float) * k + c, 7, '#fff8d0', vivo=0, punta=None)
    for x, y, s in ((cx - 290, 330, 16), (cx + 120, 300, 14), (cx + 320, 330, 16), (cx - 70, 100, 16)):
        L.destello(x, y, s, '#fff8d0')
    L.sombra(L.mancha(elipse(cx, 1130, 300, 20)), 0, 0, 14, .18)
    return L.encuadra()


def _carta(L, x, y, w, giro, sello='corazon', mat='crema'):
    f = lambda p: gira(np.asarray(p, float), giro) + [x, y]
    h = w * .66
    z = L.forma(f(caja(-w / 2, -h / 2, w, h, 6)), mat, vol='placa', tinta=4.4, sombra=(2, 7, 6, .32))
    L.tinta(f([(-w / 2, -h / 2), (0, h * .10), (w / 2, -h / 2)]), 3.4, '#a07a52', dentro=z, vivo=0, punta=None)
    L.forma(f(corazon(0, h * .10, w * .10)), sello, tinta=3, sombra=(0, 3, 2, .3))


def bicicleta(px=1024):
    """Bicicleta antigua de cartero: rueda grande adelante, canasta llena de cartas, timbre de concha y banderita."""
    L = Lamina(1560, 1340, px, semilla=206, origen=(-20, -20))
    piso = 1240
    g, c = (520, piso - 350, 350), (1210, piso - 180, 180)
    L.sombra(L.mancha(elipse(860, piso + 6, 640, 26)), 0, 0, 14, .22)
    cuadro, m = 'corazon', dict(tinta=6, sombra=(3, 12, 10, .36), filo=(6, .2, .15))
    for (x, y, R), n in ((g, 20), (c, 12)):                                                            # llantas con rayos de alambre
        for i in range(n):
            a = i * TAU / n
            d = a + (.32 if i % 2 else -.32)
            L.tinta(np.array([(x + R * .10 * np.cos(d), y + R * .10 * np.sin(d)), (x + R * .88 * np.cos(a), y + R * .88 * np.sin(a))]), 6.4, '#5a6a88', vivo=0, punta=None)
            L.tinta(np.array([(x + R * .10 * np.cos(d), y + R * .10 * np.sin(d)), (x + R * .88 * np.cos(a), y + R * .88 * np.sin(a))]), 3, '#e4ecf8', vivo=0, punta=None)
        L.forma(elipse(x, y, R, R), 'carbon', menos=[elipse(x, y, R * .90, R * .90)], tinta=5.4, sombra=(3, 12, 10, .35), filo=(5, .3, .1))
        L.forma(elipse(x, y, R * .905, R * .905), 'plata', menos=[elipse(x, y, R * .855, R * .855)], tinta=4, sombra=None)
        perla(L, x, y, 30, 'oro-vivo', 5)
    # cuadro: una sola curva de la dirección a la rueda chica, y su horquilla
    eje, tras = np.array([g[0], g[1]], float), np.array([c[0], c[1]], float)
    cabeza = np.array([600.0, 470.0])
    L.cinta(curva([cabeza + [6, 40], (760, 560), (930, 700), (1060, 880), tras]), [48, 52, 50, 44, 34], cuadro, **m)
    L.cinta(curva([(860, 632), (930, 520), (938, 452)]), [34, 32, 30], 'plata', 5, (2, 8, 7, .35))         # poste del asiento
    L.cinta(curva([(1080, 906), (1130, 850), (1196, 800)]), [26, 24, 22], cuadro, 5, (2, 8, 7, .35))
    L.cinta(np.array([cabeza + [22, 20], cabeza + [-30, 220], eje], float), [40, 38, 30], cuadro, **m)
    # salpicaderas
    for (x, y, R), de, a in ((g, 200, 318), (c, 190, 340)):
        L.cinta(elipse(x, y, R + 24, R + 24, de=de, a=a), [24, 32, 24], cuadro, 5.4, (2, 9, 8, .35), filo=(5, .22, .15))
    L.forma(np.array([(1384, 966), (1420, 958), (1446, 1022), (1408, 1036)], float), 'sol', tinta=4.4, sombra=(1, 6, 5, .3))
    # asiento con resortes
    for x in (886, 990):
        resorte(L, (x, 460 - (x - 886) * .14), (x - 2, 410 - (x - 886) * .14), 17, 4, grueso=8)
    L.cinta(np.array([(862, 468), (1014, 446)], float), [20, 20], 'plata', 4.4, (1, 6, 5, .3))              # travesaño que carga los resortes
    L.forma(curva([(806, 410), (850, 372), (940, 366), (1026, 348), (1062, 384), (1040, 432), (950, 440), (860, 430)], True, 11), 'cuero', tinta=6, sombra=(3, 12, 10, .4), filo=(7, .2, .16))
    L.tinta(curva([(840, 398), (930, 390), (1030, 374)]), 3.4, de_tabla('cuero', .85), vivo=0, opaco=.7, punta=(.2, .2))
    # pedales en el eje de la rueda grande
    P = eje
    L.forma(elipse(*P, 62, 62), 'oro-vivo', menos=[elipse(P[0] + 38 * np.cos(a), P[1] + 38 * np.sin(a), 11, 11) for a in np.arange(5) * TAU / 5], tinta=5, sombra=(2, 9, 8, .38), filo=(5, .22, .16))
    b = P + [96, 96]
    L.cinta(np.array([P, b]), [28, 24], 'plata', 5, (2, 8, 7, .35))
    perla(L, *P, 20, 'corazon', 4.4)
    L.forma(caja(b[0] - 58, b[1] - 18, 116, 36, 12), 'cuero', tinta=5, sombra=(2, 8, 7, .35), filo=(5, .2, .16))
    # canasta con cartas
    for x, y, w, gg, s in ((286, 300, 170, -20, 'corazon'), (430, 268, 176, 10, 'tela-celeste'), (356, 246, 176, -6, 'corazon'), (250, 366, 150, -34, 'sol'), (486, 356, 150, 26, 'corazon'), (366, 342, 180, 4, 'sol')):
        _carta(L, x, y, w, gg, s)
    z = L.forma(curva([(196, 384), (368, 400), (540, 384), (528, 470), (500, 604), (480, 622), (256, 622), (236, 604), (208, 470)], True, 9, picos=(0, 2)), 'palma', tinta=6, sombra=(4, 14, 12, .38), filo=(8, .16, .14))
    for i, y in enumerate(np.arange(412, 620, 27)):                                                      # mimbre: cada vuelta pasa por delante y por detrás
        u = (y - 384) / 232
        a, d = 196 + 40 * u, 540 - 40 * u
        xs = np.linspace(a, d, 12)
        for j in range(11):
            if (i + j) % 2 == 0:
                q = curva([(xs[j] - 3, y + 2), ((xs[j] + xs[j + 1]) / 2, y + 1), (xs[j + 1] + 3, y + 2)])
                L.cinta(q, [16, 25, 16], 'palma', 3, (0, 4, 3, .3), dentro=z)
            else:
                L.tinta(np.array([((xs[j] + xs[j + 1]) / 2, y - 13), ((xs[j] + xs[j + 1]) / 2, y + 13)]), 9, de_tabla('palma', .22), dentro=z, vivo=0, opaco=.7, punta=None)
    trenza(L, curva([(186, 388), (368, 406), (550, 388)]), 34, 'palma', 2, 7, tinta=3.4, sombra=(0, 8, 7, .4))
    monyo(L, (368, 486), .86, 'corazon', tinta=4.4)
    # manubrio con timbre de concha
    L.cinta(np.array([cabeza + [16, 60], cabeza + [40, -90], cabeza + [44, -120]], float), [38, 34, 34], 'plata', 5, (2, 9, 8, .35))
    man = curva([(700, 420), (760, 370), (744, 322), (650, 334), (560, 356), (500, 330)])
    L.cinta(man, [26, 26, 26, 28, 26, 26], 'plata', 5, (3, 10, 9, .38))
    for mango in ([(690, 428), (736, 396), (760, 366)], [(492, 324), (524, 344), (562, 356)]):
        L.cinta(curva(mango), [36, 42, 36], 'cuero', 5, (2, 8, 7, .35))
    concha(L, 640, 330, 66, 'sol', -4, 60, 8, 4.6, (2, 8, 7, .38))
    perla(L, 640, 326, 12, 'corazon', 3.6)
    # banderita atrás
    L.cinta(curva([(1210, 1060), (1300, 780), (1330, 470)]), [14, 12, 10], 'plata', 4, (2, 7, 6, .3))
    q = curva([(1330, 474), (1400, 456), (1470, 494), (1540, 470), (1512, 540), (1536, 606), (1462, 612), (1390, 580), (1320, 604)], True, 8, picos=(0, 3, 5, 8))
    zb = L.forma(q, 'tela-celeste', tinta=5, sombra=(3, 9, 8, .32), filo=(6, .18, .14))
    L.forma(corazon(1422, 536, 29), 'corazon', tinta=3.8, sombra=(0, 4, 3, .3), dentro=zb)
    perla(L, 1330, 466, 14, 'oro-vivo', 4)
    # cartas que vuelan
    for x, y, w, gg in ((130, 170, 96, -24), (560, 130, 84, 18)):
        _carta(L, x, y, w, gg, 'corazon')
    return L.encuadra()

