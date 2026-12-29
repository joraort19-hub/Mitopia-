"""Emblema, corona, banderín, hoja y reverso de la Copa del Gran Árbol."""
import numpy as np

from lamina import Lamina, TAU, Zona, caja, curva, densa, elipse, espejo, gira, hexa, materia, plano
from naturaleza import Hoja, brota, corteza, de_tabla, hoja, ramita
from orfebre import cordon, estrella, filigrana, gema, perla, tubos, voluta


def doble(p, lado, x=500):
    p = np.array(p, float)
    return p if lado > 0 else espejo(p, x)


# ---------- emblema ----------


def carta(L, cx, cy, giro, mat, ancho=322, alto=470):
    """Carta de juego: canto de madera clara, paño, filete de oro y esquinas con hojita."""
    c = (cx, cy)
    f = lambda p: gira(p, giro, c)
    x, y = cx - ancho / 2, cy - alto / 2
    L.forma(f(caja(x + 5, y + 9, ancho, alto, 34)), 'rama', vol=(0, .5, .8), tinta=3.6, sombra=(8, 12, 12, .5), filo=None, sube=-.12)
    L.forma(f(caja(x, y, ancho, alto, 34)), 'crema', vol='placa', bisel=9, tinta=4.6, sombra=None, vivo=.2, color_tinta='#3a2014')
    z = L.forma(f(caja(x + 24, y + 24, ancho - 48, alto - 48, 20)), mat, vol=(-.12, -.18, 1), tinta=3, sombra=None, filo=(6, -.12, -.12), sube=-.30)
    for i in range(-6, 7):
        for s in (1, -1):
            q = f([[cx + i * 46 - s * 260, cy - 260], [cx + i * 46 + s * 260, cy + 260]])
            L.tinta(q, 1.6, de_tabla(mat, .62), punta=None, dentro=z, opaco=.45)
    L.tinta(f(caja(x + 38, y + 38, ancho - 76, alto - 76, 12)), 4.4, materia('oro').tinta, cerrada=True, vivo=0)
    L.tinta(f(caja(x + 38, y + 38, ancho - 76, alto - 76, 12)), 2.8, '#e2b65a', cerrada=True, vivo=0)
    for sx, sy in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        b = np.array([cx + sx * (ancho / 2 - 50), cy + sy * (alto / 2 - 50)])
        t = b - np.array([sx * 40, sy * 50])
        hoja(L, Hoja(*f([b, t]), 25, comba=.06 * sx * sy, nervios=4), 'oro', tinta=2, sombra=(1.5, 2.5, 2, .4))
    return z


def emblema(px=1000):
    L = Lamina(1000, 1000, px, semilla=5)
    for lado in (-1, 1):
        ramita(L,
               curva(doble([(836, 640), (884, 612), (910, 566)], lado)),
               14, [(.5, 56 * lado, .9), (.99, -10 * lado, 1.1)],
               largo=74,
               ancho_hoja=52,
               tinta=3.4)
        ramita(L,
               curva(doble([(846, 380), (884, 338), (898, 284)], lado)),
               14, [(.45, 60 * lado, .85), (.6, -54 * lado, .85), (.99, -4 * lado, 1.1)],
               largo=74,
               ancho_hoja=52,
               tinta=3.4)
    carta(L, 372, 386, -17, 'paño-verde')
    carta(L, 628, 386, 17, 'granate')
    # el rabo de la hoja baja hasta el cruce de las raíces
    corteza(L, curva([(500, 940), (494, 880), (504, 800)], n=16), [8, 56, 62], 'raiz', 4.4, vetas=3, semilla=66)
    corteza(L, curva([(504, 846), (508, 790), (500, 716)]), [34, 26, 18], 'oro', 3.8, (4, 5, 5, .5), vetas=1)
    # dos raíces que se cruzan abajo, rodean las cartas y se cierran por delante
    for lado in (-1, 1):
        q = curva(doble([(352, 936), (398, 878), (474, 836), (580, 812), (704, 772), (806, 682), (854, 556), (850, 424), (804, 324), (726, 288),
                         (676, 322), (690, 368), (728, 364)], lado),
                  n=18)
        corteza(L, q, [7, 44, 68, 82, 82, 76, 68, 58, 48, 38, 28, 18, 9], 'raiz', 4.4, (7, 11, 9, .55), vetas=4, semilla=63 + lado, nudos=1)
    hoja(L, Hoja((500, 742), (500, 96), 330, comba=.0, dientes=.07, nervios=7), 'oro-claro', tinta=5, sombra=(9, 13, 12, .5), contorno=6)
    for x, y, r in ((436, 262, 30), (566, 402, 16)):
        L.destello(x, y, r)
    return L.encuadra()


# ---------- corona ----------


def corona(px=1000):
    L = Lamina(1000, 1000, px, semilla=17)
    K, CX, BASE, R = .24, 500, 742, 388

    def pt(g, h, fuera=0):
        g, h = np.radians(np.asarray(g, float)), np.asarray(h, float)
        r = R + .17 * h + fuera
        return np.stack(np.broadcast_arrays(CX + r * np.sin(g), BASE - h + K * r * np.cos(g), r * np.cos(g) + K * h), -1)

    def arco(g, alto, abre):
        """Dos ramas que suben del aro y se juntan arriba."""
        t = np.linspace(0, 1, 40)
        return [(pt(g + lado * abre * (1 - t**1.35), 28 + (alto - 28) * t), [14, 12, 10, 8.5, 7]) for lado in (-1, 1)]

    def remate(g, alto, talla, m):
        a, b = pt(g, alto - 6)[:2], pt(g, alto + 128 * talla)[:2]
        hoja(L, Hoja(a, b, 66 * talla, comba=0, nervios=5), m, tinta=3.2, sombra=None)
        return a

    def ramo(g, h, a, m, e):
        b = pt(g, h)[:2]
        d = gira([[0, -1]], a)[0]
        hoja(L, Hoja(b, b + d * 104 * e, 58 * e, comba=.08 * np.sign(a), nervios=5), m, tinta=3.2, sombra=(3, 6, 5, .45))

    # las dos ramas del aro se cruzan cada 18 grados: ahí, y solo ahí, nace un arco
    atras = [(162, 232, .80), (198, 232, .80), (126, 200, .76), (234, 200, .76)]
    frente = [(-72, 200, .86), (72, 200, .86), (-36, 236, 1.0), (36, 236, 1.0), (0, 300, 1.28)]
    for g, h, e in atras:
        remate(g, h, e, 'oro')
    g = np.linspace(-180, 180, 900)
    aro = [(pt(g, 28 + 21 * np.sin(np.radians(g) * 10 + k * np.pi), 17 * np.cos(np.radians(g) * 10 + k * np.pi)), 18) for k in (0, 1)]
    tubos(L, aro + [q for g_, h, _ in atras + frente for q in arco(g_, h, 18)], 'oro-claro', 3.2, None, lejos=.20)
    for g_, h, e in atras:
        perla(L, *pt(g_, h - 6)[:2], 13 * e, 'oro', 2.6, None)
    for g_, h, e in frente:
        x, y = remate(g_, h, e, 'oro-claro')
        perla(L, x, y + 3, 14.5 * e, 'oro-claro', 2.6, None)
    # hojas que brotan del aro; una bolita cubre cada arranque
    for g_, pares in ((-61, ((-46, 'verde', .92), (44, 'brote', .74), (-134, 'verde', .78))), (-21, ((-34, 'verde', 1.0), (38, 'oro', .78),
                                                                                                     (112, 'verde', .74)))):
        for lado in (1, -1):
            for a, m, e in pares:
                ramo(g_ * lado, 32, a * lado, m, e)
            perla(L, *pt(g_ * lado, 32)[:2], 12, 'oro-claro', 2.6)
    # joyas: cada una en su engaste, prendido al aro
    for g, color in ((-42, 'ambar'), (42, 'esmeralda')):
        c = pt(g, 26, 14)[:2]
        f = np.cos(np.radians(g)) * .5 + .5
        for d in np.arange(0, 360, 60):
            u = np.array([np.sin(np.radians(d)) * f, -np.cos(np.radians(d))])
            hoja(L, Hoja(c + u * [50, 60], c + u * [82, 97], 34, comba=0, nervios=3), 'oro', tinta=2.6, sombra=(3, 5, 4, .45))
        L.forma(elipse(*c, 67 * f, 77), 'oro-claro', vol='placa', bisel=11, tinta=3.4, sombra=(3, 6, 6, .45))
        gema(L, elipse(*c, 51 * f, 61, n=12, giro=0), color, 3, semilla=int(c[0]))
        L.destello(c[0] - 20, c[1] - 30, 17)
    c = pt(0, 34, 14)[:2]
    for d in np.arange(36, 396, 72):
        u = np.array([np.sin(np.radians(d)), -np.cos(np.radians(d))])
        hoja(L, Hoja(c + u * 56, c + u * 106, 42, comba=0, nervios=3), 'oro', tinta=2.8, sombra=(3, 5, 4, .45))
    estrella(L, *c, 112, 'oro-claro', 3.8, hondo=.58)
    a = np.arange(10) * np.pi / 5
    r = np.where(np.arange(10) % 2 == 0, 80, 80 * .57)
    gema(L, np.stack([c[0] + r * np.sin(a), c[1] - r * np.cos(a)], 1), 'zafiro', 3, mesa=.5, corona=.84)
    L.destello(c[0] - 15, c[1] - 25, 24)
    L.halo(L.zona_de(L), 30, '#ffd873', .45)
    for x, y, r in ((300, 372, 24), (706, 330, 28), (586, 226, 16)):
        L.destello(x, y, r)
    return L.encuadra()


# ---------- banderín ----------


def moño(L, x, y, e=1.0, mat='granate', tinta=3.4):
    """Listón anudado: dos lazos con su hueco, dos colas en pico y el nudo."""
    c = np.array([x, y])
    f = lambda p, l=1: c + np.array(p, float) * [e * l, e]
    for l, p in ((-1, [(2, 6), (34, 44), (52, 96), (76, 152), (48, 142), (30, 168), (12, 104), (-8, 50)]), (1, [(0, 8), (26, 50), (34, 104),
                                                                                                                (60, 178), (30, 164), (8, 186),
                                                                                                                (-2, 116), (-12, 52)])):
        q = curva(f(p, l), True, 12, picos=(3, 4, 5))
        z = L.forma(q, mat, vol='infla', redondo=.45, tinta=tinta, sombra=(4, 7, 6, .45))
        L.tinta(curva(f([(8, 24), (26, 74), (40, 130)], l)), tinta * .7, materia(mat).tinta, dentro=z, opaco=.6)
    for l in (-1, 1):
        p = curva(f([(4, -2), (46, -44), (98, -58), (136, -30), (138, 12), (104, 36), (52, 28), (6, 10)], l), True, 14)
        L.forma(p, mat, tinta=tinta, redondo=.8, sombra=(4, 7, 6, .45))
        h = curva(f([(40, -6), (84, -26), (116, -14), (112, 8), (82, 14)], l), True, 12)
        z = L.mancha(h)
        L.pinta(z, plano(z, (.5, .4, .6)), mat, sube=-.22, filo=(6, -.12, -.16))
        L.tinta(h, tinta * .8, materia(mat).tinta, cerrada=True, vivo=-.3)
        for q in ([(10, -4), (40, -24), (66, -36)], [(12, 6), (40, 14), (62, 22)], [(10, 1), (28, -1), (40, -4)]):
            L.tinta(curva(f(q, l)), tinta * .7, materia(mat).tinta, punta=(.05, .6), opaco=.8)
    n = curva(f([(-20, -18), (4, -23), (22, -14), (24, 12), (6, 24), (-18, 18), (-24, 0)]), True, 12)
    z = L.forma(n, mat, tinta=tinta, sombra=(3, 5, 4, .45))
    for q in ([(-10, -18), (-6, 0), (-10, 18)], [(8, -18), (11, 0), (6, 19)]):
        L.tinta(curva(f(q)), tinta * .6, materia(mat).tinta, dentro=z, opaco=.7)


def borla(L, x, y, e=1.0, giro=0):
    """Borla de hilo de oro: cuenta, amarre y flecos."""
    f = lambda p: gira(np.array(p, float) * e + [x, y], giro, (x, y))
    L.forma(curva(f([(-15, 30), (15, 30), (24, 74), (27, 118), (12, 126), (0, 122), (-12, 128), (-26, 118), (-24, 74)]), True, 10),
            materia('oro-claro').con(metal=.15, brillo=.2),
            tinta=3,
            redondo=.8)
    for k in np.linspace(-.78, .78, 7):
        L.tinta(curva(f([(k * 12, 40), (k * 21, 80), (k * 26, 118)])), 1.8, materia('oro').tinta, punta=(.2, .1), opaco=.75)
    L.forma(f(caja(-17, 24, 34, 13, 6)), 'granate', tinta=2.6, sombra=(1, 3, 2, .4))
    p = f([(0, 12)])[0]
    perla(L, *p, 16 * e, 'oro', 2.8)


def banderin(px=1000):
    L = Lamina(1000, 1000, px, semilla=23)
    ramita(L, curva([(232, 200), (226, 160), (236, 126)]), 24, [(.35, -62, 1.0), (.55, 60, 1.0), (.99, 0, 1.1)], largo=74, ancho_hoja=52, tinta=3.4)
    corteza(L,
            curva([(228, 168), (236, 240), (239, 320), (230, 480), (242, 660), (232, 820), (238, 950)], n=24), [21, 41, 43, 41, 44, 40, 36, 30],
            'raiz',
            4,
            vetas=4,
            nudos=2,
            semilla=12,
            nace=.08)
    # tela: ondea más hacia la punta
    s = np.linspace(0, 1, 90)
    onda = lambda s: 24 * s**.8 * np.sin(s * 8.2 + .2)
    x = 268 + 640 * s
    arriba = np.stack([x, 246 + 196 * s**1.02 + onda(s)], 1)
    abajo = np.stack([x, 716 - 246 * s**.98 + onda(s)], 1)
    tela = np.concatenate([arriba, abajo[::-1]])
    z = L.mancha(tela)
    X, Y = z.xy
    u = np.clip((X - 268) / 640, 0, 1)
    d = np.cos(u * 8.2 + .2 + (Y - 480) * .0016) * (.30 + .62 * u**.7)
    N = np.dstack([-d * 1.0, -.16 + d * .25, np.full_like(X, .95)])
    N = (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32)
    L.sombra(z, 6, 10, 9, .4)
    L.pinta(z, N, materia('paño-verde').con(contraste=1.45, agua=.02), -.33)
    for k in range(5):
        a = .16 + .18 * k
        i = int(a * 89)
        q = curva([arriba[i] + [0, 40], (arriba[i] + abajo[i]) / 2 + [8, 0], abajo[i] - [0, 40]])
        L.tinta(q, 2.0, materia('paño-verde').tinta, punta=(.5, .5), dentro=z, opaco=.4)
    for k in range(-40, 100):
        q = np.array([[268 + k * 9, 170], [268 + k * 9 + 420, 790]])
        L.tinta(q, .9, de_tabla('paño-verde', .62), punta=None, dentro=z, opaco=.20)
    # orilla de oro cosida
    ancho = 24
    dentro_ = densa(
        np.concatenate([
            np.stack([np.clip(x, 268, 850), 246 + 196 * s**1.02 + onda(s) + ancho + 5 * s], 1)[:80],
            np.stack([np.clip(x, 268, 850), 716 - 246 * s**.98 + onda(s) - ancho - 5 * s], 1)[:80][::-1]
        ]), True)
    dentro_[:, 0] = np.maximum(dentro_[:, 0], 268)
    faja = L.mancha(tela, menos=[dentro_])
    L.pinta(faja, N, materia('oro').con(metal=.25, brillo=.1), .04, filo=(4, .14, .14))
    L.tinta(dentro_, 3, materia('oro').tinta, cerrada=True, vivo=.2, dentro=z)
    L.tinta(tela, 4.2, materia('paño-verde').tinta, cerrada=True, vivo=.5)
    for linea, signo in ((arriba, 1), (abajo, -1)):
        q = densa(linea + [0, signo * ancho * .52], cada=17)
        for i in range(1, len(q) - 4):
            t = (q[i + 1] - q[i - 1]) / np.linalg.norm(q[i + 1] - q[i - 1])
            L.tinta(np.array([q[i] - t * 4.6, q[i] + t * 4.6]), 2.4, materia('oro').tinta, punta=None, opaco=.8)
    # hoja bordada
    corteza(L, curva([(352, 476), (384, 482), (420, 470)]), [6, 8, 9], 'oro', 2.6, (2, 3, 3, .4), vetas=0)
    hoja(L, Hoja((404, 476), (694, 474), 152, comba=-.05, dientes=.06, nervios=6), 'oro-claro', tinta=3.6, sombra=(4, 6, 5, .45))
    # presillas: la tela da la vuelta al asta
    for y in (290, 484, 676):
        p = caja(200, y - 25, 82, 50, 12)
        q = L.forma(p, 'paño-verde', vol='infla', redondo=.6, tinta=3.6, sombra=(3, 7, 5, .5), sube=-.14)
        for dy in (-15, 15):
            L.tinta(np.array([[208, y + dy], [276, y + dy]]), 3.2, '#e2b65a', punta=None, dentro=q)
        perla(L, 266, y, 8.5, 'oro', 2.4)
    borla(L, 908, 468, 1.3, 0)
    moño(L, 232, 236, 1.0)
    L.destello(470, 430, 20)
    return L.encuadra()


# ---------- hoja ----------


def hoja_dorada(px=1000):
    L = Lamina(1000, 1000, px, semilla=9)
    corteza(L, curva([(250, 944), (268, 890), (306, 828), (356, 754)], n=16), [40, 34, 28, 20], 'oro', 6.5, None, vetas=1)
    hoja(L,
         Hoja((336, 782), (706, 66), 470, comba=-.055, dientes=.075, nervios=6),
         'oro-claro',
         tinta=6.5,
         contorno=10,
         sombra=(5, 8, 7, .4),
         sube=-.06)
    L.destello(404, 356, 58)
    L.destello(640, 480, 26)
    return L.encuadra()


# ---------- reverso ----------


def reverso(px=1000):
    L = Lamina(1000, 1400, px, semilla=29)
    centro = np.array([500, 700])
    todo = L.mancha(np.array([[-9, -9], [1009, -9], [1009, 1409], [-9, 1409]], float))
    L.pinta(todo, plano(todo), 'rama', -.06)
    M = 92
    lados = [((-20, -20), (1020, -20), (1000 - M, M), (M, M), (0, -.35, 1)),
             ((1020, -20), (1020, 1420), (1000 - M, 1400 - M), (1000 - M, M), (.4, 0, 1)),
             ((1020, 1420), (-20, 1420), (M, 1400 - M), (1000 - M, 1400 - M), (0, .4, 1)),
             ((-20, 1420), (-20, -20), (M, M), (M, 1400 - M), (-.35, 0, 1))]
    r = np.random.default_rng(3)
    for a, b, c, d, n in lados:
        z = L.mancha(np.array([a, b, c, d], float))
        L.pinta(z, plano(z, n), 'rama', -.06)
        a, b, c, d = map(np.array, (a, b, c, d))
        for k in range(8):
            f = (k + .5) / 8 + r.uniform(-.03, .03)
            p, q = a + (d - a) * f, b + (c - b) * f
            t0 = r.uniform(0, .15)
            while t0 < .95:
                t1 = min(t0 + r.uniform(.15, .4), 1)
                t = np.linspace(t0, t1, 12)[:, None]
                w = p + (q - p) * t + r.uniform(-2, 2) * np.sin(t * 9)
                L.tinta(w + [1, 1.4], 1.5, de_tabla('rama', .8), dentro=z, opaco=.4)
                L.tinta(w, 1.9, materia('rama').tinta, dentro=z, opaco=.55)
                t0 = t1 + r.uniform(.02, .12)
        L.tinta(np.array([a, d]), 3, materia('rama').tinta, punta=None)
    # guirnalda tallada en la orilla
    for lado in range(4):
        largo = 1000 if lado % 2 == 0 else 1400
        y = M / 2 + 2
        n = 5 if lado % 2 == 0 else 7
        x0, x1 = 112, largo - 112

        def cae(p):
            p = np.asarray(p, float)
            return {
                0: p,
                1: np.stack([1000 - p[..., 1], p[..., 0]], -1),
                2: np.stack([1000 - p[..., 0], 1400 - p[..., 1]], -1),
                3: np.stack([p[..., 1], 1400 - p[..., 0]], -1)
            }[lado]

        x = np.linspace(x0, x1, 200)
        ola = lambda x: y + 13 * np.sin((x - x0) / (x1 - x0) * n * TAU)
        tallo = cae(np.stack([x, ola(x)], 1))
        for k in range(n * 2):
            xx = x0 + (x1 - x0) * (k + .5) / (n * 2)
            s = 1 if k % 2 == 0 else -1
            b = np.array([xx - 14, ola(xx - 14)])
            hoja(L, Hoja(*cae([b, b + [66, -s * 24]]), 31, comba=.08 * s, nervios=4), 'oro-claro', tinta=2.4, sombra=(2, 3.5, 3, .5))
        filigrana(L, tallo, 8, 'oro-claro', 2.2)
    # paño
    campo = caja(M, M, 1000 - 2 * M, 1400 - 2 * M, 26)
    z = L.mancha(campo)
    X, Y = z.xy
    L.pinta(z, plano(z, (-.05, -.08, 1)), materia('paño-verde').con(agua=.025), -.30, filo=(16, -.14, -.10))
    viñeta = np.clip(np.hypot((X - 500) / 520, (Y - 700) / 760), 0, 1)**2
    L.pon(Zona(L, z.x0, z.y0, (z.m * viñeta).astype(np.float32)), hexa('#5d7a86'), .55, modo='multiplica')
    luz = np.exp(-(((X - 500) / 300)**2 + ((Y - 700) / 380)**2))
    L.pon(Zona(L, z.x0, z.y0, (z.m * luz).astype(np.float32)), hexa('#7fd39a'), .20, modo='suma')
    for j in range(-1, 19):
        for i in range(-1, 12):
            c = np.array([500 + (i - 5) * 78 + (j % 2) * 39, 700 + (j - 8.5) * 72 - 36])
            q = np.concatenate([curva([c + [0, 22], c + [-10, 4], c + [0, -22]], n=8), curva([c + [0, -22], c + [10, 4], c + [0, 22]], n=8)])
            L.tinta(q, 1.8, de_tabla('paño-verde', .66), cerrada=True, vivo=0, dentro=z, opaco=.42)
            L.tinta(np.array([c + [0, 20], c + [0, -10]]), 1.4, de_tabla('paño-verde', .66), dentro=z, opaco=.42)
    L.tinta(campo, 5, '#24120b', cerrada=True, vivo=0)
    for m_, w in ((20, 9), (38, 4)):
        q = caja(M + m_, M + m_, 1000 - 2 * M - 2 * m_, 1400 - 2 * M - 2 * m_, 22)
        L.tinta(q, w + 3.4, materia('oro').tinta, cerrada=True, vivo=0)
        L.tinta(q, w, '#d3a348', cerrada=True, vivo=0)
        L.tinta(q - [w * .16, w * .22], w * .34, '#fdeeb8', cerrada=True, vivo=0, opaco=.8)

    # raíces de oro: un cuarto se repite en los cuatro
    def cuarto(p, sx, sy):
        p = np.array(p, float) - centro
        return p * [sx, sy] + centro

    principal = voluta((560, 566), (.35, -1), 716, 300, 96, 62, -1.75, 9)
    media = voluta((636, 640), (1, -.35), 756, 512, 58, 52, -1.6, 7)
    i, k = int(len(principal) * .16), int(len(principal) * .30)
    alta = voluta(principal[i], (.0, -1), 566, 330, 42, 30, -1.45, 5)
    cima = voluta(alta[int(len(alta) * .30)], (-.2, -1), 556, 208, 36, 160, 1.35, 5)
    # de las más delgadas a la más gruesa: cada rama nace debajo de la que la sostiene
    trazos = [(cima, [10, 9, 8, 7, 5], 7, 1, [(.30, 66, 44, 22)]), (alta, [14, 13, 11, 9, 7, 5], 8, 1, [(.40, -62, 46, 24)]),
              (media, [17, 15, 13, 11, 9, 7, 6], 10, 1, [(.20, 52, 54, 28), (.32, -56, 52, 28), (.52, 62, 50, 26)]),
              (principal, [24, 22, 20, 18, 15, 12, 9, 7], 13, 1, [(.24, -52, 58, 30), (.28, 54, 62, 32), (.40, 58, 60, 31), (.42, -58, 54, 28),
                                                                  (.52, 62, 58, 30), (.62, 66, 54, 28), (.72, 66, 48, 25)])]
    for sx in (1, -1):
        for sy in (1, -1):
            for q, w, b, _, hojas in trazos:
                q = cuarto(q, sx, sy)
                brota(L, q, hojas, 'oro-claro', 2.4, (4, 7, 5, .5), sx * sy)
                filigrana(L, q, w, 'oro-claro', 2.8, sombra=(4, 8, 5, .5), bola=b)
    for sy in (1, -1):
        hoja(L, Hoja(cuarto((500, 400), 1, sy), cuarto((500, 262), 1, sy), 62, comba=0, nervios=5), 'oro-claro', tinta=2.8, sombra=(4, 7, 5, .5))
        corteza(L,
                curva([cuarto((500, 580), 1, sy), cuarto((500, 480), 1, sy),
                       cuarto((500, 392), 1, sy)]), [18, 14, 8],
                'oro',
                2.8, (4, 7, 5, .5),
                vetas=0)
        perla(L, *cuarto((500, 402), 1, sy), 13, 'oro', 2.6)
    for sx in (1, -1):
        hoja(L, Hoja(cuarto((700, 700), sx, 1), cuarto((834, 700), sx, 1), 54, comba=0, nervios=5), 'oro-claro', tinta=2.8, sombra=(4, 7, 5, .5))
        perla(L, *cuarto((702, 700), sx, 1), 12, 'oro', 2.6)
    # medallón
    for g in np.arange(0, 360, 30):
        u = np.array([np.sin(np.radians(g)), -np.cos(np.radians(g))])
        hoja(L, Hoja(centro + u * 150, centro + u * 202, 46, comba=0, nervios=3), 'oro', tinta=2.6, sombra=(3, 6, 5, .5))
    L.forma(elipse(500, 700, 170), 'oro', vol='placa', bisel=17, tinta=4, sombra=(5, 9, 8, .5))
    cordon(L, elipse(500, 700, 153), 15, 'oro', 2.2, sombra=None)
    zd = L.mancha(elipse(500, 700, 142))
    L.pinta(zd, plano(zd, (-.1, -.15, 1)), 'miel', -.04, filo=(12, -.16, -.10))
    for k, q in enumerate((126, 108, 92, 75, 58, 40)):
        a = np.linspace(0, TAU, 90, endpoint=False)
        o = q + 3 * np.sin(a * 3 + k) + 2 * np.sin(a * 5 + 2 * k)
        L.tinta(np.stack([500 + o * np.cos(a), 700 + o * np.sin(a)], 1), 2, materia('miel').tinta, cerrada=True, vivo=0, dentro=zd, opaco=.42)
    L.tinta(elipse(500, 700, 142), 3.6, materia('oro').tinta, cerrada=True, vivo=0)
    # dos hojas de un mismo rabo: iguales de pie y de cabeza
    corteza(L, curva([(478, 756), (488, 716), (512, 684), (522, 644)], n=14), [7, 11, 11, 7], 'oro', 2.8, (3, 5, 4, .5), vetas=0)
    for s in (1, -1):
        hoja(L,
             Hoja(centro + np.array([20, -10]) * s, centro + np.array([-30, -132]) * s, 92, comba=.10, nervios=5, dientes=.05),
             'oro-claro',
             tinta=3,
             sombra=(4, 6, 5, .5))
    perla(L, 500, 700, 13, 'oro', 2.8)
    # esquinas: gema engastada en la madera
    for x in (M / 2 + 1, 1000 - M / 2 - 1):
        for y in (M / 2 + 1, 1400 - M / 2 - 1):
            L.forma(elipse(x, y, 34), 'oro', vol='placa', bisel=9, tinta=3.2, sombra=(3, 5, 5, .5))
            gema(L, elipse(x, y, 24, n=8, giro=22), 'esmeralda', 2.6, semilla=int(x + y))
    return L
