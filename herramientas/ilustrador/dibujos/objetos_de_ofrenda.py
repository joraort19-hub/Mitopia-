"""Objetos de Pueblo Cempasúchil para usar y colgar: tocado, cojín, papel picado, aretes, veladora y rebozo."""
import numpy as np

import frascos_de_ofrenda  # noqa: F401 (registra el rosa mexicano)
import materiales  # noqa: F401 (registra telas y papeles)
import tesoros_de_fiesta  # noqa: F401 (registra la porcelana y el lila)
from flores import CEMPASUCHIL_AMARILLO, Pincel, cempasuchil
from lamina import TAU, Lamina, curva, elipse, gira, materia, plano, rampa
from naturaleza import Hoja, hoja
from orfebre import perla


def monarca(L, x, y, k=1.0, giro=0, sombra=(4, 12, 10, .4)):
    """Mariposa monarca con las alas abiertas: venas y orilla negras con puntitos blancos."""
    f = lambda p, s=1: gira(np.asarray(p, float) * [s * k, k] + [x, y], giro, (x, y))
    chica = [(6, 10), (40, 6), (84, 22), (96, 56), (78, 92), (46, 104), (20, 72)]
    grande = [(4, -4), (24, -52), (72, -104), (132, -122), (150, -96), (132, -44), (96, 0), (44, 16)]
    for s in (-1, 1):
        for q, celdas in ((chica, (((14, 18), (46, 16), (66, 34), (40, 46)), ((18, 34), (40, 52), (52, 84), (28, 74)), ((52, 50), (74, 40), (82, 60), (60, 78)))),
                          (grande, (((10, -10), (28, -46), (66, -80), (58, -36)), ((74, -86), (112, -104), (116, -84), (70, -46)), ((24, 2), (62, -28), (108, -62), (100, -30), (56, 2))))):
            z = L.forma(f(curva(np.array(q, float), True, 12), s), 'carbon-suave', tinta=2.6 * k**.5, sombra=sombra, filo=(3, .14, .10))
            for c in celdas:
                L.forma(f(curva(np.array(c, float), True, 8), s), 'monarca', tinta=1.6 * k**.5, sombra=None, dentro=z, filo=(3, .16, .12))
            p = curva(np.array(q, float), True, 12)
            c = np.mean(q, axis=0)
            for i in np.linspace(.12, .80, 11 if q is grande else 8):
                m = p[int(i * (len(p) - 1))]
                m = m + (c - m) * .085
                L.pon(L.mancha(f(elipse(*m, 3.6, 3.6), s)), '#fff6e6', dentro=z)
    L.cinta(f([(0, -22), (0, 14), (0, 66)]), [15 * k, 19 * k, 7 * k], 'carbon-suave', 2.4 * k**.5, (2, 5, 4, .4))
    L.forma(f(elipse(0, -30, 11, 11)), 'carbon-suave', tinta=2.2 * k**.5, sombra=None)
    for s in (-1, 1):
        L.tinta(f(curva([(3, -38), (12, -62), (26, -76)]), s), 3 * k**.5, '#1c1220', vivo=0, punta=(.05, .1))
        L.pon(L.mancha(f(elipse(27, -77, 4, 4), s)), '#1c1220')
        L.pon(L.mancha(f(elipse(-4, -24, 2, 2), 1)), '#ffffff')


def tocado(px=1024):
    """Corona tejida de cempasúchil con una monarca posada."""
    L = Lamina(1024, 1024, px, semilla=111)
    cx, cy, a, b = 512, 560, 366, 178
    en = lambda g, f=1.0: np.array([cx + a * f * np.cos(np.radians(g)), cy + b * f * np.sin(np.radians(g))])

    def tramo(g0, g1):                                                                    # aro de tallos trenzados
        for d, m in ((-11, 'rama'), (11, 'verde')):
            t = np.linspace(g0, g1, 60)
            q = np.array([en(g) + [0, d * np.cos(np.radians(g * 7))] for g in t])
            L.cinta(q, [17, 17], m, 3.4, (2, 6, 5, .4))

    def prende(g, r, i):
        x, y = en(g)
        fuera = np.degrees(np.arctan2(y - cy, x - cx))
        for d, l in ((-34, 1.62), (30, 1.55)):
            u = np.array([np.cos(np.radians(fuera + d)), np.sin(np.radians(fuera + d))])
            hoja(L, Hoja((x, y) + u * r * .4, (x, y) + u * r * l, r * .62, comba=.12, nervios=5), 'verde', tinta=3.2, sombra=(2, 7, 6, .4))
        cempasuchil(L, x, y, r, giro=g * 1.7, semilla=int(g), hojas=(), aplasta=.86 + .10 * np.sin(np.radians(g)), tinta=3.6, mat=(CEMPASUCHIL_AMARILLO, 'cempasuchil-naranja')[i])

    tramo(180, 360)
    for g, i in ((204, 0), (336, 0), (222, 1), (318, 1), (239, 0), (301, 0), (255, 1), (285, 1), (270, 0)):
        prende(g, 54 + 12 * abs(np.cos(np.radians(g))), i)
    tramo(0, 180)
    for g, r, i in ((184, 74, 1), (356, 74, 1), (164, 84, 0), (16, 84, 0), (112, 82, 0), (68, 82, 0), (139, 96, 1), (41, 96, 1), (90, 122, 1)):
        prende(g, r, i)
    monarca(L, 742, 330, 1.02, 20)
    for x, y, g in ((180, 800, 20), (846, 838, -34), (520, 884, 70)):                     # pétalos que caen
        L.forma(gira(curva([(x - 26, y), (x - 6, y - 14), (x + 24, y - 8), (x + 28, y + 6), (x, y + 13)], True, 9), g, (x, y)), 'cempasuchil-naranja', tinta=3, sombra=(2, 6, 5, .3))
    return L.encuadra()


def _puntadas(L, q, largo, grueso, color, dentro=None):
    """Costura a mano: rayitas parejas que siguen la línea."""
    q = curva(np.array(q, float), n=16)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
    for t in np.arange(largo * .4, s[-1] - largo * .6, largo * 1.7):
        L.tinta(np.array([[np.interp(u, s, q[:, k]) for k in (0, 1)] for u in (t, t + largo * .5, t + largo)]), grueso, color, dentro=dentro, vivo=0, punta=(.15, .15))


def cojin(px=1024):
    """Cojín afelpado con forma de pan de muerto: huesitos acolchados y azúcar bordada."""
    L = Lamina(1024, 1024, px, semilla=112)
    cx, cy = 512, 556
    r = np.random.default_rng(4)
    t = np.linspace(0, TAU, 60, endpoint=False)
    aro = lambda a, b, y=0: np.stack([cx + a * np.cos(t), cy + y + b * np.sin(t) * (1 + .03 * np.sin(t))], 1)
    L.forma(aro(410, 322, 42), 'felpa-pan', tinta=7, sombra=(0, 18, 18, .4), sube=-.18)
    vivo = L.forma(aro(432, 334, 6), 'felpa-hueso', vol='placa', bisel=12, tinta=6, sombra=(0, 6, 5, .4))
    for a in np.arange(0, 360, 5):                                                        # el vivo es un cordón torcido
        c = np.radians(a)
        L.tinta(np.array([(cx + 434 * np.cos(c), cy + 6 + 336 * np.sin(c)), (cx + 408 * np.cos(c + .035), cy + 2 + 312 * np.sin(c + .035))]), 3.6, '#a8693a', dentro=vivo, opaco=.75, vivo=0, punta=(.1, .1))
    cuerpo = L.forma(aro(410, 312), 'felpa-pan', tinta=5, sombra=None, filo=(10, .12, .14))
    for g in np.linspace(12, 168, 15):                                                    # frunces de la costura
        c, s = np.cos(np.radians(g)), np.sin(np.radians(g))
        L.tinta(np.array([(cx + 404 * c, cy + 304 * s), (cx + 366 * c, cy + 274 * s)]), 7, '#8a4a1c', dentro=cuerpo, opaco=.55, vivo=0, punta=(.05, .8))
    for _ in range(300):                                                                  # pelusa
        a, q = r.uniform(0, TAU), r.uniform(.1, 1)**.5
        p = np.array([cx + 400 * q * np.cos(a), cy + 300 * q * np.sin(a)])
        d = np.array([r.uniform(-8, 8), r.uniform(10, 18)])
        L.tinta(np.array([p, p + d * .5 + [2, 0], p + d]), 2.8, ('#b8703a', '#fbd29c')[r.integers(2)], dentro=cuerpo, opaco=.5, vivo=0, punta=(.3, .6))
    centro = np.array([cx, cy - 66])
    for g, largo in ((-148, 1.0), (-32, 1.0), (128, 1.0), (52, 1.0)):                      # huesitos de tela
        u = np.array([np.cos(np.radians(g)), np.sin(np.radians(g)) * .82])
        fin = centro + u * (318 if g < 0 else 330) * largo
        eje = curva([centro + u * 40, (centro + fin) / 2 + [0, -16], fin], n=14)
        v = np.linspace(0, 1, 60)
        w = 56 + 46 * np.exp(-((v - .16) / .10)**2) + 52 * np.exp(-((v - .56) / .09)**2) + 56 * np.exp(-((v - .95) / .08)**2)
        z = L.cinta(eje, w, 'felpa-hueso', 5.5, (2, 12, 10, .45), filo=(6, .12, .14))
        n = np.array([-u[1], u[0]]) / np.linalg.norm(u)
        for s in (-1, 1):
            _puntadas(L, [centro + u * 70 + n * s * 17, (centro + fin) / 2 + [0, -16] + n * s * 15, fin - u * 26 + n * s * 19], 14, 3.6, '#a8693a', z)
    bola = L.forma(elipse(*centro, 82, 74), 'felpa-hueso', tinta=6, sombra=(0, 13, 11, .5), filo=(7, .12, .14))
    _puntadas(L, [centro + [-62, 6], centro + [-30, 40], centro + [0, 48], centro + [30, 40], centro + [62, 6]], 14, 3.6, '#a8693a', bola)
    L.brillo(elipse(*(centro + [-24, -30]), 22, 12, -25), 7, '#ffffff', .6)
    P = Pincel(L, 60, 180, 910, 760)                                                      # azúcar bordada: nudos blancos en espiral
    for i in range(230):
        q, a = np.sqrt((i + 1) / 231), i * 2.39996
        p = np.array([cx + 392 * q * np.cos(a), cy - 6 + 292 * q * np.sin(a)])
        s = r.uniform(4.6, 7.4)
        P.forma(elipse(p[0] + 1.4, p[1] + 2.4, s, s * .86), '#a8693a', opaco=.6)
        P.forma(elipse(*p, s, s * .86), '#fffaf0')
        P.forma(elipse(p[0] - s * .25, p[1] - s * .3, s * .4, s * .3), '#ffffff')
    P.pon(.96)
    e = lambda p: gira(np.asarray(p, float), 34, (862, 742))                              # etiqueta de tela cosida al vivo
    z = L.forma(e([(836, 742), (888, 742), (888, 822), (862, 808), (836, 822)]), 'rosa-mexicano', vol='placa', bisel=4, tinta=4.5, sombra=(2, 7, 6, .4))
    for i in range(6):
        a = i * TAU / 6
        L.pon(L.mancha(e(elipse(862 + 10 * np.cos(a), 776 + 10 * np.sin(a), 7, 5, 60 * i))), '#fff3dc', dentro=z)
    L.pon(L.mancha(e(elipse(862, 776, 5, 5))), '#ffcf3f')
    return L.encuadra()


def _bandera(L, x, y, w, h, pendiente, color, claro, variante):
    """Bandera de papel picado: cenefa calada, calaverita que sonríe y flor de abajo; cuelga derecha aunque el hilo vaya inclinado."""
    f = lambda p: np.asarray(p, float) * [w / 200, h / 330] @ [[1, pendiente], [0, 1]] + [x, y]
    rombo = lambda a, b, u, v: [(a, b - v), (a + u, b), (a, b + v), (a - u, b)]
    gota = lambda a, b, g, l, u: gira(curva([(a, b - l), (a + u, b - l * .35), (a, b), (a - u, b - l * .35)], True, 6, picos=(2,)), g, (a, b))
    hoyos = []
    for i in range(7):
        hoyos.append(rombo(-78 + 26 * i, 24, 8, 9))
    cy = 134
    flor = lambda a, b, r, n: [gota(a, b, 360 / n * i, r, r * .30) for i in range(n)]
    hoyos += flor(-31, cy - 8, 25, 6) + flor(31, cy - 8, 25, 6)                           # ojos de flor
    hoyos.append(curva([(0, cy + 20), (10, cy + 38), (0, cy + 33), (-10, cy + 38)], True, 6, picos=(0,)))
    for i in range(-3, 4):                                                                # sonrisa: dientes calados que suben a los lados
        hoyos.append(curva([(i * 12 - 4, cy + 52 - abs(i) * 3.4), (i * 12 + 4, cy + 52 - abs(i + .3) * 3.4), (i * 12 + 4, cy + 68 - abs(i) * 5), (i * 12 - 4, cy + 68 - abs(i) * 5)], True, 4))
    for i, g in enumerate(np.linspace(-118, 118, 13)):                                    # rayos de pétalos que recortan la cabeza
        u = np.radians(g - 90)
        hoyos.append(gota(72 * np.cos(u), cy + 4 + 74 * np.sin(u), g, 19, 7.5))
    if variante % 2:
        hoyos += flor(0, cy - 48, 15, 5)
    else:
        hoyos.append(curva([(0, cy - 38), (-15, cy - 54), (-8, cy - 64), (0, cy - 57), (8, cy - 64), (15, cy - 54)], True, 6, picos=(0, 3)))
    hoyos += flor(0, 254, 29, 8)
    for s in (-1, 1):
        hoyos += [gota(s * 46, 268, s * 62, 34, 9), gota(s * 50, 244, s * 96, 30, 8), rombo(s * 82, 222, 8, 12), rombo(s * 82, 286, 8, 12)]
    abajo = []
    for i in range(5):                                                                    # orilla de abajo en picos redondos
        a = 100 - 40 * i
        abajo += [(a, 300), (a - 7, 322), (a - 20, 330), (a - 33, 322)]
    borde = np.array([(-100, 0), (100, 0), *abajo, (-100, 300)], float)
    hoyos = [f(q) for q in hoyos]
    z = L.forma(f(borde), color, vol='placa', tinta=3.6, bisel=2.4, sombra=None, filo=(3, .10, .10), menos=hoyos)
    r = np.random.default_rng(variante)
    for i in range(4):                                                                    # arrugas de papel de china y luz que atraviesa
        a = -80 + 50 * i + r.uniform(-10, 10)
        L.tinta(f([(a, 40), (a + 16, 170), (a + 4, 300)]), 12, claro, dentro=z, opaco=.28, vivo=0, punta=(.4, .4))
    for i in range(4):
        L.tinta(f([(-66 + 44 * i, 318), (-60 + 44 * i, 326)]), 3, claro, dentro=z, opaco=.5, vivo=0)
    dobla = L.mancha(f([(-101, -7), (101, -7), (101, 9), (-101, 9)]))                      # doblez que abraza el hilo
    L.pinta(dobla, plano(dobla, (0, -.5, .8)), color, .06)
    L.tinta(f([(-101, -7), (101, -7), (101, 9), (-101, 9)]), 3, materia(color).tinta, cerrada=True, vivo=0)


def papel_picado(px=1024):
    """Hilo con cinco banderas de papel de china caladas con calaveritas."""
    L = Lamina(1024, 1024, px, semilla=113)
    hilo = curva([(44, 196), (190, 290), (350, 348), (512, 368), (674, 348), (834, 290), (980, 196)], n=30)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(hilo, axis=0), axis=1))] / np.linalg.norm(np.diff(hilo, axis=0), axis=1).sum()
    for i, (color, claro) in enumerate((('papel-rosa', '#ffd0ea'), ('rebozo', '#dcc6ff'), ('papel-naranja', '#ffe0a8'), ('papel-verde', '#c6f7dc'), ('papel-rosa', '#ffd0ea'))):
        t = .124 + .188 * i
        p = np.array([np.interp(t, s, hilo[:, k]) for k in (0, 1)])
        d = np.array([np.interp(t + .02, s, hilo[:, k]) for k in (0, 1)]) - p
        _bandera(L, *p, 170, 430, d[1] / d[0], color, claro, i)
    L.cinta(hilo, [7, 7], 'cera', 2.6, (0, 4, 3, .35))
    for (x, y), g in ((hilo[0], 1), (hilo[-1], -1)):                                      # moñito en cada punta del hilo
        for q in ([(0, 0), (-30, -26), (-44, -4), (-20, 12)], [(0, 0), (24, -32), (42, -16), (22, 8)]):
            L.forma(curva(np.array(q, float) * [.8, .9] + [x + 6 * g, y], True, 9), 'moño', tinta=3, sombra=(1, 4, 3, .4))
        L.forma(elipse(x + 6 * g, y, 9, 9), 'moño', tinta=3, sombra=None)
    return L.encuadra()



def _calaverita(L, x, y, k, lado):
    """Calaverita de azúcar: redonda, con ojos de flor, corazón en la frente y sonrisa de puntitos."""
    f = lambda p: np.asarray(p, float) * [k * lado, k] + [x, y]
    z = L.forma(f(curva([(0, -158), (92, -142), (152, -72), (156, 14), (118, 78), (92, 92), (84, 138), (46, 158), (0, 162), (-46, 158), (-84, 138), (-92, 92), (-118, 78), (-156, 14), (-152, -72), (-92, -142)], True, 12)), 'azucar', tinta=6, sombra=(3, 12, 10, .4), filo=(8, .14, .14))
    for s in (-1, 1):
        L.brillo(f(elipse(s * 98, 58, 26, 17)), 9 * k, '#ff9ec7', .7)
        c = np.array([s * 60, -6])
        L.pon(L.mancha(f(elipse(*c, 50, 50))), '#8a3f7c', .30, z)
        for i in range(8):                                                                # flor de betún alrededor del ojo
            a = i * TAU / 8 + .2
            L.forma(f(elipse(c[0] + 38 * np.cos(a), c[1] + 38 * np.sin(a), 18, 14, np.degrees(a))), 'rosa-mexicano', tinta=2.8, sombra=(1, 3, 2, .35), filo=(3, .16, .12))
        L.forma(f(elipse(*c, 30, 30)), 'carbon-suave', tinta=2.8, sombra=None)
        iris = L.forma(f(elipse(*c, 23, 23)), 'cielo', tinta=2.2, sombra=None)
        L.pon(L.mancha(f(elipse(c[0], c[1] + 1, 12, 13))), '#1a1430', dentro=iris)
        L.pon(L.mancha(f(elipse(c[0] - 8 * lado, c[1] - 9, 7, 7))), '#ffffff')
        L.pon(L.mancha(f(elipse(c[0] + 7 * lado, c[1] + 8, 3.6, 3.6))), '#ffffff')
        for i, (a, b) in enumerate(((112, -72), (128, -40), (92, -100))):
            L.pon(L.mancha(f(elipse(s * a, b, 7, 7))), ('#54b98c', '#ff9a3d', '#8a5cd6')[i], dentro=z)
        L.tinta(f(curva([(s * 24, -118), (s * 44, -108), (s * 60, -88), (s * 56, -70)])), 4.5 * k, '#54b98c', dentro=z, vivo=0, punta=(.2, .4))
    L.forma(f(curva([(0, -58), (-40, -92), (-34, -122), (-14, -126), (0, -108), (14, -126), (34, -122), (40, -92)], True, 10, picos=(0, 4))), 'corazon', tinta=3.4, sombra=(1, 4, 3, .4), filo=(4, .18, .14))
    L.pon(L.mancha(f(elipse(-18 * lado, -108, 7, 5, -30))), '#ffffff', .9)
    L.forma(f(curva([(0, 32), (15, 58), (0, 51), (-15, 58)], True, 8, picos=(0,))), 'carbon-suave', tinta=2, sombra=None)
    L.tinta(f(curva([(-64, 90), (-34, 108), (0, 114), (34, 108), (64, 90)])), 5 * k, '#5c3f6e', dentro=z, vivo=0, punta=(.1, .1))
    for i in range(-4, 5):
        q = np.array([i * 14, 113 - 1.3 * i * i])
        L.tinta(f([q + [0, -13], q + [0, 13]]), 4 * k, '#5c3f6e', dentro=z, vivo=0, punta=(.15, .15))
    for i in range(5):
        L.pon(L.mancha(f(elipse(-28 + 14 * i, 142 - 1.6 * abs(i - 2), 3.6, 3.6))), '#ff6bb5', dentro=z)
    L.brillo(f(elipse(-82 * lado, -92, 26, 14, 42 * lado)), 6 * k, '#ffffff', .9)
    g = np.random.default_rng(5)
    for _ in range(60):                                                                   # granitos de azúcar que brillan
        a, q = g.uniform(0, TAU), g.uniform(.2, 1)**.5
        L.pon(L.mancha(f(elipse(140 * q * np.cos(a), -4 + 140 * q * np.sin(a), 1.9, 1.9))), '#ffffff', .9, z)


def aretes(px=1024):
    """Par de aretes: calaveritas de azúcar que cuelgan de su aro dorado."""
    L = Lamina(1024, 1024, px, semilla=114)
    for x, y, lado in ((282, 640, 1), (742, 640, -1)):
        L.cinta(curva([(x + 2, y - 400), (x - 34 * lado, y - 470), (x - 6 * lado, y - 520), (x + 40 * lado, y - 488), (x + 44 * lado, y - 420)], n=14), [9, 9, 7], 'oro', 3, (2, 5, 4, .35))      # gancho
        t = np.linspace(0, TAU, 80)
        aro = np.stack([x + 98 * np.cos(t), y - 298 + 98 * np.sin(t)], 1)
        L.forma(aro, 'oro', vol='infla', tinta=4.6, sombra=(2, 8, 6, .4), menos=[np.stack([x + 72 * np.cos(t), y - 296 + 72 * np.sin(t)], 1)])
        for a in np.arange(0, 360, 30):                                                   # bolitas del aro
            if not 60 <= a <= 120:
                perla(L, x + 85 * np.cos(np.radians(a)), y - 297 + 85 * np.sin(np.radians(a)), 7.5, 'oro-claro', 2, (1, 2, 2, .3))
        for i, m in enumerate(('rosa-mexicano', 'cielo', 'corazon')):                     # cuentas dentro del aro
            L.forma(elipse(x + (i - 1) * 34, y - 322 + 16 * abs(i - 1) * -1, 15, 15), m, tinta=3, sombra=(1, 4, 3, .35))
        L.cinta(curva([(x - 34, y - 354), (x, y - 338), (x + 34, y - 354)], n=8), [4, 4], 'oro', 1.6, None)
        L.cinta(np.array([(x, y - 214), (x, y - 190), (x, y - 160)], float), [15, 13, 15], 'oro', 3.4, (1, 4, 3, .4))
        perla(L, x, y - 202, 15, 'oro', 3.4, (1, 4, 3, .4))
        _calaverita(L, x, y + 6, 1.10, lado)
        for i, (dx, l) in enumerate(((-52, 46), (0, 66), (52, 46))):                       # dijes que cuelgan
            y0 = y + 182 - 6 * abs(i - 1)
            L.cinta(np.array([(x + dx, y0 - 8), (x + dx, y0 + l)], float), [4, 4], 'oro', 1.8, None)
            L.forma(curva([(x + dx, y0 + l - 6), (x + dx + 18, y0 + l + 26), (x + dx, y0 + l + 46), (x + dx - 18, y0 + l + 26)], True, 9, picos=(0,)), ('cielo', 'rosa-mexicano', 'cielo')[i], tinta=3.2, sombra=(1, 5, 4, .35))
            L.pon(L.mancha(elipse(x + dx - 6, y0 + l + 20, 4, 7, 20)), '#ffffff', .85)
    return L.encuadra()


def veladora(px=1024):
    """Vaso de vidrio con su veladora, la luna pintada y un tapete de flores."""
    L = Lamina(1024, 1024, px, semilla=115, origen=(0, 10))
    cx, k = 512, .20
    L.brillo(elipse(cx, 440, 260, 300), 56, '#ffb36b', .34)
    en = lambda g, a, b, y: np.array([cx + a * np.cos(np.radians(g)), y + b * np.sin(np.radians(g))])
    for i, g in enumerate((200, 340, 228, 312, 256, 284)):
        cempasuchil(L, *en(g, 330, 92, 812), 62, giro=g, semilla=40 + i, hojas=(), aplasta=.80, mat='cempasuchil-naranja' if i % 2 else CEMPASUCHIL_AMARILLO)
    L.forma(elipse(cx, 826, 318, 96), 'cempasuchil-naranja', vol=(0, -.5, .85), tinta=4, sombra=None, sube=-.22)
    y0, y1, r0, r1 = 214, 806, 214, 190
    r = lambda y: r0 + (r1 - r0) * (y - y0) / (y1 - y0)
    lado = np.linspace(y0, y1 - 40, 20)
    fondo = curva([(cx + r1 + 2, y1 - 40), (cx + r1 * .92, y1 + 6), (cx + r1 * .5, y1 + 30), (cx, y1 + 36), (cx - r1 * .5, y1 + 30), (cx - r1 * .92, y1 + 6), (cx - r1 - 2, y1 - 40)], n=9)
    vaso = np.concatenate([np.stack([cx + r(lado), lado], 1), fondo[1:-1], np.stack([cx - r(lado[::-1]), lado[::-1]], 1), elipse(cx, y0, r0, r0 * k, de=180, a=360)])
    L.sombra(L.mancha(vaso), 0, 16, 14, .45)
    z = L.mancha(vaso)
    t = np.clip(np.abs(z.xy[0] - cx) / r0, 0, 1)
    L.pon(z, rampa(['#f3e6ff', '#e4d0fb', '#c3a4ea', '#9a78cc'])[(t**1.6 * 511).astype(int)], .82)
    # la cera, con la flama que la alumbra por dentro
    yc = 440
    rc = lambda y: r(y) - 16
    ys = np.linspace(yc, y1 - 46, 14)
    cera = np.concatenate([np.stack([cx + rc(ys), ys], 1), curva([(cx + r1 - 14, y1 - 46), (cx + r1 * .8, y1 - 8), (cx, y1 + 16), (cx - r1 * .8, y1 - 8), (cx - r1 + 14, y1 - 46)], n=9)[1:-1], np.stack([cx - rc(ys[::-1]), ys[::-1]], 1)])
    zc = L.forma(cera, 'cera', vol='infla', tinta=3.4, sombra=None, filo=None)
    luz = L.mancha(cera)
    luz.m = luz.m * np.clip(1 - np.hypot((luz.xy[0] - cx) / 230, (luz.xy[1] - yc) / 300), 0, 1)
    L.pon(luz, '#ffb24a', .85, zc)
    L.forma(elipse(cx, yc, rc(yc), rc(yc) * k), 'cera', vol=(0, -.6, .8), tinta=3.4, sombra=None)
    L.pon(L.mancha(elipse(cx, yc + 4, rc(yc) * .62, rc(yc) * .62 * k)), '#ffdf94', .95)
    L.tinta(elipse(cx, yc + 4, rc(yc) * .62, rc(yc) * .62 * k), 2.4, '#d9a050', cerrada=True, vivo=0, opaco=.8)
    b = np.array([cx, yc + 2.0])
    L.tinta(np.array([b, b - [4, 22], b - [-3, 40]]), 7, '#3a1c10', punta=None, vivo=0)
    h = 132
    flama = lambda q, dy=0: curva(np.array([(0, -1.18), (.24, -.78), (.40, -.42), (.30, -.12), (0, 0), (-.30, -.12), (-.38, -.42), (-.16, -.76)]) * [h * q, h * q] + b - [0, 22 + dy], True, 12, picos=(0,))
    L.brillo(elipse(cx, 330, 110, 140), 40, '#ffc04a', .85)
    zf = L.mancha(flama(1))
    L.pon(zf, rampa(['#ff7a1c', '#ff9a26', '#ffc23c', '#ffe27a', '#fff3b8'])[(np.clip((zf.xy[1] - (b[1] - 178)) / 160, 0, 1) * 511).astype(int)])
    L.pon(L.mancha(flama(.60, 4)), '#fff6c8', .95)
    L.pon(L.mancha(flama(.30, 4)), '#ffffff', .95)
    L.tinta(flama(1), 4, '#c4560e', cerrada=True, vivo=.4)
    # pintura del vaso: luna con carita dormida, estrellas y puntitos
    luna = np.concatenate([elipse(cx - 6, 632, 104, 104, de=62, a=298), curva([(cx + 43, 540), (cx - 8, 584), (cx - 22, 640), (cx + 4, 696), (cx + 43, 724)], n=10)])
    zl = L.forma(luna, 'oro-claro', tinta=5, sombra=(2, 6, 5, .4), filo=(6, .16, .14))
    L.tinta(curva([(cx - 72, 620), (cx - 60, 630), (cx - 46, 622)]), 6, '#7a4a12', dentro=zl, vivo=0, punta=(.1, .1))
    L.tinta(curva([(cx - 58, 668), (cx - 44, 678), (cx - 30, 672)]), 5, '#7a4a12', dentro=zl, vivo=0, punta=(.1, .2))
    L.brillo(elipse(cx - 74, 650, 15, 10), 5, '#ff8f8f', .7)
    for x, y, s in ((cx + 74, 566, 30), (cx + 118, 654, 20), (cx + 58, 640, 22), (cx - 136, 548, 19), (cx + 92, 734, 24), (cx - 128, 742, 18)):
        a = np.arange(10) * np.pi / 5
        q = np.where(np.arange(10) % 2 == 0, s, s * .46)
        L.forma(curva(np.stack([x + q * np.sin(a), y - q * np.cos(a)], 1), True, 4, picos=tuple(range(0, 10, 2))), 'oro-claro', tinta=3.2, sombra=(1, 3, 2, .35))
    # canto del vaso y sus luces
    for y in (y0,):
        L.tinta(elipse(cx, y, r0 - 12, (r0 - 12) * k), 4, '#8a66c0', cerrada=True, vivo=0, opaco=.75)
        L.tinta(elipse(cx, y, r0 - 3, (r0 - 3) * k), 9, '#f8efff', cerrada=True, vivo=0, opaco=.9)
    L.tinta(vaso, 6, '#4a2c78', cerrada=True, vivo=.4)
    for x0, w, a, b_ in ((-.80, 26, 262, 640), (-.80, 26, 676, 712), (.82, 12, 290, 600)):
        ys = np.linspace(a, b_, 14)
        L.tinta(np.stack([cx + x0 * r(ys), ys], 1), w, '#ffffff', opaco=.62, vivo=0, punta=(.2, .4))
    for i, g in enumerate((172, 8, 148, 32, 122, 58, 90)):
        rr = 66 + 18 * np.sin(np.radians(g))
        cempasuchil(L, *en(g, 338, 98, 826), rr, giro=g * 1.7, semilla=60 + i, hojas=((g - 40, 1.5), (g + 36, 1.45)), aplasta=.86, mat=CEMPASUCHIL_AMARILLO if i % 2 else 'cempasuchil-naranja')
    return L.encuadra()


def _bordada(L, x, y, r, mat, giro=0, dentro=None, petalos=6, centro='sol'):
    """Florecita bordada en punto de satín."""
    oscuro = materia(mat).tinta
    for i in range(petalos):
        a = giro + 360 / petalos * i
        q = gira(curva([(x, y), (x + r * .34, y - r * .56), (x, y - r), (x - r * .34, y - r * .56)], True, 7, picos=(0,)), a, (x, y))
        z = L.forma(q, mat, tinta=max(r * .05, 1.6), sombra=(1, 3, 2, .35), dentro=dentro, filo=(2, .14, .12))
        for u in (-.16, 0, .16):
            L.tinta(gira(np.array([(x + u * r * .5, y - r * .22), (x + u * r * 1.2, y - r * .84)]), a, (x, y)), r * .045, oscuro, dentro=z, opaco=.35, vivo=0)
    L.forma(elipse(x, y, r * .24, r * .24), centro, tinta=max(r * .05, 1.6), sombra=None, dentro=dentro)


def _fleco(L, x, y, largo, giro, mat):
    """Fleco trenzado con su nudo y puntas sueltas."""
    f = lambda p: gira(np.asarray(p, float) + [x, y], giro, (x, y))
    n = max(int(largo / 17), 3)
    for i in range(n):
        for s in ((-1, 1) if i % 2 else (1, -1)):
            L.forma(f(elipse(s * 5.5, 9 + i * 17, 9, 12, s * 34)), mat, tinta=2.2, sombra=(1, 3, 2, .3))
    y1 = 9 + n * 17
    for u in (-9, 0, 9):
        L.cinta(f([(0, y1), (u * .8, y1 + 18), (u * 1.3, y1 + 36)]), [8, 8, 4], mat, 2, None)
    L.forma(f(elipse(0, y1, 11, 9)), 'moño', tinta=2.4, sombra=(1, 3, 2, .3))


def rebozo(px=1024):
    """Rebozo morado cruzado al frente, con flores bordadas y flecos trenzados."""
    L = Lamina(1024, 1024, px, semilla=116)
    dobles = lambda z, lineas: [(L.tinta(curva(np.array(q, float)), g, '#2c1254', dentro=z, opaco=.65, vivo=0, punta=(.2, .5)), L.tinta(curva(np.array(q, float) + [g * .9, g * .3]), g * .6, '#c8aef6', dentro=z, opaco=.5, vivo=0, punta=(.3, .6))) for q, g in lineas]
    # vuelta de atrás del cuello
    atras = L.forma(curva([(262, 330), (300, 226), (402, 160), (512, 144), (622, 160), (724, 226), (762, 330), (680, 318), (604, 262), (512, 246), (420, 262), (344, 318)], True, 12), 'rebozo', tinta=6, sombra=(0, 10, 10, .4), sube=-.10)
    dobles(atras, (([(300, 282), (400, 206), (512, 186), (624, 206), (724, 282)], 6), ([(330, 300), (412, 236), (512, 218), (612, 236), (694, 300)], 5)))
    # punta que pasa por detrás
    for i, x in enumerate(np.linspace(616, 772, 6)):
        _fleco(L, x, 806 - (x - 612) * .20, 78, -6, 'oro-claro')
    cola2 = L.forma(curva([(300, 300), (232, 392), (300, 470), (440, 560), (560, 660), (590, 826), (700, 812), (800, 776), (786, 640), (716, 520), (590, 410), (440, 336)], True, 12, picos=(5, 7)), 'rebozo', tinta=6, sombra=(2, 14, 12, .45), filo=(8, .12, .14))
    dobles(cola2, (([(270, 366), (430, 440), (600, 560), (680, 700), (690, 810)], 7), ([(290, 336), (460, 384), (640, 508), (736, 650), (752, 788)], 6), ([(330, 446), (470, 536), (590, 650), (626, 800)], 5)))
    _bordada(L, 716, 690, 50, 'papel-rosa', 10, cola2)
    _bordada(L, 660, 754, 30, 'papel-naranja', 0, cola2)
    # punta de enfrente
    for i, x in enumerate(np.linspace(232, 430, 7)):
        _fleco(L, x, 854 + (x - 232) * .13, 78, 5, 'oro-claro')
    cola = L.forma(curva([(728, 296), (800, 388), (724, 474), (600, 560), (478, 668), (452, 890), (330, 880), (206, 858), (222, 676), (298, 540), (424, 420), (586, 330)], True, 12, picos=(5, 7)), 'rebozo', tinta=6.5, sombra=(3, 16, 14, .5), filo=(8, .12, .14))
    dobles(cola, (([(760, 366), (600, 440), (430, 572), (340, 710), (326, 872)], 8), ([(734, 326), (570, 378), (396, 506), (286, 660), (264, 862)], 7), ([(706, 446), (560, 548), (430, 690), (398, 880)], 6), ([(772, 402), (650, 480), (520, 590), (440, 720)], 4)))
    for (y, d) in ((812, 0), (832, 1)):                                                   # cenefa bordada
        q = curva(np.array([(214, y + 4), (320, y + 26), (456, y + 34)], float))
        L.tinta(q, 7 - 2 * d, ('#ffcf3f', '#ff8cc8')[d], dentro=cola, vivo=0, punta=None)
    for x, y, r, m, g in ((322, 716, 74, 'papel-naranja', 12), (404, 604, 56, 'papel-rosa', 30), (520, 494, 62, 'papel-naranja', 0), (650, 398, 50, 'papel-rosa', 16)):
        for d in (-1, 1):
            u = np.array([np.cos(np.radians(g + 40 + 90 * d)), np.sin(np.radians(g + 40 + 90 * d))])
            hoja(L, Hoja((x, y) + u * r * .7, (x, y) + u * r * 1.62, r * .46, comba=.14, nervios=4), 'verde', tinta=2.6, sombra=(1, 3, 3, .35))
        _bordada(L, x, y, r, m, g, cola)
    for x, y in ((446, 700), (260, 780), (396, 780), (474, 566), (580, 440), (716, 356)):
        perla(L, x, y, 8, 'oro-claro', 2.4, (1, 3, 2, .35), dentro=cola)
    return L.encuadra()
