"""Curiosidades de la alacena: ungüento de miel, cataplasma de hojas, vainilla y chile seco."""
import numpy as np

from adornos import corazon, lazada
from lamina import Lamina, Materia, caja, curva, densa, elipse, gira, normales
from naturaleza import Hoja, hoja
from objetos_del_centro_de_mesa import _margarita
from orfebre import Torno, boca, cordon, torneado


def _panal(L, x, y, r, mat='sol', tinta=3.6):
    """Siete celdas de panal."""
    for i in range(7):
        g = np.radians(60 * i + 30)
        c = (x, y) if i == 6 else (x + r * 1.78 * np.cos(g), y + r * 1.78 * np.sin(g))
        L.forma(elipse(*c, r, r, 30, 6), mat, vol='placa', bisel=r * .4, tinta=tinta, sombra=None)


def unguento(px=1024):
    """Ungüento de miel: tarro de barro vidriado con el bálsamo en remolino, su tapa recargada y la espátula de madera."""
    L = Lamina(1400, 1200, px, semilla=531, origen=(-20, -20))
    cx = 600
    L.sombra(L.mancha(elipse(cx + 40, 1022, 560, 58)), 0, 0, 20, .30)
    # tapa de madera recargada por detrás
    c = np.array([1040.0, 830.0])
    for d in (30, 0):
        z = L.forma(elipse(*(c + [d, d * .25]), 197, 214), 'madera-clara', tinta=6.6, sombra=(5, 18, 15, .34) if d else None, filo=(9, .2, .16))
    L.tinta(elipse(*c, 168, 184), 4.4, '#8a4e20', cerrada=True, vivo=0, opaco=.85)
    for i in range(3):
        L.tinta(elipse(c[0] - 6, c[1] + 4, 150 - i * 34, 164 - i * 36, de=30 + i * 40, a=250 + i * 30), 3, '#a5652e', dentro=z, vivo=0, opaco=.6, punta=(.3, .4))
    _panal(L, *c, 38, 'sol', 4.4)
    # tarro panzón
    k = .30
    T = Torno(cx, np.concatenate([curva([(300, 470), (318, 486), (300, 520), (322, 566), (384, 660), (404, 760), (384, 870), (326, 946), (296, 962)], n=16), [(0, 962)]]), k=k)
    z = torneado(L, T, 'papel-crema', 7, (6, 22, 18, .36), (11, .16, .16))
    n = 60
    for v0, v1, m in ((T.en(566), T.en(626), 'mar-verde'), (T.en(884), T.en(920), 'mar-verde')):
        q = np.concatenate([T.aro(v0, n=n), T.aro(v1, n=n)[::-1]])
        g = L.mancha(q)
        y0, x0 = g.y0 - z.y0, g.x0 - z.x0
        a, b = slice(max(y0, 0), min(y0 + g.alto, z.alto)), slice(max(x0, 0), min(x0 + g.ancho, z.ancho))
        N = np.zeros((g.alto, g.ancho, 3), np.float32) + np.float32([0, 0, 1])
        N[a.start - y0:a.stop - y0, b.start - x0:b.stop - x0] = z.N[a, b]
        L.pinta(g, N, m, dentro=z)
        for v in (v0, v1):
            L.tinta(T.aro(v), 4, '#0c4c3a', dentro=z, punta=(.05, .05))
    for g in range(-72, 73, 24):                                                                  # gotitas de miel pintadas en la franja
        p, e = T.punto(T.en(596), g), np.cos(np.radians(g))
        L.pon(L.mancha(elipse(*p, 11 * e + 2, 13)), '#fff3c8', 1, z)
    # etiqueta: panal con dos hojas
    p = T.punto(T.en(760), 0) + [0, -4]
    for s in (-1, 1):
        for d, l, w in ((26, 150, 58), (-14, 128, 50)):
            u = np.array([s * np.cos(np.radians(d)), np.sin(np.radians(d))])
            hoja(L, Hoja(p + u * 58, p + u * l + u * 44, w, comba=.08 * s, nervios=5), 'olivo', tinta=4, sombra=(1, 5, 4, .24))
    L.forma(elipse(*p, 106, 106, 30, 6), 'pez-sol', vol='placa', bisel=20, tinta=5.4, sombra=(2, 8, 7, .32), filo=(7, .22, .16))
    L.forma(corazon(p[0], p[1] + 4, 54), 'corazon', tinta=5, sombra=(1, 6, 5, .3), filo=(5, .2, .16))
    L.pon(L.mancha(elipse(p[0] - 24, p[1] - 18, 11, 7, -34)), '#ffffff', .9)
    # boca y bálsamo en remolino
    y = 470
    boca(L, cx, y, 312, 30, k, 'papel-crema', 'madera-oscura', 6.4)
    r = 276
    L.forma(elipse(cx, y + 10, r, r * k), 'miel', vol=(-.1, -.5, .85), tinta=5, sombra=None, sube=.10)
    copete = curva([(cx - 238, y + 6), (cx - 206, y - 48), (cx - 120, y - 88), (cx - 34, y - 104), (cx + 26, y - 168), (cx + 66, y - 196), (cx + 62, y - 142), (cx + 112, y - 92), (cx + 204, y - 50), (cx + 236, y + 6), (cx + 120, y + 58), (cx, y + 70), (cx - 120, y + 58)], True, 10)
    zc = L.forma(copete, 'pez-sol', tinta=6, sombra=(2, 10, 8, .3), filo=(9, .2, .16))
    for q, g in (([(-228, 8), (-90, 44), (90, 34), (196, -34), (60, -62), (-90, -44), (-60, -8), (60, -6), (120, -30)], 5), ([(-196, -44), (-60, -78), (40, -110), (54, -170)], 4.4), ([(100, -88), (30, -86), (-20, -96)], 4)):
        q = curva(np.array(q, float) + [cx, y], n=14)
        L.tinta(q, g, '#a86a0c', dentro=zc, vivo=0, opaco=.85, punta=(.2, .35))
        L.tinta(q + [0, 7], g * 1.3, '#fffbe6', dentro=zc, vivo=0, opaco=.75, punta=(.3, .4))
    L.pon(L.mancha(elipse(cx - 120, y - 48, 34, 12, -24)), '#ffffff', .9, zc)
    # gota que escurre por el borde
    q = curva([(cx - 236, y + 44), (cx - 176, y + 66), (cx - 168, y + 130), (cx - 184, y + 184), (cx - 210, y + 188), (cx - 226, y + 150), (cx - 232, y + 100)], True, 9)
    zg = L.forma(q, 'pez-sol', tinta=5, sombra=(2, 8, 7, .32), filo=(6, .22, .16))
    L.tinta(curva([(cx - 212, y + 72), (cx - 214, y + 116), (cx - 208, y + 150)]), 9, '#ffffff', dentro=zg, vivo=0, opaco=.85, punta=(.4, .4))
    # espátula: entra al bálsamo y se recarga en el borde
    e = curva([(cx + 128, y - 26), (cx + 214, y - 150), (cx + 330, y - 300), (cx + 420, y - 400)], n=16)
    L.cinta(e, [52, 34, 34, 46], 'madera-clara', 6, (4, 14, 12, .34), filo=(7, .2, .16))
    m = normales(e)
    for d, a, b in ((-7, .30, .72), (6, .44, .92)):
        i, j = int(a * len(e)), int(b * len(e))
        L.tinta(e[i:j] + m[i:j] * d, 3, '#8a4e20', vivo=0, opaco=.7, punta=(.3, .4))
    L.forma(curva([(cx + 66, y - 26), (cx + 110, y - 74), (cx + 168, y - 78), (cx + 196, y - 34), (cx + 168, y + 12), (cx + 100, y + 22)], True, 9), 'pez-sol', tinta=5.4, sombra=(2, 8, 7, .3), filo=(7, .22, .16))
    L.pon(L.mancha(elipse(cx + 118, y - 44, 20, 9, -38)), '#ffffff', .9)
    p = e[-6]
    L.forma(elipse(*p, 9, 9), 'raiz', vol=(0, 0, 1), tinta=4, sombra=None)
    # flores de manzanilla y hojas al pie
    for a, b, w in (((250, 1002), (96, 960), 66), ((262, 1016), (150, 1068), 60), ((330, 1034), (430, 1084), 56)):
        hoja(L, Hoja(a, b, w, comba=.10, nervios=5), 'trebol', tinta=4.4, sombra=(2, 7, 6, .3))
    for x, y_, r_, g in ((196, 968, 74, 0), (306, 1030, 62, 18), (884, 1040, 50, 8)):
        _margarita(L, x, y_, r_, giro=g)
    for x, y_, s in ((160, 420, 24), (90, 560, 16), (330, 240, 20), (1160, 520, 22)):
        L.destello(x, y_, s, '#ffe27a')
    return L.encuadra(crece=(.8, 1.18))


def cataplasma(px=1024):
    """Cataplasma de hojas: lienzo doblado con capas de hojas y pasta de hierbas, amarrado con cordel, junto a su molcajete y a un rollo de venda."""
    L = Lamina(1400, 1160, px, semilla=532, origen=(-20, -20))
    L.sombra(L.mancha(elipse(670, 1010, 580, 66)), 0, 0, 20, .30)
    # molcajete con la pasta y su mano
    cx, y, k = 960, 400, .34
    for s, x in ((-1, cx - 128), (1, cx + 128)):
        L.forma(curva([(x - 54, 690), (x + 54, 690), (x + 30 * s + 34, 830), (x + 30 * s + 18, 856), (x + 30 * s - 20, 856), (x + 30 * s - 34, 830)], True, 8), 'roca-gruta', tinta=6, sombra=(2, 9, 8, .34), filo=(8, .2, .16))
    T = Torno(cx, np.concatenate([curva([(262, 400), (276, 420), (272, 490), (240, 620), (176, 720), (120, 760)], n=16), [(0, 764)]]), k=k)
    z = torneado(L, T, 'roca-gruta', 7, (6, 20, 17, .36), (11, .18, .16))
    r = np.random.default_rng(3)
    for _ in range(46):                                                                          # poros de la piedra
        p = T.punto(r.uniform(.12, .86), r.uniform(-78, 78))
        a = r.uniform(4, 10)
        L.pon(L.mancha(elipse(*p, a, a * .7, r.uniform(-30, 30))), '#1c2038', .5, z)
        L.tinta(elipse(p[0] + 1.5, p[1] + 2, a, a * .7, de=20, a=150), 2.4, '#c8d2ea', dentro=z, vivo=0, opaco=.6)
    boca(L, cx, y, 270, 34, k, 'roca-gruta', 'carbon-suave', 6.4)
    zp = L.forma(curva([(cx - 226, y + 8), (cx - 190, y - 32), (cx - 90, y - 54), (cx + 40, y - 46), (cx + 170, y - 38), (cx + 226, y + 10), (cx + 140, y + 62), (cx, y + 78), (cx - 140, y + 62)], True, 10), 'olivo', tinta=5.4, sombra=(1, 8, 7, .3), filo=(8, .18, .16))
    for _ in range(26):
        p = np.array([cx + r.uniform(-190, 190), y + 12 + r.uniform(-44, 46)])
        g = r.uniform(0, 180)
        L.tinta(gira(np.array([(-16, 0), (0, -5), (16, 0)]), g) + p, 6, ('#2c4a1c', '#c2e29a', '#92c066')[int(r.integers(3))], dentro=zp, vivo=0, opaco=.85, punta=(.4, .4))
    mano = curva([(cx + 30, y - 6), (cx + 110, y - 150), (cx + 210, y - 300)], n=16)
    L.cinta(mano, [104, 78, 66], 'roca-gruta', 6.4, (5, 16, 13, .36), filo=(9, .2, .16))
    L.forma(curva([(cx - 40, y - 4), (cx - 10, y - 44), (cx + 60, y - 46), (cx + 104, y - 8), (cx + 70, y + 30), (cx + 4, y + 34)], True, 9), 'olivo', tinta=5, sombra=(1, 5, 4, .28), filo=(7, .18, .16))
    # hoja grande que sirve de charola
    hoja(L, Hoja((30, 900), (760, 990), 330, comba=-.05, nervios=8), 'trebol', tinta=6, sombra=(5, 18, 15, .34))
    # la compresa, en capas: lienzo, hojas que asoman, pasta de hierbas y lienzo doblado encima
    c = np.array([420.0, 742.0])
    rombo = lambda k, dy: curva(np.array([(-330, 6), (-300, -26), (-46, -158), (22, -162), (316, -46), (342, -12), (312, 22), (54, 176), (-16, 178), (-302, 40)]) * k + c + [0, dy], True, 7)
    for dy, m in ((74, 'tela-crema'), (52, 'tela-crema')):
        L.forma(rombo(1.0, dy), m, tinta=6.4, sombra=(5, 18, 15, .34) if dy > 60 else (1, 5, 4, .28), filo=(8, .18, .16))
    for i, (x, y, g) in enumerate(((-292, 52, 168), (-226, 84, 146), (-150, 120, 128), (-70, 158, 112), (22, 184, 90), (108, 150, 62), (186, 108, 48), (262, 66, 34), (322, 26, 14))):
        u = np.array([np.cos(np.radians(g)), np.sin(np.radians(g)) * .8])
        p = c + [x * .9, y * .84 + 20]
        hoja(L, Hoja(p, p + u * 104, 70, comba=.08, nervios=5), ('trebol', 'olivo')[i % 2], tinta=4.6, sombra=(2, 7, 6, .3))
    L.forma(rombo(.975, 26), 'olivo', tinta=5.4, sombra=(1, 8, 7, .3), filo=(7, .18, .16))
    z = L.forma(rombo(.985, 0), 'tela-crema', vol='placa', bisel=26, tinta=7, sombra=(2, 10, 9, .34), filo=(10, .18, .14))
    P = lambda u, v: c + np.array([336 * (u - v) * .98, 168 * (u + v) * .96 + 6])                    # u y v siguen los dos lados del rombo, de −.5 a .5
    for t in np.linspace(-.46, .46, 24):                                                          # trama del lienzo
        for a, b in ((P(t, -.47), P(t, .47)), (P(-.47, t), P(.47, t))):
            L.tinta(np.array([a, b]), 2.2, '#b89c78', dentro=z, vivo=0, opaco=.35, punta=None)
    for a, b in ((P(-.41, -.41), P(-.41, .41)), (P(-.41, .41), P(.41, .41)), (P(.41, .41), P(.41, -.41)), (P(.41, -.41), P(-.41, -.41))):   # pespunte
        for t in np.linspace(.03, .95, 11):
            L.tinta(np.array([a + (b - a) * t, a + (b - a) * (t + .05)]), 5.4, '#d8405c', dentro=z, vivo=0, punta=None)
    # cordel en cruz que baja por los cantos
    for a, b, fin in ((P(0, -.5), P(0, .5), (-4, 76)), (P(-.5, 0), P(.5, 0), (4, 76))):
        cordon(L, curva([a + [0, -2], (a + b) / 2 + [0, -10], b + [0, -2], b + fin], n=16), 24, 'cordel', 4, cada=1.15, sombra=(2, 9, 8, .38), cerrado=False)
    p = c + [0, -4]
    for g, l in ((-122, 196), (-150, 170), (-94, 160)):
        u = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        hoja(L, Hoja(p + u * 20, p + u * l, 70, comba=.06, nervios=5), 'menta-fresca', tinta=4.6, sombra=(2, 8, 7, .32))
    _margarita(L, p[0] + 80, p[1] - 78, 62, giro=12)
    lazada(L, p, 116, 19, 'cordel', 4, 5)
    # rollo de venda
    T = Torno(830, [(0, 846), (104, 846), (108, 858), (108, 976), (100, 990), (0, 990)], k=.42)
    zv = torneado(L, T, 'tela-crema', 6.4, (4, 14, 12, .36), (8, .16, .16))
    for v in (872, 966):
        L.tinta(T.aro(T.en(v)), 4.6, '#d8405c', dentro=zv, punta=(.05, .05), opaco=.85)
    t = np.linspace(0, 1, 160)
    L.tinta(np.stack([830 + 96 * (1 - .86 * t) * np.cos(t * 19), 847 + 96 * .42 * (1 - .86 * t) * np.sin(t * 19)], 1), 3.4, '#8a7258', vivo=0, opaco=.85, punta=(.02, .1))
    cola = curva([(924, 900), (1000, 960), (1072, 1002), (1150, 1006)], n=14)
    L.cinta(cola, [60, 64, 62, 58], 'tela-crema', 5.6, (3, 11, 9, .34), filo=(7, .18, .14), redondas=False)
    L.forma(gira(caja(-13, -36, 26, 72, 9), -34) + [944, 916], 'plata', tinta=4, sombra=(1, 5, 4, .34), filo=(4, .24, .18))
    for x, yy, s in ((120, 480, 24), (220, 380, 16), (620, 300, 20), (1290, 330, 20)):
        L.destello(x, yy, s, '#dff7a0')
    return L.encuadra(crece=(.8, 1.18))


def _vaina(L, pts, ancho, giro_punta=0):
    """Vaina de vainilla: larga, brillante, con sus surcos y la punta en gancho."""
    e = densa(curva(np.array(pts, float), n=22), cada=2)
    u = np.linspace(0, 1, 24)
    w = ancho * np.interp(u, (0, .05, .16, .5, .84, .95, 1), (.46, .42, .80, 1, .84, .44, .30))
    L.cinta(e, w, VAINA, 5.4, (4, 13, 11, .36), filo=(6, .22, .16))
    n = normales(e)
    W = np.interp(np.linspace(0, 1, len(e)), u, w)
    for d, a, b, c, g in ((-.24, .10, .90, '#e0b088', .13), (.08, .14, .88, '#1c0a04', .08), (.28, .12, .86, '#1c0a04', .07)):
        i, j = int(a * len(e)), int(b * len(e))
        L.tinta(e[i:j] + n[i:j] * (W[i:j] * d)[:, None], ancho * g, c, vivo=0, opaco=.85, punta=(.12, .2))
    return e


VAINA = Materia(['#1c0a06', '#341710', '#50281a', '#6e3d28', '#9a6648', '#dcb498'], brillo=.6, fino=20, tinta='#160703', escalones=.3, agua=.03)


def _orquidea(L, x, y, r, giro=0):
    """Flor de la vainilla: tres sépalos, dos pétalos y el labio en trompeta con su garganta amarilla."""
    f = lambda q, g=0: gira(gira(np.asarray(q, float) * r, g) + [0, 0], giro) + [x, y]
    petalo = lambda l, w: curva([(0, .02), (w * .55, -l * .30), (w, -l * .66), (w * .42, -l * .95), (0, -l * 1.02), (-w * .42, -l * .95), (-w, -l * .66), (-w * .55, -l * .30)], True, 9, picos=(4,))
    for g, l, w in ((0, 1.16, .30), (122, 1.10, .30), (-122, 1.10, .30), (62, 1.06, .36), (-62, 1.06, .36)):
        z = L.forma(f(petalo(l, w), g), 'algodon-amarillo', tinta=4.6, sombra=(2, 8, 7, .3), filo=(7, .18, .14))
        for d in (-.10, 0, .10):
            L.tinta(f([(d * .5, -.22), (d, -l * .56), (d * .9, -l * .84)], g), 3, '#c9a23a', dentro=z, vivo=0, opaco=.6, punta=(.1, .6))
    labio = curva([(-.20, -.18), (.20, -.18), (.40, .16), (.62, .40), (.46, .58), (.26, .54), (.12, .68), (-.12, .68), (-.26, .54), (-.46, .58), (-.62, .40), (-.40, .16)], True, 9)
    z = L.forma(f(labio), 'algodon-crema', tinta=5, sombra=(2, 9, 8, .34), filo=(8, .2, .14))
    g = L.forma(f(elipse(0, .14, .25, .30)), 'sol', tinta=4, sombra=None, filo=(5, -.24, -.1), dentro=z)
    L.pon(L.mancha(f(elipse(0, .04, .14, .15))), '#a8560c', .85, g)
    for d in (-.34, -.17, 0, .17, .34):
        L.tinta(f([(d * .55, .36), (d, .50), (d * 1.1, .60)]), 3.4, '#e08a2a', dentro=z, vivo=0, opaco=.8, punta=(.1, .6))
    L.forma(f(elipse(0, -.16, .15, .13)), 'pluma-blanca', tinta=4, sombra=(0, 4, 3, .28))


def vainilla(px=1024):
    """Atado de vainas de vainilla con su flor, dos hojas y las semillitas que suelta la vaina abierta."""
    L = Lamina(1240, 1240, px, semilla=533, origen=(-20, -20))
    L.sombra(L.mancha(elipse(600, 1030, 440, 60)), 0, 0, 22, .22)
    # hojas por detrás
    for a, b, w, c in (((560, 640), (190, 330), 190, .10), ((640, 640), (1030, 380), 180, -.12), ((600, 700), (250, 760), 150, -.08)):
        hoja(L, Hoja(a, b, w, comba=c, nervios=7), 'trebol', tinta=5, sombra=(4, 13, 11, .32))
    # vainas en abanico, amarradas a la mitad
    for pts, w in (([(236, 214), (262, 150), (330, 150), (420, 330), (566, 610), (700, 820), (770, 1010), (842, 1060), (872, 1030)], 40), ([(968, 190), (936, 130), (872, 140), (790, 330), (642, 610), (500, 830), (430, 1020), (356, 1060), (330, 1024)], 40),
                   ([(410, 120), (440, 64), (500, 84), (520, 330), (590, 610), (610, 860), (556, 1080), (500, 1130), (462, 1104)], 44), ([(812, 110), (786, 56), (724, 78), (704, 330), (620, 610), (648, 860), (690, 1090), (742, 1130), (780, 1100)], 44),
                   ([(560, 60), (596, 22), (634, 56), (596, 330), (604, 610), (636, 880), (610, 1130), (570, 1170), (534, 1146)], 50)):
        e = _vaina(L, pts, w)
    # la del centro está abierta: se le ven las semillas
    n = normales(e)
    i, j = int(.56 * len(e)), int(.82 * len(e))
    u = np.linspace(0, 1, j - i)
    ancho = 15 * np.sin(np.pi * u)**.7
    q = np.concatenate([e[i:j] + n[i:j] * ancho[:, None], (e[i:j] - n[i:j] * ancho[:, None])[::-1]])
    zq = L.forma(q, 'miel', vol=(0, .3, .95), tinta=4, sombra=None, color_tinta='#1c0a04')
    r = np.random.default_rng(6)
    for _ in range(80):
        t = r.uniform(.05, .95)
        p = e[i + int(t * (j - i - 1))] + n[i + int(t * (j - i - 1))] * r.uniform(-.8, .8) * 15 * np.sin(np.pi * t)**.7
        L.pon(L.mancha(elipse(*p, 3.4, 3)), '#1c0a04', .95, zq)
    # cordel y moño
    for k, y in enumerate((600, 630, 660)):
        cordon(L, curva([(486 + k * 4, y - 10), (606, y + 12), (728 - k * 4, y - 10)], n=14), 30, 'cordel', 4.4, cada=1.1, sombra=(2, 9, 7, .38), cerrado=False)
    lazada(L, (700, 646), 128, 19, 'cordel', -6, 8)
    _orquidea(L, 470, 560, 190, -14)
    for a, b in (((330, 700), 34), ((292, 640), 26)):                                             # botones
        L.forma(gira(curva([(0, -b), (b * .55, -b * .2), (b * .4, b * .8), (0, b), (-b * .4, b * .8), (-b * .55, -b * .2)], True, 8, picos=(0,)), -40) + a, 'algodon-amarillo', tinta=4.2, sombra=(1, 5, 4, .3), filo=(5, .2, .14))
    for x, y in ((880, 1040), (930, 1076), (850, 1092), (980, 1030), (900, 1120), (300, 1040), (262, 1074)):
        L.pon(L.mancha(elipse(x, y, 7, 6)), '#1c0a04')
        L.pon(L.mancha(elipse(x - 2, y - 2, 2, 1.6)), '#ffffff', .8)
    for x, y, s in ((170, 200, 24), (1060, 230, 26), (1110, 330, 15), (140, 880, 18)):
        L.destello(x, y, s, '#ffe27a')
    return L.encuadra()


CHILE = Materia(['#34060a', '#640e14', '#971c1e', '#c4342c', '#e6614c', '#ffc0a4'], brillo=.5, fino=20, rebote='#ff8a5a', tinta='#2a0407', escalones=.3, agua=.06)


def _chile(L, x, y, largo, giro, comba=.16, semilla=1, ancho=.30, espejo=1):
    """Chile seco: nace de su rabo en ``(x, y)``, con la piel arrugada y un brillo largo."""
    r = np.random.default_rng(semilla)
    f = lambda q: gira(np.asarray(q, float) * [largo, largo * espejo], giro) + [x, y]
    c = comba
    a = curva([(.10, -.06), (.17, -ancho * .46), (.36, -ancho * .52 - c * .4), (.62, -ancho * .36 - c * .62), (.84, -ancho * .15 - c * .42), (1.0, c * .10)], n=12)
    b = curva([(1.0, c * .10), (.86, ancho * .10 - c * .06), (.64, ancho * .30 - c * .30), (.38, ancho * .46 - c * .16), (.18, ancho * .46), (.10, .06)], n=12)
    onda = lambda q, k: q + np.stack([np.zeros(len(q)), .0085 * np.sin(np.arange(len(q)) * k + semilla)], 1)
    z = L.forma(f(np.concatenate([onda(a, .32), onda(b, .28)[1:]])), CHILE, tinta=5.8, sombra=(4, 13, 11, .38), filo=(8, .2, .18))
    for i in range(4):                                                                          # arrugas a lo largo
        t = (i - 1.2) / 2.2
        u = np.linspace(r.uniform(.16, .30), r.uniform(.60, .88), 24)
        centro = -c * np.interp(u, (.1, .36, .62, .84, 1), (0, .28, .46, .24, -.1))
        w = ancho * np.interp(u, (.1, .2, .4, .65, .86, 1), (.2, .46, .5, .33, .12, 0))
        q = np.stack([u, centro + w * t * .82 + .008 * np.sin(u * 22 + i)], 1)
        L.tinta(f(q), 4.6, '#2a0407', dentro=z, vivo=0, opaco=.6, punta=(.4, .5))
    u = np.linspace(.20, .66, 20)
    L.tinta(f(np.stack([u, -c * np.interp(u, (.1, .36, .62, .84), (0, .30, .48, .26)) - ancho * np.interp(u, (.1, .2, .4, .65), (.1, .28, .30, .20))], 1)), largo * .036, '#ffd8c4', dentro=z, vivo=0, opaco=.85, punta=(.4, .5))
    L.cinta(f([(-.10, .01), (-.02, -.01), (.06, 0)]), [largo * .045, largo * .055, largo * .07], 'olivo', 4.4, None, filo=None)
    L.forma(f(curva([(.03, -.045), (.10, -.105), (.155, -.10), (.135, -.03), (.165, .02), (.135, .06), (.145, .105), (.09, .10), (.03, .045)], True, 6)), 'olivo', tinta=4.6, sombra=(1, 5, 4, .34), filo=(5, .2, .16))
    return z


def chile(px=1024):
    """Ristra de chiles secos: colgados por pares de un cordel trenzado, con su moño de hoja de maíz."""
    L = Lamina(1240, 1420, px, semilla=534, origen=(-20, -20))
    cx = 600
    # argolla del cordel y tira que los sostiene
    cordon(L, curva([(cx - 6, 300), (cx - 66, 190), (cx - 44, 80), (cx + 14, 50), (cx + 68, 90), (cx + 74, 190), (cx + 8, 300)], n=18), 32, 'cordel', 4.6, cada=1.15, sombra=(2, 9, 7, .34), cerrado=False)
    cordon(L, curva([(cx, 280), (cx + 6, 560), (cx - 4, 860), (cx, 1080)], n=18), 40, 'cordel', 4.8, cada=1.1, sombra=(2, 9, 7, .34), cerrado=False)
    # de abajo hacia arriba: cada par tapa el rabo del de abajo
    _chile(L, cx, 990, 372, 90, .10, semilla=3)
    for i, (y, l, g) in enumerate(((900, 392, 58), (762, 404, 50), (622, 400, 44), (484, 384, 38), (360, 340, 26))):
        for s in (-1, 1):
            k = 1 if (i + (s > 0)) % 2 else .94
            _chile(L, cx + s * 14, y + (12 if s > 0 else 0), l * k, 90 - s * (94 - g), .20, i * 2 + (s > 0) + 5, .29 if k == 1 else .31, s)
        # la vuelta de cordel que amarra los dos rabos
        cordon(L, curva([(cx - 48, y + 14), (cx, y - 14), (cx + 48, y + 20)], n=12), 26, 'cordel', 4.2, cada=1.1, sombra=(1, 7, 6, .36), cerrado=False)
    # moño de hoja de maíz
    c = np.array([cx, 322.0])
    for s in (-1, 1):
        for q in ([(0, 0), (s * 40, 60), (s * 92, 150), (s * 130, 176), (s * 60, 160), (s * 14, 80)],):
            z = L.forma(curva(np.array(q, float) + c, True, 9, picos=(3,)), 'palma', tinta=5, sombra=(2, 9, 8, .34), filo=(6, .18, .14))
            for d in (.25, .55):
                L.tinta(curva([c + [s * 16, 26], c + [s * (40 + 30 * d), 90], c + [s * (84 + 26 * d), 156]]), 3, '#9a7434', dentro=z, vivo=0, opaco=.7, punta=(.2, .4))
        lazo = curva(np.array([(0, 0), (s * 66, -76), (s * 168, -88), (s * 196, -20), (s * 150, 44), (s * 60, 34)], float) + c, True, 11)
        z = L.forma(lazo, 'palma', tinta=5.6, sombra=(3, 11, 9, .36), filo=(8, .2, .16))
        L.forma(curva(np.array([(s * 78, -14), (s * 122, -44), (s * 160, -18), (s * 124, 14)], float) + c, True, 9), 'palma', tinta=4, sombra=None, sube=-.30, dentro=z)
        for a, b, d in ((-60, -76, -52), (-34, -50, -46), (24, 30, 26)):
            L.tinta(curva([c + [s * 22, a * .3], c + [s * 70, a], c + [s * 120, b]]), 3, '#9a7434', dentro=z, vivo=0, opaco=.7, punta=(.2, .5))
    L.forma(caja(c[0] - 34, c[1] - 36, 68, 74, 20), 'palma', tinta=5.4, sombra=(1, 7, 6, .36), filo=(6, .2, .16))
    for d in (-12, 4, 18):
        L.tinta(curva([c + [-28, d - 6], c + [0, d], c + [28, d - 5]]), 3, '#9a7434', vivo=0, opaco=.7)
    for x, y, s in ((170, 300, 22), (1040, 280, 24), (1100, 420, 14), (160, 1080, 18)):
        L.destello(x, y, s, '#ffd28a')
    return L.encuadra(crece=(.8, 1.18))
