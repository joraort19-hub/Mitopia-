"""Las figuras que salen al paso en Trineo veloz: muñeco de nieve, tronco, roca, estrella y farol."""
import numpy as np

import materiales  # noqa: F401 (registra lanas, carbón y fierro)
from lamina import TAU, Lamina, caja, curva, elipse, gira, plano, rampa
from naturaleza import corteza
from orfebre import estrella
from trineo import _monticulo

AZUL = '#86a4da'


def _pliegue(L, z, c, a, b, grueso, giro=0):
    """Hoyuelo suave de la nieve."""
    c = np.array(c, float)
    L.tinta(curva(gira(np.array([c + [-a, 0], c + [0, b], c + [a, -b * .2]]), giro, c)), grueso, AZUL, dentro=z, opaco=.7, vivo=0, punta=(.45, .5))


def _goteo(L, arriba, abajo, linea):
    """Manta de nieve: el borde de arriba va seguido y el de abajo cuelga en lóbulos."""
    q = np.concatenate([np.array(arriba, float), np.array(abajo, float)[1:-1]])
    return L.forma(curva(q, True, 10), 'nieve-noche', tinta=linea, sombra=(1, 10, 8, .5), filo=(7, .12, .12))


def _pie(L, x0, x1, y, alto, semilla=1):
    """Banco de nieve al pie de algo: orilla de arriba ondulada, de una sola pieza."""
    r = np.random.default_rng(semilla)
    t = np.linspace(0, 1, 9)[1:-1]
    lomo = [(x0 + (x1 - x0) * u, y - alto * (.55 + .45 * np.sin(np.pi * u)) * (1 + (.42 if i % 2 else -.30) * r.uniform(.6, 1))) for i, u in enumerate(t)]
    z = L.forma(curva(np.array([(x0, y + alto * .45), *lomo, (x1, y + alto * .45), (x1 - alto, y + alto * .85), ((x0 + x1) / 2, y + alto), (x0 + alto, y + alto * .85)], float), True, 12), 'nieve-noche', tinta=7, sombra=None, filo=(6, .12, .12))
    for u in (.22, .47, .74):
        _pliegue(L, z, (x0 + (x1 - x0) * u, y + alto * .18), (x1 - x0) * .05, alto * .14, 7, r.uniform(-6, 6))


def _vara(L, eje, ancho, dedos, semilla):
    """Bracito de rama con sus deditos."""
    for d in dedos:
        corteza(L, d, [ancho * .62, ancho * .50, ancho * .26], 'tronco-noche', 5, None, vetas=1, semilla=semilla)
    corteza(L, eje, [ancho, ancho * .92, ancho * .78], 'tronco-noche', 5.5, (2, 6, 5, .4), vetas=3, semilla=semilla + 1)


def _tejido(L, z, camino, ancho, cada, color='#ffffff', opaco=.28):
    """Puntos de lana: hileras de «v» que siguen el camino."""
    p = curva(np.array(camino, float), n=30)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    en = lambda t: np.array([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])])
    for j in np.arange(-.5, .51, cada / ancho):
        for t in np.arange(cada * .6, s[-1], cada):
            a, b = en(t), en(min(t + cada * .55, s[-1]))
            d = (b - a) / max(np.linalg.norm(b - a), 1e-3)
            m = np.array([-d[1], d[0]])
            c = a + m * ancho * j
            for lado in (-1, 1):
                L.tinta(np.array([c, c + d * cada * .50 + m * lado * cada * .30]), cada * .17, color, dentro=z, opaco=opaco, vivo=0, punta=(.2, .3))


def _banda(L, arriba, abajo, franjas, linea, vuelta=0, mat='lana-coral'):
    """Tramo de lana: base lisa, franjas crema y tejido; ``arriba`` y ``abajo`` van en el mismo sentido y ``vuelta`` redondea las puntas que se van hacia atrás."""
    a, b = curva(np.array(arriba, float), n=16), curva(np.array(abajo, float), n=16)
    g = np.linspace(0, np.pi, 12)[1:-1, None]
    punta = lambda p, q, s: (p + q) / 2 + (p - q) / 2 * np.cos(g) + np.array([s * vuelta, 0]) * np.sin(g)
    borde = np.concatenate([a, punta(a[-1], b[-1], 1), b[::-1], punta(b[0], a[0], -1)] if vuelta else [a, b[::-1]])
    z = L.forma(borde, mat, tinta=linea, sombra=(1, 10, 8, .5), filo=(6, .12, .12))
    en = lambda q, t: np.array([np.interp(t, np.linspace(0, 1, len(q)), q[:, k]) for k in (0, 1)])
    N = L.infla(z)
    for t0, t1 in franjas:
        t = np.linspace(t0, t1, 8)
        f = L.mancha(np.concatenate([[en(a, u) for u in t], [en(b, u) for u in t[::-1]]]))
        m = L.cruce(f, z)
        f.m = f.m * m
        L.pinta(f, N[f.y0 - z.y0:f.y0 - z.y0 + f.alto, f.x0 - z.x0:f.x0 - z.x0 + f.ancho] if _cabe(f, z) else plano(f, (0, -.1, 1)), 'lana-crema')
        for u in (t0, t1):
            L.tinta(np.array([en(a, u), (en(a, u) + en(b, u)) / 2 + [2, 0], en(b, u)]), linea * .5, '#7a2040', dentro=z, opaco=.6, vivo=0)
    _tejido(L, z, (a[::16] + b[::16]) / 2, np.linalg.norm(a[len(a) // 2] - b[len(b) // 2]), 17)
    L.tinta(borde, linea, '#4d1230', cerrada=True, vivo=.4)
    return z


def _cabe(f, z):
    return f.y0 >= z.y0 and f.x0 >= z.x0 and f.y0 + f.alto <= z.y0 + z.alto and f.x0 + f.ancho <= z.x0 + z.ancho


def _carboncito(L, x, y, r, semilla):
    """Piedrita de carbón: facetada, con su brillo."""
    g = np.random.default_rng(semilla)
    a = np.linspace(0, TAU, 7, endpoint=False) + g.uniform(-.2, .2, 7)
    q = np.stack([x + r * np.cos(a) * g.uniform(.88, 1.08, 7), y + r * .92 * np.sin(a) * g.uniform(.88, 1.08, 7)], 1)
    z = L.forma(curva(q, True, 6), 'carbon', tinta=3.4, sombra=(1, 5, 4, .45), filo=(3, .14, .10))
    L.tinta(np.array([[x - r * .42, y + r * .10], [x - r * .10, y - r * .12], [x + r * .40, y - r * .02]]), r * .10, '#6a7199', dentro=z, opaco=.8, vivo=0)
    L.pon(L.mancha(elipse(x - r * .28, y - r * .38, r * .24, r * .16, -25)), '#dfe6ff', .9, z)


def muneco(px=1024):
    """Muñeco de nieve de frente: dos bolas, gorro y bufanda de lana, brazos cortos de rama."""
    L = Lamina(1024, 1280, px, semilla=94)
    _vara(L, [(280, 842), (196, 780), (122, 700)], 34, [[(150, 734), (104, 730), (62, 742)], [(134, 716), (92, 672), (76, 628)], [(150, 738), (150, 680), (170, 640)]], 7)
    _vara(L, [(744, 842), (828, 780), (902, 700)], 34, [[(874, 734), (920, 730), (962, 742)], [(890, 716), (932, 672), (948, 628)], [(874, 738), (874, 680), (854, 640)]], 9)
    cuerpo = L.forma(curva([(512, 640), (700, 690), (806, 850), (800, 1020), (690, 1160), (512, 1186), (334, 1160), (224, 1020), (218, 850), (324, 690)], True, 14), 'nieve-noche', tinta=8, filo=(10, .14, .14))
    for c, a, b, g, t in (((300, 1010), 46, 16, 9, 20), ((716, 960), 40, 13, 8, -24), ((650, 1096), 60, 14, 9, -12), ((372, 1108), 44, 12, 7, 14), ((318, 842), 30, 9, 6, 30)):
        _pliegue(L, cuerpo, c, a, b, g, t)
    for i, y in enumerate((868, 956, 1044)):
        _carboncito(L, 512 - 4 * i, y, 25, 30 + i)
    # la bufanda: vuelta, colas y nudo
    _banda(L, [(596, 730), (640, 800), (650, 880), (668, 950)], [(676, 712), (722, 790), (738, 868), (752, 928)], ((.42, .56), (.80, .92)), 6)
    _banda(L, [(556, 732), (560, 830), (540, 930), (548, 1010)], [(648, 740), (654, 834), (640, 930), (646, 1000)], ((.30, .42), (.62, .74), (.92, 1)), 6)
    for i, x in enumerate(np.linspace(556, 638, 7)):                                      # flecos
        L.cinta([(x, 1004 - i * 1.2), (x + (-1)**i * 3, 1026), (x + 2, 1050 + (i % 3) * 6)], [11, 10, 5], 'lana-crema' if i % 2 else 'lana-coral', 3.4, None)
    for i, t in enumerate(np.linspace(0, 1, 6)):
        a = np.array([674 + 74 * t, 950 - 22 * t])
        L.cinta([a, a + [8, 20], a + [12 + (i % 2) * 4, 42]], [11, 10, 5], 'lana-coral' if i % 2 else 'lana-crema', 3.4, None)
    _banda(L, [(318, 610), (396, 664), (512, 682), (628, 664), (706, 610)], [(306, 706), (384, 778), (512, 802), (640, 778), (718, 706)], ((.08, .19), (.32, .44), (.88, .98)), 7, 26)
    cabeza = L.forma(curva([(512, 298), (650, 330), (738, 440), (738, 560), (650, 664), (512, 696), (374, 664), (286, 560), (286, 440), (374, 330)], True, 14), 'nieve-noche', tinta=8, sombra=(0, 16, 16, .5), filo=(9, .14, .14))
    _pliegue(L, cabeza, (676, 596), 30, 10, 7, -34)
    # la cara
    for s in (-1, 1):
        L.brillo(elipse(512 + s * 142, 578, 40, 25), 13, '#ff8fa6', .62)
        x = 512 + s * 88
        ojo = L.forma(elipse(x, 496, 32, 42), 'carbon', tinta=4, sombra=None, filo=None)
        L.brillo(elipse(x, 520, 18, 12), 6, '#6f7ac0', .8)
        L.pon(L.mancha(elipse(x - 10, 480, 12, 15, 18)), '#ffffff', 1, ojo)
        L.pon(L.mancha(elipse(x + 11, 513, 6, 7)), '#e8eeff', .95, ojo)
        L.tinta(curva([(x - 30, 422 - 7 * s), (x - s * 2, 409), (x + 30, 422 + 7 * s)]), 8, '#41507e', vivo=0, punta=(.3, .3))
    for i, t in enumerate(np.linspace(-1, 1, 5)):
        _carboncito(L, 512 + 74 * t, 634 - 24 * abs(t)**1.8, 11.5, 40 + i)
    nariz = L.forma(curva([(500, 528), (528, 524), (590, 552), (648, 586), (584, 584), (516, 584), (490, 560)], True, 10, picos=(3,)), 'zanahoria', tinta=6, sombra=(3, 12, 9, .5), filo=(5, .14, .14))
    for q in ([(532, 526), (540, 540), (536, 552)], [(566, 584), (572, 572), (566, 562)], [(596, 556), (602, 566), (598, 574)]):
        L.tinta(curva(np.array(q, float)), 4, '#a8421a', dentro=nariz, opaco=.8, vivo=0, punta=(.1, .6))
    nudo = L.forma(curva([(560, 684), (612, 672), (660, 690), (672, 742), (650, 790), (600, 804), (556, 786), (546, 734)], True, 10), 'lana-coral', tinta=7, sombra=(0, 10, 8, .55), filo=(6, .14, .14))
    _tejido(L, nudo, [(610, 682), (608, 740), (602, 798)], 96, 17)
    for q in ([(566, 700), (590, 736), (570, 776)], [(654, 706), (632, 744), (644, 780)]):
        L.tinta(curva(np.array(q, float)), 5, '#6e1a3c', dentro=nudo, opaco=.7, vivo=0, punta=(.4, .5))
    # el gorro
    copa = [(306, 392), (318, 288), (384, 190), (500, 140), (622, 168), (704, 262), (724, 384)]
    gorro = L.forma(np.concatenate([curva(np.array(copa, float), n=14), curva(np.array([(724, 384), (620, 340), (512, 328), (404, 344), (306, 392)], float), n=14)[1:]]), 'lana-coral', tinta=8, sombra=(0, 12, 10, .5), filo=(8, .14, .14))
    for k in (-.72, -.42, -.14, .14, .42, .72):                                           # costillas del tejido que suben a la borla
        q = curva(np.array([(512 + 205 * k, 372 + 30 * k * k), (512 + 190 * k - 2, 270 + 20 * k * k), (508 + 60 * k, 152)], float), n=12)
        L.tinta(q, 7, '#8a2444', dentro=gorro, opaco=.62, vivo=0, punta=(.1, .4))
        L.tinta(q + [7, 0], 5, '#ffc4b8', dentro=gorro, opaco=.5, vivo=0, punta=(.1, .5))
    _banda(L, [(304, 346), (400, 296), (512, 282), (626, 294), (722, 340)], [(296, 420), (394, 378), (512, 364), (632, 374), (730, 414)], (), 7, 20, 'lana-crema')
    for t in np.linspace(.04, .96, 17):                                                   # resorte del doblez
        x = 300 + 426 * t
        y = 386 - 66 * (1 - (2 * t - 1)**2)
        L.tinta(np.array([(x + 3, y - 30), (x, y + 2), (x + 2, y + 32)]), 5, '#a79bb8', opaco=.65, vivo=0, punta=(.3, .3))
    g = np.random.default_rng(3)
    borla = np.array([(506 + (74 if i % 2 else 60) * np.cos(a), 124 + (70 if i % 2 else 57) * np.sin(a)) for i, a in enumerate(np.linspace(0, TAU, 28, endpoint=False))])
    b = L.forma(curva(borla, True, 4), 'lana-crema', tinta=6, sombra=(0, 8, 7, .5), filo=(6, .12, .12))
    for i in range(60):
        a, d = g.uniform(0, TAU), g.uniform(.15, .80)
        c = np.array([506 + 64 * d * np.cos(a), 124 + 60 * d * np.sin(a)])
        u = np.array([np.cos(a), np.sin(a)])
        L.tinta(np.array([c, c + u * 9 + [2, 2], c + u * 17]), 3.6, ('#a79bb8', '#ffffff', '#c9b9c9')[i % 3], dentro=b, opaco=.7, vivo=0, punta=(.3, .6))
    _monticulo(L, 512, 1176, 366, 50)
    return L


def tronco(px=1536):
    """Tronco acostado y nevado, el doble de ancho que de alto."""
    L = Lamina(1536, 768, px, semilla=95)
    corteza(L, [(440, 330), (380, 214), (300, 136)], [104, 78, 62], 'tronco-noche', 8, None, vetas=3, semilla=4)           # rama cortada
    L.forma(elipse(294, 128, 38, 23, -44), 'madera-cortada', tinta=6, sombra=None)
    cuerpo = np.concatenate([curva(np.array([(1290, 230), (900, 214), (520, 226), (220, 250)], float), n=12), curva(np.array([(220, 250), (150, 330), (140, 450), (176, 570), (236, 630)], float), n=8)[1:],
                             curva(np.array([(236, 630), (560, 656), (930, 662), (1290, 646)], float), n=12)[1:]])
    z = L.forma(cuerpo, 'tronco-noche', vol='infla', tinta=9, sombra=(0, 12, 10, .5), filo=(10, .14, .16))
    r = np.random.default_rng(5)
    for i in range(46):                                                                   # corteza: grietas largas que siguen el tronco
        v = r.uniform(-.92, .95)
        x0 = r.uniform(160, 1180)
        largo = r.uniform(70, 260)
        y = lambda x: 438 + 206 * v + 10 * np.sin(x / 90 + i) * (1 - abs(v))
        x = np.linspace(x0, min(x0 + largo, 1280), 14)
        q = np.stack([x, y(x)], 1)
        g = r.uniform(4, 9)
        L.tinta(q + [2, g * .8], g * .7, '#c99462', dentro=z, opaco=.5, vivo=0, punta=(.35, .5))
        L.tinta(q, g, '#1d0e0c', dentro=z, opaco=.75, vivo=0, punta=(.35, .5))
    for f, o in ((1, .85), (.62, .8), (.28, .9)):                                         # nudo de la corteza
        L.tinta(elipse(640, 520, 66 * f, 36 * f, -4), 6, '#1d0e0c', cerrada=True, dentro=z, opaco=o)
    # la cara cortada, con sus anillos
    aro = L.forma(elipse(1288, 438, 118, 210), 'tronco-noche', vol='placa', tinta=9, sombra=None, bisel=10)
    cara = L.forma(elipse(1290, 438, 94, 180), 'madera-cortada', vol=(.35, -.1, .9), tinta=6, sombra=None)
    for i, f in enumerate((.84, .68, .52, .36, .20, .08)):
        g = np.linspace(0, TAU, 60, endpoint=False)
        onda = 1 + .05 * np.sin(3 * g + i) + .03 * np.sin(5 * g + 2 * i)
        L.tinta(np.stack([1284 + 94 * f * onda * np.cos(g), 446 + 180 * f * onda * np.sin(g)], 1), 6 - i * .4, '#96602c', cerrada=True, dentro=cara, opaco=.75, vivo=.6)
    for a, d in ((.3, .9), (2.2, .75), (3.9, .95), (5.3, .7)):                             # rajaduras del centro hacia afuera
        u = np.array([np.cos(a) * 94, np.sin(a) * 180])
        L.tinta(np.array([[1284, 446] + u * .12, [1284, 446] + u * .5 + [3, -4], [1284, 446] + u * d]), 7, '#6b3d18', dentro=cara, opaco=.8, vivo=0, punta=(.1, .8))
    L.tinta(elipse(1284, 446, 88, 172, de=190, a=262), 8, '#fff4d8', dentro=cara, opaco=.7, vivo=0)
    del aro
    # la nieve encima, que se asoma por la cara cortada
    manta = _goteo(L, [(150, 332), (196, 236), (330, 186), (560, 162), (800, 172), (1040, 158), (1230, 176), (1352, 214), (1396, 290)],
                   [(1396, 290), (1372, 330), (1340, 296), (1300, 268), (1256, 300), (1214, 364), (1168, 352), (1130, 296), (1060, 292), (1010, 340), (960, 420), (906, 410), (872, 326), (800, 296), (736, 322), (690, 372), (640, 364), (600, 306),
                    (520, 298), (470, 346), (424, 432), (370, 424), (340, 340), (290, 320), (240, 378), (190, 400), (150, 332)], 7)
    for c, a, b, g, t in (((430, 238), 70, 12, 9, -5), ((760, 226), 84, 12, 9, 3), ((1080, 222), 66, 11, 8, -3), ((936, 330), 20, 10, 7, 60), ((396, 350), 20, 10, 7, 70), ((1250, 238), 44, 9, 7, 8)):
        _pliegue(L, manta, c, a, b, g, t)
    L.forma(curva([(318, 100), (348, 108), (386, 146), (414, 188), (402, 204), (372, 178), (346, 152), (322, 128)], True, 9), 'nieve-noche', tinta=6, sombra=(0, 5, 4, .4))
    _pie(L, 96, 1440, 650, 44, 2)
    return L


def roca(px=1280):
    """Roca baja y ancha: caras talladas, grietas y su manta de nieve."""
    L = Lamina(1280, 896, px, semilla=96)
    v = dict(a=(150, 760), b=(132, 610), c=(214, 470), d=(360, 330), e=(520, 226), f=(690, 196), g=(872, 330), h=(1060, 430), i=(1140, 610), j=(1130, 762), k=(330, 520), l=(500, 410), m=(742, 430), n=(930, 560), o=(420, 768), p=(700, 640), q=(880, 772), r=(620, 780))
    caras = (('d e l k', (-.45, -.55, .7), .0), ('c d k', (-.62, -.30, .72), 0), ('b c k', (-.75, .02, .66), -.02), ('a b k o', (-.55, .32, .77), -.04), ('e f m l', (0, -.72, .7), .02), ('f g m', (.30, -.60, .74), 0), ('g h n m', (.52, -.30, .8), -.02), ('h i n', (.72, .0, .7), -.05),
             ('k l p o', (-.20, .10, .97), 0), ('l m p', (.02, .06, 1), .02), ('m n q p', (.30, .20, .93), -.04), ('n i j q', (.62, .34, .7), -.08), ('o p r', (-.10, .42, .9), -.05), ('p q r', (.15, .46, .87), -.09))
    L.forma(np.array([v[t] for t in 'abcdefghij']), 'peña', vol='placa', tinta=12, bisel=20, sombra=(0, 14, 12, .5))
    for nombres, n, sube in caras:
        q = np.array([v[t] for t in nombres.split()], float)
        z = L.mancha(q)
        L.pinta(z, plano(z, n), 'peña', sube)
    r = np.random.default_rng(6)
    for nombres, n, _ in caras:                                                           # canto con luz arriba, tinta quebrada abajo y rayas de talla
        q = np.array([v[t] for t in nombres.split()], float)
        z = L.mancha(q)
        c = q.mean(0)
        for i in range(len(q)):
            a, b = q[i - 1], q[i]
            m = (a + b) / 2 + r.uniform(-7, 7, 2)
            L.tinta(np.array([a, m, b]) + (c - m) * .03, 5, '#dfe8f8', dentro=z, opaco=.45, vivo=0, punta=(.4, .4))
            L.tinta(np.array([a, m, b]), 5.5, '#1f2540', opaco=.75, vivo=0, punta=(.15, .35))
        for _ in range(4):
            a = c + (q[r.integers(len(q))] - c) * r.uniform(.2, .7)
            d = np.array([r.uniform(24, 54), r.uniform(-20, 26)])
            L.tinta(np.array([a, a + d * .5 + r.uniform(-4, 4, 2), a + d]), r.uniform(3, 5), ('#262c48', '#c4cde0')[r.integers(2)], dentro=z, opaco=.5, vivo=0, punta=(.3, .6))
    for q in ([(560, 440), (590, 500), (566, 552), (604, 612)], [(820, 470), (850, 540), (828, 590), (862, 660)], [(300, 566), (276, 618), (300, 668)]):
        L.tinta(np.array(q, float), 9, '#171b30', opaco=.85, vivo=0, punta=(.2, .7))
        L.tinta(np.array(q, float) + [6, 3], 4, '#cfd8ea', opaco=.6, vivo=0, punta=(.2, .7))
    L.tinta(np.array([v[t] for t in 'abcdefghij'], float), 11, '#171b30', cerrada=True, vivo=.4)
    manta = _goteo(L, [(196, 486), (258, 392), (350, 288), (460, 206), (590, 156), (710, 160), (800, 226), (880, 296), (984, 340), (1086, 432)],
                   [(1090, 430), (1096, 492), (1050, 500), (1010, 430), (956, 412), (924, 470), (880, 516), (836, 486), (812, 404), (752, 356), (690, 392), (664, 456), (616, 494), (570, 468), (552, 396), (500, 376), (452, 412), (424, 486), (376, 514), (336, 482),
                    (318, 430), (276, 440), (246, 508), (204, 532), (196, 486)], 8)
    for c, a, b, g, t in (((400, 330), 60, 12, 10, -34), ((610, 250), 78, 14, 10, -3), ((880, 368), 62, 12, 10, 22), ((612, 420), 24, 10, 7, 60), ((872, 440), 24, 10, 7, 68), ((384, 452), 20, 9, 7, 60)):
        _pliegue(L, manta, c, a, b, g, t)
    _pie(L, 70, 1214, 776, 56, 4)
    return L


def estrella_dorada(px=768):
    """La estrella que se recoge: dorada, de frente y sin cara."""
    L = Lamina(768, 768, px, semilla=97)
    L.brillo(elipse(384, 396, 250, 250), 44, '#ffe27a', .40)
    estrella(L, 384, 402, 318, 'oro-vivo', 9, hondo=.54, sombra=None)
    L.brillo(elipse(318, 300, 60, 26, -40), 14, '#ffffff', .55)
    for x, y, s in ((286, 262, 30), (520, 470, 20), (404, 178, 16)):
        L.destello(x, y, s, '#ffffff')
    return L


def farol(px=512):
    """Farol del camino: poste de fierro con anillos, linterna de cuatro vidrios y techito con nieve."""
    L = Lamina(512, 1536, px, semilla=98)
    c = 256
    L.brillo(elipse(c, 330, 150, 190), 44, '#ffc85a', .42)
    poste = lambda y0, y1, a0, a1: np.array([(c - a0, y0), (c + a0, y0), (c + a1, y1), (c - a1, y1)], float)
    L.forma(poste(560, 1330, 19, 25), 'fierro', tinta=7, sombra=None, filo=(5, .14, .16))
    for y, a, h in ((566, 40, 26), (604, 30, 18), (900, 34, 24), (930, 28, 14), (1200, 36, 22)):
        L.forma(caja(c - a, y - h / 2, 2 * a, h, h * .45), 'fierro', tinta=6, sombra=(0, 7, 5, .5), filo=(4, .16, .14))
    L.forma(curva([(c - 28, 1236), (c + 28, 1236), (c + 40, 1300), (c + 66, 1352), (c + 78, 1424), (c - 78, 1424), (c - 66, 1352), (c - 40, 1300)], True, 9, picos=(0, 1, 4, 5)), 'fierro', tinta=7, sombra=None, filo=(6, .14, .16))
    for s in (-1, 1):
        L.tinta(curva([(c + s * 10, 1244), (c + s * 14, 1310), (c + s * 30, 1410)]), 5, '#0e0c1a', opaco=.6, vivo=0, punta=(.3, .3))
    # la linterna: más ancha arriba
    v = [(c - 104, 262), (c + 104, 262), (c + 66, 512), (c - 66, 512)]
    vidrio = L.mancha(np.array(v, float))
    x, y = vidrio.xy
    t = np.clip(np.hypot((x - c) / 120, (y - 410) / 170), 0, 1)
    L.pon(vidrio, rampa(['#fffbe0', '#ffe89a', '#ffc552', '#ee9236'])[(t * 511).astype(int)])
    flama = curva([(c, 318), (c + 26, 384), (c + 34, 430), (c + 18, 470), (c, 480), (c - 18, 470), (c - 34, 430), (c - 22, 380)], True, 10, picos=(0,))
    L.brillo(flama, 16, '#ffffff', .8)
    L.pon(L.mancha(flama), '#ffb43a', .9)
    L.pon(L.mancha(np.array([c, 440]) + (flama - [c, 440]) * [.55, .60]), '#fff8d0', .95)
    for q in ([(c - 84, 280), (c - 58, 494)], [(c + 40, 280), (c + 30, 380)]):              # reflejos del vidrio
        L.tinta(np.array(q, float), 9, '#ffffff', opaco=.55, vivo=0, punta=(.3, .5))
    for a, b in (((c - 104, 258), (c - 66, 516)), ((c + 104, 258), (c + 66, 516)), ((c - 35, 258), (c - 23, 516)), ((c + 35, 258), (c + 23, 516))):
        L.cinta([a, tuple((np.array(a) + b) / 2), b], [15, 14, 13] if abs(a[0] - c) > 60 else [9, 9, 9], 'fierro', 4.5, None)
    L.forma(caja(c - 80, 500, 160, 32, 12), 'fierro', tinta=6, sombra=None, filo=(4, .16, .14))
    L.forma(np.array([(c - 52, 530), (c + 52, 530), (c + 30, 562), (c - 30, 562)], float), 'fierro', tinta=6, sombra=None)
    L.forma(np.array([*curva([(c - 134, 270), (c - 60, 196), (c - 30, 132), (c + 30, 132), (c + 60, 196), (c + 134, 270)], n=9), (c + 126, 288), (c - 126, 288)]), 'fierro', tinta=7, sombra=(0, 8, 6, .5), filo=(5, .16, .14))
    L.forma(caja(c - 12, 84, 24, 52, 8), 'fierro', tinta=5, sombra=None)
    L.forma(elipse(c, 78, 22, 22), 'fierro', tinta=5.5, sombra=None)
    nieve = _goteo(L, [(c - 132, 262), (c - 96, 206), (c - 52, 170), (c - 34, 118), (c, 100), (c + 34, 118), (c + 52, 170), (c + 96, 206), (c + 132, 262)],
                   [(c + 132, 262), (c + 118, 288), (c + 96, 262), (c + 72, 246), (c + 54, 280), (c + 34, 306), (c + 14, 270), (c - 8, 244), (c - 36, 252), (c - 54, 290), (c - 76, 284), (c - 88, 256), (c - 108, 262), (c - 122, 290), (c - 132, 262)], 6)
    _pliegue(L, nieve, (c + 50, 214), 22, 8, 6, 34)
    _pliegue(L, nieve, (c - 44, 226), 20, 7, 6, -30)
    L.forma(curva([(c - 22, 78), (c - 16, 54), (c, 46), (c + 16, 54), (c + 22, 78), (c + 8, 72), (c - 6, 80)], True, 8), 'nieve-noche', tinta=5, sombra=None)
    _monticulo(L, c, 1424, 196, 44)
    return L
