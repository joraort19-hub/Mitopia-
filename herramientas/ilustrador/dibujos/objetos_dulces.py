"""Objetos de Villa Dulce para ponerse y llevar: gorro, taza, paleta, lentes, collar, zapatos, tiara, papalote, capa, cetro y corona."""
import numpy as np

import sorpresas  # noqa: F401 (registra el moño)
import tesoros_de_fiesta  # noqa: F401 (registra merengue, porcelana, menta y cielo)
from adornos import monyo
from dulceria import baston, cereza, chispitas, crema, dona, gomita, horneado, osito, riega
from lamina import TAU, Lamina, curva, elipse, gira, plano
from naturaleza import Hoja, hoja
from orfebre import estrella, perla


def gorro(px=1024):
    """Gorro de chef que parece merengue, con una cereza en la punta."""
    L = Lamina(1024, 1024, px, semilla=131)
    cx = 512
    a = curva([(262, 610), (350, 652), (512, 672), (674, 652), (762, 610)], n=16)
    b = curva([(276, 812), (356, 862), (512, 884), (668, 862), (748, 812)], n=16)
    z = L.forma(np.concatenate([a, b[::-1]]), 'betun-rosa', tinta=6.5, sombra=(0, 14, 12, .4), filo=(8, .14, .14))      # banda de tela con su costura
    for q, d in ((a, 74), (b, -18)):
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
        for t in np.arange(16, s[-1] - 20, 26):
            L.tinta(np.array([[np.interp(u, s, q[:, 0]), np.interp(u, s, q[:, 1]) + d] for u in (t, t + 7, t + 14)]), 4, '#fff2f7', dentro=z, vivo=0, punta=(.1, .1))
    cima = crema(L, cx, 690, 322, 470, vueltas=4, tinta=6, punta=False, surcos=10)
    for x, y, r in ((372, 516, 9), (640, 486, 10), (470, 380, 8), (590, 340, 7), (300, 612, 8), (716, 590, 9), (520, 640, 8)):      # perlitas de azúcar
        perla(L, x, y, r, 'sol' if x % 3 else 'cielo', 2.4, (1, 3, 2, .3))
    cereza(L, *(cima + [0, -44]), 66, (.7, -1.55), hojita=True)
    for i, t in enumerate(np.linspace(.13, .87, 6)):                                      # dulcecitos bordados en la banda
        k = int(t * (len(a) - 1))
        c = (a[k] + b[k]) / 2 + [0, 26]
        L.forma(elipse(*c, 21, 21), ('cielo', 'sol', 'menta', 'corazon')[i % 4], tinta=3.4, sombra=(0, 4, 3, .35), dentro=z)
        L.pon(L.mancha(elipse(c[0] - 6, c[1] - 7, 6, 4.4, -30)), '#ffffff', .9)
        for s in (-1, 1):
            L.forma(np.array([c + [s * 20, 0], c + [s * 38, -13], c + [s * 35, 0], c + [s * 38, 13]]), 'azucar', tinta=2.8, sombra=None, dentro=z)
    return L.encuadra()


def taza(px=1024):
    """Taza blanca cubierta de chispitas, con asa de bastón de caramelo."""
    L = Lamina(1024, 1024, px, semilla=132)
    cx, k = 440, .24
    L.forma(elipse(cx + 10, 878, 340, 72), 'porcelana', vol=(0, -.5, .85), tinta=6, sombra=(0, 14, 14, .4))
    L.forma(elipse(cx + 10, 868, 250, 48), 'porcelana', vol=(0, -.3, .95), tinta=3.4, sombra=None, sube=-.08)
    baston(L, curva([(690, 440), (800, 404), (880, 460), (892, 580), (842, 690), (740, 742), (668, 738)], n=16), [62, 62], tinta=5.5, cada=1.7)
    y0, y1, r0, r1 = 330, 846, 288, 214
    lado = [(1.0, 0), (.99, .30), (.96, .60), (.90, .84), (.76, 1.0)]
    der = curva([(cx + r0 * a, y0 + (y1 - y0) * b) for a, b in lado], n=12)
    izq = np.stack([2 * cx - der[::-1, 0], der[::-1, 1]], 1)
    base = curva([der[-1], (cx + r1 * .5, y1 + 34), (cx, y1 + 42), (cx - r1 * .5, y1 + 34), izq[0]], n=9)
    cuerpo = np.concatenate([der, base[1:-1], izq])
    z = L.forma(cuerpo, 'porcelana', tinta=6.5, sombra=(0, 14, 12, .45), filo=(9, .12, .14))
    chispitas(L, z, [q for q in riega(170, cx, 600, 300, 290, 4, 1.0) if q[1] > 392 + 62 * np.sqrt(max(0, 1 - ((q[0] - cx) / 288)**2))], 38, 3)
    L.forma(elipse(cx, y0, r0, r0 * k), 'porcelana', vol=(0, -.4, .9), tinta=6, sombra=None)
    dentro = L.forma(elipse(cx, y0 + 4, r0 - 24, (r0 - 24) * k), 'porcelana', vol=(0, .6, .8), tinta=4, sombra=None, sube=-.18)
    L.forma(elipse(cx, y0 + 22, r0 - 40, (r0 - 40) * k), 'betun-rosa', vol=(0, -.4, .9), tinta=3.4, sombra=None, dentro=dentro)
    cima = crema(L, cx - 6, y0 + 26, 184, 190, vueltas=3, tinta=5, punta=False)                 # chocolate rosa con crema y su cereza
    chispitas(L, None, [(cx - 120, 296), (cx - 62, 246), (cx + 40, 250), (cx + 104, 290), (cx - 26, 190), (cx + 20, 312), (cx - 80, 322)], 28, 8)
    cereza(L, *(cima + [0, -30]), 46, (.6, -1.35))
    for s in (-1, 1):
        L.tinta(np.stack([cx + s * np.linspace(.86, .80, 12) * r0, np.linspace(430, 690, 12)], 1), 22 if s < 0 else 10, '#ffffff', dentro=z, opaco=.7, vivo=0, punta=(.2, .4))
    return L.encuadra()


def paleta(px=1024):
    """Paleta de remolino enorme, con su moño."""
    L = Lamina(1024, 1024, px, semilla=133)
    cx, cy, R = 512, 378, 316
    baston(L, np.array([(512, 640), (512, 820), (512, 984)], float), [50, 50], raya='betun-rosa', tinta=5.5, cada=1.9)
    t = np.linspace(0, TAU, 90, endpoint=False)
    disco = np.stack([cx + R * np.cos(t), cy + R * np.sin(t)], 1)
    L.forma(disco + [0, 16], 'gomita-rosa', tinta=7, sombra=(0, 16, 14, .4), sube=-.25)
    z = L.forma(disco, 'gomita-rosa', tinta=6, sombra=None)
    N = L.infla(z)
    brazos, vueltas = 9, .62
    colores = ('gomita-rosa', 'azucar', 'gomita-azul', 'azucar', 'gomita-amarilla', 'azucar', 'gomita-rosa', 'gomita-azul', 'gomita-amarilla')
    r = np.linspace(6, R + 12, 46)
    for i, m in enumerate(colores):
        a0, a1 = i * TAU / brazos, (i + 1) * TAU / brazos + .012
        giro = vueltas * TAU * (r / R)**.82
        ida = np.stack([cx + r * np.cos(a0 + giro), cy + r * np.sin(a0 + giro)], 1)
        cierra = np.stack([cx + r[-1] * np.cos(np.linspace(a0, a1, 12) + giro[-1]), cy + r[-1] * np.sin(np.linspace(a0, a1, 12) + giro[-1])], 1)
        vuelve = np.stack([cx + r[::-1] * np.cos(a1 + giro[::-1]), cy + r[::-1] * np.sin(a1 + giro[::-1])], 1)
        f = L.mancha(np.concatenate([ida, cierra, vuelve]))
        n = np.zeros((*f.m.shape, 3), np.float32) + [0, 0, 1]
        y, x = max(z.y0, f.y0), max(z.x0, f.x0)
        h, w = min(z.y0 + z.alto, f.y0 + f.alto) - y, min(z.x0 + z.ancho, f.x0 + f.ancho) - x
        n[y - f.y0:y - f.y0 + h, x - f.x0:x - f.x0 + w] = N[y - z.y0:y - z.y0 + h, x - z.x0:x - z.x0 + w]
        L.pinta(f, n.astype(np.float32), m, dentro=z)
        L.tinta(ida, 4.6, '#8c2a62', dentro=z, opaco=.55, vivo=0, punta=(.2, .02))
        L.tinta(np.stack([cx + r * np.cos(a0 + giro + .07), cy + r * np.sin(a0 + giro + .07)], 1)[6:], 6, '#ffffff', dentro=z, opaco=.45, vivo=0, punta=(.5, .1))
    L.tinta(disco, 7, '#7c1c4c', cerrada=True, vivo=.4)
    for a0, a1, q, w in ((196, 256, .84, 26), (264, 276, .84, 20), (20, 62, .88, 11)):
        u = np.radians(np.linspace(a0, a1, 24))
        L.tinta(np.stack([cx + R * q * np.cos(u), cy + R * q * np.sin(u)], 1), w, '#ffffff', dentro=z, opaco=.75, vivo=0, punta=(.25, .3))
    monyo(L, (512, 722), 1.75, 'lila', tinta=5)
    return L.encuadra()


def lentes(px=1024):
    """Lentes con marco de dona glaseada y puente de bastón."""
    L = Lamina(1024, 1024, px, semilla=134)
    for s in (-1, 1):                                                                     # patitas que se van hacia atrás
        baston(L, curva([(512 + s * 430, 470), (512 + s * 476, 426), (512 + s * 470, 350), (512 + s * 430, 300)], n=10), [36, 32, 26, 22], tinta=4.6, cada=1.7)
    for s in (-1, 1):
        c = np.array([512 + s * 240, 530])
        mica = L.mancha(elipse(*c, 128, 128))
        L.pon(mica, '#ffd6ea', .58)
        for d, w in ((-34, 30), (18, 14)):
            L.tinta(np.array([c + [d + 62, -96], c + [d - 62, 96]]), w, '#ffffff', dentro=mica, opaco=.55, vivo=0, punta=(.1, .1))
    baston(L, curva([(416, 500), (462, 444), (512, 428), (562, 444), (608, 500)], n=12), [44, 40, 44], tinta=5, cada=1.7)
    for s in (-1, 1):
        dona(L, 512 + s * 240, 530, 224, 118, 'betun-rosa', tinta=6, semilla=5 + s, n=54, largo=30)
    L.forma(curva(np.array([(0, 26), (-29, -3), (-18, -26), (0, -13), (18, -26), (29, -3)]) + [512, 392], True, 8, picos=(0, 3)), 'corazon', tinta=4, sombra=(0, 5, 4, .4))
    L.pon(L.mancha(elipse(501, 380, 6, 4, -30)), '#ffffff', .9)
    return L.encuadra()


def collar(px=1024):
    """Collar de ositos de gomita tomados de las manos."""
    L = Lamina(1024, 1024, px, semilla=135)
    cx, cy, a, b = 512, 366, 396, 420
    en = lambda g: np.array([cx + a * np.cos(np.radians(g)), cy + b * np.sin(np.radians(g))])
    lazo = np.array([en(g) if g < 180 or g > 360 else [en(g)[0], cy + (en(g)[1] - cy) * .66] for g in np.linspace(140, 400, 150)])
    L.cinta(lazo, [10, 10], 'oro', 3, (0, 5, 4, .3))
    dulces = np.linspace(4, 145, 28).astype(int)
    for j, i in enumerate(dulces):                                                        # confites que crecen hacia el frente
        if abs(i - 75) > 5:
            perla(L, *lazo[i], 13 + 11 * abs(i - 75) / 75, ('gomita-rosa', 'gomita-amarilla', 'gomita-azul', 'gomita-verde')[j % 4], 3, (0, 4, 3, .3))
    broche = lazo[75]
    L.forma(elipse(*broche, 27, 21), 'oro', tinta=4, sombra=(0, 5, 4, .4))
    L.forma(elipse(*broche, 11, 8), 'oro-claro', tinta=2.4, sombra=None, sube=-.2)
    lugares = [(142, 1.02, 'gomita-amarilla'), (38, 1.02, 'gomita-naranja'), (117, 1.20, 'gomita-verde'), (63, 1.20, 'gomita-azul'), (90, 1.36, 'gomita-rosa')]
    for g, k, mat in lugares:                                                             # primero las orillas, al final el del centro
        d = en(g - 4) - en(g + 4)
        osito(L, *en(g), k, mat, np.degrees(np.arctan2(d[1], d[0])) * .92, 4, (.9, .9))
    for g in (130, 104, 76, 50):                                                          # corazoncito donde se dan la mano
        p = en(g) + [0, -8]
        L.forma(curva(np.array([(0, 17), (-18, -2), (-11, -16), (0, -9), (11, -16), (18, -2)]) + p, True, 7, picos=(0, 3)), 'corazon', tinta=3, sombra=(0, 4, 3, .4))
        L.pon(L.mancha(elipse(p[0] - 7, p[1] - 8, 4, 2.8, -30)), '#ffffff', .9)
    return L.encuadra()


def _fresa(L, x, y, k, giro=0, dentro=None):
    f = lambda p: gira(np.asarray(p, float) * k + [x, y], giro, (x, y))
    z = L.forma(f(curva([(0, 34), (-24, 6), (-26, -16), (0, -22), (26, -16), (24, 6)], True, 8)), 'gomita-roja', tinta=2.6, sombra=None, dentro=dentro)
    for a, b in ((-12, -6), (0, 4), (12, -6), (-7, 14), (8, 14), (0, -12)):
        L.pon(L.mancha(f(elipse(a, b, 2, 3))), '#ffe066', dentro=z)
    for g in (-60, -20, 20, 60):
        L.forma(f(gira(np.array([(0, -18), (-6, -30), (0, -36), (6, -30)], float), g, (0, -18))), 'verde', tinta=1.8, sombra=None, dentro=dentro)


def zapatos(px=1024):
    """Zapatos de gelatina con fruta adentro y moño de crema."""
    L = Lamina(1024, 1024, px, semilla=136)

    def zapato(dx, dy):
        f = lambda p: np.asarray(p, float) + [dx, dy]
        suela = curva([(78, 622), (150, 654), (330, 670), (520, 668), (640, 640), (648, 676), (620, 716), (480, 740), (300, 742), (140, 726), (84, 684)], True, 12)
        L.forma(f(suela), 'gomita-rosa', tinta=6, sombra=(0, 14, 12, .4), sube=-.12)
        for i in range(12):                                                               # ondas de la suela que rebota
            x = 122 + 43 * i
            L.tinta(f(curva([(x, 690), (x + 12, 712), (x + 26, 690)])), 5, '#ffffff', opaco=.6, vivo=0, punta=(.2, .2))
        L.forma(f(gira(elipse(172, 418, 86, 32), 14, (172, 418))), 'gomita-roja', vol=(0, .6, .75), tinta=5, sombra=None, sube=-.18)
        cuerpo = curva([(88, 398), (112, 432), (165, 449), (222, 450), (257, 438), (330, 498), (440, 506), (560, 530), (640, 594), (650, 648), (560, 676), (330, 684), (150, 670), (92, 640), (80, 520)], True, 13, picos=(0, 4))
        z = L.mancha(f(cuerpo))
        L.sombra(z, 2, 10, 10, .4)
        gomita(L, f(cuerpo), 'gomita-roja', 6, None)
        for x, y, k, g in ((180, 560, 1.15, 12), (320, 598, 1.2, -18), (464, 588, 1.1, 24), (566, 616, .9, -10)):
            _fresa(L, x + dx, y + dy, k, g, z)
        for x, y, r in ((250, 626, 24), (396, 556, 22), (124, 500, 20), (520, 640, 17)):  # rodajas amarillas y burbujas
            L.forma(elipse(x + dx, y + dy, r, r * .9), 'gomita-amarilla', tinta=2.6, sombra=None, dentro=z)
            for g in range(6):
                u = np.array([np.cos(g * TAU / 6), np.sin(g * TAU / 6)]) * r * .72
                L.tinta(np.array([(x + dx, y + dy), (x + dx + u[0], y + dy + u[1])]), 2.4, '#ffffff', opaco=.8, vivo=0, dentro=z)
        for x, y, r in ((216, 484, 8), (290, 540, 6), (360, 640, 9), (480, 536, 6), (600, 580, 8), (150, 620, 7)):
            L.tinta(f(elipse(x, y, r, r)), 3, '#ffffff', cerrada=True, dentro=z, opaco=.8, vivo=0)
        velo = L.mancha(f(cuerpo))
        L.pon(velo, '#ff6b8a', .26)
        L.tinta(f(cuerpo[4:44] + [0, 9]), 7, '#ffffff', dentro=z, opaco=.7, vivo=0, punta=(.2, .2))
        L.tinta(f(curva([(114, 610), (104, 520), (116, 444)])), 17, '#ffffff', dentro=z, opaco=.75, vivo=0, punta=(.25, .3))
        L.tinta(f(curva([(438, 520), (540, 544), (604, 588)])), 15, '#ffffff', dentro=z, opaco=.75, vivo=0, punta=(.25, .4))
        L.tinta(f(cuerpo), 6, '#74061c', cerrada=True, vivo=.4)
        for s in (-1, 1):                                                                 # moño de crema
            lazo = curva(np.array([(0, 0), (s * 40, -54), (s * 104, -60), (s * 118, -6), (s * 96, 44), (s * 40, 34)]) + [336 + dx, 486 + dy], True, 10)
            zl = L.forma(lazo, 'merengue', tinta=5, sombra=(0, 8, 7, .4))
            for d in (-22, 4, 28):
                L.tinta(curva(np.array([(s * 16, d * .3), (s * 58, d), (s * 100, d * 1.1 - 6)]) + [336 + dx, 486 + dy]), 4, '#c9a48c', dentro=zl, opaco=.7, vivo=0, punta=(.2, .5))
        cereza(L, 336 + dx, 486 + dy, 30, None)

    zapato(250, -96)
    zapato(40, 96)
    return L.encuadra()


def tiara(px=1024):
    """Tiara de picos de crema batida con cerezas y hojas de menta."""
    L = Lamina(1024, 1024, px, semilla=137)
    cx = 512
    base = lambda t: np.array([cx - 420 + 840 * t, 640 + 128 * np.sin(np.pi * t)])
    # por detrás asoma el aro
    L.cinta(curva([(100, 650), (190, 566), (350, 520), (512, 508), (674, 520), (834, 566), (924, 650)], n=14), [34, 34], 'betun-rosa', 5, (0, 6, 5, .35), sube=-.12)
    picos = ((.10, 78, 150), (.90, 78, 150), (.29, 98, 250), (.71, 98, 250), (.5, 122, 380))
    for t, r, h in picos:
        x, y = base(t)
        cima = crema(L, x, y + 6, r, h, vueltas={150: 2, 250: 3}.get(h, 4), tinta=5, punta=False, surcos=7)
        cereza(L, *(cima + [0, -(26 if h > 300 else 20)]), 40 if h > 300 else (32 if h > 200 else 26), (.55, -1.25))
    for t in (.19, .40, .60, .81):                                                        # menta entre pico y pico
        x, y = base(t)
        for g, l in ((-140, 78), (-40, 78), (-90, 104)):
            u = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
            hoja(L, Hoja((x, y + 6), (x, y + 6) + u * l, 66, dientes=.09, nervios=4), 'menta-fresca', tinta=3.6, sombra=(1, 5, 4, .35))
        cereza(L, x, y - 8, 25, None)
    p = np.array([base(t) for t in np.linspace(0, 1, 50)])
    z = L.cinta(p + [0, 26], [66, 74, 66], 'betun-rosa', 6, (0, 14, 12, .45), filo=(7, .14, .14))
    for i in range(23):                                                                   # cordón de crema en la orilla
        q = base((i + .5) / 23) + [0, 62]
        L.forma(elipse(*q, 22, 17), 'merengue', tinta=3.6, sombra=(0, 4, 3, .35))
    for i in range(9):
        q = base((i + .5) / 9) + [0, 22]
        if i % 2:
            estrella(L, *q, 24, 'sol', 3.4, sombra=(0, 4, 3, .4))
        else:
            perla(L, *q, 14, 'nacar', 3, (0, 4, 3, .4), dentro=z)
    chispitas(L, None, [base(.29) + [-36, -110], base(.29) + [30, -160], base(.71) + [-30, -140], base(.71) + [34, -96], base(.5) + [-50, -120], base(.5) + [44, -170], base(.5) + [4, -250], base(.10) + [-20, -70], base(.90) + [18, -80]], 24, 5)
    return L.encuadra()


def papalote(px=1024):
    """Papalote de gomita a rayas con cola de listones y caramelos."""
    L = Lamina(1024, 1024, px, semilla=138, origen=(-10, -10))
    f = lambda p: gira(np.asarray(p, float), 24, (560, 330))
    A, B, C, D = (560, 40), (806, 300), (560, 660), (314, 300)
    cola = curva([f([(560, 660)])[0], (430, 720), (330, 700), (250, 760), (300, 850), (210, 910), (110, 880), (60, 950)], n=16)
    L.cinta(cola, [8, 7], 'cera', 2.8, (1, 5, 4, .35))
    lados = f(np.array([A, B, C, D], float))
    c = lados.mean(0)
    q = np.concatenate([np.linspace(lados[i], lados[(i + 1) % 4], 14)[:-1] for i in range(4)])
    q = c + (q - c) * (1 - .035 * np.sin(np.linspace(0, 4 * np.pi, len(q), endpoint=False))**2)[:, None]
    z = gomita(L, q, 'gomita-rosa', 7, (3, 16, 14, .4))
    for i in range(7):                                                                    # rayas de gomita de otro color
        t = -300 + 110 * i
        franja = f([(560 + t - 330, 300 + 330), (560 + t + 330, 300 - 330), (560 + t + 330 + 52, 300 - 330 + 10), (560 + t - 330 + 52, 300 + 330 + 10)])
        m = L.mancha(franja)
        m.m = m.m * L.cruce(m, z)
        L.pinta(m, plano(m, (-.1, -.25, 1)), ('gomita-azul', 'gomita-amarilla')[i % 2])
        L.tinta(franja[:2], 3, '#ffffff', dentro=z, opaco=.6, vivo=0, punta=None)
    luz = L.mancha(q)
    luz.m = luz.m * np.clip(1 - np.hypot((luz.xy[0] - c[0] - 60) / 260, (luz.xy[1] - c[1] - 80) / 300), 0, 1)
    L.pon(luz, '#ffffff', .34)
    for a, b in ((lados[0], lados[2]), (lados[3], lados[1])):                             # varillas de bastón
        baston(L, np.array([a + (b - a) * .02, (a + b) / 2, b + (a - b) * .02]), [20, 20], tinta=3.4, cada=2.0)
    L.tinta(q, 7, '#840c3c', cerrada=True, vivo=.4)
    for i in range(4):                                                                    # orilla azucarada
        for t in np.linspace(.06, .94, 12):
            p = lados[i] + (lados[(i + 1) % 4] - lados[i]) * t
            p = p + (c - p) * .055
            L.pon(L.mancha(elipse(*p, 5, 5)), '#ffffff', .85, z)
    m = f(np.array([(560, 300)], float))[0]
    L.forma(elipse(*m, 48, 48), 'sol', tinta=5, sombra=(1, 7, 6, .4))                      # carita de caramelo al centro
    for s in (-1, 1):
        L.pon(L.mancha(elipse(m[0] + s * 17, m[1] - 6, 5.6, 8)), '#5a2a10')
        L.pon(L.mancha(elipse(m[0] + s * 17 - 2, m[1] - 9, 2.2, 2.8)), '#ffffff')
        L.brillo(elipse(m[0] + s * 29, m[1] + 10, 9, 6), 4, '#ff7a8c', .8)
    L.tinta(curva([(m[0] - 11, m[1] + 9), (m[0], m[1] + 19), (m[0] + 11, m[1] + 9)]), 4.5, '#5a2a10', vivo=0, punta=(.15, .15))
    for i, t in enumerate((.16, .36, .56, .76, .96)):                                     # caramelos envueltos en la cola
        j = int(t * (len(cola) - 1))
        p, d = cola[j], cola[min(j + 4, len(cola) - 1)] - cola[max(j - 4, 0)]
        g = np.degrees(np.arctan2(d[1], d[0])) + 90
        mat = ('gomita-amarilla', 'gomita-azul', 'gomita-verde', 'gomita-lila', 'gomita-naranja')[i]
        e = lambda w, p=p, g=g: gira(np.asarray(w, float) + p, g, p)
        for s in (-1, 1):
            zp = L.forma(e([(s * 26, 0), (s * 78, -38), (s * 68, -10), (s * 83, 8), (s * 65, 18), (s * 73, 40)]), mat, vol='placa', bisel=4, tinta=3.6, sombra=(1, 5, 4, .35))
            for d_ in (-14, 0, 14):
                L.tinta(e([(s * 38, d_ * .2), (s * 66, d_ * 1.2)]), 2.6, '#ffffff', dentro=zp, opaco=.7, vivo=0)
        gomita(L, e(elipse(0, 0, 40, 35)), mat, 4, (1, 5, 4, .35))
        L.tinta(e(curva([(-10, -32), (7, 0), (-7, 32)])), 5, '#ffffff', opaco=.6, vivo=0, punta=(.2, .2))
    return L.encuadra()


def capa(px=1024):
    """Capa de cuadros con encaje y un bolsillo lleno de galletas."""
    L = Lamina(1024, 1024, px, semilla=139)
    borde = curva([(420, 212), (466, 196), (512, 190), (558, 196), (604, 212), (704, 262), (778, 400), (838, 640), (884, 866), (760, 916), (640, 900), (512, 926), (384, 900), (264, 916), (140, 866), (186, 640), (246, 400), (320, 262)], True, 13, picos=(0, 4, 8, 14))
    # encaje de la orilla de abajo, por detrás
    abajo = borde[(borde[:, 1] > 846)]
    abajo = abajo[np.argsort(abajo[:, 0])]
    for x in np.linspace(152, 872, 25):
        y = np.interp(x, abajo[:, 0], abajo[:, 1]) + 12
        z = L.forma(elipse(x, y, 23, 27), 'porcelana', tinta=3.8, sombra=(0, 6, 5, .3))
        L.pon(L.mancha(elipse(x, y + 10, 7, 7)), '#c98aa8', .8, z)
        for s in (-1, 1):
            L.pon(L.mancha(elipse(x + s * 11, y - 1, 3.6, 3.6)), '#c98aa8', .8, z)
    z = L.forma(borde, 'azucar', tinta=7, sombra=(0, 18, 16, .4), filo=(9, .12, .14))
    # cuadros que siguen los pliegues: columnas que se abren desde el cuello
    en = lambda u, v: np.array([512 + (96 + 292 * max(v, 0)**.42) * u * (1 + .025 * np.sin(v * 9)), 190 + 26 * u * u * (1 - v) + (740 - 60 * u * u) * v + 16 * np.sin(u * 9.4) * v])
    n = 9
    for i in range(n):
        u0, u1 = -1.06 + 2.12 * i / n, -1.06 + 2.12 * (i + 1) / n
        if i % 2 == 0:
            q = np.array([en(u0, v) for v in np.linspace(-.03, 1.05, 24)] + [en(u1, v) for v in np.linspace(1.05, -.03, 24)])
            f = L.mancha(q)
            L.pon(f, '#ff9ec7', .72, z)
    for j in range(0, 11, 2):
        v0, v1 = j / 11, (j + 1) / 11
        q = np.array([en(u, v0) for u in np.linspace(-1.1, 1.1, 30)] + [en(u, v1) for u in np.linspace(1.1, -1.1, 30)])
        L.pon(L.mancha(q), '#ff7fb4', .55, z)
    for u, g in ((-.74, 13), (-.40, 11), (-.12, 9), (.20, 10), (.48, 11), (.78, 13)):      # pliegues
        q = np.array([en(u + .03 * np.sin(v * 3), v) for v in np.linspace(.12, 1.0, 20)])
        L.tinta(q, g, '#a83c78', dentro=z, opaco=.34, vivo=0, punta=(.7, .05))
        L.tinta(q + [g * 1.3, 0], g * .9, '#ffffff', dentro=z, opaco=.40, vivo=0, punta=(.7, .1))
    L.tinta(borde, 7, '#7c2a5c', cerrada=True, vivo=.4)
    # galletas que asoman y su bolsillo
    for x, y, r, g in ((586, 580, 56, 0), (700, 578, 54, 1), (642, 552, 60, 2)):
        zg = L.forma(curva([(x + r * (1 + .03 * np.cos(5 * a + g)) * np.cos(a), y + r * (1 + .03 * np.sin(4 * a + g)) * np.sin(a)) for a in np.linspace(0, TAU, 20, endpoint=False)], True, 5), 'galleta', tinta=4.6, sombra=(0, 6, 5, .4))
        horneado(L, zg, riega(16, x, y, r, r, g))
        for a, b in riega(7, x, y, r * .86, r * .86, g + 4):
            L.forma(elipse(a, b, 8.5, 7), 'chocolate', tinta=2.2, sombra=None, dentro=zg)
    bol = L.forma(curva([(530, 598), (758, 598), (768, 720), (738, 776), (644, 790), (550, 776), (520, 720)], True, 11, picos=(0, 1)), 'betun-rosa', tinta=6, sombra=(0, 10, 9, .4), filo=(8, .14, .14))
    for i in range(12):
        L.forma(elipse(537 + 19.4 * i, 600, 13, 15), 'porcelana', tinta=2.8, sombra=(0, 3, 2, .3))
    L.tinta(curva([(548, 640), (546, 716), (568, 756), (644, 768), (720, 756), (742, 716), (740, 640)]), 4, '#fff2f7', dentro=bol, vivo=0, opaco=.9)
    c = np.array([644, 696.0])
    L.forma(curva(np.array([(0, 34), (-36, -2), (-23, -30), (0, -16), (23, -30), (36, -2)]) + c, True, 9, picos=(0, 3)), 'corazon', tinta=4, sombra=(0, 5, 4, .35), dentro=bol)
    L.pon(L.mancha(elipse(c[0] - 16, c[1] - 14, 7, 5, -30)), '#ffffff', .9)
    # cuello de encaje y moño
    L.forma(elipse(512, 202, 98, 30), 'betun-rosa', vol=(0, .5, .85), tinta=4.6, sombra=None, sube=-.2)      # el hueco del cuello
    for w, h, d, r in ((190, 66, 44, 25), (146, 42, 20, 20)):                             # dos vueltas de encaje, a pasos parejos
        u = np.radians(np.linspace(4, 176, 90))
        q = np.stack([512 + w * np.cos(u), 204 + d + h * np.sin(u)], 1)
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
        for t in np.linspace(0, s[-1], round(s[-1] / r / 1.45)):
            x, y = np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1])
            L.forma(elipse(x, y, r, r * 1.05), 'porcelana', tinta=3.4, sombra=(0, 5, 4, .3))
            L.pon(L.mancha(elipse(x, y + r * .4, r * .24, r * .24)), '#c98aa8', .8)
    L.cinta(np.stack([512 + 104 * np.cos(np.radians(np.linspace(-8, 188, 40))), 206 + 40 * np.sin(np.radians(np.linspace(-8, 188, 40)))], 1), [26, 26], 'betun-rosa', 4.6, (0, 6, 5, .4))
    monyo(L, (512, 262), 1.5, 'betun-rosa', tinta=5)
    return L.encuadra()


def cetro(px=1024):
    """Cetro de caramelo con nube de algodón arcoíris y su estrella de azúcar."""
    L = Lamina(1200, 1200, px, semilla=140, origen=(-60, -130))
    f = lambda p: gira(np.asarray(p, float), 24, (512, 512))
    baston(L, f([(512, 520), (512, 760), (512, 1010)]), [44, 40, 36], raya='gomita-rosa', tinta=5.5, cada=2.0)
    pomo = f([(512, 1010)])[0]
    L.forma(elipse(*pomo, 38, 36), 'oro', tinta=5, sombra=(1, 7, 6, .4))
    gomita(L, elipse(*pomo, 23, 22), 'gomita-rosa', 3.4, None)
    r = np.random.default_rng(9)
    # nube: bolas de atrás hacia adelante, en capas de color
    for mat, y, puntos in (('algodon-azul', 0, ((-150, 60, 104), (-40, 96, 112), (84, 90, 110), (176, 40, 98), (30, 30, 130))),
                           ('algodon-amarillo', -96, ((-178, 30, 100), (-76, 56, 112), (54, 58, 114), (166, 14, 100), (0, 0, 130))),
                           ('algodon-rosa', -204, ((-134, 42, 106), (-30, 60, 114), (96, 50, 108), (52, -34, 104), (-62, -38, 104)))):
        c = np.array([512, 420 + y])
        bolas = [elipse(*f([c + [a, b]])[0], q, q * .95, n=36) for a, b, q in puntos]
        z = L.mancha(*bolas)
        L.sombra(z, 1, 12, 14, .35)
        L.pinta(z, L.infla(z, 1.1), mat, filo=(9, .14, .14))
        for linea in L.orilla(z):
            L.tinta(linea, 5, '#7a4a86', cerrada=True, vivo=.5, opaco=.9)
        for a, b, q in puntos:                                                            # hilos de azúcar en espiral
            p = f([c + [a, b]])[0]
            for k in range(3):
                t = np.linspace(0, r.uniform(2.4, 4.2), 22)
                ra = q * (.80 - .22 * k) * np.linspace(1, .78, 22)
                g = r.uniform(0, TAU)
                L.tinta(np.stack([p[0] + ra * np.cos(t + g), p[1] + ra * np.sin(t + g)], 1), 4.4, ('#ffffff', '#b06a9c')[k % 2], dentro=z, opaco=(.60, .30)[k % 2], vivo=0, punta=(.4, .5))
    p = f([(512, 96)])[0]
    L.brillo(elipse(*p, 104, 104), 34, '#ffe27a', .55)
    estrella(L, *p, 96, 'oro-claro', 6, giro=24, sombra=(0, 9, 8, .4))
    for a, b, s in ((-40, -30, 12), (46, 6, 9)):
        L.destello(p[0] + a, p[1] + b, s * 2, '#ffffff')
    for x, y, s in ((190, 330, 20), (830, 420, 17), (300, 130, 15), (880, 210, 20)):
        L.destello(x, y, s, '#fff3b0')
    monyo(L, f([(512, 600)])[0], 1.35, 'menta', 24, tinta=4.6)
    return L.encuadra()


def corona(px=1024):
    """Corona de gelatina en capas, con una frutita en cada pico."""
    L = Lamina(1024, 1024, px, semilla=141)
    cx, a = 512, 372
    k = .24
    abajo = lambda g, y, f=1.0: np.array([cx + a * f * np.sin(np.radians(g)), y + a * k * np.cos(np.radians(g))])
    capas = (('gomita-roja', 800, 660), ('gomita-amarilla', 668, 540), ('gomita-azul', 548, 420))
    # orilla de atrás, vista por dentro
    for i, g in enumerate(range(120, 241, 30)):
        p = abajo(g, 440, .96)
        L.forma(np.array([p + [-62, 40], p + [0, -88], p + [62, 40]]), 'gomita-azul', tinta=4, sombra=None, sube=-.14)
        cereza(L, p[0], p[1] - 96, 20, None)
    L.forma(elipse(cx, 440, a * .97, a * k), 'gomita-azul', vol=(0, .5, .85), tinta=5, sombra=None, sube=-.12)
    for i, (m, y1, y0) in enumerate(capas):
        g = np.linspace(-90, 90, 40)
        frente = np.array([abajo(q, y1, 1 - .012 * i) for q in g])
        if i < 2:
            arriba = np.array([abajo(q, y0, .988 - .012 * i) for q in g[::-1]])
        else:                                                                             # la capa de arriba termina en picos redondos
            arriba = []
            for q in np.linspace(90, -90, 61):
                u = abs(((q + 75) / 30) % 1 - .5) * 2
                arriba.append(abajo(q, y0, .964) + [0, -104 * u**1.5])
            arriba = np.array(arriba)
        q = np.concatenate([frente, arriba])
        z = gomita(L, q, m, 6, (0, 10, 8, .35) if i == 0 else None)
        L.tinta(frente + [0, -10], 9, '#ffffff', dentro=z, opaco=.42, vivo=0, punta=(.1, .1))
        for x, w in ((-.84, 30), (-.70, 11), (.86, 15)):
            t = np.linspace(y1 + a * k * np.sqrt(1 - x * x) - 26, y0 + a * k * np.sqrt(1 - x * x) + 22, 10)
            L.tinta(np.stack([np.full(10, cx + a * x), t], 1), w, '#ffffff', dentro=z, opaco=.62, vivo=0, punta=(.25, .25))
        r = np.random.default_rng(i)
        for _ in range(9):
            b = abajo(r.uniform(-76, 76), r.uniform(y0 + 24, y1 - 24))
            s = r.uniform(5, 11)
            L.tinta(elipse(*b, s, s), 3, '#ffffff', cerrada=True, dentro=z, opaco=.75, vivo=0)
    for j, g in enumerate(range(-75, 76, 30)):                                            # una frutita por pico
        p = abajo(g, 420, .964) + [0, -112]
        s = 1.0 - .22 * abs(g) / 90
        if j % 3 == 0:
            _fresa(L, p[0], p[1] - 12, 1.25 * s, 180)
        elif j % 3 == 1:
            gomita(L, elipse(p[0], p[1] - 12, 34 * s, 34 * s), 'gomita-verde', 4, (0, 5, 4, .35))
            for d in range(6):
                u = np.array([np.cos(d * TAU / 6), np.sin(d * TAU / 6)]) * 24 * s
                L.tinta(np.array([p + [0, -12] + u * .25, p + [0, -12] + u]), 3, '#ffffff', opaco=.75, vivo=0)
        else:
            cereza(L, p[0], p[1] - 10, 33 * s, (.5, -1.4))
    for g in np.linspace(-84, 84, 15):                                                    # perlas de crema en la base
        p = abajo(g, 806)
        L.forma(elipse(*p, 27, 22), 'merengue', tinta=4, sombra=(0, 5, 4, .35))
        L.pon(L.mancha(elipse(p[0] - 8, p[1] - 7, 7, 4.6, -25)), '#ffffff', .9)
    return L.encuadra()

