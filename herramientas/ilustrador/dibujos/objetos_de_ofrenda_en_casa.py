"""Objetos de Pueblo Cempasúchil y del Oasis para el cuarto: calabaza, sombrerito, alebrije, botiquín, mecedora, alfombra de pétalos y biombo."""
import numpy as np

from adornos import vela
from espacio import Vista
from flores import CEMPASUCHIL, CEMPASUCHIL_AMARILLO, Pincel, cempasuchil
from lamina import TAU, Lamina, curva, elipse, gira, normales, rampa
from naturaleza import Hoja, corteza, de_tabla, hoja
from objetos_de_ofrenda import _bordada, _fleco
from orfebre import estrella, perla


def calabaza(px=1024):
    """Calabaza tallada con carita valiente, vela dentro y asa de rama."""
    L = Lamina(1024, 1024, px, semilla=121)
    cx, cy = 512, 610
    # gajos: de las orillas hacia el centro, cada uno tapa al anterior
    for x, a, b in ((-262, 118, 208), (262, 118, 208), (-184, 132, 246), (184, 132, 246), (-94, 134, 268), (94, 134, 268), (0, 120, 276)):
        L.forma(curva(np.stack([cx + x + a * np.sign(np.cos(t := np.linspace(0, TAU, 24, endpoint=False))) * np.abs(np.cos(t))**.8, cy + b * np.sign(np.sin(t)) * np.abs(np.sin(t))**.9], 1), True, 6), 'calabaza', tinta=5, sombra=(0, 6, 8, .35), filo=(9, .14, .12))
    r = np.random.default_rng(3)
    for x, b in ((-262, 208), (-184, 246), (-94, 268), (0, 276), (94, 268), (184, 246), (262, 208)):      # vetas de la cáscara
        for _ in range(4):
            u = r.uniform(-.5, .5)
            y0 = r.uniform(-.75, .3)
            t = np.linspace(y0, y0 + r.uniform(.2, .5), 10)
            L.tinta(np.stack([cx + x + 118 * u * np.sqrt(np.clip(1 - t * t, 0, 1)) + 4, cy + b * t], 1), r.uniform(3, 5), ('#b84c0c', '#ffd08a')[r.integers(2)], opaco=.45, vivo=0, punta=(.3, .6))
    # el asa baja por delante y se amarra a los lados
    asa = [(214, 520), (190, 330), (300, 168), (512, 118), (724, 168), (834, 330), (810, 520)]
    corteza(L, curva(np.array(asa, float), n=14), [34, 30, 28, 30, 34], 'madera-oscura', 6, (3, 10, 9, .4), vetas=4, nudos=2, semilla=3)
    for x, y, g in ((300, 176, -150), (706, 164, -30)):                                   # hojitas que retoñan del asa
        u = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        hoja(L, Hoja((x, y), (x, y) + u * 92, 46, comba=.14), 'verde', tinta=3.6, sombra=(2, 6, 5, .35))
    # carita calada: canto grueso, luz de vela adentro
    L.brillo(elipse(cx, cy + 30, 250, 190), 46, '#ffd24a', .28)
    ojo = lambda s: [(cx + s * 58, cy - 34), (cx + s * 74, cy - 92), (cx + s * 122, cy - 128), (cx + s * 176, cy - 112), (cx + s * 190, cy - 54), (cx + s * 152, cy - 4), (cx + s * 92, cy + 4)]
    boca = [(cx - 200, cy + 60), (cx - 148, cy + 92), (cx - 104, cy + 104), (cx - 96, cy + 72), (cx - 48, cy + 80), (cx - 44, cy + 114), (cx, cy + 118), (cx + 60, cy + 112), (cx + 66, cy + 78), (cx + 112, cy + 70), (cx + 120, cy + 100), (cx + 152, cy + 90), (cx + 200, cy + 60),
            (cx + 172, cy + 132), (cx + 110, cy + 184), (cx + 40, cy + 200), (cx + 34, cy + 168), (cx - 18, cy + 168), (cx - 24, cy + 202), (cx - 106, cy + 184), (cx - 170, cy + 132)]
    nariz = [(cx, cy + 6), (cx + 26, cy + 46), (cx, cy + 38), (cx - 26, cy + 46)]
    for q, picos in ((ojo(-1), ()), (ojo(1), ()), (nariz, (0, 1, 3)), (boca, tuple(range(21)))):
        p = curva(np.array(q, float), True, 9, picos=picos)
        canto = L.forma(p, 'calabaza', vol=(0, .55, .8), tinta=6, sombra=None, sube=.10)
        c = p.mean(0)
        dentro = c + (p - c) * [.93, .90] + [0, -7]
        z = L.mancha(dentro)
        m = (dentro.max(0) - dentro.min(0)) / 2
        v = np.hypot((z.xy[0] - c[0]) / (m[0] * 1.5), (z.xy[1] - c[1] - m[1] * .3) / (m[1] * 1.7))
        L.pon(z, rampa(['#fffbe0', '#fff0a0', '#ffd44e', '#ff9f24', '#d9601a'])[(np.clip(v, 0, 1) * 511).astype(int)], dentro=canto)
        L.tinta(dentro, 3, '#a83c0c', cerrada=True, vivo=0, opaco=.7, dentro=canto)
    for s in (-1, 1):                                                                     # chapitas
        L.brillo(elipse(cx + s * 236, cy + 42, 38, 26), 14, '#ff6b5a', .55)
    # tapa cortada en zigzag y su rabo
    tapa = []
    for i, x in enumerate(np.linspace(-172, 172, 11)):
        tapa.append((cx + x, cy - 216 + 40 * np.sqrt(1 - (x / 190)**2) + (12 if i % 2 else -8)))
    L.tinta(np.array(tapa), 7, '#4c1c08', vivo=0, punta=(.05, .05))
    L.tinta(np.array(tapa) + [0, 7], 5, '#ffe27a', vivo=0, punta=(.05, .05), opaco=.9)
    rabo = L.forma(curva([(cx - 50, cy - 246), (cx - 30, cy - 300), (cx - 34, cy - 360), (cx - 4, cy - 384), (cx + 30, cy - 366), (cx + 24, cy - 318), (cx + 34, cy - 276), (cx + 58, cy - 244), (cx + 26, cy - 234), (cx, cy - 244), (cx - 26, cy - 234)], True, 10), 'verde', tinta=5.5, sombra=(2, 8, 7, .45))
    for u in (-16, 0, 16):
        L.tinta(curva([(cx + u * 1.6, cy - 246), (cx + u, cy - 300), (cx + u * .8, cy - 360)]), 4, '#1f5a34', dentro=rabo, opaco=.7, vivo=0)
    zarcillo = np.stack([cx + 60 + 1.9 * (t := np.linspace(0, 70, 120)) + 15 * np.sin(t / 5.2), cy - 268 - 24 * np.sin(t / 24) + 15 * np.cos(t / 5.2)], 1)
    L.cinta(zarcillo, [8, 7, 4], 'verde', 2.8, (1, 5, 4, .35))
    hoja(L, Hoja((cx - 30, cy - 252), (cx - 216, cy - 226), 128, comba=-.12, dientes=.22, nervios=6), 'verde', tinta=4.4, sombra=(2, 9, 8, .45))
    for x, y in ((206, 508), (818, 508)):                                                 # amarres del asa
        for d in (-12, 0, 12):
            L.cinta(curva([(x - 26, y + d - 4), (x, y + d + 6), (x + 26, y + d - 4)], n=8), [11, 12, 11], 'cordel', 2.8, (1, 4, 3, .4))
    return L.encuadra()


def sombrerito(px=1024):
    """Sombrerito charro de fieltro negro, bordado en oro."""
    L = Lamina(1024, 1024, px, semilla=122)
    cx, cy = 512, 610
    # barboquejo detrás
    L.cinta(curva([(250, 640), (300, 800), (430, 896), (512, 906), (594, 896), (724, 800), (774, 640)], n=14), [13, 13], 'moño', 3.4, (2, 6, 5, .35))
    ala = np.array([(cx - 444, cy - 66), (cx - 300, cy - 118), (cx - 120, cy - 138), (cx, cy - 142), (cx + 120, cy - 138), (cx + 300, cy - 118), (cx + 444, cy - 66), (cx + 452, cy + 6), (cx + 340, cy + 108), (cx + 160, cy + 164), (cx, cy + 176), (cx - 160, cy + 164), (cx - 340, cy + 108), (cx - 452, cy + 6)], float)
    p = curva(ala, True, 12)
    L.forma(p + [0, 16], 'fieltro', vol='placa', tinta=7, sombra=(0, 20, 18, .45), sube=-.05)
    c = np.array([cx, cy + 16.0])
    z = L.forma(p, 'fieltro', vol=(0, -.45, .9), tinta=6, sombra=None, sube=.05, filo=(8, .16, .10))
    for f, g, m in ((.965, 11, 'oro-claro'), (.90, 5, 'oro')):                             # cordones de la orilla
        q = c + (p - c) * f
        L.cinta(np.concatenate([q, q[:1]]), [g, g], m, 2.4, (0, 3, 2, .35), dentro=z)
    n = 34
    borde = lambda f, i, m=n: (c + (p - c) * f)[int((i / m) * len(p)) % len(p)]
    for i in range(n * 2):                                                                # greca de ondas entre los cordones
        a, b = borde(.94, i, n * 2), borde(.925, i + 1, n * 2)
        if i % 2 == 0:
            L.pon(L.mancha(elipse(*((a + b) / 2), 5.5, 4)), '#ffe88a', dentro=z)
    for i in range(12):                                                                   # flores, estrellas y guías del ala
        q = borde(.76, i + .5, 12)
        s = .74 + .30 * np.clip((q[1] - cy + 100) / 260, 0, 1)
        if i % 2:
            estrella(L, *q, 34 * s, 'oro-claro', 3, sombra=(1, 3, 3, .35))
        else:
            _bordada(L, *q, 40 * s, 'papel-rosa', i * 20, z)
        a = borde(.76, i + 1, 12)                                                         # entre motivo y motivo, dos hojitas y tres cuentas
        fuera = (a - c) / np.linalg.norm(a - c)
        lado = np.array([-fuera[1], fuera[0] * .6])
        for d in (-1, 1):
            L.forma(Hoja(a + lado * d * 5 * s, a + lado * d * 40 * s, 17 * s, comba=.12 * d).orilla, 'oro-claro', tinta=2.2, sombra=(0, 2, 2, .3), dentro=z)
        for d in (-1, 0, 1):
            perla(L, *(a + fuera * d * 13 * s), (5, 7, 5)[d + 1] * s, 'oro-claro', 1.8, None, dentro=z)
    L.sombra(L.mancha(elipse(cx, cy + 14, 218, 62)), 0, 10, 16, .6)
    copa = L.forma(curva([(cx - 206, cy + 2), (cx - 186, cy - 120), (cx - 140, cy - 280), (cx - 96, cy - 386), (cx - 36, cy - 414), (cx, cy - 396), (cx + 36, cy - 414), (cx + 96, cy - 386), (cx + 140, cy - 280), (cx + 186, cy - 120), (cx + 206, cy + 2), (cx + 120, cy + 48), (cx, cy + 62), (cx - 120, cy + 48)], True, 14), 'fieltro', tinta=6.5, sombra=None, filo=(9, .16, .12), sube=.03)
    for s in (-1, 1):                                                                     # pellizcos de la copa
        L.brillo(curva(np.array([(cx + s * 70, cy - 372), (cx + s * 96, cy - 300), (cx + s * 84, cy - 226), (cx + s * 58, cy - 296)]), True, 8), 15, '#05040c', .6)
        L.tinta(curva([(cx + s * 60, cy - 380), (cx + s * 82, cy - 300), (cx + s * 74, cy - 230)]), 5, '#9a9ac0', dentro=copa, opaco=.5, vivo=0, punta=(.3, .6))
    _bordada(L, cx, cy - 214, 60, 'papel-rosa', 0, copa, petalos=8)                        # bordado del frente
    for s in (-1, 1):
        guia = curva([(cx + s * 50, cy - 178), (cx + s * 104, cy - 160), (cx + s * 132, cy - 206), (cx + s * 100, cy - 236), (cx + s * 84, cy - 206), (cx + s * 104, cy - 196)], n=14)
        L.cinta(guia, [9, 8, 5], 'oro-claro', 2.2, (0, 3, 2, .35), dentro=copa)
        for a, b in (((52, -254), (92, -290)), ((40, -166), (66, -132)), ((14, -286), (22, -340))):
            u, v = np.array([cx + s * a[0], cy + a[1]]), np.array([cx + s * b[0], cy + b[1]])
            q = Hoja(u, v, 26, comba=.1 * s).orilla
            L.forma(q, 'oro-claro', tinta=2.4, sombra=(0, 3, 2, .35), dentro=copa)
        perla(L, cx + s * 138, cy - 126, 9, 'oro-claro', 2.4, dentro=copa)
    cinta = np.concatenate([curva([(cx - 199, cy - 40), (cx - 110, cy + 2), (cx, cy + 14), (cx + 110, cy + 2), (cx + 199, cy - 40)], n=14), curva([(cx + 207, cy + 4), (cx + 118, cy + 50), (cx, cy + 64), (cx - 118, cy + 50), (cx - 207, cy + 4)], n=14)])
    zc = L.forma(cinta, 'corazon', tinta=5, sombra=(0, 6, 5, .4), filo=(4, .16, .12))
    for t in np.linspace(.05, .95, 15):
        x = cx - 200 + 400 * t
        y = cy - 14 + 54 * np.sqrt(1 - ((x - cx) / 212)**2)
        L.forma(np.array([(x, y - 13), (x + 9, y), (x, y + 13), (x - 9, y)]), 'oro-claro', tinta=2.2, sombra=None, dentro=zc)
    L.forma(elipse(cx, 904, 18, 20), 'oro', tinta=4, sombra=(1, 4, 3, .4))                  # broche y borlas del barboquejo
    for s in (-1, 1):
        L.cinta(np.array([(cx, 918), (cx + s * 16, 948), (cx + s * 22, 966)], float), [9, 9], 'moño', 2.8, None)
        for d in (-9, 0, 9):
            L.cinta(np.array([(cx + s * 22, 966), (cx + s * 22 + d * .8, 988), (cx + s * 24 + d * 1.4, 1006)], float), [10, 9, 5], 'oro-claro', 2.4, None)
    return L.encuadra()


def alebrije(px=1024):
    """Alebrije tallado: criatura con alas de mariposa, cola en espiral y puntos y rayas por todo el cuerpo."""
    L = Lamina(1024, 1024, px, semilla=123)
    puntos = lambda z, q, c, borde='#ffffff': [(L.pon(L.mancha(elipse(x, y, s, s)), c, dentro=z), L.pon(L.mancha(elipse(x, y, s * .45, s * .45)), borde, dentro=z)) for x, y, s in q]
    # base de madera
    L.forma(elipse(512, 908, 316, 62), 'madera-clara', tinta=6, sombra=(0, 14, 14, .4), sube=-.15)
    base = L.forma(elipse(512, 888, 316, 62), 'madera-clara', vol=(0, -.55, .85), tinta=5.5, sombra=None)
    for f in (.80, .56, .30):
        L.tinta(elipse(506, 890, 316 * f, 62 * f), 3.6, '#8a4e20', cerrada=True, dentro=base, opaco=.6, vivo=.4)
    for i in range(18):
        a = np.radians(8 + 164 / 17 * i)
        L.pon(L.mancha(elipse(512 + 316 * np.cos(a), 899 + 62 * np.sin(a), 8, 7)), ('#ff6bb5', '#ffe066', '#7fd3ff')[i % 3])
    # alas de atrás hacia adelante
    for s in (-1, 1):
        f = lambda q: np.array([(512 + s * (x - 512), y) for x, y in q], float)
        for q, claro in (([(560, 610), (680, 560), (800, 580), (846, 668), (780, 740), (660, 730), (584, 690)], 1), ([(556, 570), (610, 420), (720, 300), (852, 236), (930, 290), (916, 420), (826, 540), (690, 610)], 0)):
            z = L.forma(curva(f(q), True, 12), 'ala-verde', tinta=6, sombra=(3, 12, 10, .4), filo=(8, .16, .12))
            m = f(q).mean(0)
            for k, mat in ((.68, 'papel-rosa'), (.40, 'sol')):
                L.forma(m + (curva(f(q), True, 12) - m) * k, mat, tinta=3.6, sombra=None, dentro=z, filo=(4, .12, .10))
            r = f([(562, 590)])[0]
            for x, y in f(q)[1:6]:                                                        # varillas y puntos de la orilla
                L.tinta(np.array([r, (r + [x, y]) / 2, r + ([x, y] - r) * .92]), 4.5, '#2f7a28', dentro=z, opaco=.55, vivo=0, punta=(.1, .5))
            o = m + (curva(f(q), True, 12) - m) * .87
            puntos(z, [(*o[i], 9) for i in range(0, len(o), len(o) // 14)], '#ffffff', '#ff8c36')
    # cola en espiral, con anillos
    t = np.linspace(0, 1, 170)
    giro = 2.55 * TAU * t**1.15
    radio = 128 * (1 - t)**.72 + 12
    c = np.array([230, 742])
    espiral = np.stack([c[0] + radio * np.cos(1.15 - giro), c[1] + radio * np.sin(1.15 - giro)], 1)
    eje = np.concatenate([curva([(500, 832), (420, 870), (340, 876), espiral[0]], n=16)[:-1], espiral])
    cola = L.cinta(eje, [84, 76, 68, 60, 50, 40, 30, 20], 'alebrije', 5.5, (3, 12, 10, .45), filo=(6, .14, .12))
    n = normales(cola.eje)
    for i, u in enumerate(np.linspace(.06, .97, 25)):                                     # anillos que siguen el grueso de la cola
        j = int(u * (len(cola.eje) - 1))
        c, w, m = cola.eje[j], cola.w[j], cola.eje[min(j + 6, len(cola.eje) - 1)] - cola.eje[j]
        L.tinta(curva(np.array([c - n[j] * w, c + m * .6, c + n[j] * w])), max(w * .36, 4), ('#ff6bb5', '#ffe066')[i % 2], dentro=cola, vivo=0, punta=None)
    # cuerpo sentado
    for s in (-1, 1):                                                                     # patas de atrás
        z = L.forma(curva([(512 + s * 60, 720), (512 + s * 150, 716), (512 + s * 196, 790), (512 + s * 190, 862), (512 + s * 120, 890), (512 + s * 50, 880)], True, 12), 'alebrije', tinta=5.5, sombra=(2, 8, 8, .4))
        for i, k in enumerate((56, 40, 24)):
            L.tinta(elipse(512 + s * 128, 792, k, k * .92), 7, ('#ff6bb5', '#ffe066', '#ff6bb5')[i], cerrada=True, dentro=z, vivo=0)
        L.pon(L.mancha(elipse(512 + s * 128, 792, 11, 10)), '#ffe066', dentro=z)
    cuerpo = L.forma(curva([(512, 520), (606, 560), (640, 680), (628, 800), (570, 876), (512, 888), (454, 876), (396, 800), (384, 680), (418, 560)], True, 12), 'alebrije', tinta=6, sombra=(0, 8, 8, .4), filo=(8, .14, .14))
    panza = L.forma(curva([(512, 650), (574, 690), (580, 780), (546, 846), (512, 856), (478, 846), (444, 780), (450, 690)], True, 12), 'sol', tinta=4, sombra=None, dentro=cuerpo)
    for i, y in enumerate(range(700, 850, 30)):
        L.tinta(curva([(452, y - 6), (482, y + 8), (512, y + 12), (542, y + 8), (572, y - 6)]), 9, ('#ff8c36', '#ff6bb5')[i % 2], dentro=panza, vivo=0, punta=(.2, .2))
    puntos(cuerpo, [(412, 660, 10), (404, 706, 9), (408, 752, 8), (612, 660, 10), (620, 706, 9), (616, 752, 8)], '#ffe066', '#ff6bb5')
    for s in (-1, 1):                                                                     # patitas de adelante
        z = L.forma(curva([(512 + s * 86, 700), (512 + s * 112, 780), (512 + s * 108, 860), (512 + s * 100, 902), (512 + s * 52, 906), (512 + s * 34, 884), (512 + s * 48, 800), (512 + s * 42, 716)], True, 10), 'alebrije', tinta=5.5, sombra=(1, 8, 7, .4))
        for i, y in enumerate((752, 782, 812)):
            L.tinta(curva([(512 + s * 38, y), (512 + s * 76, y + 9), (512 + s * 116, y)]), 10, ('#ff6bb5', '#ffe066', '#ff6bb5')[i], dentro=z, vivo=0, punta=None)
        for d in (-20, 0, 20):
            L.tinta(np.array([(512 + s * 72 + d, 884), (512 + s * 72 + d * 1.1, 904)]), 4.5, '#143a66', dentro=z, vivo=0, punta=(.3, .1))
    # cabeza grande con cuernitos, orejas y hocico
    for s in (-1, 1):
        f = lambda q: np.array([(512 + s * x, y) for x, y in q], float)
        oreja = L.forma(curva(f([(96, 270), (150, 168), (236, 110), (262, 168), (248, 268), (180, 340)]), True, 12, picos=(2,)), 'alebrije', tinta=6, sombra=(2, 8, 8, .4))
        L.forma(curva(f([(128, 268), (170, 196), (228, 150), (238, 200), (222, 260), (172, 308)]), True, 12, picos=(2,)), 'papel-rosa', tinta=3.6, sombra=None, dentro=oreja)
        cuerno = L.forma(curva(f([(38, 260), (44, 190), (84, 128), (88, 122), (96, 168), (92, 250)]), True, 10, picos=(3,)), 'sol', tinta=5, sombra=(1, 6, 5, .4))
        for y in (160, 188, 216, 242):
            L.tinta(f([(30, y + 6), (66, y + 12), (110, y - 4)]), 5, '#ff8c36', dentro=cuerno, vivo=0, punta=None)
    cabeza = L.forma(curva([(512, 236), (640, 252), (724, 340), (728, 440), (664, 530), (572, 566), (512, 572), (452, 566), (360, 530), (296, 440), (300, 340), (384, 252)], True, 14), 'alebrije', tinta=6.5, sombra=(0, 14, 14, .45), filo=(9, .14, .14))
    for s in (-1, 1):
        f = lambda q: np.array([(512 + s * x, y) for x, y in q], float)
        L.forma(curva(f([(20, 370), (76, 300), (164, 306), (196, 384), (158, 452), (80, 456), (30, 424)]), True, 12), 'papel-rosa', tinta=4, sombra=None, dentro=cabeza)
        ojo = L.forma(elipse(512 + s * 106, 384, 52, 60), 'carbon-suave', tinta=5, sombra=None)
        L.forma(elipse(512 + s * 106, 390, 41, 48), 'rebozo', tinta=2, sombra=None, dentro=ojo, sube=.1)
        L.pon(L.mancha(elipse(512 + s * 106, 390, 23, 30)), '#120b18', dentro=ojo)
        L.pon(L.mancha(elipse(512 + s * 106 - 15, 364, 16, 19, 15)), '#ffffff', dentro=ojo)
        L.pon(L.mancha(elipse(512 + s * 106 + 16, 412, 8, 9)), '#ffffff', .9, ojo)
        L.brillo(elipse(512 + s * 160, 474, 30, 19), 9, '#ff8c9c', .8)
        for i, (x, y, g) in enumerate(((206, 340, 9), (212, 372, 8), (206, 404, 7))):
            puntos(cabeza, [(512 + s * x, y, g)], '#ffe066', '#ff6bb5')
        for i in range(3):
            L.tinta(f([(150 - 16 * i, 498 + 14 * i), (176 - 16 * i, 516 + 12 * i)]), 8, ('#ffe066', '#ff6bb5', '#ffe066')[i], dentro=cabeza, vivo=0, punta=(.2, .4))
    for i, y in enumerate((262, 288, 314)):                                               # rayas de la frente
        L.tinta(curva([(512 - 46 + 12 * i, y - 8), (512, y + 12), (512 + 46 - 12 * i, y - 8)]), 10, ('#ffe066', '#ff6bb5', '#ffe066')[i], dentro=cabeza, vivo=0, punta=(.3, .3))
    hocico = L.forma(curva([(512, 446), (566, 456), (586, 494), (556, 532), (512, 540), (468, 532), (438, 494), (458, 456)], True, 10), 'azucar', tinta=4.4, sombra=(0, 5, 5, .3))
    L.forma(curva([(512, 482), (486, 464), (494, 450), (530, 450), (538, 464)], True, 8), 'corazon', tinta=3.4, sombra=(0, 2, 2, .3))
    L.tinta(curva([(478, 498), (494, 514), (512, 500), (530, 514), (546, 498)]), 5.5, '#143a66', dentro=hocico, vivo=0, punta=(.15, .15))
    return L.encuadra()


def _frasco(L, x, y, k, forma, color, claro, oscuro, corcho=True):
    """Frasquito de poción: vidrio, líquido, burbujas, etiqueta, corcho y su brillo."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    formas = {
        'bola': ([(-24, -150), (-24, -112), (-60, -92), (-76, -52), (-66, -14), (-36, 0), (36, 0), (66, -14), (76, -52), (60, -92), (24, -112), (24, -150)], -78),
        'cono': ([(-20, -160), (-20, -108), (-72, -20), (-66, 0), (66, 0), (72, -20), (20, -108), (20, -160)], -72),
        'alto': ([(-20, -190), (-20, -160), (-42, -142), (-44, -8), (-34, 0), (34, 0), (44, -8), (42, -142), (20, -160), (20, -190)], -112),
        'gota': ([(-20, -168), (-20, -128), (-36, -104), (-64, -62), (-62, -20), (-34, 0), (34, 0), (62, -20), (64, -62), (36, -104), (20, -128), (20, -168)], -80),
        'cuadro': ([(-24, -140), (-24, -112), (-58, -98), (-60, -6), (-50, 0), (50, 0), (60, -6), (58, -98), (24, -112), (24, -140)], -74),
    }
    q, nivel = formas[forma]
    p = curva(np.array(q, float), True, 9, picos=(0, len(q) - 1))
    z = L.mancha(f(p))
    L.sombra(z, 2, 8, 7, .45)
    L.pon(z, '#eaf6ff', .88)
    agua = L.mancha(f([(-120, nivel), (120, nivel), (120, 20), (-120, 20)]))
    agua.m = agua.m * L.cruce(agua, z)
    v = np.clip((agua.xy[1] - (y + nivel * k)) / (-nivel * k), 0, 1)
    L.pon(agua, rampa([claro, color, oscuro])[(v * 511).astype(int)], .95)
    ancho = np.abs(p[np.abs(p[:, 1] - nivel) < 6, 0]).max()
    L.pon(L.mancha(f(elipse(0, nivel, ancho - 4, 8))), claro, .95, z)
    for i, (a, b, s) in enumerate(((-26, -30, 5), (18, -44, 4), (30, -22, 6), (-8, -56, 3.4), (-38, -52, 3.6))):
        L.tinta(f(elipse(a, b, s, s)), 2.2, '#ffffff', cerrada=True, dentro=z, opaco=.8, vivo=0)
    L.forma(f([(-30, -58), (30, -62), (32, -22), (-28, -18)]), 'carta', vol='placa', bisel=1, tinta=2.4, sombra=(1, 2, 2, .3))      # etiqueta con dibujito
    c = f([(1, -40)])[0]
    if forma in ('bola', 'cuadro'):
        L.pon(L.mancha(curva(np.array([(0, 11), (-13, -2), (-8, -11), (0, -6), (8, -11), (13, -2)]) * k + c, True, 6, picos=(0, 3))), color)
    elif forma == 'cono':
        a = np.arange(10) * np.pi / 5
        s = np.where(np.arange(10) % 2 == 0, 14, 6.4) * k
        L.pon(L.mancha(np.stack([c[0] + s * np.sin(a), c[1] - s * np.cos(a)], 1)), oscuro)
    else:
        L.pon(L.mancha(curva(np.array([(0, -14), (10, 2), (0, 11), (-10, 2)]) * k + c, True, 6, picos=(0,))), oscuro)
    arriba = q[0][1]
    if corcho:
        L.forma(f([(-19, arriba - 26), (19, arriba - 26), (16, arriba + 12), (-16, arriba + 12)]), 'corcho', vol='placa', bisel=4 * k, tinta=3, sombra=None)
    boca = -q[0][0] + 7
    L.forma(f(curva([(-boca, arriba - 5), (boca, arriba - 5), (boca, arriba + 9), (-boca, arriba + 9)], True, 5)), 'cristal', tinta=2.8, sombra=(0, 3, 2, .3))
    L.tinta(f(curva([(q[3][0] + 13, q[3][1] + 8 if forma != 'cono' else -34), (q[3][0] + 11, -40), (q[3][0] + 20, -16)])), 7 * k, '#ffffff', dentro=z, opaco=.75, vivo=0, punta=(.2, .4))
    L.tinta(f(p), 4 * k**.5, oscuro, cerrada=True, vivo=.4)


def botiquin(px=1024):
    """Repisa de la Botica con cinco pociones."""
    L = Lamina(1024, 1024, px, semilla=124)
    # respaldo con copete
    copete = [(150, 420), (150, 300), (212, 250), (300, 240), (372, 190), (440, 126), (512, 104), (584, 126), (652, 190), (724, 240), (812, 250), (874, 300), (874, 420)]
    fondo = np.concatenate([curva(np.array(copete, float), n=12), [(874, 846), (150, 846)]])
    z = L.forma(fondo, 'madera-oscura', vol='placa', bisel=12, tinta=7, sombra=(0, 16, 16, .4), sube=-.06)
    r = np.random.default_rng(8)
    for x in np.linspace(222, 802, 9):
        L.tinta(np.array([(x, 210), (x + 3, 500), (x, 846)], float), 4, '#260f06', dentro=z, opaco=.7, vivo=0, punta=None)
        L.tinta(np.array([(x + 5, 210), (x + 8, 500), (x + 5, 846)], float), 2.6, '#c48a56', dentro=z, opaco=.4, vivo=0, punta=None)
        for _ in range(4):
            a, b = x + r.uniform(12, 58), r.uniform(260, 760)
            L.tinta(np.array([(a, b), (a + 3, b + 26), (a - 1, b + 58)]), 2.8, ('#552a12', '#b57a48')[r.integers(2)], dentro=z, opaco=.5, vivo=0, punta=(.4, .5))
    L.brillo(elipse(512, 520, 300, 210), 70, '#ffc98a', .22)
    luna = np.concatenate([elipse(506, 206, 58, 58, de=62, a=298), curva([(534, 156), (504, 180), (498, 208), (510, 238), (534, 257)], n=8)])
    L.forma(luna, 'oro', tinta=4.4, sombra=(1, 6, 5, .45))
    estrella(L, 556, 200, 24, 'oro-claro', 3.2)
    for s in (-1, 1):
        cempasuchil(L, 512 + s * 250, 284, 42, giro=20 * s, semilla=9 + s, hojas=((150 if s < 0 else 30, 1.7), (200 if s < 0 else -20, 1.6)), mat='cempasuchil-naranja')

    def repisa(y, x0, x1):
        L.forma(np.array([(x0, y), (x1, y), (x1 + 22, y + 26), (x0 - 22, y + 26)], float), 'madera-clara', vol=(0, -.7, .7), tinta=5, sombra=None)
        q = L.forma(np.array([(x0 - 22, y + 26), (x1 + 22, y + 26), (x1 + 22, y + 62), (x0 - 22, y + 62)], float), 'madera-oscura', vol='placa', bisel=7, tinta=5.5, sombra=(0, 14, 12, .5))
        for i in range(9):
            a = x0 + (x1 - x0) * r.uniform(0, .85)
            L.tinta(np.array([(a, y + 36 + (i % 3) * 9), (a + 60, y + 38 + (i % 3) * 9), (a + 130, y + 35 + (i % 3) * 9)]), 3, '#260f06', dentro=q, opaco=.55, vivo=0, punta=(.3, .4))
        for i, x in enumerate(np.linspace(x0 + 10, x1 - 10, 13)):
            L.pon(L.mancha(elipse(x, y + 44, 5, 5)), ('#ffcf3f', '#ff6bb5')[i % 2], dentro=q)

    repisa(516, 170, 854)
    for x, k, *q in ((318, 1.18, 'cono', '#8fe06a', '#d8ffb8', '#3f8f36'), (512, 1.20, 'alto', '#c9a7ff', '#f0e2ff', '#6d44ae'), (706, 1.20, 'gota', '#7fd3ff', '#dcf6ff', '#2f7fc0')):
        _frasco(L, x, 532, k, *q)
    repisa(796, 170, 854)
    for x, k, *q in ((386, 1.26, 'bola', '#ff6bb5', '#ffd0ea', '#b81e6a'), (650, 1.30, 'cuadro', '#ffb23c', '#ffe9b0', '#c2600c')):
        _frasco(L, x, 812, k, *q)
    for x in (232, 800):                                                                  # manojo de hierbas y frasquito de semillas
        if x < 500:
            for d, l in ((-26, 96), (0, 122), (24, 100)):
                hoja(L, Hoja((x, 790), (x + d * 1.6, 790 - l), 40, comba=d / 200), 'verde', tinta=3.2, sombra=(1, 5, 4, .35))
            L.cinta(curva([(x - 22, 776), (x, 784), (x + 22, 776)], n=8), [13, 13], 'cordel', 2.8, (0, 3, 2, .35))
            L.cinta(np.array([(x, 780), (x, 808)], float), [22, 26], 'verde', 3, None)
        else:
            L.forma(curva([(x - 34, 728), (x + 34, 728), (x + 38, 806), (x - 38, 806)], True, 5, picos=(0, 1)), 'barro', tinta=4, sombra=(1, 6, 5, .4))
            L.forma(elipse(x, 728, 34, 10), 'tierra', vol=(0, -.4, .9), tinta=3.4, sombra=None)
            L.tinta(np.array([(x - 36, 764), (x, 772), (x + 36, 764)], float), 7, '#ffcf3f', vivo=0, punta=None)
    for x in (300, 420, 604, 724):                                                        # ganchos con listón para las hierbas
        L.cinta(curva([(x, 858), (x + 2, 884), (x + 18, 892), (x + 24, 876)], n=8), [9, 9, 7], 'laton', 2.8, (1, 4, 3, .4))
    return L.encuadra()


def mecedora(px=1024):
    """Mecedora de palma del abuelo, con su cojín bordado y el rebozo colgado."""
    L = Lamina(1024, 1024, px, semilla=125)
    V = Vista(520, 860, 1.0, 30, 16)
    m, o = 'madera-clara', dict(sombra=(2, 6, 5, .35))
    w, hondo = 330, 300                                                                   # ancho y fondo del asiento
    arco = lambda x: [(x, y, 46 * ((y - 130) / 270)**2) for y in np.linspace(-160, 440, 26)]
    V.barra(L, arco(w), [30, 32, 26], m, 5, **o)
    # patas y travesaños de atrás
    V.barra(L, [(w, hondo, 24), (w, hondo + 20, 300), (w, hondo + 78, 700)], [30, 34, 28], m, 5, **o)
    V.barra(L, [(0, hondo + 4, 110), (w, hondo + 4, 110)], 22, m, 4.4, **o)
    V.barra(L, [(w, 0, 8), (w, 4, 250), (w, -6, 392)], [30, 34, 28], m, 5, **o)
    V.barra(L, [(w, 0, 120), (w, hondo, 126)], 20, m, 4.4, **o)
    V.barra(L, [(0, hondo, 24), (0, hondo + 20, 300), (0, hondo + 78, 700)], [30, 34, 28], m, 5, **o)
    # respaldo de palma tejida
    R = lambda u, v: (w * u, hondo + 22 + 56 * v, 330 + 320 * v)
    zr = L.forma(V([R(.03, 0), R(.97, 0), R(.97, 1), R(.03, 1)]), 'palma', vol=V.normal((0, -1, .1)), tinta=4.6, sombra=(0, 6, 6, .35))
    n = 9
    for i in range(n):                                                                    # petatillo: cada cuadro va a un lado
        for j in range(n):
            u0, v0, d = .03 + .94 * i / n, j / n, .94 / n
            for t in (.2, .5, .8):
                q = [R(u0 + d * .08, v0 + t / n), R(u0 + d * .92, v0 + t / n)] if (i + j) % 2 else [R(u0 + d * t, v0 + .08 / n), R(u0 + d * t, v0 + .92 / n)]
                L.tinta(V(q), 4.2, ('#b98a3c', '#a8762c')[(i + j) % 2], dentro=zr, opaco=.75, vivo=0, punta=(.1, .1))
    for i in range(n + 1):
        L.tinta(V([R(.03 + .94 * i / n, 0), R(.03 + .94 * i / n, 1)]), 2, '#8a6428', dentro=zr, opaco=.4, vivo=0, punta=None)
        L.tinta(V([R(.03, i / n), R(.97, i / n)]), 2, '#8a6428', dentro=zr, opaco=.4, vivo=0, punta=None)
    V.barra(L, [(0, hondo + 24, 322), (w, hondo + 24, 322)], 28, m, 4.8, **o)
    cabecera = [(-6, hondo + 80, 668), (w * .25, hondo + 84, 712), (w * .5, hondo + 86, 726), (w * .75, hondo + 84, 712), (w + 6, hondo + 80, 668)]
    V.barra(L, curva3(cabecera), [44, 58, 64, 58, 44], m, 5.4, **o)
    c = V(w * .5, hondo + 74, 716)
    _bordada(L, *c, 26, 'papel-rosa', 0, centro='sol')
    for s in (-1, 1):
        L.forma(Hoja(c + [s * 34, 2], c + [s * 88, 4], 22, comba=.1 * s).orilla, 'verde', tinta=2.8, sombra=(0, 2, 2, .3))
    # asiento
    A = lambda u, v: (w * u, hondo * v, 262)
    V.cara(L, [(0, 0, 262), (w, 0, 262), (w, 0, 232), (0, 0, 232)], m, (0, -1, 0), tinta=5)
    V.cara(L, [(0, 0, 262), (0, hondo, 262), (0, hondo, 232), (0, 0, 232)], m, (-1, 0, 0), tinta=5)
    za = L.forma(V([A(0, 0), A(1, 0), A(1, 1), A(0, 1)]), 'palma', vol=V.normal((0, 0, 1)), tinta=5, sombra=None)
    for i in range(1, 12):
        L.tinta(V([A(i / 12, 0), A(i / 12, 1)]), 3.4, '#b98a3c', dentro=za, opaco=.7, vivo=0, punta=None)
        L.tinta(V([A(0, i / 12), A(1, i / 12)]), 3.4, '#b98a3c', dentro=za, opaco=.7, vivo=0, punta=None)
    V.barra(L, [(-4, -2, 256), (w + 4, -2, 256)], 32, m, 5, **o)
    V.barra(L, [(0, 0, 128), (w, 0, 128)], 22, m, 4.6, **o)
    V.barra(L, [(0, 0, 74), (w, 0, 74)], 18, m, 4.2, **o)
    # cojín
    q = V([(26, 20, 268), (w - 26, 14, 268), (w - 14, hondo - 60, 268), (34, hondo - 56, 268)])
    m0 = q.mean(0)
    borde = curva(np.array([q[0] + [-8, -14], (q[0] + q[1]) / 2 + [0, 16], q[1] + [10, -14], (q[1] + q[2]) / 2 + [14, -22], q[2] + [2, -46], (q[2] + q[3]) / 2 + [0, -62], q[3] + [-6, -46], (q[3] + q[0]) / 2 + [-14, -20]]), True, 12)
    cojin = L.forma(borde, 'papel-rosa', tinta=5.4, sombra=(0, 10, 8, .45), filo=(8, .14, .14))
    L.tinta(m0 + [0, -22] + (borde - m0 - [0, -22]) * .88, 3.6, '#ffe2f1', cerrada=True, dentro=cojin, vivo=0, opaco=.8)
    for (dx, dy), r, mat in (((-4, -24), 34, 'papel-naranja'), ((-86, -14), 22, 'sol'), ((84, -34), 22, 'sol'), ((-44, -48), 15, 'azucar'), ((44, -8), 15, 'azucar')):
        _bordada(L, m0[0] + dx, m0[1] + dy, r, mat, 12, cojin, centro='corazon' if mat != 'papel-naranja' else 'sol')
    # brazos, y lo de enfrente
    for x in (w, 0):
        if x == 0:
            V.barra(L, arco(0), [30, 32, 26], m, 5, **o)
            V.barra(L, [(0, 0, 120), (0, hondo, 126)], 20, m, 4.4, **o)
            V.barra(L, [(0, 0, 8), (0, 4, 250), (0, -6, 392)], [30, 34, 28], m, 5, **o)
        V.barra(L, curva3([(x, -46, 384), (x, -10, 400), (x, 130, 404), (x, hondo + 36, 432)]), [42, 40, 34, 30], m, 5, **o)
        L.forma(elipse(*V(x, -46, 384), 21, 19), 'madera-cortada', tinta=4.4, sombra=None)
        L.tinta(elipse(*V(x, -46, 384), 10, 9), 3, '#8a4e20', cerrada=True, vivo=0)
    # rebozo colgado del respaldo
    a, b = V(18, hondo + 82, 706), V(150, hondo + 84, 730)
    for i, x in enumerate(np.linspace(a[0] - 16, b[0] - 14, 6)):
        _fleco(L, x, a[1] + 268 - 6 * i, 50, 0, 'oro-claro')
    z = L.forma(curva([a + [-26, -6], a + [6, -44], b + [-30, -38], b + [8, -8], b + [4, 120], b + [0, 262], a + [58, 282], a + [-28, 278], a + [-34, 130]], True, 12, picos=(5, 7)), 'rebozo', tinta=5.4, sombra=(3, 12, 10, .45), filo=(7, .12, .14))
    for i in range(4):
        x = a[0] - 6 + i * 28
        L.tinta(curva([(x + 6, a[1] - 20), (x, a[1] + 110), (x + 4, a[1] + 262)]), 5, '#2c1254', dentro=z, opaco=.55, vivo=0, punta=(.3, .4))
    _bordada(L, a[0] + 30, a[1] + 186, 34, 'papel-naranja', 0, z)
    _bordada(L, a[0] + 62, a[1] + 110, 24, 'papel-rosa', 20, z)
    L.tinta(np.array([a + [-30, 250], a + [40, 256], b + [2, 238]]), 6, '#ffcf3f', dentro=z, vivo=0, punta=None)
    return L.encuadra()


def curva3(p, n=10):
    """La curva suave de ``curva``, para puntos con fondo."""
    p = np.asarray(p, float)
    a, b = curva(p[:, :2], n=n), curva(p[:, [0, 2]], n=n)
    return np.column_stack([a, np.interp(np.linspace(0, 1, len(a)), np.linspace(0, 1, len(b)), b[:, 1])])


def alfombra(px=1024):
    """Camino de pétalos de cempasúchil en curva, con velitas a los lados."""
    L = Lamina(1024, 1024, px, semilla=126)
    eje = curva([(700, 178), (600, 236), (470, 306), (404, 392), (470, 494), (590, 590), (620, 706), (540, 846)], n=30)
    t = np.linspace(0, 1, len(eje))
    ancho = np.interp(t, [0, .3, .6, 1], [118, 190, 268, 390]) / 2
    en = lambda u, v: np.array([np.interp(u, t, eje[:, 0]) + v * np.interp(u, t, ancho), np.interp(u, t, eje[:, 1]) + abs(v)**2 * -8])
    r = np.random.default_rng(6)
    izq, der = np.array([en(u, -1) for u in t]), np.array([en(u, 1) for u in t])
    L.brillo(np.concatenate([izq, der[::-1]]), 40, '#ffb36b', .35)
    L.forma(np.concatenate([izq, [en(1, v) + [0, 26 * (1 - v * v)] for v in np.linspace(-1, 1, 16)], der[::-1]]), 'cempasuchil-naranja', vol='placa', bisel=8, tinta=None, sombra=(0, 14, 12, .45), sube=-.16)
    P = Pincel(L, 60, 90, 900, 900)
    for i in range(2100):                                                                 # pétalos de lejos a cerca, en franjas
        u = (i + r.uniform(0, 1)) / 2100
        u = u**.80
        v = r.uniform(-1.04, 1.04)
        k = np.interp(u, [0, 1], [.42, 1.22])
        c = en(u, v) + [r.normal(0, 3), r.normal(0, 4) + 26 * u**6 * (1 - v * v)]
        franja = abs(v) > .74 or abs(v) < .16 or np.sin(u * 46 + abs(v) * 5) > .55
        mat = CEMPASUCHIL_AMARILLO if franja else CEMPASUCHIL
        q = curva(gira(np.array([(-19, 0), (-8, -10), (12, -9), (20, 0), (12, 9), (-8, 10)]) * k, r.uniform(0, 360)) + c, True, 4)
        luz = r.uniform(.42, .86)
        P.forma(q + [1.5 * k, 3 * k], '#7a2406', opaco=.35)
        P.forma(q, de_tabla(mat, luz), 1.6 * k, mat.tinta if hasattr(mat, 'tinta') else '#7a2406', opaca_tinta=.55)
        P.raya([c + (q[0] - c) * .7, c + (q[len(q) // 2] - c) * .5], de_tabla(mat, luz - .22), 1.5 * k, .7)
    P.pon()
    puestos = [(u, s) for u in (.06, .27, .47, .72, .97) for s in (-1, 1)]
    for u, s in sorted(puestos):
        k = np.interp(u, [0, 1], [.50, 1.12])
        x, y = en(u, s * 1.30) + [s * 22 * k, 6]
        L.brillo(elipse(x - s * 20 * k, y, 80 * k, 32 * k), 18 * k, '#ffd27a', .45)
        vela(L, x, y, 92 * k * (1.0 if (int(u * 10) % 2) else .82), 25 * k, semilla=int(u * 100) + s)
        for g, d in ((20, -34), (160, 36)):
            q = np.array([x + d * k, y + 10 * k])
            L.forma(gira(curva(np.array([(-15, 0), (0, -8), (15, 0), (0, 8)]) * k + q, True, 6), g, q), 'cempasuchil-naranja', tinta=1.8, sombra=(0, 2, 2, .3))
    return L.encuadra()


def biombo(px=1024):
    """Biombo de tres hojas con celosía de estrellas y lunas que deja pasar la luz."""
    L = Lamina(1024, 1024, px, semilla=127)
    alto = 700
    bajo = [np.array(q, float) for q in ((92, 832), (352, 896), (672, 838), (934, 900))]                       # los cuatro cantos, en zigzag
    for i in range(3):
        a, b = bajo[i], bajo[i + 1]
        E = lambda u, v, a=a, b=b: a + (b - a) * u + np.array([0, -alto * v])
        M = lambda q, E=E: np.array([E(u, v) for u, v in q])
        n = (.30 if i % 2 else -.24, -.05, .95)
        # luz tibia detrás de la celosía
        hueco = M([(.10, .20), (.90, .20), (.90, .93), (.10, .93)])
        luz = L.mancha(hueco)
        d = np.hypot((luz.xy[0] - hueco[:, 0].mean()) / 150, (luz.xy[1] - hueco[:, 1].mean()) / 330)
        L.pon(luz, rampa(['#fffbe2', '#fff3b0', '#ffdc7a', '#f6b04c'])[(np.clip(d, 0, 1) * 511).astype(int)])
        # celosía: malla de rombos con estrella y luna al centro
        hoyos = []
        paso_u, paso_v = .80 / 4, .73 / 8
        for f in range(9):
            for c in range(5):
                u, v = .10 + paso_u * (c + (.5 if f % 2 else 0)), .20 + paso_v * f
                q = [(u - paso_u * .42, v), (u, v + paso_v * .80), (u + paso_u * .42, v), (u, v - paso_v * .80)]
                q = [(np.clip(x, .115, .885), np.clip(y, .205, .925)) for x, y in q]
                p = M(q)
                c0 = E(.5, .575)
                if np.hypot((p.mean(0)[0] - c0[0]) / 84, (p.mean(0)[1] - c0[1]) / 118) > 1.12 and np.ptp(p[:, 0]) > 14 and np.ptp(p[:, 1]) > 16:
                    hoyos.append(p)
        medio = E(.5, .575)
        tres = lambda q: np.stack([medio[0] + q[:, 0], medio[1] + q[:, 1] + (b - a)[1] / (b - a)[0] * q[:, 0]], 1)
        ovalo = tres(elipse(0, 0, 84, 118))
        L.forma(M([(.08, .18), (.92, .18), (.92, .95), (.08, .95)]), 'madera-clara', vol=n, tinta=3.4, sombra=None, menos=[*hoyos, ovalo], filo=(3, .16, .12), sube=.05)
        for h in hoyos:
            L.tinta(h, 2.6, '#5a2c10', cerrada=True, vivo=0, opaco=.9)
        L.forma(ovalo, 'madera-clara', vol='placa', bisel=5, tinta=4, sombra=(1, 5, 4, .35), menos=[tres(elipse(0, 0, 70, 102))])
        if i == 1:
            luna = np.concatenate([elipse(0, 0, 58, 66, de=62, a=298), curva([(27, -58), (-6, -28), (-12, 4), (2, 36), (27, 58)], n=8)])
            L.forma(tres(luna), 'oro', tinta=4, sombra=(1, 5, 4, .4))
            estrella(L, *tres(np.array([(28, 0)], float))[0], 23, 'oro-claro', 3)
        else:
            estrella(L, *medio, 58, 'oro', 4, puntas=8, hondo=.62, sombra=(1, 5, 4, .4))
            estrella(L, *medio, 26, 'oro-claro', 3, puntas=8, hondo=.62, giro=22.5, sombra=None)
        for q in ((.5, .575 + .167), (.5, .575 - .167)):                                  # tirantes del óvalo
            L.cinta(np.array([E(.5, .925 if q[1] > .575 else .205), E(*q)]), [11, 11], 'madera-clara', 3, None)
        # marco: largueros, travesaños y tablero de abajo
        for q in ([(.0, .0), (.10, .0), (.10, 1.0), (.0, 1.0)], [(.90, .0), (1.0, .0), (1.0, 1.0), (.90, 1.0)]):
            z = L.forma(M(q), 'madera-oscura', vol=n, tinta=5, sombra=(1, 6, 5, .35), filo=(5, .18, .12), sube=.04)
            for k in range(5):
                u, v = q[0][0] + .02 + .06 * (k % 3) / 2, .05 + .19 * k
                L.tinta(M([(u, v), (u + .006, v + .07), (u, v + .15)]), 3, '#260f06', dentro=z, opaco=.6, vivo=0, punta=(.3, .4))
        tablero = L.forma(M([(.10, .05), (.90, .05), (.90, .17), (.10, .17)]), 'madera-clara', vol=n, tinta=4, sombra=None)
        for k in range(5):
            c = E(.18 + .16 * k, .11)
            L.forma(np.array([c + [0, -22], c + [17, 0], c + [0, 22], c + [-17, 0]]), 'oro' if k % 2 else 'madera-oscura', tinta=2.8, sombra=(0, 2, 2, .3), dentro=tablero)
        copete = curva(M([(.10, .955), (.26, .985), (.38, 1.055), (.5, 1.085), (.62, 1.055), (.74, .985), (.90, .955)]), n=10)
        L.forma(np.concatenate([copete, M([(.90, .92), (.10, .92)])]), 'madera-oscura', vol='placa', bisel=7, tinta=5, sombra=(0, 6, 5, .35))
        estrella(L, *E(.5, 1.01), 21, 'oro-claro', 3)
        L.forma(M([(.10, .17), (.90, .17), (.90, .205), (.10, .205)]), 'madera-oscura', vol=n, tinta=4.4, sombra=(0, 5, 4, .4), sube=.05)
        L.forma(M([(.10, .015), (.90, .015), (.90, .05), (.10, .05)]), 'madera-oscura', vol=n, tinta=4.4, sombra=(0, 4, 3, .35), sube=.05)
        for u in (.05, .95):                                                              # perillas y patitas
            perla(L, *E(u, 1.022), 20, 'oro', 4, (0, 5, 4, .4))
            L.forma(M([(u - .055, .0), (u + .055, .0), (u + .04, -.035), (u - .04, -.035)]), 'laton', vol=n, tinta=4, sombra=None)
    for i in (1, 2):                                                                      # bisagras de latón
        for v in (.16, .50, .84):
            c = bajo[i] + [0, -alto * v]
            L.forma(np.array([c + [-26, -24 - 5], c + [26, -24], c + [26, 24], c + [-26, 24 - 5]]), 'laton', vol='placa', bisel=4, tinta=4, sombra=(1, 5, 4, .45))
            L.cinta(np.array([c + [0, -28], c + [0, 26]]), [13, 13], 'oro-claro', 3, None)
            for s in (-17, 17):
                perla(L, *(c + [s, 0]), 5, 'oro-claro', 1.8, None)
    return L.encuadra()
