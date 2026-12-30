"""Tesoros de Aldea Aurora, Caldera de Engranes y Ciudad Coralina: la Esfera de la Aurora, el Corazoncito de la Gran Máquina y la Caracola de la Abuela."""
import numpy as np

from lamina import Lamina, MATERIAS, Materia, TAU, Zona, caja, curva, densa, elipse, gira, normales, paso, plano, rampa
from orfebre import Torno, borde, filigrana, gema, perla, torneado
from sorpresas import cielo_de_aurora, pino
from vidrio import esfera, perla_viva, remache

MATERIAS.update({
    'lana': Materia(['#7a1f35', '#a93449', '#d4515f', '#ee7a7c', '#fbada4', '#ffe0d6'], fino=16, tinta='#5a1428', escalones=.4, agua=.05),
    'vapor': Materia(['#9d95bd', '#c0b9d8', '#dedaec', '#f3f1fa', '#ffffff', '#ffffff'], tinta='#4c4668', escalones=.3, agua=.03),
    'durazno': Materia(['#a8503f', '#d47a62', '#f2a085', '#ffc1a0', '#ffdcc2', '#fff4e8'],
                       contraste=1.0,
                       brillo=.34,
                       fino=20,
                       rebote='#ffb0c8',
                       fuerza_rebote=.35,
                       tinta='#6a2a2c',
                       escalones=.3,
                       agua=.04),
})


# --- la bola de nieve de Aldea Aurora ---


def _cabana(L, x, y, k, dentro):
    """Cabañita de troncos: frente con puerta y ventana encendida, costado, techo cargado de nieve y chimenea."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    o = dict(dentro=dentro, sombra=None)
    L.forma(f([(70, -176), (112, -170), (112, -96), (70, -96)]), 'granate', vol='placa', bisel=2, tinta=2.4, **o)      # chimenea
    L.forma(f(curva([(62, -178), (70, -192), (92, -198), (114, -188), (120, -172), (92, -168)], True, 8)), 'nieve', tinta=2.2, **o)
    costado = L.forma(f([(30, -96), (150, -84), (150, 0), (30, 6)]), 'nuez', vol=(.45, .05, .9), tinta=2.8, **o)
    frente = L.forma(f([(-104, 0), (-104, -92), (-36, -178), (34, -96), (34, 6)]), 'nogal', vol=(-.25, -.1, 1), tinta=2.8, **o)
    for i in range(1, 9):
        L.tinta(f([(-110, -20 * i + 2), (40, -20 * i + 8)]), 2.2, '#4a200d', dentro=frente, vivo=0, punta=None, opaco=.7)
        L.tinta(f([(30, -20 * i + 6), (156, -18 * i + 2)]), 2.0, '#3a180a', dentro=costado, vivo=0, punta=None, opaco=.7)
    L.forma(f([(-24, 4), (-24, -54), (-4, -68), (16, -52), (16, 5)]), 'raiz', vol='placa', bisel=2, tinta=2.4, **o)          # puerta
    L.pon(L.mancha(f(elipse(8, -26, 3.4))), '#ffd86a')
    for q in (caja(-88, -70, 44, 40, 4), caja(66, -64, 50, 34, 4)):
        L.brillo(f(q), 8, '#ffcf5a', .9)
        z = L.mancha(f(q))
        L.pon(z, rampa(['#fff3b8', '#ffc84e', '#f2972c'])[(np.clip((z.xy[1] - z.xy[1].min()) / max(np.ptp(z.xy[1]), 1), 0, 1) * 511).astype(int)])
        m = f(q).mean(0)
        a, b = np.ptp(f(q), axis=0) / 2
        for u in ([m - [a, 0], m + [a, 0]], [m - [0, b], m + [0, b]]):
            L.tinta(np.array(u), 3, '#5a2a10', vivo=0, punta=None)
        L.tinta(f(q), 3.4, '#4a200d', cerrada=True, vivo=0)
    # el techo: la nieve cuelga en ondas del alero
    alero = [(168, -78), (150, -66), (128, -80), (104, -70), (80, -84), (56, -74), (40, -88)]
    L.forma(f(np.concatenate([[(-36, -196), (96, -178), (168, -92)], curva(alero, n=6), [(34, -100)]])), 'nieve', vol=(.15, -.7, .7), tinta=2.8, dentro=dentro, sombra=(0, 6, 4, .4))
    L.forma(f(np.concatenate([[(-36, -198), (-122, -92)], curva([(-122, -92), (-114, -76), (-98, -86), (-88, -98)], n=6), [(-36, -164)], curva([(26, -92), (36, -80), (48, -90)], n=6)])), 'nieve', vol=(-.2, -.4, .9),
            tinta=2.8, dentro=dentro, sombra=(0, 5, 4, .4))


def _bufanda(L, T, y0, y1, cola):
    """Listón de lana tejida que abraza la base, con su nudo y una cola con flecos."""
    v0, v1 = T.en(y0), T.en(y1)
    banda = Torno(T.cx, np.stack([np.interp(np.linspace(v0, v1, 12), np.linspace(0, 1, len(T.R)), T.R) + [8, 13, 16, 18, 19, 20, 20, 19, 18, 16, 13, 8], np.linspace(y0, y1, 12)], 1), T.k)
    z = banda.zona(L)
    z.m = z.m * (z.xy[1] > y0 + T.k * np.sqrt(np.clip(banda.R[0]**2 - (z.xy[0] - T.cx)**2, 0, None)) - 1)
    L.sombra(z, 1, 9, 8, .5)
    L.pinta(z, z.N, 'lana')
    filas = 5
    for j in range(filas):                                                                # punto derecho: cada malla es una «v»
        v = (j + .5) / filas
        for g in np.arange(-86, 87, 6.2):
            c = np.cos(np.radians(g))
            if c < .12:
                continue
            for s in (-1, 1):
                p, q = banda.punto(v + .10, g), banda.punto(np.clip(v - .10, 0, 1), g + s * 2.7)
                L.tinta(np.array([p, (p + q) / 2 + [s * 1.2 * c, 1], q]), 7.5 * max(c, .3), '#ffe9dc' if j in (1, 3) else '#c23f52', dentro=z, vivo=0, punta=(.12, .12), opaco=.95)
                L.tinta(np.array([p + [s * 4 * c, 1], q + [s * 4 * c, 1]]), 1.8, '#7a1f35', dentro=z, vivo=0, opaco=.6)
    borde(L, z, 4.8, '#5a1428')
    x, y = cola
    for giro, largo in ((-14, 176), (9, 140)):
        f = lambda p: gira(np.asarray(p, float) + [x, y], giro, (x, y))
        for i in range(6):                                                                # flecos
            u = -33 + i * 13.2
            L.tinta(curva(f([(u, largo - 6), (u + 3, largo + 16), (u - 2 + i % 2 * 5, largo + 34)])), 8.6, '#5a1428', punta=(.02, .3), vivo=0)
            L.tinta(curva(f([(u, largo - 6), (u + 3, largo + 15), (u - 2 + i % 2 * 5, largo + 31)])), 4.8, '#ffe9dc' if i % 2 else '#e8636f', punta=(.02, .3), vivo=0)
        zc = L.forma(f(curva([(-28, 0), (28, 0), (40, largo * .5), (40, largo), (0, largo + 4), (-40, largo), (-40, largo * .5)], True, 10, picos=(0, 1, 3, 5))), 'lana', tinta=4.4, sombra=(3, 8, 7, .45))
        for j in range(int(largo / 13)):
            for i in range(-3, 4):
                for s in (-1, 1):
                    a = f([(i * 12, 14 + j * 13), (i * 12 + s * 6, 4 + j * 13)])
                    L.tinta(a, 5.6, '#ffe9dc' if j % 5 in (3, 4) else '#c23f52', dentro=zc, vivo=0, punta=(.12, .12), opaco=.92)
    zn = L.forma(curva(np.array([(-36, -30), (0, -38), (38, -28), (42, 8), (30, 38), (-4, 42), (-34, 34), (-42, 2)]) + [x, y], True, 8), 'lana', tinta=4.6, sombra=(3, 8, 6, .5), sube=.05)
    for j in range(6):
        for i in range(-3, 4):
            for s in (-1, 1):
                L.tinta(np.array([(x + i * 12, y - 22 + j * 13), (x + i * 12 + s * 6, y - 33 + j * 13)]), 5.4, '#c23f52', dentro=zn, vivo=0, punta=(.12, .12), opaco=.75)


def aurora(px=1024):
    """La Esfera de la Aurora: aldeíta, aurora y nieve verde y rosa."""
    L = Lamina(1000, 1100, px, semilla=64, origen=(0, 20))
    cx, cy, R = 500, 428, 344
    B = Torno(cx, curva([(238, 738), (252, 764), (300, 806), (322, 868), (326, 930), (342, 952), (344, 984), (332, 1006)], n=14), .16)
    torneado(L, B, 'nuez', 5.4, (6, 14, 14, .45), aros=[B.en(952), B.en(984)])
    S = L.capa()
    zg = cielo_de_aurora(S, cx, cy, R)
    loma = lambda q, sube=0.0: S.forma(np.concatenate([curva(q, n=14), [(q[-1][0], 900), (q[0][0], 900)]]), 'nieve', vol='infla', tinta=2.4, sombra=(0, -4, 6, .20), filo=(6, .10, .02), sube=sube, dentro=zg)
    loma([(100, 560), (240, 520), (380, 548), (540, 510), (700, 536), (900, 516)], -.10)
    for x, y, h, k in ((262, 548, 120, 2), (322, 552, 88, 5), (700, 546, 128, 3), (762, 548, 92, 4)):                          # el bosque de lejos
        pino(S, x, y, h, k, 4)
    for x, y, k in ((398, 560, .34), (622, 552, .36)):                                                                           # las casitas vecinas
        _cabana(S, x, y, k, zg)
    loma([(100, 618), (240, 592), (380, 606), (540, 586), (700, 604), (900, 580)], -.04)
    _cabana(S, 560, 650, 1.06, zg)
    # humo de la chimenea
    for q, g in (([(656, 446), (676, 418), (660, 392), (684, 362), (672, 336)], 15), ([(656, 446), (640, 424), (650, 404)], 9)):
        S.tinta(curva(q), g, '#e8f2ff', dentro=zg, opaco=.75, vivo=0, punta=(.05, .8))
    pino(S, 292, 660, 268, 6)
    pino(S, 782, 652, 214, 7)
    frente = loma([(100, 690), (240, 662), (400, 678), (560, 660), (720, 676), (900, 656)])
    camino = S.mancha(curva([(546, 656), (572, 658), (590, 690), (556, 722), (598, 780), (470, 780), (486, 716), (528, 690)], True, 10))   # vereda a la puerta
    S.pon(camino, '#b9d2f0', .8, dentro=frente)
    for x, y, t in ((540, 672, 7), (560, 690, 8), (526, 706, 9), (548, 724, 10), (520, 744, 11)):
        S.pon(S.mancha(elipse(x, y, t, t * .5)), '#8fb2de', .9, dentro=frente)
    S.brillo(elipse(500, 690, 90, 14), 16, '#ffd27a', .5)
    r = np.random.default_rng(14)                                                         # la nevada: verde y rosa
    for i in range(84):
        a, q = r.uniform(0, TAU), R * r.uniform(0, .93)**.6
        x, y, t = cx + q * np.cos(a), cy + q * np.sin(a) * .98, r.uniform(3.0, 7.6)
        c = ('#6ff0b4', '#ff9fdc')[i % 2]
        S.pon(S.mancha(elipse(x, y, t)), c, r.uniform(.75, 1), dentro=zg)
        S.pon(S.mancha(elipse(x - t * .25, y - t * .3, t * .45)), '#ffffff', .85, dentro=zg)
    for x, y, q, c in ((352, 260, 19, '#8dffc8'), (640, 236, 18, '#ffb4e6'), (478, 168, 16, '#ffb4e6'), (774, 372, 15, '#8dffc8'), (238, 402, 15, '#ffb4e6'), (438, 402, 14, '#8dffc8'), (590, 350, 13, '#8dffc8')):
        for i in range(3):
            g = i * np.pi / 3 + x
            u = np.array([np.cos(g), np.sin(g)]) * q
            S.tinta(np.array([[x, y] - u, [x, y] + u]), 3.4, c, dentro=zg, vivo=0, punta=None)
            for s in (-1, 1):
                for w in (.5, .78):
                    m = np.array([x, y]) + u * s * w
                    for d in (-.8, .8):
                        e = np.array([np.cos(g + d), np.sin(g + d)]) * q * .26 * s
                        S.tinta(np.array([m, m + e]), 2.4, c, dentro=zg, vivo=0, punta=None)
    L.pega(S, parte=zg)
    esfera(L, zg, cx, cy, R)
    # el aro de madera donde encaja el vidrio
    A = Torno(cx, curva([(226, 700), (252, 708), (264, 726), (256, 748), (240, 760)], n=10), .16)
    q = np.concatenate([elipse(cx, 700, 226, 226 * .16, de=180, a=0), [A.punto(v, 90) for v in np.linspace(0, 1, 24)], A.aro(1, 90, -90), [A.punto(v, -90) for v in np.linspace(1, 0, 24)]])
    aro = L.capa()
    za = torneado(aro, A, 'nogal', 5, None)
    za.m = za.m * (1 - L.cruce(za, aro.mancha(elipse(cx, 700, 226, 226 * .16))))
    aro.tinta(elipse(cx, 700, 226, 226 * .16, de=0, a=180), 4.6, '#3a180a', punta=None)
    L.sombra(L.mancha(q), 0, 9, 8, .5)
    L.pega(aro, parte=L.mancha(q))
    L.tinta(q, 5, '#3a180a', cerrada=True, vivo=.45)
    _bufanda(L, B, 812, 900, (372, 906))
    return L.encuadra()


# --- el corazón de engrane de la Caldera ---


def _corazon(cx, cy, k, suave=9):
    """Corazón de orilla pareja; ``suave`` redondea la punta y el valle para que la orilla se pueda desplazar sin cruces."""
    t = np.linspace(0, TAU, 361)[:-1]
    p = np.stack([16 * np.sin(t)**3, -(13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t))], 1) * k + [cx, cy]
    p = densa(p, True, 2)
    onda = np.fft.fftfreq(len(p))[:, None]
    return np.real(np.fft.ifft(np.fft.fft(p, axis=0) * np.exp(-2 * (np.pi * onda * suave)**2), axis=0))


def caldera(px=1024):
    """El Corazoncito de la Gran Máquina: engrane de doce dientes, vidrio con su lucecita y dos venas de latón."""
    L = Lamina(1000, 1160, px, semilla=65, origen=(0, -100))
    cx, cy = 500, 610
    # las venas, que entran por detrás de los lóbulos
    for eje, w in (([(398, 420), (392, 300), (352, 236), (270, 214), (206, 178), (196, 108)], 58), ([(604, 420), (612, 270), (660, 206), (744, 196), (786, 152)], 50)):
        q = curva(eje, n=18)
        filigrana(L, q, [w] * len(q), 'laton', 5, (6, 12, 10, .45))
        n = normales(q)
        for i, k in ((int(len(q) * .20), 1.32), (int(len(q) * .60), 1.26), (len(q) - 3, 1.44)):
            a, u = q[i], n[i]
            t = np.array([u[1], -u[0]])
            alto = 13 if k < 1.4 else 17
            L.forma(curva([a - u * w * .5 * k - t * alto, a + u * w * .5 * k - t * alto, a + u * w * .5 * k * 1.05, a + u * w * .5 * k + t * alto, a - u * w * .5 * k + t * alto, a - u * w * .5 * k * 1.05], True, 6, picos=(0, 1, 3, 4)),
                    'cobre', tinta=4, sombra=(2, 6, 5, .45))
        a, t = q[-1], (q[-1] - q[-8]) / np.linalg.norm(q[-1] - q[-8])
        g = np.degrees(np.arctan2(t[1], t[0])) + 90
        b = a + t * 14
        L.forma(elipse(*b, w * .66, w * .25, g), 'laton', vol=(-.1, -.4, 1), tinta=4, sombra=None)
        L.pon(L.mancha(elipse(*b, w * .46, w * .15, g)), '#3a1a0c')
        L.tinta(elipse(*b, w * .46, w * .15, g), 3, '#3b240c', cerrada=True)
    # el engrane: doce dientes redondos que siguen la orilla del corazón
    h = _corazon(cx, cy, 17.6, 26)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([h, h[:1]]), axis=0), axis=1))])
    s = d[:-1] / d[-1]
    n = normales(h, True)
    n = n * np.sign(np.sum(n * (h - [cx, cy])))
    diente = paso(-.30, .34, -np.cos(s * 12 * TAU)) * 44
    silueta = h + n * diente[:, None]
    fondo = silueta + [18, 30]
    zf = L.mancha(fondo, *[silueta + [18 * i / 6, 30 * i / 6] for i in range(6)])         # el grueso de la placa
    L.sombra(zf, 7, 16, 16, .5)
    L.pinta(zf, plano(zf, (.55, .45, .70)), 'cobre', -.24)
    borde(L, zf, 5.6, '#3a160a')
    z = L.forma(silueta, 'cobre', vol='placa', bisel=15, tinta=5.6, sombra=None, filo=(7, .14, .16))
    # plancha de adentro, hundida, con su pestaña remachada
    c0 = np.array([cx, cy - 8])
    aro = _corazon(cx, cy, 15.0)
    L.forma(aro, 'cobre', vol='placa', bisel=12, tinta=3.6, sombra=(1, 5, 5, .5), dentro=z, sube=.05)
    hueco = _corazon(cx, cy - 2, 12.4)
    zh = L.forma(hueco, 'cobre', vol=(.05, .12, 1), tinta=3.8, sombra=None, sube=-.22, dentro=z)
    L.brillo(elipse(*c0, 200, 170), 40, '#ff9a3c', .55)
    q = densa(_corazon(cx, cy - 1, 13.7), True, 2)
    for i in np.linspace(0, len(q), 17)[:-1] + len(q) / 32:
        remache(L, *q[int(i) % len(q)], 10, 'laton', 1)
    for s_ in (-1, 1):                                                                    # roleos de latón a los lados del vidrio
        e = curva([(c0[0] + s_ * a, c0[1] + b) for a, b in ((92, 124), (140, 74), (166, 14), (176, -50), (160, -108), (118, -122), (100, -94), (122, -76))], n=14)
        filigrana(L, e, 10, 'laton', 2.8, (1.5, 4, 3, .5), dentro=zh)
        perla(L, *e[-1], 8.5, 'laton', 2.4, dentro=zh)
    gota = curva([(cx, 744), (cx + 22, 782), (cx + 14, 812), (cx, 820), (cx - 14, 812), (cx - 22, 782)], True, 8, picos=(0,))
    L.forma(gota + (gota - gota.mean(0)) * .34, 'laton', tinta=3, sombra=(1, 4, 3, .5), dentro=zh)
    gema(L, gota, 'ambar', 2.6)
    # el vidrio con la lucecita que late
    x, y = c0
    L.forma(elipse(x, y, 126), 'laton', vol='placa', bisel=13, tinta=4.6, sombra=(3, 9, 8, .55))
    for g in np.linspace(0, 360, 13)[:-1]:
        remache(L, x + 109 * np.cos(np.radians(g)), y + 109 * np.sin(np.radians(g)), 7.4, 'cobre', 1)
    v = L.mancha(elipse(x, y, 90))
    X, Y = v.xy
    e = np.hypot(X - x, Y - y - 6) / 90
    L.pon(v, rampa(['#fffbe0', '#ffe27a', '#ffad34', '#ee6f1c', '#9a3410', '#5a1c0e'])[(np.clip(e**.85, 0, 1) * 511).astype(int)])
    L.forma(_corazon(x, y + 4, 2.7, 3), 'oro-claro', tinta=0, sombra=None, dentro=v, sube=.25)
    L.brillo(elipse(x, y, 26), 13, '#ffffff', .95)
    for g in range(0, 360, 30):                                                           # el latido
        u = np.array([np.cos(np.radians(g + 15)), np.sin(np.radians(g + 15))])
        L.tinta(np.array([[x, y] + u * 50, [x, y] + u * (66 if g % 60 else 74)]), 5, '#fff3b0', dentro=v, vivo=0, opaco=.9)
    L.tinta(elipse(x, y, 76, de=196, a=262), 13, '#ffffff', dentro=v, opaco=.9, punta=(.35, .35))
    L.tinta(elipse(x, y, 78, de=24, a=70), 7, '#ffe6b0', dentro=v, opaco=.7, punta=(.35, .35))
    L.tinta(elipse(x, y, 90), 5, '#3b240c', cerrada=True)
    for p, g in (([(272, 560), (282, 500), (322, 452)], 11), ([(620, 452), (664, 462), (690, 490)], 8)):
        L.tinta(curva(p), g, '#fff1dc', opaco=.75, punta=(.4, .5), dentro=z)
    # vaporcito con su chispa
    bolas = ((196, 62, 26), (214, 36, 25), (186, 18, 30), (226, 2, 26), (200, -26, 24), (232, -40, 15))
    zv = L.mancha(*[elipse(x, y, r, n=60) for x, y, r in bolas])
    L.pinta(zv, L.infla(zv, .7), 'vapor')
    borde(L, zv, 4, '#4c4668')
    for q in ([(178, 30), (190, 40), (206, 32), (204, 18)], [(214, 12), (228, 18), (238, 6), (230, -6)], [(196, -14), (206, -10), (214, -20)]):
        L.tinta(curva(q), 3, '#8a82ac', dentro=zv, punta=(.2, .5), opaco=.8)
    for a, b, k in ((800, 104, 17), (832, 66, 11), (802, 40, 7)):
        L.brillo(elipse(a, b, k * 1.5), 9, '#ffb14a', .7)
        L.destello(a, b, k * 1.9, '#ffe27a')
    return L.encuadra()


# --- la caracola de la Abuela ---


def coralina(px=1024):
    """La Caracola de la Abuela: el ojito cerrado junto a la boca y la colita en la punta."""
    L = Lamina(1200, 1060, px, semilla=66, origen=(0, 0))
    base, punta = np.array([452, 640.]), np.array([956, 250.])
    e = (punta - base) / np.linalg.norm(punta - base)                                     # eje de la espiral
    u = np.array([-e[1], e[0]])                                                           # hacia el lado de abajo
    p = lambda a, b, c=None: (base if c is None else c) + e * a + u * b
    giro = np.degrees(np.arctan2(e[1], e[0]))
    # la colita, que sale de la punta
    t = p(596, 0)
    cola = lambda q: t + np.asarray(q, float) @ np.stack([e, u])
    L.forma(curva(cola([(-60, -26), (0, -17), (40, -26), (74, -84), (132, -118), (150, -92), (128, -36), (100, 0), (128, 36), (150, 92), (132, 118), (74, 84), (40, 26), (0, 17), (-60, 26)]), True, 12, picos=(7,)), 'durazno',
            tinta=5.2, sombra=(6, 12, 10, .4))
    for s in (-1, 1):
        L.tinta(curva(cola([(52, s * 14), (92, s * 40), (118, s * 80)])), 3.4, '#b0604e', opaco=.6)
    # las vueltas, de la punta a la grande: cada una tapa el pie de la anterior
    vueltas = ((556, 40, 34), (500, 62, 46), (426, 94, 64), (330, 138, 88), (204, 200, 122))
    for i, (a, w, h) in enumerate(vueltas):
        c = p(a, 0)
        q = elipse(*c, h, w, giro + 13)
        z = L.forma(q, 'durazno', tinta=5, sombra=(6, 12, 12, .5), filo=(5, .12, .14), sube=.02 * i - .04)
        for v in (-.62, -.30, .04, .38, .70):                                             # estrías de crecimiento, que rodean la vuelta
            k = np.linspace(-1, 1, 24)
            linea = c + np.outer(h * (v + .20 * (1 - k**2)), e) + np.outer(w * k, u)
            L.tinta(linea, max(w * .028, 2), '#c9705c', dentro=z, opaco=.42, vivo=0, punta=(.2, .2))
        k = np.linspace(-1, 1, 30)
        banda = c + np.outer(h * (.02 + .22 * (1 - k**2)), e) + np.outer(w * k, u)
        L.tinta(banda, w * .10, '#fff0dc', dentro=z, opaco=.55, vivo=0, punta=(.2, .2))
        L.tinta(c + np.outer(h * np.linspace(-.5, .4, 12), e) - np.outer(w * (.70 - .10 * np.linspace(-1, 1, 12)**2), u), max(w * .07, 3), '#ffffff', dentro=z, opaco=.8, punta=(.4, .4))
    # la vuelta grande: el cuerpo de la ballena
    cuerpo = curva([(166, 620), (194, 474), (300, 366), (440, 336), (574, 380), (662, 486), (690, 620), (650, 764), (548, 872), (408, 914), (280, 890), (196, 800)], True, 14)
    z = L.forma(cuerpo, 'durazno', tinta=6, sombra=(8, 18, 16, .5), filo=(8, .14, .16), redondo=.9)
    for i, v in enumerate(np.linspace(.12, .92, 9)):                                      # sus estrías, que nacen del hombro y bajan a la panza
        q = curva([(300 + 330 * v, 352 + 60 * v * v), (380 + 330 * v, 520 + 60 * v), (372 + 300 * v, 700 + 10 * v), (300 + 270 * v, 880 - 40 * v)], n=16)
        L.tinta(q, 4, '#c9705c', dentro=z, opaco=.34, vivo=0, punta=(.15, .15))
    # la boca de la caracola: labio de nácar ondulado, pegado al cuerpo por la derecha, y el interior tornasol
    b0 = np.array([246, 742.])
    ang = np.linspace(0, TAU, 73)[:-1]
    ovalo = lambda a, b, onda=0: b0 + np.stack([a * np.cos(ang), b * np.sin(ang)], 1) * (1 + onda * np.clip(-np.cos(ang - .5), 0, 1) * np.cos(ang * 13))[:, None] @ np.array([[np.cos(.30), -np.sin(.30)], [np.sin(.30), np.cos(.30)]])
    labio = curva(ovalo(138, 196, .045), True, 4)
    zl = L.forma(labio, 'nacar', tinta=5.4, sombra=(9, 10, 12, .42), filo=(6, .12, .12), redondo=.6)
    dentro_ = ovalo(88, 142) + [6, 0]
    zi = L.mancha(dentro_)
    X, Y = zi.xy
    q = np.stack([X - b0[0] - 6, Y - b0[1]], -1) @ np.array([[np.cos(.30), np.sin(.30)], [-np.sin(.30), np.cos(.30)]])
    g = np.hypot((q[..., 0] - 26) / 104, (q[..., 1] + 20) / 158)
    a = np.arctan2(q[..., 1] + 20, q[..., 0] - 26)
    tono = rampa(['#ffd8ec', '#e6d2ff', '#bfe9f4', '#d6fbe8', '#fff0cc', '#ffd8ec'])[(((a / TAU + .5 + g * .35) % 1) * 511).astype(int)]
    hondo = rampa(['#7a3c58', '#b9708c', '#efb4c4', '#ffffff'])[(np.clip(g, 0, 1) * 511).astype(int)]
    L.pon(zi, np.clip(tono * hondo * 1.04, 0, 1).astype(np.float32))
    for k in (.80, .60, .42):
        q = b0 + (dentro_ - b0) * k + [30 * (1 - k), -24 * (1 - k)]
        L.tinta(q, 5, '#ffffff', dentro=zi, cerrada=True, opaco=.45, vivo=0)
        L.tinta(q + [2, 5], 3, '#a86a86', dentro=zi, cerrada=True, opaco=.35, vivo=0)
    L.tinta(dentro_, 4.4, '#6a2a3c', cerrada=True)
    for t_ in ang[(ang > 2.0) & (ang < 5.2)][::4]:                                         # rayitas del labio, una por onda
        c, d = np.cos(t_), np.sin(t_)
        m = np.array([[np.cos(.30), -np.sin(.30)], [np.sin(.30), np.cos(.30)]])
        L.tinta(b0 + np.array([[128 * c, 184 * d], [102 * c, 154 * d]]) @ m, 4, '#c9a0d0', dentro=zl, opaco=.6, vivo=0, punta=(.1, .6))
    perla_viva(L, 262, 826, 42, 4.4, (4, 9, 8, .5))
    # la Abuela dormida: ojito, ceja, cachete y los pliegues de la panza
    ojo = curva([(452, 588), (474, 616), (508, 626), (544, 614), (566, 586)], n=16)
    L.tinta(ojo, 12, '#4a1c2a', punta=(.12, .12), vivo=0)
    for q in ([(462, 602), (444, 622)], [(486, 622), (474, 648)], [(520, 625), (520, 652)], [(549, 610), (562, 634)]):
        L.tinta(np.array(q), 7, '#4a1c2a', punta=(.05, .6), vivo=0)
    L.tinta(curva([(470, 536), (510, 518), (552, 530)]), 6, '#a8503f', punta=(.3, .3), vivo=0, opaco=.8)
    L.brillo(elipse(500, 694, 46, 24), 12, '#ff7f8e', .75)
    for i in range(3):
        L.tinta(np.array([(480 + i * 16, 700), (488 + i * 16, 684)]), 4, '#e0566a', opaco=.7, vivo=0)
    for i in range(5):
        L.tinta(curva([(402 + i * 4, 770 + i * 26), (470 + i * 6, 790 + i * 24), (560 - i * 16, 762 + i * 24)]), 4.2, '#b0604e', dentro=z, opaco=.55, punta=(.3, .5), vivo=0)
    # la aletita, pegada al costado
    L.forma(curva([(556, 742), (606, 716), (668, 742), (716, 806), (724, 842), (668, 838), (600, 812), (560, 782)], True, 12, picos=(4,)), 'durazno', tinta=4.8, sombra=(4, 9, 8, .45), sube=.04)
    L.tinta(curva([(590, 752), (640, 772), (686, 816)]), 3.4, '#b0604e', opaco=.6)
    L.tinta(curva([(330, 398), (430, 362), (530, 390)]), 17, '#ffffff', dentro=z, opaco=.85, punta=(.4, .45))
    L.pon(L.mancha(elipse(572, 420, 14, 9, 34)), '#ffffff', .85, dentro=z)
    # burbujas de sueño
    for x, y, k in ((150, 372, 44), (238, 286, 29)):
        b = L.mancha(elipse(x, y, k))
        d = np.hypot(b.xy[0] - x, b.xy[1] - y) / k
        L.pon(Zona(L, b.x0, b.y0, (b.m * (.18 + .55 * d**3)).astype(np.float32)), '#9fe8e4')
        L.tinta(elipse(x, y, k * .74, de=192, a=262), k * .17, '#ffffff', punta=(.35, .35))
        L.tinta(elipse(x, y, k * .78, de=20, a=66), k * .09, '#ffd8ec', punta=(.35, .35))
        L.tinta(elipse(x, y, k), 4, '#1f7f8c', cerrada=True, vivo=.3)
    return L.encuadra()
