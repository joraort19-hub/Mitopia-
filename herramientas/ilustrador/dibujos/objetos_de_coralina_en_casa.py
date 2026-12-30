"""Objetos grandes de Ciudad Coralina: caballito mecedor, sillón anémona, tortuga cofre, columna, orca, trono de almeja y palacio en burbuja."""
import cv2
import numpy as np

from adornos import corazon
from invierno import pelusa, peluche
from lamina import TAU, Lamina, caja, curva, densa, elipse, gira, normales
from mar import NEGRO, aleta, alga, burbuja, caracol, cauri, coral, estrella_de_mar, labio_de_valva, pez, tornasol, torrecilla, valva
from naturaleza import de_tabla
from objetos_de_coralina_de_mesa import _ojos
from orfebre import Torno, perla, torneado
from sorpresas import _valva
from vidrio import abanico, concha, esfera, perla_viva


def _arena(L, cx, y, rx, ry, semilla=3, mat='arena-blanca', granos=60):
    """Montoncito de arena donde se posa lo grande."""
    g = np.linspace(0, TAU, 16, endpoint=False)
    r = np.random.default_rng(semilla)
    z = L.forma(curva(np.stack([cx + rx * np.cos(g) * r.uniform(.97, 1.03, 16), y + ry * np.sin(g) * r.uniform(.92, 1.06, 16)], 1), True, 11), mat, tinta=6.4, sombra=(2, 9, 10, .26), filo=(11, .16, .14))
    for _ in range(granos):
        a, q = r.uniform(0, TAU), r.uniform(.1, .92)**.5
        L.pon(L.mancha(elipse(cx + rx * q * np.cos(a), y + ry * q * np.sin(a), 4, 3)), ('#c8a878', '#ffffff')[int(r.integers(2))], .7, z)
    return z


def caballito(px=1024):
    """Caballito de mar de madera pintada sobre balancín, con crin de aletas y silla de concha."""
    L = Lamina(1500, 1700, px, semilla=271, origen=(-20, -70))
    cx = 690
    arco = lambda dy, k=1.0: elipse(cx + 20, 560 + dy, 900 * k, 900, 0, 60, de=48, a=132)
    # balancín de atrás y travesaños
    L.cinta(arco(-46), [30, 44, 52, 44, 30], 'cuero', 5.6, (3, 12, 10, .3), filo=(6, .2, .16), sube=-.16)
    for x in (cx - 380, cx + 400):
        y = 560 + np.sqrt(max(900**2 - (x - cx - 20)**2, 0))
        L.cinta(np.array([(x - 16, y - 60), (x + 14, y + 6)], float), [34, 34], 'madera-clara', 4.6, (1, 6, 5, .28), filo=(4, .2, .16))
    # postes
    for a, b in (((cx - 60, 1130), (cx - 150, 1420)), ((cx + 170, 1160), (cx + 250, 1410))):
        L.cinta(np.array([a, b], float), [58, 48], 'madera-clara', 5.6, (3, 12, 10, .34), filo=(6, .2, .16))
    # crin de aletas a lo largo del lomo
    for x, y, g, l in ((cx + 40, 250, -52, 150), (cx + 96, 350, -30, 168), (cx + 130, 470, -14, 176), (cx + 150, 600, -4, 170)):
        f = lambda q: gira(np.asarray(q, float) * l / 170, g) + [x, y]
        aleta(L, f([(-30, -44), (70, -86), (176, -60), (148, -8), (186, 44), (84, 58), (-30, 46)]), 'estrella-rosa', 4, f([(-26, 0)])[0], 5.4)
    # cuerpo: del cuello a la cola enroscada
    eje = curva([(cx - 60, 300), (cx + 40, 440), (cx + 58, 600), (cx + 6, 770), (cx + 4, 940), (cx + 86, 1090), (cx + 250, 1150), (cx + 390, 1070), (cx + 396, 930), (cx + 290, 870), (cx + 214, 940), (cx + 262, 1010)], n=20)
    anchos = [150, 196, 260, 300, 280, 200, 136, 104, 80, 60, 42, 24]
    z = L.cinta(eje, anchos, 'mar-celeste', 7.4, (6, 22, 18, .38), filo=(13, .2, .14))
    e = densa(eje, cada=3)
    n = normales(e)
    w = np.interp(np.linspace(0, 1, len(e)), np.linspace(0, 1, len(anchos)), anchos) * .5
    for i in range(int(len(e) * .16), int(len(e) * .93), 17):                                             # anillos del cuerpo
        c = (e[min(i + 9, len(e) - 1)] - e[i]) * 1.1
        q = curva([e[i] + n[i] * w[i], e[i] + c, e[i] - n[i] * w[i]])
        L.tinta(q, 5, '#2470a8', dentro=z, vivo=0, opaco=.65, punta=(.08, .08))
        L.tinta(q + c * .28, 4, '#ffffff', dentro=z, vivo=0, opaco=.6, punta=(.1, .1))
    s = 1 if n[len(n) // 3][0] < 0 else -1
    panza = np.concatenate([(e + n * (s * w * .98)[:, None])[int(len(e) * .14): int(len(e) * .52)], (e + n * (s * w * .40)[:, None])[int(len(e) * .14): int(len(e) * .52)][::-1]])
    L.pon(L.mancha(panza), '#e8f8ff', .62, z)
    # cabeza
    cab = curva([(cx + 60, 200), (cx - 20, 110), (cx - 150, 110), (cx - 240, 190), (cx - 300, 270), (cx - 450, 316), (cx - 520, 330), (cx - 530, 400), (cx - 440, 416), (cx - 300, 400), (cx - 190, 430), (cx - 60, 420), (cx + 50, 330)], True, 12)
    z = L.forma(cab, 'mar-celeste', tinta=7, sombra=(4, 18, 15, .36), filo=(11, .2, .14))
    L.pon(L.mancha(gira(elipse(cx - 120, 150, 62, 20), -10, (cx - 120, 150))), '#ffffff', .8, z)
    for d in (0, 34, 66):
        L.tinta(curva([(cx - 330 - d, 292 + d * .30), (cx - 322 - d, 350 + d * .2), (cx - 336 - d, 398 + d * .06)]), 4.4, '#2470a8', dentro=z, vivo=0, opaco=.6, punta=(.1, .1))
    L.forma(elipse(cx - 526, 366, 20, 38), 'mar-lila', tinta=4.8, sombra=None)
    for x, l, g in ((cx - 146, 96, -26), (cx - 84, 128, -6), (cx - 18, 104, 18)):                          # coronita
        f = lambda q: gira(np.asarray(q, float), g) + [x, 124]
        L.forma(f(curva([(-22, 10), (-28, -l * .5), (0, -l), (28, -l * .5), (22, 10)], True, 8, picos=(2, ))), 'estrella-rosa', tinta=5, sombra=(1, 7, 6, .3), filo=(5, .2, .14))
        perla(L, *f([(0, -l - 6)])[0], 13, 'oro-vivo', 3.8)
    x, y = cx - 130, 268
    L.pon(L.mancha(elipse(x, y, 42, 54)), NEGRO)
    L.pon(L.mancha(elipse(x, y + 18, 27, 27)), '#8a5ad8', .85)
    L.pon(L.mancha(elipse(x - 13, y - 22, 17, 20)), '#ffffff')
    L.pon(L.mancha(elipse(x + 14, y + 25, 8, 9)), '#ffffff', .95)
    for d in (0, 1, 2):
        L.tinta(curva([(x + 28 + d * 9, y - 42 + d * 14), (x + 50 + d * 9, y - 60 + d * 15), (x + 66 + d * 8, y - 64 + d * 18)]), 7, NEGRO, vivo=0, punta=(.05, .6))
    L.brillo(elipse(cx - 196, 356, 38, 23), 10, '#ff7ab0', .9)
    L.tinta(curva([(cx - 430, 380), (cx - 390, 400), (cx - 346, 388)]), 7, NEGRO, vivo=0, punta=(.15, .15))
    # agarradera
    L.cinta(np.array([(cx - 60, 496), (cx + 30, 484)], float), [30, 30], 'madera-clara', 5, (2, 9, 8, .34), filo=(5, .2, .16))
    perla(L, cx - 72, 498, 33, 'pez-sol', 5.6, (2, 9, 8, .34))
    # silla de concha con su cincho
    L.cinta(curva([(cx - 140, 800), (cx - 10, 850), (cx + 146, 790)]), [46, 50, 46], 'estrella-rosa', 5, (1, 8, 7, .32), filo=(5, .2, .14))
    perla(L, cx - 20, 850, 25, 'oro-vivo', 5)
    concha(L, cx + 196, 824, 236, 'almeja', 24, 58, 8, 6)
    L.forma(curva([(cx + 2, 726), (cx + 110, 760), (cx + 220, 764), (cx + 250, 806), (cx + 190, 846), (cx + 60, 830), (cx - 14, 780)], True, 10), 'almeja', tinta=6, sombra=(3, 13, 11, .36), filo=(8, .22, .14))
    perla_viva(L, cx + 196, 806, 25, 4.6)
    # balancín de adelante
    zb = L.cinta(arco(20), [40, 62, 76, 62, 40], 'cuero', 7, (5, 18, 15, .38), filo=(8, .2, .16))
    for t in (-10, 12):
        L.tinta(arco(20 + t)[6:-6], 4, de_tabla('cuero', .08), dentro=zb, vivo=0, opaco=.6, punta=(.1, .1))
    for g_ in (62, 118):
        p = np.array([cx + 20 + 900 * np.cos(np.radians(g_)), 580 + 900 * np.sin(np.radians(g_))])
        perla(L, *p, 21, 'oro-vivo', 4.8)
    for x, y, r in ((120, 700, 30), (70, 620, 18), (1330, 620, 28), (1380, 540, 17), (1300, 760, 14)):
        burbuja(L, x, y, r)
    return L.encuadra()


def _brazo_de_anemona(L, a, giro, largo, w, comba, tinta=5.2, sube=0.0, mat='mar-lila'):
    """Tentáculo suave que acaba en punta redonda y encendida."""
    f = lambda q: gira(np.asarray(q, float) * largo, giro) + a
    q = curva([(0, 0), (.36, comba * .5), (.72, comba), (1, comba * .5)], n=14)
    L.cinta(f(q), [w, w * .96, w * .90, w * .84], mat, tinta, (2, 9, 8, .3), filo=(6, .2, .14), sube=sube)
    k = int(len(q) * .85)
    L.cinta(f(q[k:]), [w * .92, w * .94, w * .92], 'pez-sol', tinta, None, filo=(6, .2, .1), sube=sube + .04)
    p, u = f(q)[k + 1], f(q)[k + 1] - f(q)[k - 1]
    n = np.array([-u[1], u[0]]) / np.hypot(*u) * w * .28
    L.pon(L.mancha(elipse(*(p + n * (1 if n[1] < 0 else -1) + u * 2), w * .13, w * .09)), '#ffffff', .85)


def anemona(px=1024):
    """Sillón redondo de anémona con tentáculos suaves alrededor y un cojín de perla al centro."""
    L = Lamina(1720, 1500, px, semilla=272, origen=(-110, 0))
    cx, cy = 760, 860
    L.sombra(L.mancha(elipse(cx, 1370, 520, 46)), 0, 0, 20, .24)
    # respaldo: dos filas de tentáculos en abanico
    for r, n, l, w, b in ((330, 11, 480, 112, -.05), (300, 10, 370, 106, .04), (270, 9, 260, 100, .10)):
        for i, g in enumerate(np.linspace(-172, -8, n)):
            v = np.array([np.cos(np.radians(g)), np.sin(np.radians(g)) * .34])
            u = 1 - abs(g + 90) / 90 * .34
            _brazo_de_anemona(L, np.array([cx, cy - 30]) + v * [r * 1.36, r], g * .86 - 12.6, l * u, w, .07 * np.sin(i * 1.9), sube=b - .05)
    # cuerpo
    T = Torno(cx, [(470, cy), (500, cy + 90), (474, cy + 250), (440, cy + 360), (474, cy + 450)], .24)
    z = torneado(L, T, 'pulpo', 7.4, (5, 22, 18, .4))
    for g in np.linspace(-80, 80, 13):
        q = np.array([T.punto(t, g) for t in np.linspace(.03, .97, 30)])
        L.tinta(q, 6, '#b8407c', dentro=z, vivo=0, opaco=.45, punta=(.1, .1))
        L.tinta(q + [8, 0], 5, '#ffffff', dentro=z, vivo=0, opaco=.4, punta=(.1, .1))
    g_ = np.random.default_rng(5)
    for _ in range(26):
        p = T.punto(g_.uniform(.2, .92), g_.uniform(-76, 76))
        r = g_.uniform(9, 17)
        L.pon(L.mancha(elipse(*p, r, r * .8)), '#ffd6e6', .8, z)
        L.tinta(elipse(*p, r, r * .8), 2.6, '#b8407c', cerrada=True, dentro=z, vivo=.3, opaco=.55)
    # asiento y cojín
    L.forma(elipse(cx, cy, 470, 118), 'pulpo', vol=(0, -.5, .86), tinta=6, sombra=None, filo=(8, .2, .14))
    L.forma(elipse(cx, cy + 4, 390, 90), 'pulpo', vol=(0, .5, .84), tinta=5, sombra=None, sube=-.18)
    L.sombra(L.mancha(elipse(cx, cy + 20, 320, 70)), 0, 10, 12, .36)
    co = curva([(cx - 350, cy - 30), (cx - 280, cy - 130), (cx, cy - 172), (cx + 280, cy - 130), (cx + 350, cy - 30), (cx + 280, cy + 50), (cx, cy + 76), (cx - 280, cy + 50)], True, 13)
    z = L.forma(co, 'nacar', tinta=6.6, sombra=(2, 14, 12, .36), filo=(13, .2, .16))
    X, Y = z.xy
    tornasol(L, z, (X - cx + 350) / 700 * .7 + (Y - cy + 170) / 250 * .3, ('#ffe0ee', '#fff8ef', '#e0f4ff', '#f0e4ff', '#ffe8d8'), .45)
    L.pon(L.mancha(gira(elipse(cx - 150, cy - 104, 92, 20), -9, (cx - 150, cy - 104))), '#ffffff', .95, z)
    L.tinta(curva([(cx - 330, cy - 6), (cx - 180, cy + 26), (cx, cy + 34), (cx + 180, cy + 26), (cx + 330, cy - 6)]), 5, '#a898c0', dentro=z, vivo=0, opaco=.7, punta=(.2, .2))
    L.tinta(co, 6.6, '#4a3f5c', cerrada=True, vivo=.45)
    # descansabrazos: tentáculos de los lados y el fleco de adelante
    for s in (-1, 1):
        for d, g, l, w in ((0, -66, 260, 108), (66, -34, 236, 102), (120, -4, 204, 96)):
            _brazo_de_anemona(L, np.array([cx + s * (438 + d * .32), cy - 6 + d * .34]), g if s > 0 else 180 - g, l, w, .12 * -s)
    for i, g in enumerate(np.linspace(20, 160, 11)):
        p = np.array([cx + 474 * np.cos(np.radians(g)), cy + 112 * np.sin(np.radians(g)) + 6])
        _brazo_de_anemona(L, p, 90 + (90 - g) * -.42 + 5 * np.sin(i * 2), 142 + 26 * (i % 2), 86, .10 * (-1)**i, 4.8)
    pez(L, 190, 1130, .74, 'estrella-naranja', 'estrella-naranja', 1, -10, franjas=(-10, 34), tinta=4.4)
    for x, y, r in ((-20, 420, 28), (1540, 420, 30), (1490, 340, 18), (30, 340, 17), (1430, 1120, 20)):
        burbuja(L, x, y, r)
    return L.encuadra()


def tortuga(px=1024):
    """Tortuga sonriente cuyo caparazón se abre como tapa de cofre, con perlas y monedas adentro."""
    L = Lamina(1560, 1500, px, semilla=273, origen=(-20, -20))
    cx = 760
    L.sombra(L.mancha(elipse(cx, 1400, 620, 50)), 0, 0, 20, .24)
    # patas de atrás y colita
    for s in (-1, 1):
        L.forma(curva([(cx + s * 400, 1010), (cx + s * 540, 1030), (cx + s * 640, 1140), (cx + s * 620, 1230), (cx + s * 500, 1230), (cx + s * 400, 1150)], True, 11), 'tortuga', tinta=6.4, sombra=(3, 14, 12, .34), filo=(9, .2, .14))
    # brillo del tesoro
    L.brillo(elipse(cx, 760, 420, 170), 60, '#fff1a8', .95)
    # caparazón de abajo: el cofre
    q = curva([(cx - 520, 820), (cx - 540, 930), (cx - 480, 1080), (cx - 300, 1190), (cx, 1220), (cx + 300, 1190), (cx + 480, 1080), (cx + 540, 930), (cx + 520, 820)], n=12)
    L.forma(np.concatenate([q, elipse(cx, 820, 520, 116, 0, 60, de=360, a=180)]), 'caparazon', tinta=7.4, sombra=(5, 20, 17, .4), filo=(12, .22, .14))
    L.forma(elipse(cx, 820, 528, 122), 'pez-sol', vol=(0, -.4, .9), tinta=6, sombra=None, filo=(7, .24, .16))
    L.forma(elipse(cx, 822, 478, 98), 'noche', vol=(0, .4, .9), tinta=5, sombra=None)
    L.brillo(elipse(cx, 830, 300, 60), 30, '#ffd75a', .7)
    # tesoro
    g = np.random.default_rng(12)
    def moneda(x, y, r, a, dentro=None):
        k = gira(elipse(x, y, r, r * .52), a, (x, y))
        L.forma(k + [0, r * .20], 'oro-vivo', tinta=4, sombra=(1, 5, 4, .3), sube=-.2, dentro=dentro)
        z = L.forma(k, 'oro-vivo', vol=(-.1, -.4, .9), tinta=4, sombra=None, filo=(4, .24, .16), dentro=dentro)
        L.tinta(gira(elipse(x, y, r * .70, r * .35), a, (x, y)), 3, '#a8640c', cerrada=True, dentro=z, vivo=.3, opaco=.8)
    monton = lambda x: 822 - 150 * np.sqrt(np.clip(1 - ((x - cx) / 460)**2, 0, 1))
    piezas = []
    for t in np.linspace(0, 1, 9):                                                                            # hileras de atrás hacia adelante, sin huecos
        for x in np.arange(-440, 470, 54):
            x = cx + x + g.uniform(-18, 18) + 27 * (int(t * 8) % 2)
            if abs(x - cx) < 456:
                piezas.append((x, monton(x) + 14 + (900 - 70 * abs(x - cx) / 460 - monton(x)) * t + g.uniform(-6, 6)))
    for i, (x, y) in enumerate(sorted(piezas, key=lambda v: v[1])):
        if i % 5 == 1:
            perla_viva(L, x, y, g.uniform(24, 36), 4, (1, 6, 5, .32), mat=('nacar', 'perla-rosada', 'perla-celeste')[i % 3])
        else:
            moneda(x, y, g.uniform(36, 46), g.uniform(-24, 24))
    for x, m, a in ((cx - 210, 'corazon', -14), (cx + 170, 'mar-celeste', 10)):                                # dos joyas
        k = gira(np.array([(-40, -20), (-20, -46), (20, -46), (40, -20), (0, 36)], float), a) + [x, monton(x) + 20]
        z = L.forma(k, m, vol='placa', tinta=4.6, sombra=(1, 6, 5, .32), bisel=13)
        L.pon(L.mancha(gira(np.array([(-26, -20), (-14, -40), (-4, -40), (-10, -20)], float), a) + [x, monton(x) + 20]), '#ffffff', .8, z)
    # el canto de adelante tapa el pie del tesoro
    borde_ = np.concatenate([elipse(cx, 820, 528, 122, 0, 70, de=2, a=178), elipse(cx, 818, 488, 98, 0, 70, de=178, a=2)])
    L.forma(borde_, 'pez-sol', tinta=5.6, sombra=None, filo=(6, .24, .16))
    for a in np.linspace(14, 166, 11):
        perla(L, cx + 508 * np.cos(np.radians(a)), 820 + 111 * np.sin(np.radians(a)), 11, 'caparazon', 3.4, None)
    # brazos de la tapa
    for s in (-1, 1):
        L.cinta(np.array([(cx + s * 500, 830), (cx + s * 470, 560)], float), [30, 26], 'oro-vivo', 5, (2, 9, 8, .34), filo=(5, .24, .16))
        perla(L, cx + s * 500, 834, 26, 'oro-vivo', 5)
    # tapa: domo con placas
    tapa = np.concatenate([curva([(cx - 520, 540), (cx - 480, 330), (cx - 300, 130), (cx, 50), (cx + 300, 130), (cx + 480, 330), (cx + 520, 540)], n=16), elipse(cx, 540, 520, 96, 0, 60, de=0, a=180)])
    z = L.forma(tapa, 'caparazon', tinta=7.8, sombra=(4, 24, 20, .4), filo=(14, .22, .14))
    placas = [[(-120, 210), (0, 170), (120, 210), (146, 350), (0, 420), (-146, 350)], [(-128, 192), (-60, 96), (0, 76), (60, 96), (128, 192), (0, 150)],
              [(-140, 216), (-280, 200), (-380, 330), (-330, 420), (-166, 356)], [(140, 216), (280, 200), (380, 330), (330, 420), (166, 356)], [(-146, 194), (-266, 184), (-190, 118), (-84, 86)], [(146, 194), (266, 184), (190, 118), (84, 86)],
              [(-166, 378), (0, 442), (0, 566), (-180, 546)], [(166, 378), (0, 442), (0, 566), (180, 546)], [(-184, 380), (-330, 442), (-370, 508), (-200, 546)], [(184, 380), (330, 442), (370, 508), (200, 546)], [(-346, 430), (-394, 340), (-462, 440), (-478, 504), (-388, 504)],
              [(346, 430), (394, 340), (462, 440), (478, 504), (388, 504)]]
    for p in placas:
        p = np.array(p, float) + [cx, 0]
        c = p.mean(0)
        q = curva(np.concatenate([[a * .82 + b * .18, a * .18 + b * .82] for a, b in zip(p, np.roll(p, -1, 0))]), True, 4)
        L.forma(c + (q - c) * .95, 'tortuga', tinta=5, sombra=(1, 6, 5, .28), dentro=z, filo=(8, .22, .14))
        L.tinta(c + (q - c) * .62, 4, de_tabla('tortuga', .16), cerrada=True, dentro=z, vivo=.3, opaco=.55)
        L.pon(L.mancha(c + (q - c) * [.20, .14] - [abs(q - c)[:, 0].max() * .30, abs(q - c)[:, 1].max() * .42]), '#ffffff', .6, z)
    aro_ = np.concatenate([elipse(cx, 540, 530, 104, 0, 70, de=-2, a=182), elipse(cx, 512, 524, 100, 0, 70, de=180, a=0)])
    L.forma(aro_, 'pez-sol', tinta=5.8, sombra=(1, 9, 8, .32), filo=(6, .24, .16))
    concha(L, cx, 688, 96, 'oro-vivo', 0, 56, 7, 5)                                                            # broche
    # patas de adelante
    for s in (-1, 1):
        z = L.forma(curva([(cx + s * 300, 1060), (cx + s * 420, 1090), (cx + s * 520, 1220), (cx + s * 540, 1350), (cx + s * 440, 1390), (cx + s * 320, 1370), (cx + s * 280, 1220)], True, 12), 'tortuga', tinta=6.8, sombra=(3, 15, 13, .36), filo=(10, .2, .14))
        for x, y, r in ((400, 1150, 26), (446, 1220, 21), (376, 1230, 17), (420, 1290, 15)):
            L.pon(L.mancha(elipse(cx + s * x, y, r, r * .86)), '#c8f4b4', .8, z)
        for d in (-52, 0, 50):
            L.forma(elipse(cx + s * (430 + d), 1374 - abs(d) * .2, 20, 15), 'crema', tinta=4, sombra=None)
    # cabeza
    cab = curva([(cx - 216, 1140), (cx - 180, 1000), (cx, 926), (cx + 180, 1000), (cx + 216, 1140), (cx + 146, 1296), (cx, 1346), (cx - 146, 1296)], True, 13)
    z = L.forma(cab, 'tortuga', tinta=7.4, sombra=(4, 20, 17, .4), filo=(13, .2, .14))
    L.pon(L.mancha(gira(elipse(cx - 86, 992, 56, 18), -22, (cx - 86, 992))), '#ffffff', .75, z)
    for x, y, r in ((60, 980, 19), (106, 1012, 13), (20, 966, 11)):
        L.pon(L.mancha(elipse(cx + x, y, r, r * .8)), '#54a04a', .5, z)
    _ojos(L, cx, 1130, 1.45, iris='#2c8a5a')
    for s in (-1, 1):
        L.pon(L.mancha(elipse(cx + s * 12, 1166, 5, 4)), '#1c4a1c', .8)
    for x, y, s in ((cx - 360, 690, 28), (cx + 330, 700, 30), (cx + 60, 640, 24), (cx - 120, 640, 20)):
        L.destello(x, y, s, '#ffffff')
    for x, y, r in ((90, 560, 28), (150, 480, 17), (1420, 600, 26)):
        burbuja(L, x, y, r)
    return L.encuadra()


def columna(px=1024):
    """Columna clásica partida, con algas, una estrella de mar pegada y un pececito asomado."""
    L = Lamina(1300, 1700, px, semilla=274, origen=(-20, -20))
    cx = 560
    for x, w, f in ((cx - 260, 90, .5), (cx + 60, 150, .55), (cx + 330, 70, .4)):                               # rayos de luz del agua
        q = L.mancha(np.array([(x + 190, 20), (x + 190 + w, 20), (x + w * 2 - 60, 1420), (x - 60 - w * .4, 1420)], float))
        q.m = cv2.GaussianBlur(q.m, (0, 0), 12 * L.e) * np.clip((1500 - q.xy[1]) / 1300, 0, 1) * np.clip((q.xy[1] - 20) / 420, 0, 1)
        L.pon(q, '#c4ecff', f * .8)
    _arena(L, cx + 50, 1560, 590, 90)
    alga(L, [(cx - 330, 1560), (cx - 390, 1380), (cx - 330, 1220), (cx - 400, 1040), (cx - 360, 900)], 74, 'mar-verde')
    alga(L, [(cx + 300, 1560), (cx + 360, 1400), (cx + 310, 1260), (cx + 370, 1130)], 60, 'alga')
    # basa
    for y, r, h in ((1470, 330, 74), (1408, 296, 66)):
        L.forma(caja(cx - r, y, r * 2, h, 14), 'piedra-tibia', tinta=6.6, sombra=(4, 16, 14, .36), filo=(9, .2, .18))
    T = Torno(cx, [(244, 1330), (274, 1356), (276, 1384), (246, 1416)], .10)
    torneado(L, T, 'piedra-tibia', 6.2, (2, 12, 10, .34))
    # fuste acanalado, partido arriba
    r0, r1 = 214, 236
    rota = [(-r0 - 2, 330), (-160, 262), (-116, 306), (-60, 190), (-8, 238), (46, 150), (96, 216), (140, 178), (r0 + 2, 268)]
    q = np.concatenate([np.array(rota, float) + [cx, 0], [(cx + r1, 1346)], elipse(cx, 1346, r1, 26, 0, 40, de=0, a=180), [(cx - r1, 1346)]])
    z = L.mancha(q)
    X, Y = z.xy
    s = np.clip((X - cx) / (r0 + (Y - 300) / 1050 * (r1 - r0)), -.999, .999)
    a = np.arcsin(s)
    f = np.sin(a * 11.0)                                                                                        # canales: el relieve gira la luz
    N = np.dstack([np.sin(a) * .85 + .62 * f, np.full_like(s, -.05), np.cos(a) * .8 + .15])
    N = (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32)
    L.sombra(z, 6, 22, 18, .4)
    L.pinta(z, N, 'piedra-tibia', -.03, filo=(9, .14, .2))
    for i in range(-6, 7):
        t = np.arcsin(np.clip(np.sin(i * np.pi / 11 * 1.0), -1, 1))
        for y0, y1 in ((180, 1346), ):
            L.tinta(np.array([(cx + r0 * np.sin(t), y0), (cx + r1 * np.sin(t), y1)]), 4.4, '#7a6a60', dentro=z, vivo=0, opaco=.55, punta=(.02, .02))
    # la rotura
    b = np.array(rota, float) + [cx, 0]
    cara = np.concatenate([b, (b + np.stack([np.zeros(9), 34 + 16 * np.sin(np.arange(9) * 2.1)], 1))[::-1]])
    L.forma(cara, 'piedra-tibia', vol=(-.1, -.8, .6), tinta=4.4, sombra=None, dentro=z, sube=.06)
    for p in ([(cx - 120, 330), (cx - 96, 420), (cx - 130, 500), (cx - 104, 590)], [(cx + 96, 260), (cx + 120, 350), (cx + 90, 430)], [(cx - 60, 1080), (cx - 34, 1170), (cx - 70, 1250), (cx - 50, 1330)]):
        L.tinta(curva(p), 7, '#46362c', dentro=z, vivo=0, opaco=.8, punta=(.05, .6))
        L.tinta(curva(p) + [7, 3], 4, '#ffffff', dentro=z, vivo=0, opaco=.5, punta=(.05, .6))
    L.tinta(q, 7.4, '#46362c', cerrada=True, vivo=.45)
    # musgo en los hombros
    g = np.random.default_rng(6)
    for x, y in ((cx - 200, 350), (cx - 150, 300), (cx - 100, 330), (cx + 96, 236), (cx + 150, 214), (cx + 204, 300), (cx - 220, 1330), (cx - 160, 1350), (cx + 210, 1336)):
        for _ in range(5):
            L.forma(elipse(x + g.uniform(-26, 26), y + g.uniform(-8, 14), g.uniform(15, 25)), 'alga', tinta=3.6, sombra=(1, 4, 3, .26))
    # hueco con su pececito
    hq = curva([(cx - 50, 700), (cx + 40, 628), (cx + 150, 640), (cx + 196, 740), (cx + 140, 846), (cx + 20, 850), (cx - 66, 784)], True, 9)
    L.forma(hq, 'piedra-tibia', tinta=0, sombra=None, sube=-.16)
    L.forma(np.array([cx + 66, 744]) + (hq - [cx + 66, 744]) * .90, 'noche', vol=(0, .3, .9), tinta=6, sombra=None, color_tinta='#46362c')
    pez(L, cx + 82, 742, .90, 'pez-sol', 'estrella-naranja', 1, 0, tinta=5)
    L.forma(curva([(cx - 62, 790), (cx + 10, 806), (cx + 90, 800), (cx + 168, 806), (cx + 146, 850), (cx + 20, 860), (cx - 50, 836)], True, 8), 'piedra-tibia', tinta=5, sombra=(0, -4, 6, .26), filo=(7, .2, .18))
    # un alga le da la vuelta: se va por la orilla derecha, pasa por detrás y vuelve a salir por la izquierda
    hasta_la_derecha = L.mancha(np.array([(0, 200), (cx + r0, 200), (cx + r1, 1346), (cx + r1, 1600), (0, 1600)], float))
    desde_la_izquierda = L.mancha(np.array([(cx - r0, 200), (1300, 200), (1300, 1600), (cx - r1, 1600), (cx - r1, 1346)], float))
    alga(L, [(cx - 236, 1606), (cx - 262, 1500), (cx - 206, 1384), (cx - 40, 1290), (cx + 150, 1210), (cx + 330, 1090), (cx + 470, 950)], 84, 'mar-verde', dentro=hasta_la_derecha)
    alga(L, [(cx - 330, 1050), (cx - 200, 980), (cx - 60, 936), (cx + 110, 926), (cx + 240, 840), (cx + 286, 700), (cx + 262, 560)], 80, 'mar-verde', dentro=desde_la_izquierda)
    estrella_de_mar(L, cx - 70, 1120, 112, -16, 'estrella-naranja', 6)
    # un pedazo caído y conchas
    q = curva([(cx + 330, 1440), (cx + 400, 1380), (cx + 520, 1370), (cx + 600, 1430), (cx + 596, 1520), (cx + 480, 1560), (cx + 350, 1540)], True, 5, picos=(0, 1, 2, 3, 4, 5, 6))
    z = L.forma(q, 'piedra-tibia', vol='placa', tinta=6, sombra=(4, 14, 12, .36), filo=(8, .2, .18), bisel=26)
    for x in (cx + 410, cx + 466, cx + 524):
        L.tinta(np.array([(x, 1390), (x + 4, 1546)]), 8, '#7a6a60', dentro=z, vivo=0, opaco=.45, punta=(.1, .1))
    concha(L, cx - 180, 1620, 92, 'almeja', -12, 56, 7, 4.8)
    torrecilla(L, cx + 210, 1606, 130, 66, 'caracol-crema', 74, 6, 4)
    for x, y, r in ((cx + 300, 640, 26), (cx + 340, 560, 17), (cx + 290, 510, 12), (100, 760, 24), (60, 690, 14)):
        burbuja(L, x, y, r)
    return L.encuadra()


def orca(px=1024):
    """Orca enorme de peluche sentada, con las aletas abiertas para el abrazo y un corazón blanco en la panza."""
    L = Lamina(1700, 1600, px, semilla=275, origen=(-20, -20))
    cx = 830
    L.sombra(L.mancha(elipse(cx, 1500, 560, 50)), 0, 0, 22, .26)
    def felpa(q, mat, tinta=6.8, onda=8, semilla=1, pelos=50, colores=('#6a6aa0', '#14142e'), **m):
        """Pieza de peluche: orilla en mechoncitos y pelusa encima."""
        k = peluche(q, onda, 24, semilla)
        z = L.forma(k, mat, tinta=tinta, **{'sombra': (4, 18, 15, .36), 'filo': (11, .18, .14), **m})
        pelusa(L, z, k, pelos, 26, colores, semilla, 3)
        return z
    BLANCOS = ('#ffffff', '#b8b0cc')
    # aleta del lomo y cola que asoma por delante
    felpa(curva([(cx - 90, 230), (cx - 40, 110), (cx + 60, 30), (cx + 90, 60), (cx + 76, 150), (cx + 130, 250)], True, 12), 'orca', semilla=2, pelos=14)
    # aletas abiertas
    for s in (-1, 1):
        z = felpa(curva([(cx + s * 380, 700), (cx + s * 560, 560), (cx + s * 720, 470), (cx + s * 800, 500), (cx + s * 790, 620), (cx + s * 680, 800), (cx + s * 520, 930), (cx + s * 380, 940)], True, 12), 'orca', semilla=3 + s, pelos=36)
        L.forma(curva([(cx + s * 520, 700), (cx + s * 640, 590), (cx + s * 736, 540), (cx + s * 734, 620), (cx + s * 640, 760), (cx + s * 520, 850)], True, 11), 'almeja', tinta=0, sombra=None, dentro=z)
        L.tinta(curva([(cx + s * 520, 700), (cx + s * 640, 590), (cx + s * 736, 540), (cx + s * 734, 620), (cx + s * 640, 760), (cx + s * 520, 850)], True, 11), 4, '#b86a90', cerrada=True, dentro=z, vivo=.2, opaco=.6)
    # cuerpo
    cuerpo = curva([(cx - 400, 620), (cx - 330, 330), (cx, 200), (cx + 330, 330), (cx + 400, 620), (cx + 480, 960), (cx + 460, 1280), (cx + 270, 1460), (cx, 1490), (cx - 270, 1460), (cx - 460, 1280), (cx - 480, 960)], True, 14)
    z = felpa(cuerpo, 'orca', 8, 9, 7, 150)
    L.brillo(gira(elipse(cx - 190, 350, 110, 40), -30, (cx - 190, 350)), 22, '#8c8cc8', .8)
    # panza blanca, que sube hasta la barbilla
    panza = curva([(cx - 250, 640), (cx, 690), (cx + 250, 640), (cx + 330, 900), (cx + 350, 1180), (cx + 230, 1400), (cx, 1440), (cx - 230, 1400), (cx - 350, 1180), (cx - 330, 900)], True, 12)
    zp = L.forma(peluche(panza, 7, 24, 4), 'felpa-blanca', tinta=5, sombra=None, dentro=z, filo=(9, .14, .14), color_tinta='#6a5a78')
    pelusa(L, zp, panza, 60, 24, BLANCOS, 5, 3)
    zc = L.forma(corazon(cx, 1010, 210), 'almeja', tinta=5, sombra=(1, 7, 6, .26), filo=(9, .2, .14), dentro=z)
    c0 = np.array([cx, 1010.0])
    e = densa(c0 + (corazon(cx, 1010, 210) - c0) * .87, True, cada=34)
    for i in range(0, len(e) - 1, 2):                                                                        # puntadas
        L.tinta(np.array([e[i], e[i] + (e[i + 1] - e[i]) * .8]), 6, '#d85a8a', vivo=0, dentro=zc, punta=None)
    L.pon(L.mancha(gira(elipse(cx - 92, 920, 48, 24), -34, (cx - 92, 920))), '#ffffff', .8, zc)
    # manchas de los ojos y cara
    for s in (-1, 1):
        q = gira(elipse(cx + s * 244, 452, 112, 72), s * 40, (cx + s * 244, 452))
        zm = L.forma(peluche(q, 6, 22, 6), 'felpa-blanca', tinta=4.6, sombra=None, dentro=z, color_tinta='#6a5a78')
        pelusa(L, zm, q, 12, 20, BLANCOS, 9, 3)
        x, y = cx + s * 166, 566
        L.pon(L.mancha(elipse(x, y, 52, 66)), '#0c0c20')
        L.tinta(elipse(x, y, 54, 68), 5, '#8484b4', cerrada=True, vivo=.4, opaco=.8)
        L.pon(L.mancha(elipse(x, y + 23, 33, 32)), '#6a6ad8', .85)
        L.pon(L.mancha(elipse(x - 15, y - 26, 20, 24)), '#ffffff')
        L.pon(L.mancha(elipse(x + 18, y + 28, 10, 11)), '#ffffff', .95)
        L.brillo(elipse(cx + s * 276, 650, 50, 30), 12, '#ff8fc6', .95)
    q = curva([(cx - 118, 634), (cx - 60, 676), (cx, 688), (cx + 60, 676), (cx + 118, 634), (cx + 92, 730), (cx, 790), (cx - 92, 730)], True, 11, picos=(0, 4))
    zb = L.forma(q, 'corazon', vol=(0, 0, 1), tinta=6, sombra=None, color_tinta='#0c0c20')
    L.pon(L.mancha(elipse(cx, 786, 66, 42)), '#ff9ab0', 1, zb)
    # cola de aletas, sentada al frente
    cola = curva([(cx - 90, 1380), (cx, 1340), (cx + 90, 1380), (cx + 150, 1430), (cx + 330, 1390), (cx + 420, 1440), (cx + 360, 1530), (cx + 190, 1560), (cx, 1500), (cx - 190, 1560), (cx - 360, 1530), (cx - 420, 1440), (cx - 330, 1390), (cx - 150, 1430)], True, 11)
    felpa(cola, 'orca', 7, 8, 12, 60)
    L.tinta(curva([(cx, 1380), (cx + 4, 1440), (cx, 1496)]), 5, '#0c0c20', vivo=0, opaco=.7, punta=(.2, .2))
    # etiqueta de tela
    L.forma(gira(caja(cx + 440, 1250, 74, 46, 8), 14, (cx + 440, 1270)), 'crema', vol='placa', tinta=4.6, sombra=(2, 7, 6, .3))
    L.forma(corazon(cx + 482, 1284, 14), 'corazon', tinta=3, sombra=None)
    for x, y, r in ((130, 300, 40), (220, 210, 26), (1530, 280, 42), (1450, 200, 24)):
        burbuja(L, x, y, r, orilla=corazon(x, y, r * 1.1), color='#ffd1f0')
    return L.encuadra()


def trono(px=1024):
    """Almeja gigante abierta como trono, con una perla enorme de respaldo y cojín de alga."""
    L = Lamina(1720, 1620, px, semilla=276, origen=(-80, -20))
    cx, by = 780, 880
    _arena(L, cx, 1500, 720, 86, 5)
    for x, y, h, g, k in ((cx - 520, 1470, 420, -16, 3), (cx + 540, 1470, 440, 14, 8)):
        coral(L, x, y, h, g, k, tinta=6)
    # tapa que hace de respaldo
    fuera, _ = abanico(cx, by + 30, 800, 0, 57, 9, .05)
    z = L.forma(fuera, 'almeja', tinta=7.6, sombra=(5, 20, 18, .38), filo=(12, .2, .16))
    for i in range(10):
        g = np.radians(-57 + i * 114 / 9)
        t = np.array([.90, 1.0]) * 800 * (1 - .10 * (i / 4.5 - 1)**2)
        L.tinta(np.stack([cx + t * np.sin(g), by + 30 - t * np.cos(g)], 1), 5, '#6e2c4e', dentro=z, vivo=0, opaco=.7, punta=(.1, .1))
    dentro, surcos = abanico(cx, by + 8, 716, 0, 55, 9, .045)
    _valva(L, dentro, surcos, lambda u, v: .10 + .80 * v + .10 * (u - .5))
    L.tinta(dentro, 5, '#6e2c4e', cerrada=True, vivo=-.3)
    for g, a, b, w in ((-36, .62, .90, 30), (-29, .74, .90, 13)):
        q = np.array([(cx + 716 * t * np.sin(np.radians(g)), by - 716 * t * np.cos(np.radians(g))) for t in np.linspace(a, b, 12)])
        L.tinta(q, w, '#ffffff', vivo=0, opaco=.75, punta=(.4, .4))
    # perla del respaldo
    L.sombra(L.mancha(elipse(cx, 640, 270)), 6, 26, 24, .4)
    perla_viva(L, cx, 620, 272, 7, (4, 18, 16, .4))
    # valva de abajo, el asiento
    rx, ry, y = 610, 150, 980
    labio, _ = valva(L, cx, y, rx, ry, 430, 290, 13, tinta=7)
    labio_de_valva(L, cx, y, labio, rx, ry, tinta=6)
    # cojín de alga
    co = curva([(cx - 440, y - 20), (cx - 380, y - 120), (cx, y - 170), (cx + 380, y - 120), (cx + 440, y - 20), (cx + 360, y + 76), (cx, y + 106), (cx - 360, y + 76)], True, 13)
    L.sombra(L.mancha(elipse(cx, y + 40, 430, 90)), 0, 8, 12, .36)
    zc = L.forma(co, 'mar-verde', tinta=6.8, sombra=(2, 14, 12, .34), filo=(12, .2, .14))
    for d in (-300, -150, 0, 150, 300):                                                                      # capitoneado
        L.tinta(curva([(cx + d * .82, y - 158 + abs(d) * .10), (cx + d * 1.04, y - 40), (cx + d * .98, y + 100)]), 6, '#1c8a6c', dentro=zc, vivo=0, opaco=.45, punta=(.2, .2))
    L.tinta(curva([(cx - 420, y + 6), (cx - 200, y + 50), (cx, y + 60), (cx + 200, y + 50), (cx + 420, y + 6)]), 6, '#1c8a6c', dentro=zc, vivo=0, opaco=.6, punta=(.15, .15))
    for d in (-225, -75, 75, 225):
        perla_viva(L, cx + d, y - 40 - (225 - abs(d)) * .06, 19, 4, (1, 5, 4, .3))
    L.pon(L.mancha(gira(elipse(cx - 220, y - 110, 96, 17), -8, (cx - 220, y - 110))), '#ffffff', .75, zc)
    L.tinta(co, 6.8, '#0c4c3a', cerrada=True, vivo=.4)
    for s in (-1, 1):                                                                                        # borlas de alga en las orillas
        for g in (-30, 10, 50):
            p = np.array([cx + s * 430, y - 14])
            v = np.array([s * np.cos(np.radians(g)), np.sin(np.radians(g))])
            alga(L, [p, p + v * 60 + [0, 8], p + v * 112 + [0, 26]], 44, 'alga', 4)
        perla_viva(L, cx + s * 436, y - 14, 25, 4.6)
    # el labio de adelante vuelve a tapar
    canto = np.concatenate([labio, (np.array([cx, y + 9]) + (labio - [cx, y + 9]) * [.945, .88])[::-1]])
    L.forma(canto, 'almeja', vol=(0, -.3, .95), tinta=5.4, sombra=(0, -4, 6, .2), filo=(5, .2, .1), sube=.10)
    # escalón, estrella y conchas
    estrella_de_mar(L, cx - 330, 1500, 96, -14, 'estrella-naranja', 5.6)
    concha(L, cx + 330, 1530, 100, 'mar-celeste', 10, 56, 7, 5)
    caracol(L, cx + 190, 1500, 58, 'caracol-crema', 0, tinta=4.6)
    for x, y_, s in ((cx - 100, 470, 34), (cx + 420, 420, 30), (cx - 470, 560, 26)):
        L.destello(x, y_, s, '#ffffff')
    for x, y_, r in ((80, 620, 30), (140, 530, 18), (1490, 620, 28), (1440, 530, 17)):
        burbuja(L, x, y_, r)
    return L.encuadra()


def _torre_de_coral(L, x, y, w, alto, techo, giro=0, ventanas=1, remate='torre', mat='coral-rosa'):
    """Torre de coral poroso con techo de caracol o de concha."""
    q = curva([(x - w * .52, y), (x - w * .44, y - alto * .5), (x - w * .50, y - alto), (x + w * .50, y - alto), (x + w * .44, y - alto * .5), (x + w * .52, y)], True, 9, picos=(0, 2, 3, 5))
    z = L.forma(q, mat, tinta=5, sombra=(2, 9, 8, .34), filo=(7, .2, .14))
    g = np.random.default_rng(int(x + y))
    for _ in range(int(alto / 9)):
        L.pon(L.mancha(elipse(x + g.uniform(-.42, .42) * w, y - g.uniform(.04, .94) * alto, 4, 3.4)), de_tabla(mat, .14), .5, z)
    for i in range(ventanas):
        vy = y - alto + w * (.52 + .74 * i)
        L.brillo(elipse(x, vy, w * .26, w * .30), w * .10, '#ffe9a0', .8)
        L.forma(np.concatenate([elipse(x, vy, w * .15, w * .17, de=180, a=360), [(x + w * .15, vy + w * .22), (x - w * .15, vy + w * .22)]]), 'sol', vol=(0, 0, 1), tinta=3.4, sombra=None, sube=.2, color_tinta='#6e1c3e')
    L.forma(caja(x - w * .60, y - alto - w * .08, w * 1.2, w * .18, w * .09), 'caracol-crema', tinta=4.4, sombra=(1, 5, 4, .3), filo=(4, .22, .14))
    if remate == 'torre':
        torrecilla(L, x, y - alto - w * .06, techo, w * 1.12, 'caracol-crema', giro, 6, 4.4, rayas='#ff9ec7', boca=False)
        perla_viva(L, x + np.sin(np.radians(giro)) * techo, y - alto - techo - w * .10, w * .12, 3.4)
    else:
        concha(L, x, y - alto + w * .10, techo, 'caracol-crema', 0, 52, 8, 5)
        perla_viva(L, x, y - alto - w * .02, w * .17, 4)


def palacio(px=1024):
    """Burbuja grande con un palacio de coral y caracolas, peces y algas, sobre su base de arena con perlas."""
    L = Lamina(1500, 1740, px, semilla=277, origen=(-20, -20))
    cx, cy, R = 730, 720, 640
    # base
    T = Torno(cx, [(420, 1240), (500, 1290), (470, 1380), (520, 1480), (580, 1540), (590, 1590)], .15)
    torneado(L, T, 'almeja', 7, (5, 20, 17, .4), aros=(T.en(1300), T.en(1490)))
    # agua adentro
    z = L.forma(elipse(cx, cy, R, R), 'mar-azul', vol=(0, 0, 1), tinta=0, sombra=(4, 18, 16, .3))
    X, Y = z.xy
    tornasol(L, z, (Y - cy + R) / (2 * R), ('#e4f9ff', '#b8ecff', '#86d0f8', '#6aaaf0', '#7a9cec'), 1)
    for x, w in ((cx - 330, 100), (cx - 60, 150), (cx + 260, 90)):
        q = L.mancha(np.array([(x + 140, cy - R), (x + 140 + w, cy - R), (x + w * 1.9 - 120, cy + 420), (x - 150, cy + 420)], float))
        q.m = q.m * np.clip((cy + 420 - q.xy[1]) / 1000, 0, 1)
        L.pon(q, '#ffffff', .45, z)
    # corales y algas de atrás
    for x, h, g, k, m in ((cx - 400, 280, -4, 3, 'mar-lila'), (cx + 396, 280, 4, 6, 'estrella-naranja'), (cx - 250, 250, -6, 9, 'coral-rosa'), (cx + 270, 240, 8, 4, 'mar-lila')):
        coral(L, x, 1150, h, g, k, m, tinta=4.6, sombra=(1, 7, 6, .28))
    L.forma(curva([(cx - 660, 1120), (cx - 420, 1096), (cx - 160, 1120), (cx + 120, 1090), (cx + 400, 1110), (cx + 660, 1100), (cx + 600, 1400), (cx - 600, 1400)], True, 10), 'arena-blanca', tinta=5, sombra=None, dentro=z)
    # palacio
    _torre_de_coral(L, cx - 180, 1110, 120, 420, 230, -4, 2)
    _torre_de_coral(L, cx + 180, 1110, 120, 420, 230, 4, 2)
    _torre_de_coral(L, cx, 1100, 200, 560, 300, 0, 1)
    muro = curva([(cx - 300, 1140), (cx - 290, 900), (cx - 210, 870), (cx, 850), (cx + 210, 870), (cx + 290, 900), (cx + 300, 1140), (cx, 1156)], True, 8, picos=(0, 1, 5, 6))
    zm = L.forma(muro, 'coral-rosa', tinta=5.6, sombra=(3, 12, 10, .36), filo=(9, .2, .14))
    g = np.random.default_rng(3)
    for _ in range(70):
        L.pon(L.mancha(elipse(cx + g.uniform(-280, 280), g.uniform(880, 1140), 4.6, 4)), '#a83a66', .45, zm)
    for x in np.linspace(cx - 262, cx + 262, 8):                                                               # almenas de concha
        concha(L, x, 902 - 34 * np.cos((x - cx) / 262 * 1.4), 58, 'almeja', 0, 58, 5, 3.8, orejas=False)
    for s in (-1, 1):
        x, y = cx + s * 196, 1010
        L.brillo(elipse(x, y, 60, 60), 18, '#ffe9a0', .8)
        L.forma(elipse(x, y, 46, 46), 'caracol-crema', tinta=4.4, sombra=(1, 5, 4, .3))
        L.forma(elipse(x, y, 33, 33), 'sol', vol=(0, 0, 1), tinta=3.6, sombra=None, sube=.18)
        for k in (0, 90):
            L.tinta(gira(np.array([(x - 33, y), (x + 33, y)]), k, (x, y)), 4.6, '#a8642e', vivo=0, punta=None)
    puerta = lambda d: np.concatenate([elipse(cx, 1040, 84 + d, 96 + d, 0, 50, de=180, a=360), [(cx + 84 + d, 1152), (cx - 84 - d, 1152)]])
    L.forma(puerta(22), 'caracol-crema', tinta=5, sombra=(2, 9, 8, .32), filo=(6, .22, .14))
    zp = L.forma(puerta(0), 'mar-celeste', vol='placa', tinta=4.6, sombra=None)
    L.tinta(np.array([(cx, 944), (cx, 1152)]), 5, '#123e66', dentro=zp, vivo=0, punta=None)
    for s in (-1, 1):
        perla_viva(L, cx + s * 15, 1066, 9, 2.8)
        L.tinta(np.array([cx + s * 42, 1060]) + (puerta(0) - [cx, 1060]) * [.40, .82], 3.6, '#2470a8', cerrada=True, dentro=zp, vivo=0, opaco=.7)
    concha(L, cx, 954, 88, 'almeja', 0, 58, 7, 4.4)
    perla_viva(L, cx, 940, 15, 3.4)
    _torre_de_coral(L, cx - 320, 1150, 104, 300, 200, -6, 1)
    _torre_de_coral(L, cx + 320, 1150, 104, 300, 200, 6, 1)
    # camino de perlas, algas de adelante y habitantes
    for i, t in enumerate(np.linspace(0, 1, 6)):
        for s in (-1, 1):
            perla_viva(L, cx + s * (96 + 70 * t), 1172 + 100 * t, 11 + 5 * t, 3, (1, 4, 3, .28))
    for q, w in (([(cx - 396, 1190), (cx - 450, 1090), (cx - 420, 990), (cx - 470, 880)], 46), ([(cx - 340, 1236), (cx - 352, 1150), (cx - 392, 1070)], 38), ([(cx + 396, 1190), (cx + 450, 1090), (cx + 420, 990), (cx + 474, 880)], 46), ([(cx + 340, 1236), (cx + 352, 1150), (cx + 392, 1070)], 38)):
        alga(L, q, w, 'mar-verde', 4)
    estrella_de_mar(L, cx - 260, 1222, 50, 12, 'estrella-naranja', 4)
    cauri(L, cx + 270, 1230, 30, 'perla-miel', 70, 3.6)
    for x, y, k, m, a, d, g_ in ((cx - 380, 560, .74, 'pez-sol', 'estrella-naranja', 1, -8), (cx + 390, 480, .70, 'pez-sol', 'estrella-rosa', -1, -6), (cx - 230, 330, .56, 'mar-celeste', 'mar-lila', 1, 10), (cx + 220, 250, .50, 'estrella-rosa', 'pez-sol', -1, 8), (cx + 470, 740, .50, 'estrella-naranja', 'estrella-naranja', -1, 0)):
        pez(L, x, y, k, m, a, d, g_, tinta=3.8, franjas=(-6, 34) if m == 'estrella-naranja' else None)
    for x, y, r in ((cx - 110, 200, 20), (cx - 70, 150, 13), (cx + 60, 180, 16), (cx - 480, 700, 18), (cx + 540, 620, 16), (cx + 380, 330, 15)):
        burbuja(L, x, y, r)
    esfera(L, z, cx, cy, R)
    # collar de la base: arena, conchas y perlas
    L.forma(np.concatenate([elipse(cx, 1290, 470, 80, 0, 60, de=-6, a=186), elipse(cx, 1262, 458, 66, 0, 60, de=184, a=-4)]), 'oro-vivo', tinta=5.6, sombra=(1, 9, 8, .32), filo=(6, .24, .16))
    for a in np.linspace(12, 168, 13):
        perla_viva(L, cx + 468 * np.cos(np.radians(a)), 1284 + 74 * np.sin(np.radians(a)), 23 if int(a) != 90 else 32, 4.4)
    for x, y, r, m, k in ((-300, 1510, 104, 'caracol-crema', -10), (0, 1548, 128, 'mar-celeste', 0), (300, 1510, 104, 'caracol-crema', 10)):
        concha(L, cx + x, y, r, m, k, 56, 7, 5)
        perla_viva(L, cx + x, y - 6, r * .16, 3.8)
    return L.encuadra()
