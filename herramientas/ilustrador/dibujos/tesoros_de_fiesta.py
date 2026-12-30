"""Tesoros de Pueblo Cempasúchil, Villa Dulce y Oasis Dorado: la Maceta del Visitante, el Pastelito de la Bisabuela y la Puertita del Espejismo."""
import numpy as np

import frascos_de_ofrenda  # noqa: F401 (registra la calabaza)
import materiales  # noqa: F401 (registra el amarillo sol)
import sorpresas  # noqa: F401 (registra el moño)
from lamina import Lamina, MATERIAS, Materia, TAU, Zona, caja, curva, densa, elipse, gira, normales, plano, rampa
from orfebre import borde

MATERIAS.update({
    'maceta': Materia(['#5a2413', '#8f4222', '#b9643a', '#db8a58', '#f3b487', '#ffe2c6'], brillo=.18, fino=14, rebote='#f0a07a', fuerza_rebote=.3, tinta='#45190c', escalones=.35, agua=.06),
    'paja': Materia(['#8a5a1c', '#b98430', '#dcaa4c', '#f2cd76', '#fde7a8', '#fff8da'], brillo=.15, fino=14, tinta='#5c3810', escalones=.3, agua=.05),
    'betun-rosa': Materia(['#a63368', '#d45a8e', '#f286b0', '#ffa9c8', '#ffcfe0', '#fff2f7'], brillo=.55, fino=26, rebote='#ffd0a8', tinta='#6e1c45', escalones=.3, agua=.02),
    'bizcocho': Materia(['#6e3714', '#9c5626', '#c8743e', '#e29a5e', '#f5c48e', '#ffe9c8'], tinta='#4c220c', escalones=.3, agua=.08),
    'porcelana': Materia(['#9aa6c8', '#c3cde6', '#e2e9f6', '#f5f8ff', '#ffffff', '#ffffff'], brillo=.5, fino=26, rebote='#ffd0e2', tinta='#46507c', escalones=.3, agua=.01),
    'menta': Materia(['#2c7a63', '#4fa488', '#7ecab0', '#a9e5d0', '#d2f7ea', '#f6fffb'], brillo=.3, fino=20, tinta='#1d5544', agua=.02),
    'cielo': Materia(['#2c5a9c', '#4a83c8', '#74abe6', '#a3cdf8', '#d0e8ff', '#f6fbff'], brillo=.3, fino=20, tinta='#1f3f74', agua=.02),
    'lila': Materia(['#5b3a94', '#8259bd', '#a884dc', '#c9adf2', '#e4d4ff', '#faf5ff'], brillo=.3, fino=20, tinta='#402670', agua=.02),
    'arena-dura': Materia(['#8a5a2a', '#b98044', '#dba765', '#edc684', '#f9deaa', '#fff3d6'], contraste=1.05, rebote='#f49a6a', fuerza_rebote=.3, tinta='#5e3a18', escalones=.35, agua=.07),
})


# --- la maceta de Pueblo Cempasúchil ---


def _greca(L, T, z, altura, alto, n, color, claro):
    """Greca escalonada pintada a mano alrededor de la maceta."""
    p = lambda g, w: T.punto(T.en(altura + w * alto), g)
    ancho = 180 / n
    for i in range(-n, n + 1):
        g0 = i * ancho
        q = [(0, 1), (0, .10), (.62, .10), (.62, .66), (.30, .66), (.30, .42)]
        if abs(g0 + ancho / 2) < 88:
            pts = np.concatenate([np.array([p(np.clip(g0 + (a0 + (a1 - a0) * t) * ancho, -89, 89), b0 + (b1 - b0) * t) for t in np.linspace(0, 1, 6)]) for (a0, b0), (a1, b1) in zip(q, q[1:])])
            c = max(np.cos(np.radians(g0 + ancho / 2)), .25)
            L.tinta(pts, 10 * c**.5, color, dentro=z, vivo=.08, punta=(.02, .05))
            L.tinta(pts + [-1.4, -1.8], 2.6 * c**.5, claro, dentro=z, vivo=0, opaco=.6, punta=(.05, .2))


# --- el pastelito de Villa Dulce ---


# --- la puerta de Oasis Dorado ---


def _puerta(cx, ancho, base, hombro, punta, n=26):
    """Arco en punta: de la base izquierda a la derecha, pasando por la punta."""
    izq = curva([(cx - ancho, hombro), (cx - ancho * .94, hombro - (hombro - punta) * .42), (cx - ancho * .56, hombro - (hombro - punta) * .78), (cx, punta)], n=n)
    izq = np.concatenate([np.linspace([cx - ancho, base], [cx - ancho, hombro], n)[:-1], izq])
    return np.concatenate([izq, (izq * [-1, 1] + [2 * cx, 0])[::-1][1:]])


def _torre(L, x, y, w, h, dentro, tipo, tibio):
    """Torre blanca de la otra ciudad: cuerpo, cornisa, ventanitas prendidas y su remate."""
    z = L.mancha(caja(x - w / 2, y - h, w, h + 40, 0))
    t = np.clip((z.xy[0] - x + w / 2) / w, 0, 1)
    L.pon(z, rampa(['#fffdf6', '#fff1dc', '#f2d0bd', '#c79fb4'])[(t**1.2 * 511).astype(int)], dentro=dentro)
    L.tinta(np.array([(x - w / 2, y + 40), (x - w / 2, y - h), (x + w / 2, y - h), (x + w / 2, y + 40)]), 2.6, '#6e4a6e', dentro=dentro, vivo=0, punta=None)
    q = caja(x - w * .62, y - h - w * .10, w * 1.24, w * .18, 2)
    L.pon(L.mancha(q), '#fff6e6', dentro=dentro)
    L.tinta(q, 2.4, '#6e4a6e', cerrada=True, dentro=dentro, vivo=0)
    if tipo == 'cupula':
        c = curva([(x - w * .44, y - h - w * .08), (x - w * .52, y - h - w * .36), (x - w * .22, y - h - w * .66), (x, y - h - w * .98), (x + w * .22, y - h - w * .66), (x + w * .52, y - h - w * .36), (x + w * .44, y - h - w * .08)], n=8)
        zc = L.mancha(c)
        L.pon(zc, rampa(['#8ff0e4', '#3fc4bc', '#1f8f98', '#1a5f78'])[(np.clip((zc.xy[0] - x + w * .5) / w, 0, 1) * 511).astype(int)], dentro=dentro)
        L.tinta(c, 2.6, '#1b4a62', cerrada=True, dentro=dentro, vivo=0)
        L.pon(L.mancha(elipse(x, y - h - w * 1.04, 4.6)), '#ffd866', dentro=dentro)
    else:
        for i in (-1, 0, 1):
            L.pon(L.mancha(caja(x + i * w * .44 - w * .12, y - h - w * .30, w * .24, w * .22, 1)), '#fff6e6', dentro=dentro)
            L.tinta(caja(x + i * w * .44 - w * .12, y - h - w * .30, w * .24, w * .22, 1), 2, '#6e4a6e', cerrada=True, dentro=dentro, vivo=0)
    for i in range(int(h // 46)):
        a, b = x - w * .10, y - h + 30 + i * 44
        v = curva([(a - 5, b + 11), (a - 5, b), (a, b - 8), (a + 5, b), (a + 5, b + 11)], n=4)
        L.brillo(elipse(a, b, 5, 8), 6, '#ffcf5a', .7)
        L.pon(L.mancha(v), tibio, dentro=dentro)
        L.tinta(v, 1.8, '#7a4a4e', cerrada=True, dentro=dentro, vivo=0)


def oasis(px=1024):
    """La Puertita del Espejismo: por el arco no se ve lo de atrás, se ve una ciudad blanca junto al agua, al atardecer."""
    L = Lamina(1000, 1180, px, semilla=73, origen=(0, 0))
    cx, base = 500, 1010
    r = np.random.default_rng(9)
    # el montoncito de arena donde se para
    monte = curva([(96, 1064), (150, 1010), (260, 978), (400, 962), (560, 960), (720, 974), (850, 1004), (908, 1058), (840, 1102), (660, 1124), (470, 1128), (280, 1116), (150, 1094)], True, 12)
    L.forma(monte, 'arena-dura', tinta=5, sombra=(4, 12, 14, .35), redondo=.5)
    # la puerta: canto a la derecha y frente labrado
    fuera = _puerta(cx, 306, base, 520, 92)
    vano = _puerta(cx, 178, base, 580, 268)
    for i in range(7, 0, -1):
        L.pon(L.mancha(fuera + [6 * i, -2 * i]), '#a8713a' if i > 1 else '#b98044')
    canto = L.mancha(fuera, fuera + [42, -14], *[fuera + [6 * i, -2 * i] for i in range(7)])
    L.sombra(canto, 6, 8, 12, .4)
    L.pinta(canto, plano(canto, (.75, .05, .5)), 'arena-dura', -.16)
    borde(L, canto, 5.4, '#5e3a18')
    z = L.forma(np.concatenate([fuera, vano[::-1]]), 'arena-dura', vol=(-.18, -.16, 1), tinta=5.2, sombra=None, filo=(8, .14, .14))
    for _ in range(420):                                                                  # grano de la arena
        x, y, t = r.uniform(190, 812), r.uniform(100, 1010), r.uniform(1.2, 3.0)
        L.pon(L.mancha(elipse(x, y, t)), '#fff3d6' if r.random() < .5 else '#a8713a', r.uniform(.4, .8), dentro=z)
    # adentro: el otro lugar
    zv = L.mancha(vano)
    X, Y = zv.xy
    agua = 812
    L.pon(zv, rampa(['#4a5cb8', '#7f7fd0', '#d58fc0', '#f7a07c', '#ffd08a', '#fff0b8'])[(np.clip((Y - 268) / (agua - 268), 0, 1) * 511).astype(int)])
    for a, b, q in ((430, 420, 8), (560, 470, 7), (500, 350, 9), (460, 520, 5), (590, 560, 6), (400, 560, 5)):
        L.destello(a, b, q, '#fff6d8')
    L.brillo(elipse(560, 742, 60), 26, '#fff3b0', .75)
    L.pon(L.mancha(elipse(560, 742, 44)), '#fff8d2', dentro=zv)
    for pts, c in (([(300, 760), (380, 724), (460, 752), (560, 734), (640, 756), (700, 730)], '#c98ab4'), ([(300, 790), (400, 768), (520, 782), (620, 764), (700, 780)], '#9a6a9e')):
        L.pon(L.mancha(np.concatenate([curva(pts, n=10), [(700, 900), (300, 900)]])), c, dentro=zv)
    for x, w, h, t in ((352, 46, 230, 'almena'), (640, 44, 200, 'cupula'), (398, 56, 300, 'cupula'), (604, 50, 146, 'almena'), (458, 62, 196, 'almena'), (546, 40, 118, 'cupula'), (500, 44, 150, 'cupula')):
        _torre(L, x, agua, w, h, zv, t, '#ffe07a')
    muro = np.array([(300, agua + 4), (300, agua - 48), (700, agua - 48), (700, agua + 4)], float)
    zm = L.mancha(muro)
    L.pon(zm, rampa(['#fffaf0', '#f0cdbb'])[(np.clip((zm.xy[1] - agua + 48) / 52, 0, 1) * 511).astype(int)], dentro=zv)
    L.tinta(muro[1:3], 2.6, '#6e4a6e', dentro=zv, vivo=0, punta=None)
    for x in range(336, 680, 37):
        v = curva([(x - 9, agua + 2), (x - 9, agua - 18), (x, agua - 30), (x + 9, agua - 18), (x + 9, agua + 2)], n=5)
        L.pon(L.mancha(v), '#b06a78', dentro=zv)
        L.tinta(v, 2, '#6e4a6e', dentro=zv, vivo=0, punta=None)
    # el agua y el reflejo de lo prendido
    za = L.mancha(np.array([(300, agua), (700, agua), (700, 1020), (300, 1020)], float))
    L.pon(za, rampa(['#ffc79a', '#b78fd0', '#6c86d9', '#3f63b8', '#2f4a98'])[(np.clip((za.xy[1] - agua) / 190, 0, 1) * 511).astype(int)], dentro=zv)
    for x, w, h in ((352, 40, 80), (398, 48, 110), (458, 54, 74), (500, 38, 60), (604, 44, 56), (640, 38, 76)):
        for j in range(int(h // 9)):
            y = agua + 6 + j * 9
            L.tinta(np.array([(x - w / 2 + r.uniform(-5, 5), y), (x + w / 2 + r.uniform(-5, 5), y)]), 4.4, '#fff0dc', dentro=zv, vivo=0, opaco=.62 * (1 - j * 9 / h) + .10, punta=(.2, .2))
    for j in range(16):
        y = agua + 8 + j * 11
        w = 50 - j * 1.6 + r.uniform(-9, 9)
        L.tinta(np.array([(560 - w, y), (560 + w, y)]), 4.6, '#fff3b0', dentro=zv, vivo=0, opaco=.85 - j * .035, punta=(.3, .3))
    for _ in range(26):
        x, y, w = r.uniform(330, 670), r.uniform(agua + 14, 1000), r.uniform(12, 34)
        L.tinta(np.array([(x - w, y), (x + w, y)]), 2.6, '#cfe0ff', dentro=zv, vivo=0, opaco=.55, punta=(.4, .4))
    # el muelle con faroles
    piso_ = np.array([(300, 1020), (300, 952), (420, 940), (470, 1020)], float)
    L.forma(piso_, 'arena-dura', vol=(-.1, -.4, .9), tinta=3.6, sombra=None, dentro=zv)
    for x, y, h in ((372, 948, 150), (430, 966, 118)):
        L.tinta(np.array([(x, y), (x, y - h)]), 6, '#4a2a3e', dentro=zv, vivo=0, punta=None)
        L.brillo(elipse(x, y - h - 16, 18), 18, '#ffc24a', .95)
        L.pon(L.mancha(curva([(x - 11, y - h - 2), (x - 14, y - h - 18), (x, y - h - 36), (x + 14, y - h - 18), (x + 11, y - h - 2)], n=6)), '#fff0a8', dentro=zv)
        L.tinta(curva([(x - 11, y - h - 2), (x - 14, y - h - 18), (x, y - h - 36), (x + 14, y - h - 18), (x + 11, y - h - 2)], n=6), 3, '#4a2a3e', cerrada=True, dentro=zv, vivo=0)
    # el grueso del arco por dentro, a la izquierda, y la sombra que da sobre el otro lugar
    zi = Zona(L, zv.x0, zv.y0, zv.m * (1 - L.cruce(zv, L.mancha(vano + [30, 10]))))
    L.pinta(zi, plano(zi, (.7, .1, .6)), 'arena-dura', -.10)
    L.tinta(vano + [30, 10], 3.6, '#5e3a18', dentro=zv, vivo=0)
    L.tinta(vano, 4.6, '#5e3a18', vivo=.2, punta=None)
    # azulejitos turquesa que siguen la orilla
    e = densa(vano, cada=2)
    n = normales(e)
    n = n * np.sign(np.sum(n * (e - [cx, 640])))
    largo = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))])
    m = 47
    cortes = [int(np.searchsorted(largo, v)) for v in np.linspace(0, largo[-1] - 1, m + 1)]
    tonos = (['#0c5560', '#14808a', '#2fb7b0', '#6fdccf', '#c0f7ec', '#ffffff'], ['#1c3f7a', '#2c62a8', '#4b8bd0', '#86b9ec', '#cfe6ff', '#ffffff'], ['#a8660a', '#d9921a', '#f7bb34', '#ffd766', '#ffeba6', '#fffae0'])
    for i, (a, b) in enumerate(zip(cortes, cortes[1:])):
        a, b = a + 2, b - 2
        q = np.concatenate([(e + n * 13)[a:b:4], (e + n * 46)[a:b:4][::-1]])
        nombre = 'azulejo-%d' % (2 if i % 6 == 3 else i % 2)
        if nombre not in MATERIAS:
            MATERIAS[nombre] = Materia(tonos[int(nombre[-1])], brillo=.6, fino=26, tinta='#123a4a', escalones=.3, agua=.03)
        zq = L.forma(q, nombre, vol='placa', bisel=4, tinta=3, sombra=(1, 3, 2, .4))
        c = q.mean(0)
        u = n[(a + b) // 2]
        t = np.array([u[1], -u[0]])
        if i % 6 != 3:
            for g in range(4):
                w = np.cos(g * TAU / 4) * u + np.sin(g * TAU / 4) * t
                L.tinta(np.array([c + w * 2, c + w * 10]), 4, '#f2fffb', dentro=zq, vivo=0, punta=(.1, .6), opaco=.9)
    # labrado: una cinta en relieve y tres rosetones de estrella
    for d, w in ((62, 7), (112, 6)):
        q = e + n * d
        dentro_ = L.mancha(np.concatenate([fuera, vano[::-1]]))
        L.tinta(q, w, '#a8713a', dentro=dentro_, vivo=0, punta=None, opaco=.75)
        L.tinta(q + [1.5, 3], w * .5, '#fff3d6', dentro=dentro_, vivo=0, punta=None, opaco=.8)
    i_ = np.linspace(0, len(e) - 1, 31).astype(int)
    for j, i in enumerate(i_):                                                            # cenefa entre las dos cintas
        c = e[i] + n[i] * 87
        if not 96 < c[1] < 990:
            continue
        g = np.degrees(np.arctan2(n[i][1], n[i][0]))
        q = gira(np.array([(14, 0), (0, 10), (-14, 0), (0, -10)], float) + c, g, c)
        L.forma(q, 'arena-dura', vol='placa', bisel=4, tinta=2.4, sombra=(1, 2, 2, .35), dentro=z, sube=.06)
    # granitos que se escapan
    for x0, y0, x1, y1, n_ in ((330, 996, 236, 1096, 26), (672, 990, 780, 1088, 24)):
        for _ in range(n_):
            t = r.uniform(0, 1)
            x, y = x0 + (x1 - x0) * t + r.normal(0, 16), y0 + (y1 - y0) * t**1.6 + r.normal(0, 5)
            w = r.uniform(3, 6.4)
            L.forma(elipse(x, y, w, w * .8), 'sol' if r.random() < .3 else 'arena-dura', tinta=1.6, sombra=None, filo=None)
    for x, y, w in ((846, 420, 6), (870, 350, 4.6), (856, 290, 3.6), (884, 470, 4), (840, 520, 5), (900, 400, 3.4), (872, 560, 3.6)):   # polvito dorado que se lleva el aire
        L.forma(elipse(x, y, w), 'sol', tinta=1.8, sombra=None, filo=None)
    for x, y, q in ((250, 300, 22), (770, 230, 18), (226, 640, 14)):
        L.destello(x, y, q, '#fffbe6')
    return L.encuadra()
