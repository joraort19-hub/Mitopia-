"""El sendero del arrecife: el mirador de Ciudad Coralina que se ve de fondo cuando un Mitpet anda por ahí de viaje.

El camino de arena entra por abajo, donde se para el viajero, y se va serpenteando hasta el palacio del mapa. Lo de lejos se tiñe de agua
(``en_la_bruma``) y lo de cerca enmarca los lados sin tapar el centro.
"""
import numpy as np

import materiales  # noqa: F401  registra las rocas y las arenas
from lamina import Lamina, Zona, caja, curva, elipse, gira, hexa, materia
from mar import alga, burbuja, caracol, coral, estrella_de_mar, pez, torrecilla
from naturaleza import piedra
from objetos_de_coralina import concha
from panorama import _toda, cielo, velo

ANCHO, ALTO = 1600, 900
AGUA = ('#d6fbf6', '#8fe6ec', '#4cc3d8', '#2f9dc2', '#2a86b0')
SITIOS = (0, .16, .42, .74, 1)
SUELO = 560                     # donde la arena toca el agua, al fondo


def en_la_bruma(L, pinta, agua, cuanto):
    """Pinta aparte algo lejano y lo tiñe del color del agua que hay de por medio."""
    capa = L.capa()
    pinta(capa)
    a = capa.c[..., 3:]
    capa.c[..., :3] = capa.c[..., :3] * (1 - cuanto) + hexa(agua) * a * cuanto
    x0, y0, x1, y1 = capa.caja
    capa.caja = (max(x0, 0), max(y0, 0), min(x1, L.W), min(y1, L.H))
    L.pega(capa)


def _rayos(L):
    """Luz del sol que baja partida por las olas."""
    X, Y = _toda(L).xy
    for x, abre, ladea, fuerza in ((300, 70, .34, .20), (470, 34, .26, .16), (640, 92, .16, .24), (860, 60, .02, .24), (1010, 30, -.08, .16), (1180, 86, -.20, .20), (1380, 40, -.32, .15)):
        d = (X - (x - ladea * Y)) / (abre * (1 + Y / 520))
        m = np.exp(-d**4 * 1.6) * fuerza * np.clip(1 - Y / 760, 0, 1)**.8
        L.pon(Zona(L, 0, 0, m.astype(np.float32)), '#f4fff8')


def _red_de_luz(L, zona, y0, y1, semilla, fuerza):
    """Los reflejos que las olas dejan en la arena: óvalos de luz, más chatos al fondo."""
    r = np.random.default_rng(semilla)
    for _ in range(70):
        t = r.uniform(0, 1)**.7
        x, y = r.uniform(-40, ANCHO + 40), y0 + (y1 - y0) * t
        a = 26 + 84 * t
        p = elipse(x, y, a * r.uniform(.6, 1.1), a * r.uniform(.10, .19), r.uniform(-7, 7), n=30)
        L.tinta(p, 1.2 + 2.6 * t, '#fffdf0', cerrada=True, vivo=.8, dentro=zona, opaco=fuerza * r.uniform(.5, 1))


def _palacio(L, x, y, k):
    """El palacio de cúpulas del fondo del mapa: torres con su punta de cebolla y ventanas prendidas."""
    f = lambda p: np.asarray(p, float) * k + [x, y]

    def torre(cx, base, ancho, alto, mat, cupula, r):
        L.forma(f(caja(cx - ancho / 2, base - alto, ancho, alto + 8, 4)), mat, vol=(-.45, 0, .9), tinta=2.6, sombra=None)
        L.forma(f(caja(cx - ancho * .62, base - alto - 8, ancho * 1.24, 13, 5)), mat, vol='placa', bisel=4, tinta=2.2, sombra=None, sube=.08)
        c = curva([(cx - r * .60, base - alto - 6), (cx - r, base - alto - r * .66), (cx - r * .62, base - alto - r * 1.42), (cx - r * .12, base - alto - r * 2.05), (cx, base - alto - r * 2.6), (cx + r * .12, base - alto - r * 2.05), (cx + r * .62, base - alto - r * 1.42), (cx + r, base - alto - r * .66), (cx + r * .60, base - alto - 6)], n=12, picos=(4,))
        z = L.forma(f(c), cupula, tinta=2.6, sombra=None)
        for s in (-.42, 0, .42):
            L.tinta(f(curva([(cx + s * r * 1.0, base - alto - 6), (cx + s * r * 1.75, base - alto - r * .7), (cx + s * r * 1.05, base - alto - r * 1.5), (cx, base - alto - r * 2.3)])), 1.5, materia(cupula).tinta, dentro=z, opaco=.5)
        L.forma(f(elipse(cx, base - alto - r * 2.72, r * .15)), 'perla-miel', tinta=1.8, sombra=None)
        n = max(1, int(alto / 62))
        for i in range(n):
            v = base - alto + 26 + i * 52
            q = curva([(cx - 7, v + 22), (cx - 7, v + 4), (cx, v - 6), (cx + 7, v + 4), (cx + 7, v + 22)], True, 8, picos=(0, 4))
            L.forma(f(q), 'sol', vol=(0, 0, 1), tinta=1.8, sombra=None, sube=.25)

    for cx, base, ancho, alto, r in ((-176, 0, 34, 82, 24), (176, 0, 34, 82, 24), (-116, 0, 42, 138, 30), (116, 0, 42, 138, 30)):
        torre(cx, base, ancho, alto, 'perla-celeste', 'mar-verde', r)
    L.forma(f(caja(-96, -112, 192, 120, 6)), 'perla-celeste', vol=(-.2, 0, 1), tinta=2.8, sombra=None)
    torre(-58, -104, 36, 66, 'perla-celeste', 'mar-verde', 25)
    torre(58, -104, 36, 66, 'perla-celeste', 'mar-verde', 25)
    torre(0, -104, 62, 122, 'perla-celeste', 'mar-verde', 46)
    L.forma(f(caja(-104, -118, 208, 14, 5)), 'perla-celeste', vol='placa', bisel=4, tinta=2.4, sombra=None, sube=.1)
    L.forma(f(curva([(-28, 8), (-28, -44), (0, -78), (28, -44), (28, 8)], True, 10, picos=(0, 4))), 'sol', vol=(0, 0, 1), tinta=2.6, sombra=None, sube=.2)
    for cx in (-66, 66):
        L.forma(f(curva([(cx - 11, -34), (cx - 11, -62), (cx, -78), (cx + 11, -62), (cx + 11, -34)], True, 8, picos=(0, 4))), 'sol', vol=(0, 0, 1), tinta=2, sombra=None, sube=.22)


def _cardumen(L, grupos):
    """Pececitos de lejos: puras siluetas que nadan juntas."""
    r = np.random.default_rng(21)
    for x, y, n, lado in grupos:
        for i in range(n):
            a = np.array([x + lado * (i * 17 + r.uniform(-6, 6)), y + (-1)**i * (4 + 3.4 * (n - i)) * r.uniform(.4, 1)])
            q = r.uniform(6.5, 9.5)
            p = np.concatenate([elipse(0, 0, q, q * .48, 0, 40, 25, 335), [(q * 1.75, -q * .56), (q * 1.5, 0), (q * 1.75, q * .56)]])
            L.pon(L.mancha(p * [-lado, 1] + a), '#3a9dba', .62)


def _letrero(L, x, y, k):
    """Letrero de madera de mar: la flecha dice por dónde y lleva una concha en vez de letras."""
    f = lambda p: gira(np.asarray(p, float) * k, -4) + [x, y]
    L.forma(f(caja(-7, -118, 14, 126, 5)), 'madera-clara', tinta=3, sombra=(2, 5, 5, .3))
    z = L.forma(f(curva([(-44, -112), (44, -112), (78, -84), (44, -56), (-44, -56), (-34, -84)], True, 10, picos=(0, 1, 2, 3, 4, 5))), 'madera-clara', vol='placa', bisel=6, tinta=3.4, sombra=(2, 6, 6, .32), sube=.05)
    for a, b, v in ((-34, 48, -98), (-30, 58, -72)):
        L.tinta(f([(a, v), ((a + b) / 2, v + 2), (b, v)]), 1.7, materia('madera-clara').tinta, dentro=z, opaco=.45, punta=(.3, .3))
    concha(L, *f([(6, -68)])[0], 27 * k, 'almeja', -4, tinta=2.6)
    for q in ((-26, -84), (54, -84)):
        L.forma(f(elipse(*q, 3.4)), 'oro-vivo', tinta=1.6, sombra=None)
    for d, h in ((-13, 26), (12, 32), (1, 22)):
        alga(L, f([(d, 6), (d * 1.6, -h * .5), (d * 1.3, -h)]), 9 * k, 'alga', tinta=2, sombra=None)


def _loma_de_arrecife(L, puntos, mat, tinta=3.0):
    p = curva(puntos, n=16)
    return L.forma(np.concatenate([p, [(p[-1, 0], ALTO + 60), (p[0, 0], ALTO + 60)]]), mat, vol='infla', tinta=tinta, sombra=None, redondo=.5)


def _penasco(L, puntos, mat='roca-gruta', tinta=4.0, semilla=1, sombra=(3, 10, 12, .30)):
    """Roca del arrecife: canto redondo, dos o tres caras y poros."""
    p = curva(puntos, True, 14)
    z = L.forma(p, mat, tinta=tinta, sombra=sombra, redondo=.75, filo=(6, .2, .14))
    r = np.random.default_rng(semilla)
    (x0, y0), (x1, y1) = p.min(0), p.max(0)
    for _ in range(int((x1 - x0) / 16)):
        c = (r.uniform(x0, x1), r.uniform(y0, y1))
        s = r.uniform(3, 8)
        L.pon(L.mancha(elipse(*c, s, s * .7)), materia(mat).tinta, .22, z)
        L.pon(L.mancha(elipse(c[0] + 1, c[1] + s * .5, s * .8, s * .3)), '#ffffff', .22, z)
    for _ in range(3):
        a = np.array([r.uniform(x0 + 20, x1 - 20), r.uniform(y0 + 10, (y0 + y1) / 2)])
        L.tinta(curva([a, a + [r.uniform(-16, 16), 26], a + [r.uniform(-20, 20), 56]]), tinta * .55, materia(mat).tinta, dentro=z, opaco=.45, punta=(.1, .6))
    return z


def _casa_caracol(L, x, y, r):
    """La casa morada del mapa, con su puerta redonda y su ventana prendida."""
    caracol(L, x, y - r * .74, r, 'mar-lila', -8, 3, tinta=3.6, sombra=None, lado=-1, boca=False)
    L.forma(curva([(x - r * 1.02, y + 8), (x - r * .96, y - r * .46), (x - r * .20, y - r * .62), (x + r * .52, y - r * .40), (x + r * .66, y + 8)], True, 12, picos=(0, 4)), 'mar-lila', tinta=3.6, sombra=(2, 6, 6, .25), sube=.05)
    p = curva([(x - r * .42, y + 6), (x - r * .42, y - r * .24), (x - r * .18, y - r * .44), (x + r * .06, y - r * .24), (x + r * .06, y + 6)], True, 10, picos=(0, 4))
    z = L.forma(p, 'cobre-vivo', vol=(-.2, 0, 1), tinta=3.2, sombra=None)
    for q in (-.30, -.18, -.06):
        L.tinta(np.array([(x + r * q, y - r * .5), (x + r * q, y + 6)]), 1.6, materia('cobre-vivo').tinta, dentro=z, opaco=.7)
    L.pon(L.mancha(elipse(x - r * .02, y - r * .14, r * .035)), '#fff0b0')
    for cx, cy, q in ((x - r * .74, y - r * .20, .11), (x + r * .34, y - r * .16, .11)):
        L.brillo(elipse(cx, cy, r * q * 1.6), r * .10, '#ffe08a', .5)
        L.forma(elipse(cx, cy, r * q), 'sol', vol=(0, 0, 1), tinta=2.6, sombra=None, sube=.2)
        L.tinta(np.array([(cx - r * q, cy), (cx + r * q, cy)]), 1.6, '#7a4a2a')
        L.tinta(np.array([(cx, cy - r * q), (cx, cy + r * q)]), 1.6, '#7a4a2a')


def _torre_caracola(L, x, y, k):
    """La Torre Caracola, con su puerta y sus lucecitas entre vuelta y vuelta."""
    torrecilla(L, x, y, 250 * k, 120 * k, 'almeja', 2, 7, tinta=3.6, sombra=None, rayas='#e08aa8', boca=False)
    for u, v in ((-16, -92), (15, -132), (-8, -168), (8, -198)):
        c = (x + u * k, y + v * k)
        L.brillo(elipse(*c, 9 * k), 7 * k, '#ffe08a', .6)
        L.forma(elipse(*c, 6.2 * k, 7.6 * k), 'sol', vol=(0, 0, 1), tinta=2.2, sombra=None, sube=.2)
    p = curva([(x - 21 * k, y + 6), (x - 21 * k, y - 28 * k), (x, y - 46 * k), (x + 21 * k, y - 28 * k), (x + 21 * k, y + 6)], True, 10, picos=(0, 4))
    z = L.forma(p, 'mar-verde', vol=(-.2, 0, 1), tinta=3.0, sombra=(1, 4, 4, .3))
    L.tinta(np.array([(x, y - 46 * k), (x, y + 6)]), 1.6, materia('mar-verde').tinta, dentro=z, opaco=.7)
    L.pon(L.mancha(elipse(x + 7 * k, y - 16 * k, 2.6 * k)), '#fff0b0')


def _abanico(L, x, y, r, giro=0, mat='mar-lila', semilla=1, tinta=3.4):
    """Gorgonia: abanico de mar con sus venas en red."""
    g = np.radians(giro)
    rng = np.random.default_rng(semilla)
    t = np.linspace(-1.16, 1.16, 200)
    q = 1 + .05 * np.sin(t * 19) + .035 * np.sin(t * 31 + 1)
    borde = np.stack([np.sin(t + g) * r * q, -np.cos(t + g) * r * q], 1)
    z = L.forma(np.concatenate([[(-r * .05, 0)], borde, [(r * .05, 0)]]) + [x, y], mat, vol=(-.2, -.2, 1), tinta=tinta, sombra=(4, 9, 9, .3), filo=(5, .2, .14))
    linea = materia(mat).tinta

    def vena(a, rumbo, largo, w, nivel):
        u = np.array([np.sin(rumbo), -np.cos(rumbo)])
        b = a + u * largo
        L.tinta(curva([a, a + u * largo * .5 + rng.normal(0, 1.6, 2), b]), w, linea, dentro=z, opaco=.62, punta=(.02, .25), vivo=0)
        if nivel:
            for s in (-1, 1):
                vena(b, rumbo + s * rng.uniform(.15, .27), largo * .72, w * .72, nivel - 1)

    for s in (-.80, -.40, 0, .40, .80):
        vena(np.array([x, y], float), g + s, r * .36, tinta * 1.25, 4)
    return z


def _tubos(L, x, y, k, mat, tubos, tinta=4.4):
    """Esponja de tubos: cada uno con su boca y sus anillos."""
    for u, alto, w, g in tubos:
        a = np.array([x + u * k, y])
        n = np.array([np.sin(np.radians(g)), -np.cos(np.radians(g))])
        b = a + n * alto * k
        e = curva([a, a + n * alto * k * .5 + [np.sin(u) * 5 * k, 0], b], n=18)
        z = L.cinta(e, [w * k * .82, w * k * .92, w * k * 1.06], mat, tinta=tinta, sombra=(4, 9, 9, .32))
        m = np.array([n[1], -n[0]]) * -1
        for q in np.linspace(.14, .82, max(3, int(alto / 34))):
            c = e[int(q * (len(e) - 1))]
            L.tinta(curva([c - m * w * k * .52, c + n * -5 * k, c + m * w * k * .52]), tinta * .5, materia(mat).tinta, dentro=z, opaco=.45, vivo=0)
        L.forma(elipse(*b, w * k * .56, w * k * .24, g), mat, vol=(0, -.3, 1), tinta=tinta, sombra=None, sube=.12)
        L.forma(elipse(b[0], b[1] + 1.5 * k, w * k * .38, w * k * .14, g), mat, vol=(0, .4, .9), tinta=tinta * .6, sombra=None, sube=-.38)


def _anemona(L, x, y, k, mat='coral-rosa', punta='perla-miel', tinta=3.6):
    """Anémona: tentáculos gorditos en abanico, los de atrás primero."""
    for fila, (n, largo, abre) in enumerate(((9, 108, 66), (8, 86, 56), (7, 62, 48))):
        for a in np.linspace(-abre, abre, n) + (fila % 2) * 3:
            g = np.radians(a)
            u = np.array([np.sin(g), -np.cos(g)])
            p = np.array([x + a * .52 * k, y - 30 * k + fila * 8 * k])
            b = p + u * largo * k * (1 - abs(a) / 260)
            L.cinta(curva([p, (p + b) / 2 + [np.cos(a) * 6 * k, 0], b], n=14), [17 * k, 15 * k, 13 * k], mat, tinta=tinta, sombra=(1, 5, 5, .22))
            L.forma(elipse(*b, 10.5 * k), punta, tinta=tinta, sombra=None)
    L.forma(curva([(x - 62 * k, y - 34 * k), (x, y - 20 * k), (x + 62 * k, y - 34 * k), (x + 56 * k, y + 14 * k), (x, y + 26 * k), (x - 56 * k, y + 14 * k)], True, 12, picos=(0, 2)), mat, tinta=tinta * 1.15, sombra=(3, 9, 9, .32))


def _barandal(L, linea, n, k):
    """Barandal de piedra celeste, como el de las Casitas de concha: balaustres, pasamanos y su perla en cada poste."""
    e = curva(linea, n=30)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))]
    en = lambda t: np.array([np.interp(t * s[-1], s, e[:, 0]), np.interp(t * s[-1], s, e[:, 1])])
    alto = lambda t: k[0] + (k[1] - k[0]) * t
    pie = np.array([en(t) for t in np.linspace(0, 1, 40)])
    L.cinta(pie, [alto(0) * .17, alto(1) * .17], 'algodon-azul', tinta=3, sombra=(3, 8, 8, .28), sube=-.05)
    for i in range(n * 4 + 1):
        if i % 4 == 0:
            continue
        t = i / (n * 4)
        p, h = en(t), alto(t)
        w = h * .10
        q = [(-w * .7, 0), (-w * .7, -h * .10), (-w * 1.25, -h * .30), (-w * .45, -h * .55), (-w * .8, -h * .74), (w * .8, -h * .74), (w * .45, -h * .55), (w * 1.25, -h * .30), (w * .7, -h * .10), (w * .7, 0)]
        L.forma(curva(q, True, 8, picos=(0, 4, 5, 9)) + p, 'algodon-azul', tinta=2.6, sombra=None)
    mano = np.array([en(t) - [0, alto(t) * .80] for t in np.linspace(0, 1, 40)])
    L.cinta(mano, [alto(0) * .17, alto(1) * .17], 'algodon-azul', tinta=3, sombra=(2, 6, 5, .24), sube=.05)
    for i in range(n + 1):
        t = i / n
        p, h = en(t), alto(t)
        L.forma(caja(p[0] - h * .16, p[1] - h * .98, h * .32, h * 1.06, h * .05), 'algodon-azul', vol='placa', bisel=h * .07, tinta=3, sombra=(2, 6, 6, .28))
        L.forma(caja(p[0] - h * .21, p[1] - h * 1.06, h * .42, h * .12, h * .05), 'algodon-azul', vol='placa', bisel=h * .05, tinta=3, sombra=(1, 4, 4, .24), sube=.06)
        L.forma(elipse(p[0], p[1] - h * 1.22, h * .185), 'perla-rosada', tinta=3, sombra=(1, 4, 4, .24))
        L.pon(L.mancha(elipse(p[0] - h * .06, p[1] - h * 1.29, h * .05, h * .035, -30)), '#ffffff', .95)


def mirador(px=1600):
    """De viaje en Ciudad Coralina: el sendero que baja al palacio, con sitio para quien va de paso."""
    L = Lamina(ANCHO, ALTO, px, semilla=1601)
    cielo(L, AGUA, SITIOS, SUELO + 120, 7, .035)
    L.pon(Zona(L, 0, int((SUELO + 110) * L.e), np.ones((L.H - int((SUELO + 110) * L.e), L.W), np.float32)), AGUA[-1])
    velo(L, 800, 330, 430, 260, '#c9fbf2', .62)

    # lo de lejos: el palacio y las lomas, cada vez con más agua de por medio
    en_la_bruma(L, lambda c: _loma_de_arrecife(c, [(-60, 520), (150, 430), (330, 470), (520, 436), (700, 486), (900, 486), (1080, 430), (1270, 468), (1450, 420), (1660, 510)], 'mar-verde'), '#5cc4d6', .80)
    en_la_bruma(L, lambda c: _palacio(c, 804, 566, 1.02), '#7fdbe4', .46)
    _cardumen(L, ((300, 250, 9, -1), (1010, 150, 8, 1), (1420, 210, 7, -1)))
    _rayos(L)

    def lomas(c):
        for x, y, h, g, m in ((40, 500, 96, -6, 'coral-rosa'), (150, 488, 70, 8, 'estrella-naranja'), (560, 560, 74, 8, 'mar-lila'), (1050, 556, 80, -8, 'coral-rosa'), (1420, 480, 78, -10, 'estrella-naranja'), (1570, 520, 100, 6, 'mar-lila')):
            coral(c, x, y, h, g, int(x), m, tinta=2.4, sombra=None)
        _loma_de_arrecife(c, [(-60, 540), (90, 468), (250, 480), (430, 536), (600, 562), (720, 572)], 'mar-verde')
        _loma_de_arrecife(c, [(890, 572), (1020, 560), (1160, 520), (1330, 470), (1500, 480), (1660, 560)], 'mar-verde')
    en_la_bruma(L, lomas, '#49b2cb', .50)

    # las casas del mapa, a los lados del camino
    def casas(c):
        for x, y, h, g, m in ((196, 600, 150, -12, 'estrella-naranja'), (522, 596, 120, 14, 'coral-rosa'), (1096, 596, 124, -12, 'mar-lila'), (1424, 606, 150, 10, 'coral-rosa')):
            coral(c, x, y, h, g, int(x) + 3, m, tinta=3, sombra=None)
        _casa_caracol(c, 366, 586, 112)
        _torre_caracola(c, 1262, 586, 1.16)
    en_la_bruma(L, casas, '#58bcd0', .22)

    # la arena
    p = curva([(-60, 610), (180, 588), (420, 584), (640, 566), (800, 558), (980, 566), (1190, 584), (1420, 590), (1660, 612)], n=18)
    arena = L.forma(np.concatenate([p, [(1660, ALTO + 40), (-60, ALTO + 40)]]), 'arena-blanca', vol=(0, -.35, 1), tinta=3, sombra=None)
    X, Y = arena.xy
    t = np.clip((Y - 556) / (ALTO - 556), 0, 1)
    L.pon(Zona(L, arena.x0, arena.y0, (arena.m * (1 - t)**2.2 * .56).astype(np.float32)), '#7ed3da')
    L.pon(Zona(L, arena.x0, arena.y0, (arena.m * np.clip(np.abs(X - 800) / 800, 0, 1)**1.6 * .42).astype(np.float32)), '#6fb4c4')

    # el sendero: dos orillas que se juntan en la puerta del palacio
    izq = curva([(360, 960), (470, 820), (640, 720), (742, 664), (724, 622), (764, 588), (792, 562)], n=20)
    der = curva([(1240, 960), (1150, 830), (980, 734), (906, 676), (828, 630), (820, 592), (816, 562)], n=20)
    via = np.concatenate([izq, der[::-1]])
    z = L.mancha(via)
    L.pon(z, '#ffefc8', .86)
    vx, vy = z.xy
    L.pon(Zona(L, z.x0, z.y0, (z.m * np.clip((760 - vy) / 200, 0, 1) * .5).astype(np.float32)), '#a6e4e2')
    _red_de_luz(L, arena, 600, ALTO, 5, .55)
    r = np.random.default_rng(12)
    for orilla, s in ((izq, -1), (der, 1)):                                             # piedritas de la orilla, chicas al fondo
        e, i = orilla[::-1], 0
        while i < len(e) - 1:
            y = e[i, 1]
            q = np.clip((y - 556) / 344, .02, 1)
            g = 4 + 21 * q
            piedra(L, e[i, 0] + s * g * .3, y, g * r.uniform(.85, 1.15), ('piedra-tibia', 'perla-rosada', 'piedra-lila', 'perla-celeste')[int(r.integers(4))], tinta=1.6 + 2.2 * q, semilla=int(r.integers(99)), sombra=(2 * q, 5 * q, 5 * q + 1, .3))
            d = 0
            while i < len(e) - 1 and d < g * 2.1:
                d += np.linalg.norm(e[i + 1] - e[i])
                i += 1
    for x, y, a in ((800, 838, 150), (690, 780, 70), (880, 760, 60), (770, 700, 40)):    # ondas que deja la corriente
        for j in range(3):
            L.tinta(curva([(x - a, y + j * 13), (x - a * .3, y - 5 + j * 13), (x + a * .3, y + 4 + j * 13), (x + a, y - 2 + j * 13)]), 2.4, '#d9b98a', opaco=.5, punta=(.5, .5))

    # entre las casas y el barandal: el jardín del arrecife
    def jardin(c):
        _abanico(c, 96, 664, 108, 8, 'coral-rosa', 9, tinta=3)
        _penasco(c, [(-60, 720), (-40, 656), (60, 632), (170, 650), (226, 690), (230, 720)], semilla=5, tinta=3.2)
        _tubos(c, 214, 690, .56, 'estrella-naranja', ((-34, 120, 44, -10), (40, 96, 42, 12), (2, 150, 48, 0)), tinta=3)
        _abanico(c, 1500, 664, 112, -8, 'estrella-naranja', 6, tinta=3)
        _penasco(c, [(1386, 716), (1392, 684), (1450, 646), (1560, 630), (1660, 660), (1670, 716)], semilla=6, tinta=3.2)
        _tubos(c, 1404, 694, .56, 'mar-lila', ((-38, 104, 42, -12), (36, 124, 44, 10), (0, 158, 48, -1)), tinta=3)
        for x, y, h, g, m in ((424, 668, 84, -8, 'mar-lila'), (1052, 664, 88, -8, 'estrella-naranja')):
            coral(c, x, y, h, g, int(x) + 1, m, tinta=2.8)
            for d, q in ((-34, 20), (-8, 26), (24, 18)):
                piedra(c, x + d, y + 4, q, 'piedra-lila', tinta=2.4, semilla=int(q), sombra=(1, 4, 4, .3))
        for x, y, h in ((520, 650, 66), (306, 664, 78), (1160, 662, 74), (1310, 666, 70)):
            c.pon(c.mancha(elipse(x + 4, y + 1, 34, 7)), '#8a6a48', .30)
            for j, (d, k) in enumerate(((-15, .8), (14, .9), (0, 1.0))):
                alga(c, [(x + d, y), (x + d * 1.6 + 5, y - h * k * .4), (x + d * 1.2 - 6, y - h * k * .72), (x + d * 2.0, y - h * k)], 15, ('alga', 'mar-verde')[j % 2], tinta=2.4, sombra=None)
    en_la_bruma(L, jardin, '#7ccbd6', .12)
    _letrero(L, 604, 742, 1.0)

    # el mirador: su barandal a los dos lados, abierto donde pasa el sendero
    _barandal(L, [(516, 764), (400, 750), (240, 760), (40, 800)], 3, (64, 88))
    _barandal(L, [(1094, 768), (1210, 754), (1370, 764), (1570, 804)], 3, (64, 88))

    # primer plano, a los lados
    for eje, w, m in (([(70, 960), (40, 700), (96, 470), (44, 250), (84, 40)], 52, 'alga'), ([(150, 960), (178, 760), (126, 590), (172, 420), (142, 270)], 44, 'mar-verde'),
                      ([(1540, 960), (1572, 720), (1512, 500), (1566, 270), (1530, 70)], 54, 'alga'), ([(1452, 960), (1430, 780), (1484, 620), (1438, 470), (1462, 340)], 44, 'mar-verde')):
        alga(L, eje, w, m, tinta=4.2)
    _abanico(L, 1330, 860, 170, -10, 'mar-lila', 4)
    coral(L, 250, 880, 250, -8, 5, 'coral-rosa', tinta=4.6)
    _penasco(L, [(-60, 960), (-50, 800), (60, 760), (170, 800), (270, 830), (356, 900), (370, 960)], 'roca-gruta', semilla=3)
    _penasco(L, [(1240, 960), (1262, 880), (1360, 832), (1470, 800), (1570, 768), (1670, 800), (1680, 960)], 'roca-gruta', semilla=8)
    _tubos(L, 74, 850, 1.0, 'perla-miel', ((-46, 150, 46, -10), (56, 126, 44, 12), (4, 196, 52, -1)))
    _anemona(L, 1490, 856, .92, 'coral-rosa')
    estrella_de_mar(L, 200, 850, 34, 14, tinta=3.6)
    concha(L, 1330, 900, 62, 'almeja', -14, tinta=4)
    estrella_de_mar(L, 1130, 852, 30, -12, 'estrella-rosa', tinta=3.4)
    concha(L, 392, 818, 40, 'perla-rosada', 16, tinta=3.6)

    # quien pasa nadando
    pez(L, 470, 300, .44, 'pez-sol', 'estrella-naranja', 1, -6, tinta=3)
    pez(L, 556, 352, .30, 'pez-sol', 'estrella-naranja', 1, -4, tinta=2.6)
    pez(L, 1150, 262, .40, 'mar-celeste', 'mar-lila', -1, 5, tinta=3)
    for x, y, q in ((430, 220, 11), (452, 178, 7), (1096, 214, 9), (1072, 170, 14), (1108, 130, 6), (300, 380, 9), (1290, 300, 12), (660, 130, 8), (930, 96, 10), (214, 330, 6), (706, 210, 5)):
        burbuja(L, x, y, q)
    return L
