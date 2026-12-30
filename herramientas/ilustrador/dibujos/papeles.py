"""Papeles de Mitopía: las tres cartas que faltaban, las cintas de los títulos, el mapa del tesoro con sus cuatro pedazos y la portada del pasaporte."""
import numpy as np

import materiales  # noqa: F401 (registra papeles, telas y metales)
from cielos import carita, lucecitas
from lamina import MATERIAS, Lamina, Materia, Zona, caja, curva, densa, elipse, espiral, gira, hexa, materia, paso, ruido
from naturaleza import Hoja, hoja
from orfebre import estrella, perla

MATERIAS.update({
    'tapa': Materia(['#0f3f34', '#185a48', '#247a60', '#3c9c7c', '#74c8a4', '#d0f6e4'], brillo=.25, fino=16, rebote='#ffe08a', tinta='#0a2a22', escalones=.3, agua=.05),
})


# ---------- las cartas ----------


def _ondas(x0, y0, x1, y1, paso_=52, alto=13):
    """Orilla de encaje: ondas parejas alrededor de un rectángulo."""
    p = []
    for a, b in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
        a, b = np.array(a, float), np.array(b, float)
        largo = np.linalg.norm(b - a)
        d = (b - a) / largo
        fuera = np.array([d[1], -d[0]])
        n = max(int(round(largo / paso_)), 1)
        t = np.linspace(0, 1, n * 12, endpoint=False)
        p.append(a + d * largo * t[:, None] + fuera * (alto * np.abs(np.sin(np.pi * n * t)))[:, None])
    return np.concatenate(p)


def _carta(px, semilla, claro, medio, orilla, tinta, renglon, cuadros=False):
    """El pliego: papel, encaje de la orilla y renglones. Lo de en medio queda libre para lo que se escribe."""
    L = Lamina(1200, 1600, px, semilla=semilla)
    q = caja(92, 112, 1016, 1376, 46)
    t = np.arange(len(q)) / len(q) * 2 * np.pi
    q = q + np.stack([np.sin(t * 9) * 2.2, np.cos(t * 11) * 2.2], 1)
    z = L.mancha(q)
    L.sombra(z, 0, 10, 14, .25)
    X, Y = z.xy
    d = np.minimum(np.minimum(X - 92, 1108 - X), np.minimum(Y - 112, 1488 - Y))
    u = paso(0, 190, d)[..., None]
    grano = .012 * ruido(*z.m.shape, 26 * L.e, 5)[..., None]
    L.pon(z, np.clip(hexa(medio) * (1 - u) + hexa(claro) * u + grano, 0, 1).astype(np.float32))
    encaje = _ondas(142, 162, 1058, 1438)
    L.pon(L.mancha(encaje, menos=(caja(168, 188, 864, 1224, 12), )), orilla, .38, dentro=z)
    L.tinta(encaje, 4.5, orilla, cerrada=True, vivo=.2, dentro=z)
    dentro = caja(168, 188, 864, 1224, 12)
    if cuadros:
        for x in np.arange(168, 1033, 36):
            L.tinta(np.array([(x, 190), (x, 1410)]), 1.8, renglon, dentro=z, punta=None, opaco=.42)
        for y in np.arange(188, 1413, 36):
            L.tinta(np.array([(170, y), (1030, y)]), 1.8, renglon, dentro=z, punta=None, opaco=.42)
    else:
        for y in np.arange(452, 1173, 72):
            for x in np.arange(246, 950, 24):
                L.tinta(np.array([(x, y), (x + 13, y)]), 3.6, renglon, dentro=z, punta=None, opaco=.75)
    L.tinta(dentro, 3.6, orilla, cerrada=True, vivo=0, dentro=z, opaco=.8)
    for a, b, c, e in ((168, 188, 1, 1), (1032, 188, -1, 1), (168, 1412, 1, -1), (1032, 1412, -1, -1)):              # esquineras
        for g in (18, 45, 72):
            p = gira(curva([(0, 0), (22, -8), (46, 0), (22, 8)], True, 8) + [14, 0], g) * [c, e] + [a, b]
            L.pon(L.mancha(p), orilla, .55, dentro=z)
            L.tinta(p, 2.6, orilla, cerrada=True, vivo=0, dentro=z)
    L.tinta(q, 7, tinta, cerrada=True, vivo=.25)
    return L, z


def _capa(L, x, y, k, tinta=6):
    """Capita colgada de su broche, abierta al viento."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    z = L.forma(f(curva([(-46, -20), (0, -34), (46, -20), (92, 60), (150, 168), (76, 150), (34, 184), (-6, 156), (-60, 190), (-86, 152), (-150, 172), (-92, 60)], True, 12, picos=(4, 5, 6, 7, 8, 9, 10))), 'fieltro-rojo', tinta=tinta, sombra=(2, 8, 7, .3), redondo=.6)
    for q in ([(-24, -10), (-52, 70), (-60, 176)], [(6, -14), (4, 70), (-4, 148)], [(28, -10), (52, 70), (74, 142)]):
        L.tinta(f(curva(q)), 5 * k, materia('fieltro-rojo').tinta, dentro=z, opaco=.5, punta=(.2, .5))
    return z


def _escudo(L, x, y, k, tinta=6, mat='tela-marina', cara=False):
    q = np.array([(-78, -72), (0, -92), (78, -72), (76, 12), (46, 62), (0, 94), (-46, 62), (-76, 12)], float) * k
    L.forma(curva(q, True, 12, picos=(0, 2, 5)) + [x, y], 'oro-vivo', vol='placa', bisel=10 * k, tinta=tinta, sombra=(2, 8, 7, .32))
    z = L.forma(curva(q * .80, True, 12, picos=(0, 2, 5)) + [x, y], mat, vol='placa', bisel=7 * k, tinta=tinta * .6, sombra=None)
    if cara:
        carita(L, x, y + 2 * k, k * .62, 'feliz', '#ffffff', '#ff9ab0', z)
    else:
        estrella(L, x, y, 40 * k, 'oro-claro', tinta * .6, hondo=.52, sombra=(1, 4, 3, .3))


def carta_valiente(px=1200):
    """Carta de los valientes: escudito con capa arriba, y escudos y estrellas en las esquinas."""
    L, z = _carta(px, 501, '#fffaf0', '#fbe0c4', '#d9825a', '#5a1f1c', '#dba58a')
    _capa(L, 600, 206, 1.12)
    _escudo(L, 600, 290, 1.12, 7, cara=True)
    perla(L, 536, 196, 13, 'oro-claro', 5)
    perla(L, 664, 196, 13, 'oro-claro', 5)
    for s in (-1, 1):
        f = lambda x: 600 + s * x
        estrella(L, f(246), 262, 34, 'oro-claro', 5, giro=s * 12)
        estrella(L, f(322), 326, 22, 'oro-claro', 4, giro=-s * 10)
        for g, l in ((200, 66), (170, 74), (140, 62)):                                                              # laurel
            a = np.array([176., 330.])
            u = gira([(1, 0)], g)[0]
            b = a - u * l
            hoja(L, Hoja((f(a[0]), a[1]), (f(b[0]), b[1]), 28, comba=.1 * s, nervios=3), 'olivo', tinta=4.5, sombra=None)
        _capa(L, f(346), 1262, .72, 5.5)
        _escudo(L, f(346), 1322, .74, 5.5, 'tela-verde' if s < 0 else 'tela-marina')
        for x, r in ((-36, 9), (36, 9)):
            perla(L, f(346) + x, 1256, r, 'oro-claro', 3.6)
        estrella(L, f(222), 1372, 26, 'oro-claro', 4.4, giro=-s * 8)
        estrella(L, f(392), 1180, 20, 'oro-claro', 4, giro=s * 14)
        estrella(L, f(216), 1296, 15, 'oro-claro', 3.6)
        estrella(L, f(150), 1384, 17, 'oro-claro', 3.6, giro=8)
        for y in (520, 700, 880, 1060):
            L.forma(np.array([(f(445), y - 15), (f(454), y), (f(445), y + 15), (f(436), y)]), 'fieltro-rojo', tinta=2.6, sombra=None)
    lucecitas(L, ((214, 404, 22), (986, 404, 22), (454, 226, 17), (746, 226, 17), (600, 1372, 24), (520, 1382, 13), (680, 1382, 13)))
    return L


# ---------- las cintas de los títulos ----------


def _cinta(px, semilla, mat):
    """Listón de tres tramos: la franja donde va el título y dos puntas que se doblan por detrás."""
    L = Lamina(1600, 400, px, semilla=semilla)
    c = materia(mat).tinta

    def arco(x):
        return 14 * ((np.asarray(x, float) - 800) / 560)**2

    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [800, 0]
        punta = f([(470, 172), (742, 150), (676, 246), (742, 346), (470, 346)])
        z = L.forma(densa(punta, True), mat, vol=(s * .12, -.10, 1), tinta=7, sombra=(0, 7, 6, .25), sube=-.05)
        for y in (174, 324):
            L.tinta(f([(486, y + (4 if y > 200 else -4)), (712, y + (3 if y > 200 else -4))]), 4, '#ffffff', dentro=z, punta=(.05, .1), opaco=.6)
        L.tinta(f(curva([(560, 200), (590, 246), (566, 310)])), 7, c, dentro=z, opaco=.18, punta=(.4, .5))
        L.forma(f([(470, 346), (560, 300), (560, 262), (470, 262)]), mat, vol=(0, .3, 1), tinta=6, sombra=None, sube=-.34)
    x = np.linspace(-560, 560, 90) + 800
    banda = np.concatenate([np.stack([x, 84 + arco(x)], 1), np.stack([x[::-1], 288 + arco(x[::-1])], 1)])
    z = L.mancha(banda)
    L.sombra(z, 0, 9, 8, .35)
    X, Y = z.xy
    v = np.clip((Y - arco(X) - 186) / 102, -1, 1)
    N = np.dstack([(X - 800) / 560 * .35, v * .42 + .02, np.full_like(X, .95)])
    L.pinta(z, (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32), mat, filo=(7, .16, .16))
    L.pon(Zona(L, z.x0, z.y0, (np.exp(-((v + .52) / .20)**2) * .5).astype(np.float32)), '#ffffff', .55, dentro=z)
    for y, o in ((104, .85), (268, .6)):
        L.tinta(np.stack([x, y + arco(x)], 1), 4, '#ffffff', dentro=z, punta=(.02, .02), opaco=o)
        L.tinta(np.stack([x, y + 4 + arco(x)], 1), 2.4, c, dentro=z, punta=(.02, .02), opaco=.35)
    L.tinta(banda, 8, c, cerrada=True, vivo=.4)
    return L


def titulo_leyenda(px=1600):
    """Cinta verde, con un ramito de hojas en cada punta."""
    L = _cinta(px, 511, 'cinta-verde')
    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [800, 0]
        for a, b, w in (((548, 196), (440, 66), 62), ((548, 200), (608, 54), 66), ((548, 204), (706, 112), 60), ((548, 208), (452, 330), 56), ((548, 210), (646, 316), 56)):
            hoja(L, Hoja(f([a])[0], f([b])[0], w, comba=.12 * s, nervios=5), 'olivo', tinta=5.5, sombra=(2, 7, 6, .32))
        for a, b, r in ((536, 194, 17), (562, 206, 17), (546, 218, 15)):
            perla(L, *f([(a, b)])[0], r, 'cereza', 5, (1, 4, 3, .3))
    return L.encuadra(crece=(.86, 1.02))


def titulo_guardian(px=1600):
    """Cinta dorada, con las flores doradas del Gran Árbol."""
    L = _cinta(px, 512, 'cinta-oro')
    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [800, 0]
        for a, b, w in (((548, 196), (430, 90), 50), ((548, 196), (680, 84), 50), ((548, 206), (446, 318), 48), ((548, 206), (664, 322), 48)):
            hoja(L, Hoja(f([a])[0], f([b])[0], w, comba=.12 * s, nervios=5), 'olivo', tinta=5.5, sombra=(2, 7, 6, .3))
        for x, y, r in ((612, 276, 34), (482, 132, 30), (556, 190, 62)):
            for giro, lado, mat in ((36, 1.0, 'sol'), (0, .78, 'oro-claro')):
                for i in range(5):
                    q = curva(np.array([(0, 0), (.42, -.42), (.36, -.92), (0, -.80), (-.36, -.92), (-.42, -.42)]) * r * lado, True, 10, picos=(0, 3))
                    L.forma(f(gira(q, i * 72 + giro) + [x, y]), mat, tinta=4.6, sombra=(1, 5, 4, .28))
            perla(L, *f([(x, y)])[0], r * .22, 'estrella-naranja', 4.4)
    return L.encuadra(crece=(.86, 1.02))


def titulo_coleccionista(px=1600):
    """Cinta lila, con estrellitas."""
    L = _cinta(px, 513, 'cinta-lila')
    for s in (-1, 1):
        for x, y, r, g in ((604, 288, 36, -14), (478, 112, 34, 16), (646, 140, 28, 10), (548, 196, 78, -8)):
            estrella(L, 800 + s * x, y, r, 'oro-claro', 5.5 if r > 50 else 4.6, hondo=.55, giro=s * g, sombra=(2, 7, 6, .32))
    lucecitas(L, ((92, 82, 24), (1508, 82, 24), (340, 330, 18), (1260, 330, 18)))
    return L.encuadra(crece=(.86, 1.02))


# ---------- el mapa del tesoro ----------


def _rasgado(a, b, semilla, onda=26, n=26):
    """Línea de papel roto entre dos puntos."""
    r = np.random.default_rng(semilla)
    a, b = np.array(a, float), np.array(b, float)
    t = np.linspace(0, 1, n)
    lado = np.array([-(b - a)[1], (b - a)[0]]) / np.linalg.norm(b - a)
    w = r.uniform(-1, 1, n) * onda * .55 + onda * np.sin(t * 9 + semilla)
    w[0] = w[-1] = 0
    return densa(a + (b - a) * t[:, None] + lado * w[:, None], cada=3)


ORILLA = [(84, 118), (300, 84), (520, 108), (724, 78), (922, 112), (940, 330), (918, 520), (944, 730), (908, 916), (700, 938), (500, 914), (290, 942), (88, 906), (64, 700), (90, 500), (60, 300)]


def _mapa(px, brilla):
    L = Lamina(1000, 1000, px, semilla=521)
    c = '#7a4a24'
    borde = np.concatenate([_rasgado(ORILLA[i], ORILLA[(i + 1) % len(ORILLA)], 20 + i, 7, 14)[:-1] for i in range(len(ORILLA))])
    z = L.forma(borde, 'pliego', vol='placa', bisel=22, tinta=8, sombra=(3, 12, 12, .3))
    X, Y = z.xy
    d = np.minimum(np.minimum(X - 70, 936 - X), np.minimum(Y - 92, 930 - Y))
    L.pon(Zona(L, z.x0, z.y0, (1 - paso(0, 130, d)).astype(np.float32)), '#a8713a', .42, dentro=z)
    mancha_ = ruido(*z.m.shape, 120 * L.e, 9)
    L.pon(Zona(L, z.x0, z.y0, (paso(.25, .9, mancha_) * .5).astype(np.float32)), '#c08a4c', .35, dentro=z)
    # el mar: olitas parejas; la isla las tapa
    for j, y in enumerate(range(170, 900, 62)):
        for x in range(130 + 46 * (j % 2), 890, 92):
            L.tinta(curva([(x - 22, y), (x - 11, y - 11), (x, y), (x + 11, y - 11), (x + 22, y)]), 4, '#5c9cc0', dentro=z, opaco=.6, punta=(.2, .2))
    isla = curva([(196, 560), (170, 440), (230, 330), (330, 300), (380, 216), (500, 200), (600, 250), (700, 236), (806, 300), (838, 420), (800, 520), (846, 620), (812, 760), (690, 830), (560, 800), (440, 836), (310, 800), (268, 690)], True, 14)
    agua = L.mancha(isla, margen=60 * L.e)
    L.halo(agua, 16, '#8ccbe6', .75)
    i = L.forma(isla, 'loma', tinta=7, sombra=(1, 6, 6, .3), redondo=.35)
    L.pon(i, '#f2dc9c', .34, dentro=z)
    playa = curva([(700, 640), (770, 600), (826, 640), (806, 750), (700, 812), (590, 790), (600, 720)], True, 12)
    L.pon(L.mancha(playa), '#fbe6b0', .9, dentro=i)
    # montañas, bosque y laguna
    for x, y, k in ((330, 420, 64), (450, 392, 60), (390, 450, 76)):
        m = L.forma(densa([(x - k, y + k * .9), (x - k * .1, y - k), (x + k * .28, y - k * .5), (x + k, y + k * .9)], True), 'peña', vol='placa', bisel=12, tinta=6, sombra=(2, 7, 6, .3))
        L.pon(L.mancha(np.array([(x - k * .42, y - k * .32), (x - k * .1, y - k), (x + k * .28, y - k * .5), (x + k * .40, y - k * .28), (x + k * .12, y - k * .36), (x - k * .06, y - k * .10), (x - k * .22, y - k * .40)])), '#ffffff', dentro=m)
    laguna = L.forma(curva([(300, 610), (380, 580), (460, 604), (480, 660), (400, 694), (310, 676)], True, 12), 'agua-viva', vol=(0, -.3, 1), tinta=5.5, sombra=None)
    L.tinta(curva([(340, 634), (390, 622), (436, 634)]), 6, '#ffffff', dentro=laguna, opaco=.85, punta=(.4, .4))
    for x, y, k in ((608, 320, 1), (668, 300, .9), (716, 344, 1.05), (640, 372, 1.1), (760, 396, .9), (702, 420, 1)):
        L.cinta(np.array([(x, y + 34 * k), (x, y + 8 * k)]), [11 * k, 10 * k], 'madera-oscura', tinta=4, sombra=None)
        L.forma(curva(np.array([(0, -42), (24, -22), (34, 4), (18, 22), (-18, 22), (-34, 4), (-24, -22)], float) * k + [x, y], True, 10), 'verde', tinta=5, sombra=(1, 5, 4, .3))
    # el camino de rayitas hasta la X
    camino = densa(curva([(250, 520), (300, 540), (420, 530), (520, 520), (560, 460), (620, 470), (640, 560), (590, 640), (610, 716), (690, 716)], n=16), cada=2)
    for a in range(0, len(camino) - 14, 22):
        L.tinta(camino[a:a + 12], 9, '#b8322c', punta=None)
    x, y = 744, 706
    if brilla:
        L.halo(L.mancha(elipse(x, y, 56)), 34, '#fff0a0', 1)
    for g in (43, -47):
        q = gira(curva([(-64, -9), (0, -14), (64, -9), (70, 0), (64, 10), (0, 13), (-64, 10), (-70, 0)], True, 8), g) + [x, y]
        L.forma(q, 'corazon', tinta=6, sombra=(2, 6, 5, .35))
    # barco, rosa de los vientos y cartela
    b = np.array([150., 226.])
    L.forma(curva([(-44, 4), (46, 4), (32, 32), (-30, 32)], True, 8, picos=(0, 1, 2, 3)) + b, 'madera-clara', tinta=5, sombra=(1, 5, 4, .3))
    L.tinta(np.array([(0, 6), (0, -62)]) + b, 6, '#4a2410', punta=None)
    L.forma(curva([(4, -58), (44, -30), (4, -6)], True, 8, picos=(0, 1, 2)) + b, 'tela-crema', tinta=4.6, sombra=None)
    L.forma(curva([(-4, -48), (-36, -24), (-4, -6)], True, 8, picos=(0, 1, 2)) + b, 'tela-roja', tinta=4.6, sombra=None)
    v = np.array([176., 806.])
    L.forma(elipse(*v, 66), 'pliego', vol='placa', bisel=6, tinta=5, sombra=(1, 5, 5, .25))
    for k in range(8):
        r, w = (60, 13) if k % 2 == 0 else (38, 9)
        for s, m in ((1, '#b8322c' if k == 0 else c), (-1, '#f4d08c')):
            L.pon(L.mancha(gira(np.array([(0, 0), (s * w, -w), (0, -r)], float), k * 45) + v), m)
        L.tinta(gira(np.array([(0, 0), (w, -w), (0, -r), (-w, -w)], float), k * 45) + v, 2.6, c, cerrada=True, vivo=0)
    perla(L, *v, 9, 'oro-claro', 3.6)
    for p, g in (((846, 196), 0), ((850, 856), 0)):                                                                 # una colita de ballena y otra ola
        p = np.array(p, float)
        if p[1] < 400:
            L.forma(curva([(0, 34), (-9, 0), (-44, -14), (-30, -36), (0, -14), (30, -36), (44, -14), (9, 0)], True, 9) + p, 'mar-azul', tinta=4.6, sombra=None)
        else:
            L.tinta(p + espiral(0, 0, 5, 26, g, 1.2, 40), 5.5, '#5c9cc0', punta=(.3, .3))
    for a, b_ in (((300, 96), (306, 930)), ((716, 86), (706, 930)), ((72, 316), (934, 306)), ((76, 716), (936, 722))):  # dobleces de tantos viajes
        L.tinta(np.array([a, b_], float), 4, '#8a5a2c', dentro=z, opaco=.26, punta=None)
        L.tinta(np.array([a, b_], float) + 4, 3, '#fffaf0', dentro=z, opaco=.5, punta=None)
    if brilla:
        for t, o in ((0, 1), (45, .7)):
            for g in range(0, 360, 90):
                q = gira(np.array([(-9, -84), (0, -150 if t == 0 else -118), (9, -84)], float), g + t) + [x, y]
                L.pon(L.mancha(q), '#fff3a8', o)
        lucecitas(L, ((652, 640, 26), (846, 628, 32), (840, 792, 26), (664, 800, 20)))
    return L, z


def mapa_completo(px=1024):
    """El mapa entero, con la X que brilla."""
    return _mapa(px, True)[0]


# ---------- el pasaporte ----------


