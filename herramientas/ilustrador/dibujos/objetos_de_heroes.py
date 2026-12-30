"""Objetos de la Ciudad de los Héroes para llevar o poner en una mesa: laurel, ánfora, pañoleta, lira, busto, olivo, manto y copa."""
import numpy as np

import materiales  # noqa: F401 (registra telas, bronce, mármol y terracota)
from adornos import corazon, monyo
from flores import Pincel
from lamina import TAU, Lamina, curva, densa, elipse, gira, normales
from naturaleza import Hoja, corteza, de_tabla, hoja
from orfebre import Torno, boca, cordon, estrella, perla, torneado
from plumas import follaje
from tesoros_de_fiesta import _greca

NEGRO = '#2a1830'


def ramo_de_laurel(L, eje, pares, largo, ancho, mat='olivo', bayas='oro', tinta=3.6, mats=None, grueso=11):
    """Rama de laurel: hojas de dos en dos que van a la punta, con sus bayas y una hoja que remata."""
    e = densa(np.asarray(eje, float), cada=3)
    t = np.gradient(e, axis=0)
    L.cinta(e, [grueso, grueso * .45], mat, tinta * .8, (1, 4, 3, .35))
    for i in range(pares):
        u = .04 + .88 * i / max(pares - 1, 1)
        j = int(u * (len(e) - 1))
        g = np.arctan2(t[j, 1], t[j, 0])
        k = (1 - .32 * u) * (.94 + .06 * np.cos(i * 2.1))
        for s in (-1, 1):
            d = g + s * np.radians(36 + 6 * np.sin(i * 1.7))
            v = np.array([np.cos(d), np.sin(d)])
            hoja(L, Hoja(e[j], e[j] + v * largo * k, ancho * k, comba=.08 * s, nervios=5), (mats or (mat,))[(i + (s > 0)) % len(mats or (mat,))], tinta=tinta, sombra=(1, 6, 5, .38))
        if bayas and i % 2 == 0 and i:
            for s in (-1, 1):
                d = g + s * np.radians(82)
                c = e[j] + np.array([np.cos(d), np.sin(d)]) * ancho * .52 * k
                L.tinta(np.array([e[j], c]), grueso * .4, de_tabla(mat, .12), vivo=0)
                perla(L, *c, ancho * .19, bayas, tinta * .8, (1, 4, 3, .4))
    v = t[-1] / np.linalg.norm(t[-1])
    hoja(L, Hoja(e[-1] - v * 6, e[-1] + v * largo * .72, ancho * .72, nervios=5), (mats or (mat,))[0], tinta=tinta, sombra=(1, 5, 4, .35))


def laurel(px=1024):
    """Corona de laurel abierta por arriba y atada con listón azul."""
    L = Lamina(1024, 1024, px, semilla=161)
    c = np.array([512, 486.0])
    for s in (-1, 1):
        g = np.radians(np.linspace(94, 282, 40))
        eje = np.stack([c[0] - s * 330 * np.cos(g), c[1] + 352 * np.sin(g)], 1)
        ramo_de_laurel(L, eje, 11, 158, 66, 'olivo', 'oro', 4.4, ('olivo', 'menta-fresca', 'olivo'))
    monyo(L, (512, 852), 1.95, 'tela-celeste', tinta=5.4)
    perla(L, 512, 852, 15, 'oro', 4)
    for x, y, s in ((196, 250, 30), (846, 300, 24), (512, 700, 20), (300, 640, 16)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def _criatura_que_salta(L, f, z):
    """Silueta de una criatura en pleno salto, como las de la cerámica antigua."""
    P = lambda q: f(np.asarray(q, float))
    partes = [
        curva([(-86, 6), (-58, -32), (-4, -42), (50, -36), (84, -8), (72, 22), (22, 26), (-30, 24), (-72, 34)], True, 9),                 # cuerpo
        curva([(56, -30), (78, -78), (120, -88), (152, -66), (160, -44), (136, -30), (108, -20), (84, 0)], True, 9),                         # cabeza y cuello
        curva([(88, -74), (80, -126), (112, -88)], True, 8, picos=(1,)), curva([(116, -84), (124, -128), (138, -76)], True, 8, picos=(1,)),    # orejas
        curva([(62, 6), (112, 26), (150, 12), (162, 24), (128, 48), (84, 42), (50, 26)], True, 8), curva([(44, 14), (84, 56), (122, 60), (126, 74), (82, 78), (46, 48), (26, 24)], True, 8),
        curva([(-66, 6), (-112, 34), (-150, 72), (-164, 66), (-142, 26), (-104, -12), (-74, -18)], True, 8), curva([(-54, 18), (-84, 60), (-118, 92), (-130, 84), (-108, 46), (-82, 14)], True, 8),
        curva([(-78, -10), (-132, -44), (-140, -100), (-100, -128), (-108, -88), (-96, -52), (-62, -22)], True, 9),                          # cola esponjosa
    ]
    for q in partes:
        L.pon(L.mancha(P(q)), NEGRO, 1, z)
    claro = '#f2b06c'
    L.pon(L.mancha(P(elipse(122, -62, 6, 7))), claro, 1, z)
    for q, w in (([(-60, -14), (-10, -22), (40, -16), (72, -2)], 3.4), ([(-104, -112), (-122, -84), (-108, -52)], 3.4), ([(-52, 8), (-30, 0), (-16, 14)], 3.0), ([(40, -4), (52, 8), (44, 20)], 3.0), ([(140, -46), (152, -48)], 2.6)):
        L.tinta(P(curva(q)), w, claro, dentro=z, vivo=0, punta=(.15, .15))


def anfora(px=1024):
    """Ánfora de dos asas con una criatura que salta junto a su olivo."""
    L = Lamina(1024, 1160, px, semilla=162)
    cx = 512
    T = Torno(cx, curva([(150, 96), (158, 112), (150, 134), (102, 152), (92, 200), (96, 268), (150, 330), (262, 410), (318, 520), (314, 640), (254, 780), (156, 900), (96, 968), (92, 990), (150, 1016), (166, 1040), (166, 1062)], n=9, picos=(3, 13)), .15)
    for s in (-1, 1):
        eje = curva([(cx + s * 96, 176), (cx + s * 190, 148), (cx + s * 268, 206), (cx + s * 292, 310), (cx + s * 262, 424)], n=16)
        z = L.cinta(eje, [44, 40, 42, 50], 'terracota', 6, (0, 10, 9, .4), filo=(6, .16, .14))
        L.tinta(eje, 9, NEGRO, dentro=z, opaco=.85, vivo=0, punta=(.06, .06))
    z = torneado(L, T, 'terracota', 6.5, (0, 16, 14, .45), filo=(9, .14, .16))

    def franja(y0, y1, color, opaco=1.0):
        a, b = T.aro(T.en(y0)), T.aro(T.en(y1))
        L.pon(L.mancha(np.concatenate([a, b[::-1]])), color, opaco, z)

    franja(100, 134, '#c2362e', .92)
    franja(196, 206, NEGRO)
    franja(262, 270, NEGRO)
    for g in np.linspace(-78, 78, 9):                                                     # lengüetas del cuello
        q = [T.punto(T.en(y), g + d) for y, d in ((214, -7), (240, -7), (254, 0), (240, 7), (214, 7))]
        L.pon(L.mancha(np.array(q)), NEGRO, 1, z)
    franja(352, 362, '#c2362e')
    franja(424, 432, NEGRO)
    _greca(L, T, z, 370, 48, 8, NEGRO, '#8a4a30')
    franja(690, 699, NEGRO)
    franja(708, 724, '#c2362e')
    franja(732, 740, NEGRO)
    for g in np.linspace(-84, 84, 13):                                                    # rayos que suben del pie
        q = [T.punto(T.en(y), g + d) for y, d in ((934, -6), (752, 0), (934, 6))]
        L.pon(L.mancha(np.array(q)), NEGRO, 1, z)
    franja(944, 956, NEGRO)
    franja(1038, 1060, '#c2362e', .92)
    # escena: suelo, olivo y criatura
    f = lambda q: (lambda p: np.stack([cx + 312 * np.sin(np.clip(p[:, 0] / 318, -1.5, 1.5)), 572 + p[:, 1] * 1.12 + 40 * (np.cos(np.clip(p[:, 0] / 318, -1.5, 1.5)) - .5)], 1))(np.asarray(q, float))
    _criatura_que_salta(L, lambda q: f(np.asarray(q) * 1.04 + [-54, 10]), z)
    tronco = [(196, 92), (190, 40), (206, 0), (196, -36)]
    L.tinta(f(curva(tronco)), 15, NEGRO, dentro=z, vivo=0, punta=(.05, .3))
    for q in ([(200, 10), (166, -22), (150, -54)], [(202, 0), (236, -30), (250, -62)], [(198, -30), (186, -70), (196, -100)]):
        L.tinta(f(curva(q)), 7, NEGRO, dentro=z, vivo=0, punta=(.1, .4))
    for x, y, g in ((150, -56, -110), (136, -36, -160), (164, -74, -70), (250, -64, -60), (264, -40, -10), (232, -76, -110), (196, -104, -90), (176, -92, -140), (216, -92, -40), (182, -44, -120), (222, -48, -50)):
        L.pon(L.mancha(f(gira(curva([(0, 0), (12, -8), (34, 0), (12, 8)], True, 6) + [x, y], g, (x, y)))), '#3f8a68', 1, z)
        L.tinta(f(gira(np.array([(2, 0), (30, 0)]) + [x, y], g, (x, y))), 2, NEGRO, dentro=z, vivo=0)
    for x in np.linspace(-240, 240, 15):
        L.tinta(f([(x, 100), (x + 8, 88), (x + 14, 100)]), 4, NEGRO, dentro=z, vivo=0)
    L.tinta(curva([(cx - 250, 440), (cx - 282, 540), (cx - 270, 660)]), 26, '#ffffff', dentro=z, opaco=.45, vivo=0, punta=(.25, .35))
    boca(L, cx, 100, 154, 30, .15, 'terracota', 'raiz', 5)
    return L.encuadra()


def panoleta(px=1024):
    """Pañoleta azul de rayas con nudo marinero y su estrella de mar."""
    L = Lamina(1024, 1024, px, semilla=163)
    cx = 512
    atras = np.stack([cx + 262 * np.cos(np.radians(np.linspace(180, 360, 50))), 300 + 108 * np.sin(np.radians(np.linspace(180, 360, 50)))], 1)
    za = L.cinta(atras, [74, 66, 74], 'tela-marina', 6, (0, 8, 7, .35), sube=-.14)
    L.tinta(atras + [0, 10], 9, '#e8eefc', dentro=za, opaco=.8, vivo=0, punta=None)
    # paño de atrás que cae en pico
    pano = curva([(256, 330), (512, 396), (768, 330), (800, 420), (690, 640), (570, 830), (512, 906), (454, 830), (334, 640), (224, 420)], True, 13, picos=(0, 2, 6))
    z = L.forma(pano, 'tela-marina', tinta=6.5, sombra=(0, 16, 14, .4), filo=(9, .14, .14))
    for d, w in ((.88, 18), (.74, 10)):                                                   # rayas que siguen la orilla
        L.tinta(np.array([512, 440.0]) + (pano[39:118] - [512, 440]) * d, w, '#fff8ef', dentro=z, vivo=0, opaco=.96, punta=None)
    for q, w in (([(420, 470), (440, 610), (480, 760)], 12), ([(604, 470), (590, 600), (552, 740)], 12), ([(512, 520), (514, 660), (512, 800)], 9)):
        L.tinta(curva(q), w, '#0e1f48', dentro=z, opaco=.32, vivo=0, punta=(.5, .3))
        L.tinta(curva(q) + [w * 1.1, 0], w * .7, '#ffffff', dentro=z, opaco=.22, vivo=0, punta=(.5, .3))
    # rollo que rodea el cuello por delante
    for s in (-1, 1):
        eje = curva([(cx + s * 236, 246), (cx + s * 262, 312), (cx + s * 236, 390), (cx + s * 160, 456), (cx + s * 40, 500)], n=16)
        zr = L.cinta(eje, [58, 74, 86, 80, 56], 'tela-marina', 0, None, filo=(8, .16, .14))
        n = normales(zr.eje)
        for t in np.linspace(.10, .92, 6):                                                # rayas enrolladas
            i = int(t * (len(zr.eje) - 1))
            j = min(i + 12, len(zr.eje) - 1)
            L.tinta(np.array([zr.eje[i] - n[i] * zr.w[i], (zr.eje[i] + zr.eje[j]) / 2 + [0, 3], zr.eje[j] + n[j] * zr.w[j]]), 13, '#fff8ef', dentro=zr, vivo=0, opaco=.95, punta=None)
        L.tinta(zr.eje - n * zr.w[:, None] * .45 * np.sign(n[:, 1:2]), 9, '#ffffff', dentro=zr, opaco=.35, vivo=0, punta=(.2, .3))
        for d in (-1, 1):                                                                 # sin raya donde el rollo se va hacia atrás
            L.tinta((zr.eje + d * n * zr.w[:, None])[12 if d * s * n[20, 0] > 0 else 22:], 6.5, '#0e1f48', vivo=.4, punta=(.12, .02))
    # puntas del nudo
    for s in (-1, 1):
        q = curva([(cx + s * 6, 520), (cx + s * 70, 560), (cx + s * 150, 660), (cx + s * 176, 742), (cx + s * 96, 716), (cx + s * 30, 620)], True, 11, picos=(3,))
        zp = L.forma(q, 'tela-roja', tinta=5.5, sombra=(0, 10, 9, .45), filo=(6, .14, .14))
        L.tinta(curva([(cx + s * 20, 548), (cx + s * 74, 616), (cx + s * 130, 702)]), 7, de_tabla('tela-roja', .08), dentro=zp, opaco=.55, vivo=0, punta=(.1, .5))
        L.tinta(curva([(cx + s * 40, 548), (cx + s * 96, 610), (cx + s * 146, 690)]), 6, '#ffd2c4', dentro=zp, opaco=.7, vivo=0, punta=(.2, .5))
    # nudo cuadrado: dos lazadas que se cruzan
    for s in (1, -1):
        eje = curva([(cx + s * 78, 470), (cx + s * 20, 462), (cx - s * 40, 500), (cx - s * 30, 556), (cx + s * 40, 566), (cx + s * 70, 532)], n=14)
        L.cinta(eje, [38, 46, 46, 38], 'tela-roja', 5.5, (0, 7, 6, .45), filo=(6, .16, .14))
    L.forma(curva([(cx - 44, 494), (cx, 480), (cx + 44, 494), (cx + 40, 546), (cx, 558), (cx - 40, 546)], True, 10), 'tela-roja', tinta=5.5, sombra=(0, 8, 7, .45), filo=(7, .16, .14))
    L.tinta(curva([(cx - 26, 502), (cx, 494), (cx + 26, 502)]), 7, '#ffd2c4', opaco=.8, vivo=0, punta=(.2, .2))
    # estrella de mar
    L.cinta(np.array([(cx, 552), (cx - 2, 584), (cx, 612)], float), [9, 9], 'oro', 3, (0, 4, 3, .35))
    c = np.array([cx, 690.0])
    pts = []
    for i in range(10):
        a = np.radians(-90 + 36 * i)
        pts.append(c + np.array([np.cos(a), np.sin(a)]) * (92 if i % 2 == 0 else 42))
    ze = L.forma(curva(pts, True, 8), 'zanahoria', tinta=5.5, sombra=(0, 10, 9, .45), filo=(7, .18, .14))
    for i in range(5):
        a = np.radians(-90 + 72 * i)
        u = np.array([np.cos(a), np.sin(a)])
        for t in np.linspace(.12, .80, 6):
            L.pon(L.mancha(elipse(*(c + u * 92 * t), 5.4 - 2.6 * t, 5.4 - 2.6 * t)), '#fff0cc', .95, ze)
    perla(L, cx, 606, 11, 'oro', 3.4)
    return L.encuadra()


def _mariposa(L, x, y, k, giro=0, mat='pluma-rosa'):
    f = lambda p: gira(np.asarray(p, float) * k + [x, y], giro, (x, y))
    for s in (-1, 1):
        for q in (curva([(0, 6), (s * 26, 20), (s * 60, 52), (s * 46, 78), (s * 16, 58)], True, 9), curva([(0, 0), (s * 22, -54), (s * 78, -74), (s * 96, -34), (s * 66, 10), (s * 20, 14)], True, 9)):
            z = L.forma(f(q), mat, tinta=4.4 * k**.5, sombra=(1, 6, 5, .35), filo=(5, .16, .14))
            c = q.mean(0)
            L.tinta(f(c + (q - c) * .62), 3 * k, '#ffffff', cerrada=True, dentro=z, opaco=.75, vivo=0)
        L.tinta(f(curva([(s * 2, -20), (s * 14, -46), (s * 28, -56)])), 3.4 * k, NEGRO, vivo=0, punta=(.02, .1))
        L.pon(L.mancha(f(elipse(s * 29, -57, 4.4, 4.4))), NEGRO)
    L.forma(f(curva([(0, -28), (9, -16), (8, 22), (0, 48), (-8, 22), (-9, -16)], True, 8)), 'reves', tinta=3 * k**.5, sombra=None)


def lira(px=1024):
    """Lira de cuernos dorados con siete cuerdas y una mariposa."""
    L = Lamina(1024, 1160, px, semilla=164)
    cx = 512
    # cuerdas, detrás del puente
    for i, t in enumerate(np.linspace(-1, 1, 7)):
        a, b = np.array([cx + 112 * t, 262]), np.array([cx + 62 * t, 900])
        L.tinta(np.array([a, b]) + [4, 6], 5, '#5c2c10', opaco=.30, vivo=0, punta=None)
        L.tinta(np.array([a, b]), 6.5, '#8a5a14', vivo=0, punta=None)
        L.tinta(np.array([a, b]) + [-1, 0], 3.6, '#fff8e6', vivo=0, punta=None)
    # caja de resonancia
    caja_ = curva([(cx - 214, 762), (cx - 120, 742), (cx, 752), (cx + 120, 742), (cx + 214, 762), (cx + 236, 860), (cx + 176, 980), (cx + 70, 1040), (cx, 1050), (cx - 70, 1040), (cx - 176, 980), (cx - 236, 860)], True, 13)
    L.forma(caja_, 'cuero', tinta=7, sombra=(0, 16, 14, .45), filo=(11, .16, .16))
    q = np.array([cx, 890]) + (caja_ - [cx, 890]) * [.86, .84]
    L.cinta(np.concatenate([q, q[:1]]), [13, 13], 'oro', 3.6, (0, 4, 3, .4))
    hueco = elipse(cx, 878, 62, 62)
    L.forma(hueco, 'raiz', vol=(0, .5, .85), tinta=4, sombra=None, sube=-.25)
    cordon(L, elipse(cx, 878, 69, 69), 15, 'oro', 2.6)
    for g in range(0, 360, 60):                                                           # flor calada del hueco
        L.cinta(np.array([(cx, 878), (cx + 60 * np.cos(np.radians(g)), 878 + 60 * np.sin(np.radians(g)))]), [8, 8], 'oro', 2.6, None)
    perla(L, cx, 878, 15, 'oro-claro', 3.4)
    for s in (-1, 1):
        ramo_de_laurel(L, curva([(cx + s * 24, 1004), (cx + s * 120, 966), (cx + s * 178, 880), (cx + s * 176, 806)]), 5, 58, 25, 'oro-vivo', None, 2.8, None, 7)
    for i, t in enumerate(np.linspace(-1, 1, 7)):                                         # cuerdas sobre la caja
        L.tinta(np.array([(cx + 112 * t - 50 * t * (742 - 262) / 638, 742), (cx + 62 * t, 962)]), 6, '#8a5a14', vivo=0, punta=None)
        L.tinta(np.array([(cx + 112 * t - 50 * t * (742 - 262) / 638 - 1, 742), (cx + 62 * t - 1, 962)]), 3.4, '#fff8e6', vivo=0, punta=None)
    L.forma(curva([(cx - 96, 948), (cx + 96, 948), (cx + 88, 984), (cx, 992), (cx - 88, 984)], True, 9, picos=(0, 1)), 'oro', tinta=4.6, sombra=(0, 8, 7, .45), filo=(6, .16, .14))
    # cuernos
    for s in (-1, 1):
        eje = curva([(cx + s * 176, 800), (cx + s * 262, 700), (cx + s * 300, 560), (cx + s * 262, 420), (cx + s * 186, 300), (cx + s * 174, 190), (cx + s * 236, 112), (cx + s * 318, 130), (cx + s * 330, 196), (cx + s * 284, 214)], n=16)
        zc = L.cinta(eje, [84, 78, 66, 52, 46, 42, 36, 28, 18], 'oro', 7, (0, 14, 12, .45), filo=(9, .18, .16))
        n = normales(zc.eje)
        for u in np.linspace(.08, .50, 9):                                                # anillos del cuerno
            i = int(u * (len(zc.eje) - 1))
            a, b = zc.eje[i] - n[i] * zc.w[i], zc.eje[i] + n[i] * zc.w[i]
            arco_ = curva([a, (a + b) / 2 + [0, 9], b])
            L.tinta(arco_, 5, '#8a5206', dentro=zc, vivo=0, opaco=.8, punta=None)
            L.tinta(arco_ + [0, 6], 4, '#fff6cc', dentro=zc, vivo=0, opaco=.7, punta=None)
        perla(L, cx + s * 284, 212, 17, 'corazon', 4)
        L.forma(curva([(cx + s * 128, 776), (cx + s * 228, 760), (cx + s * 236, 812), (cx + s * 150, 834)], True, 9), 'bronce', tinta=5, sombra=(0, 8, 7, .4), filo=(6, .16, .14))
        perla(L, cx + s * 186, 796, 13, 'oro-claro', 3.4)
    # travesaño con clavijas
    L.cinta(curva([(cx - 226, 268), (cx, 250), (cx + 226, 268)], n=14), [38, 42, 38], 'cuero', 6, (0, 12, 10, .45), filo=(6, .16, .14))
    for s in (-1, 1):
        L.forma(elipse(cx + s * 232, 268, 27, 32), 'oro', tinta=5, sombra=(0, 7, 6, .4))
    for t in np.linspace(-1, 1, 7):
        x, y = cx + 112 * t, 252 + 12 * t * t
        L.cinta(np.array([(x, y - 34), (x, y + 12)]), [15, 17], 'oro', 3.6, (0, 5, 4, .4))
        perla(L, x, y - 36, 12, 'oro-claro', 3.2)
    _mariposa(L, cx + 196, 420, 1.16, 18)
    for x, y, s in ((250, 60, 26), (820, 640, 22), (180, 560, 20)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def busto(px=1024):
    """Busto de mármol de una criatura con laurel de oro, sobre su pedestal con placa."""
    L = Lamina(1024, 1240, px, semilla=165)
    cx = 512
    T = Torno(cx, [(176, 880), (190, 896), (176, 918), (130, 936), (120, 976), (132, 1016), (196, 1040), (214, 1060), (214, 1084), (240, 1100), (240, 1150)], .16)
    torneado(L, T, 'marmol', 6, (0, 14, 12, .4), aros=[T.en(y) for y in (918, 1040, 1084)])
    m = dict(tinta=6.5, sombra=(0, 12, 10, .35), filo=(10, .16, .14))
    # orejas por detrás de la cabeza
    for s in (-1, 1):
        o = curva([(cx + s * 120, 300), (cx + s * 150, 170), (cx + s * 236, 70), (cx + s * 300, 60), (cx + s * 306, 180), (cx + s * 262, 330)], True, 12, picos=())
        z = L.forma(o, 'marmol', **m)
        d = np.array([cx + s * 232, 206]) + (o - [cx + s * 232, 206]) * [.56, .62]
        L.forma(d, 'marmol', tinta=4, sombra=None, sube=-.20, dentro=z)
    # pecho con manto de pliegues
    pecho = curva([(cx - 150, 640), (cx - 236, 720), (cx - 268, 820), (cx - 214, 888), (cx, 912), (cx + 214, 888), (cx + 268, 820), (cx + 236, 720), (cx + 150, 640)], True, 13)
    zp = L.forma(pecho, 'marmol', **m)
    for q, w in (([(cx - 190, 690), (cx - 60, 800), (cx + 120, 850), (cx + 236, 846)], 17), ([(cx - 220, 742), (cx - 90, 846), (cx + 60, 888)], 15), ([(cx - 150, 652), (cx + 10, 762), (cx + 170, 800), (cx + 252, 794)], 15)):
        L.tinta(curva(q), w, de_tabla('marmol', .22), dentro=zp, opaco=.75, vivo=0, punta=(.12, .25))
        L.tinta(curva(q) + [0, -w * .8], w * .7, '#ffffff', dentro=zp, opaco=.9, vivo=0, punta=(.15, .25))
    L.forma(elipse(cx - 176, 690, 36, 36), 'oro', tinta=5, sombra=(0, 6, 5, .4))
    estrella(L, cx - 176, 690, 20, 'oro-claro', 3, sombra=None)
    # cabeza con cachetes de pelo
    cab = curva([(cx, 150), (cx + 130, 172), (cx + 240, 270), (cx + 282, 400), (cx + 330, 476), (cx + 262, 494), (cx + 280, 552), (cx + 206, 556), (cx + 150, 628), (cx, 664), (cx - 150, 628), (cx - 206, 556), (cx - 280, 552), (cx - 262, 494), (cx - 330, 476), (cx - 282, 400), (cx - 240, 270), (cx - 130, 172)], True, 11, picos=(4, 6, 12, 14))
    zc = L.forma(cab, 'marmol', **m)
    r = np.random.default_rng(4)
    for x, y, g in ((cx - 210, 330, 60), (cx + 170, 250, 110), (cx + 120, 600, 20), (cx - 120, 220, 140), (cx + 236, 440, 80)):      # vetas del mármol
        q = np.cumsum(np.concatenate([[(x, y)], [np.array([np.cos(a), np.sin(a)]) * 22 for a in np.radians(g) + r.normal(0, .5, 7)]]), axis=0)
        L.tinta(curva(q), 3.6, '#a79cc4', dentro=zc, opaco=.6, vivo=0, punta=(.4, .6))
    # cara tallada
    L.forma(elipse(cx, 520, 104, 78), 'marmol', tinta=4, sombra=None, sube=.05, dentro=zc)
    for s in (-1, 1):
        e = np.array([cx + s * 126, 424.0])
        L.forma(elipse(*e, 56, 66), 'marmol', tinta=5, sombra=None, sube=-.10, dentro=zc)
        L.forma(elipse(*(e + [0, 6]), 40, 50), 'marmol', vol=(0, .5, .85), tinta=3.4, sombra=None, sube=-.38, dentro=zc)
        L.pon(L.mancha(elipse(e[0] - 14, e[1] - 18, 15, 18)), '#ffffff')
        L.pon(L.mancha(elipse(e[0] + 15, e[1] + 26, 8, 9)), '#ffffff', .9)
        L.tinta(curva([e + [s * -60, -76], e + [0, -98], e + [s * 58, -72]]), 11, de_tabla('marmol', .10), dentro=zc, vivo=0, opaco=.9, punta=(.25, .3))
        for d in (-1, 0, 1):
            L.tinta(np.array([(cx + s * 78, 528 + d * 22), (cx + s * 178, 520 + d * 34)]), 4.4, de_tabla('marmol', .14), vivo=0, opaco=.7, punta=(.05, .5))
    L.forma(curva([(cx - 34, 478), (cx, 468), (cx + 34, 478), (cx + 12, 512), (cx, 518), (cx - 12, 512)], True, 9), 'marmol', tinta=4.6, sombra=(0, 4, 3, .3), sube=-.18)
    L.tinta(curva([(cx, 518), (cx - 4, 540), (cx - 34, 556), (cx - 58, 542)]), 7, de_tabla('marmol', .06), vivo=0, punta=(.05, .2))
    L.tinta(curva([(cx, 518), (cx + 4, 540), (cx + 34, 556), (cx + 58, 542)]), 7, de_tabla('marmol', .06), vivo=0, punta=(.05, .2))
    for q in ([(cx - 30, 160), (cx - 50, 214), (cx - 20, 250)], [(cx + 6, 154), (cx - 6, 220), (cx + 16, 270)], [(cx + 40, 160), (cx + 40, 214), (cx + 56, 246)]):
        L.tinta(curva(q), 8, de_tabla('marmol', .14), dentro=zc, vivo=0, opaco=.7, punta=(.1, .5))
    # laurel dorado
    for s in (-1, 1):
        ramo_de_laurel(L, curva([(cx + s * 262, 396), (cx + s * 238, 300), (cx + s * 160, 216), (cx + s * 48, 184)], n=14), 7, 92, 38, 'oro-vivo', 'corazon', 4, None, 10)
    estrella(L, cx, 184, 40, 'oro-claro', 5, sombra=(0, 6, 5, .4))
    # placa
    pl = curva([(cx - 118, 1086), (cx + 118, 1086), (cx + 118, 1140), (cx, 1150), (cx - 118, 1140)], True, 8, picos=(0, 1, 2, 4))
    L.forma(pl, 'plata', tinta=4.6, sombra=(0, 6, 5, .4), filo=(5, .16, .14))
    L.forma(corazon(cx, 1114, 17), 'corazon', tinta=3, sombra=None)
    for s in (-1, 1):
        L.tinta(np.array([(cx + s * 36, 1108), (cx + s * 98, 1106)]), 5, '#5d6278', vivo=0, punta=(.05, .1))
        L.tinta(np.array([(cx + s * 36, 1124), (cx + s * 80, 1122)]), 4, '#5d6278', vivo=0, punta=(.05, .1))
    return L.encuadra()


def olivo(px=1024):
    """Olivo bonsái de tronco retorcido en maceta de barro con greca."""
    L = Lamina(1024, 1120, px, semilla=166)
    cx = 512
    T = Torno(cx, [(250, 820), (262, 836), (252, 862), (232, 872), (224, 930), (196, 1010), (170, 1040), (170, 1062)], .17)
    tonos = ['#2f5a24', '#467a30', '#62983e', '#86b852', '#aed672', '#d6f0a0']
    # masas de sombra del follaje, por detrás del tronco
    nubes = ((300, 330, 170, 104), (520, 196, 196, 122), (742, 330, 168, 108), (420, 440, 128, 74), (650, 470, 120, 66))
    for x, y, a, b in nubes[:3]:
        L.pon(L.mancha(elipse(x, y + 20, a * .86, b * .80)), '#274c20')
    follaje(L, [(x, y + 16, a, b) for x, y, a, b in nubes[:3]], tonos[:3], 230, 50, 19, 3, 2.4)
    # maceta con su tierra
    r = np.random.default_rng(12)
    z = torneado(L, T, 'terracota', 6.5, (0, 14, 12, .45), filo=(9, .14, .16), aros=[T.en(870)])
    _greca(L, T, z, 896, 62, 7, NEGRO, '#8a4a30')
    for y in (884, 972):
        L.tinta(T.aro(T.en(y)), 8, '#c2362e', dentro=z, vivo=0, punta=None)
    L.tinta(curva([(cx - 212, 900), (cx - 196, 970), (cx - 176, 1020)]), 15, '#ffffff', dentro=z, opaco=.45, vivo=0, punta=(.25, .35))
    boca(L, cx, 822, 252, 30, .17, 'terracota', 'raiz', 5)
    tierra = L.mancha(elipse(cx, 832, 214, 32))
    L.pon(tierra, '#4e2c18')
    P = Pincel(L, 280, 780, 470, 100)
    for i in range(170):
        a, q = r.uniform(0, TAU), np.sqrt(r.uniform(0, 1))
        x, y, s = cx + 208 * q * np.cos(a), 832 + 30 * q * np.sin(a), r.uniform(5, 12)
        P.forma(elipse(x, y, s, s * .55, n=10), ('#6a9a48', '#4f7c34', '#7c4c28', '#93bf62')[i % 4], 1.6, '#2c1a0c')
    P.pon()
    # tronco que se retuerce
    ramas = (([(500, 560), (430, 470), (330, 430), (290, 370)], [58, 44, 30, 20], 5), ([(540, 540), (610, 450), (700, 420), (752, 372)], [56, 42, 28, 18], 7), ([(520, 560), (540, 440), (500, 330), (522, 250)], [62, 46, 32, 20], 9))
    for q, w, s in ramas:
        corteza(L, curva(q, n=14), w, 'raiz', 5, (0, 9, 8, .4), vetas=4, semilla=s)
    raices = (([(500, 772), (440, 806), (352, 832)], 3), ([(530, 772), (600, 806), (690, 828)], 4), ([(508, 780), (490, 820), (446, 856)], 5), ([(526, 780), (556, 822), (610, 852)], 8))
    for q, s in raices:                                                                   # raíces que se agarran de la tierra
        corteza(L, curva(q, n=12), [66, 38, 12], 'raiz', 5, (0, 7, 6, .4), vetas=3, semilla=s)
    corteza(L, curva([(514, 826), (482, 744), (548, 652), (500, 566), (524, 500)], n=16), [124, 108, 96, 84, 70], 'raiz', 6.5, None, vetas=8, nudos=2, semilla=2)
    for q, s in raices[2:]:
        corteza(L, curva(q, n=12), [58, 34, 12], 'raiz', 4.6, None, vetas=3, semilla=s)
    # follaje de enfrente y aceitunas
    follaje(L, [(300, 316, 158, 88), (520, 176, 182, 104), (742, 316, 156, 92), (418, 436, 112, 60), (654, 464, 104, 54)], tonos, 520, 50, 19, 6, 2.4)
    for x, y in ((226, 372), (322, 392), (386, 300), (410, 470), (470, 248), (566, 262), (612, 150), (440, 130), (684, 390), (790, 384), (836, 300), (704, 254), (640, 494), (540, 96), (262, 268)):
        L.tinta(np.array([(x, y - 22), (x, y)]), 4, '#3a5a24', vivo=0)
        z = L.forma(elipse(x, y + 8, 14, 18, r.uniform(-20, 20)), 'reves', tinta=3.4, sombra=(1, 5, 4, .4))
        L.pon(L.mancha(elipse(x - 5, y, 4, 5)), '#ffffff', .85, z)
    for x, y, g in ((300, 1040, 30), (742, 1050, -20)):                                   # hojitas que ya cayeron
        hoja(L, Hoja((x, y), (x + 54 * np.cos(np.radians(g)), y + 54 * np.sin(np.radians(g))), 21, nervios=4), 'olivo', tinta=3, sombra=(0, 4, 3, .35))
    return L.encuadra()


def manto(px=1024):
    """Manto azul de olas bordadas con broche de ancla."""
    L = Lamina(1100, 1160, px, semilla=167)
    cx = 550
    # forro que se asoma por dentro
    L.forma(curva([(410, 150), (550, 190), (690, 150), (770, 420), (800, 760), (690, 1000), (550, 1030), (410, 1000), (300, 760), (330, 420)], True, 13), 'tela-celeste', tinta=6, sombra=(0, 12, 10, .3), sube=-.18)
    for x in (420, 500, 590, 670):
        L.tinta(curva([(cx + (x - cx) * .7, 260), (x, 560), (cx + (x - cx) * 1.2, 980)]), 14, '#1f4f78', opaco=.30, vivo=0, punta=(.4, .2))
    for s in (-1, 1):
        X = lambda p, s=s: np.array([(cx + s * a, b) for a, b in p], float)
        borde = curva(X([(22, 168), (80, 132), (168, 142), (262, 236), (330, 420), (386, 660), (438, 960), (380, 1050), (300, 1026), (228, 1070), (150, 1040), (104, 1062), (84, 880), (110, 640), (76, 400)]), True, 12, picos=(6, 11))
        z = L.forma(borde, 'tela-marina', tinta=7, sombra=(0, 16, 14, .45), filo=(10, .16, .16))
        for q, w in (([(110, 250), (190, 520), (232, 860), (240, 1030)], 15), ([(170, 230), (274, 520), (330, 820), (356, 1000)], 14), ([(60, 260), (120, 480), (152, 760), (146, 1010)], 13)):
            c = curva(X(q))
            L.tinta(c, w, '#0b1c46', dentro=z, opaco=.42, vivo=0, punta=(.5, .1))
            L.tinta(c + [-s * w, 0], w * .8, '#8fb8ee', dentro=z, opaco=.38, vivo=0, punta=(.5, .15))
        # tres hileras de olas bordadas, cada una con su cresta que se enrolla
        orilla_ = curva(X([(92, 900), (160, 936), (240, 950), (330, 930), (420, 880)]))
        for sube_, k, color in ((0, 1.0, '#fff8ef'), (112, .84, '#bfe6ff'), (206, .68, '#fff8ef')):
            e = densa(orilla_, cada=2)
            largo = np.r_[0, np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))]
            n = max(round(largo[-1] / (84 * k)), 1)
            for i in range(n):
                t = (i + .5) / n * largo[-1]
                p = np.array([np.interp(t, largo, e[:, 0]), np.interp(t, largo, e[:, 1])]) - [s * sube_ * .16, sube_ * 1.05]
                ola = curva(np.array([(-46, 26), (-26, 4), (-6, -26), (24, -30), (36, -6), (20, 10), (6, -2), (14, -12)]) * k * [s, 1] + p, n=9)
                L.tinta(ola, 11 * k, '#0e1f48', dentro=z, opaco=.5, vivo=0, punta=(.05, .2))
                L.tinta(ola + [0, -2], 8 * k, color, dentro=z, vivo=0, punta=(.05, .2))
                L.pon(L.mancha(elipse(p[0] - s * 40 * k, p[1] - 16 * k, 4.6 * k, 4.6 * k)), color, 1, z)
        dobla = curva(X([(104, 1056), (84, 880), (110, 640), (76, 400), (22, 174)]))      # orilla con galón de oro
        L.cinta(dobla + [s * 9, 0], [17, 17], 'oro', 3.6, (0, 5, 4, .35))
        bajo = borde[(borde[:, 1] > 955)]
        bajo = bajo[np.argsort(bajo[:, 0])]
        L.cinta(bajo[4:-4] - [0, 10], [15, 15], 'oro', 3.4, (0, 4, 3, .3))
    # cuello y broche
    for s in (-1, 1):
        q = curva([(cx + s * 4, 214), (cx + s * 36, 150), (cx + s * 112, 118), (cx + s * 214, 150), (cx + s * 262, 236), (cx + s * 214, 306), (cx + s * 96, 296)], True, 12)
        zc = L.forma(q, 'tela-celeste', tinta=6, sombra=(0, 12, 10, .45), filo=(8, .16, .14))
        L.tinta(np.array([cx + s * 134, 212]) + (q - [cx + s * 134, 212]) * .78, 5, '#fff8ef', cerrada=True, dentro=zc, vivo=0, opaco=.95)
    cordon(L, curva([(cx - 100, 226), (cx - 40, 262), (cx, 268), (cx + 40, 262), (cx + 100, 226)]), 15, 'oro', 2.8, cerrado=False)
    L.forma(elipse(cx, 262, 74, 74), 'oro', tinta=6, sombra=(0, 12, 10, .45), filo=(8, .18, .16))
    L.forma(elipse(cx, 262, 57, 57), 'tela-marina', tinta=4, sombra=None, sube=-.05)
    L.cinta(np.array([(cx, 228), (cx, 302)], float), [12, 12], 'oro-claro', 3, None)       # ancla
    L.cinta(np.array([(cx - 20, 244), (cx + 20, 244)], float), [10, 10], 'oro-claro', 3, None)
    L.cinta(curva([(cx - 36, 272), (cx - 24, 298), (cx, 306), (cx + 24, 298), (cx + 36, 272)], n=8), [8, 13, 8], 'oro-claro', 3, None)
    L.tinta(elipse(cx, 221, 9, 9), 6, '#fff0b0', cerrada=True, vivo=0)
    return L.encuadra()


def copa(px=1024):
    """Copa del Salón de la Fama: dos asas grandes, laurel y estrella al frente."""
    L = Lamina(1100, 1200, px, semilla=168)
    cx = 550
    for s in (-1, 1):
        eje = curva([(cx + s * 232, 236), (cx + s * 360, 176), (cx + s * 462, 246), (cx + s * 456, 392), (cx + s * 352, 506), (cx + s * 210, 560), (cx + s * 150, 540)], n=16)
        L.cinta(eje, [38, 46, 50, 46, 38, 30], 'oro-vivo', 7, (0, 12, 10, .45), filo=(8, .18, .16))
        perla(L, cx + s * 356, 180, 20, 'corazon', 5)
    T = Torno(cx, curva([(262, 170), (276, 184), (262, 204), (258, 300), (236, 430), (170, 552), (84, 626), (58, 660), (76, 682), (50, 706), (44, 770), (64, 830), (120, 862), (136, 884), (136, 900)], n=9, picos=(2,)), .17)
    z = torneado(L, T, 'oro-vivo', 7, (0, 16, 14, .45), filo=(11, .18, .16), aros=[T.en(y) for y in (206, 660, 684, 862)])
    L.tinta(curva([(cx - 220, 240), (cx - 212, 360), (cx - 168, 480)]), 30, '#ffffff', dentro=z, opaco=.75, vivo=0, punta=(.2, .4))
    L.tinta(curva([(cx - 172, 236), (cx - 166, 340)]), 11, '#ffffff', dentro=z, opaco=.7, vivo=0, punta=(.2, .4))
    for i, g in enumerate(np.linspace(-64, 64, 7)):                                       # gajos de abajo de la copa
        q = T.punto(np.linspace(T.en(500), T.en(622), 16), np.full(16, g))
        L.tinta(q, 7, '#8a5206', dentro=z, opaco=.65, vivo=0, punta=(.4, .1))
        L.tinta(q + [7, 0], 5, '#fff6cc', dentro=z, opaco=.7, vivo=0, punta=(.4, .1))
    boca(L, cx, 176, 268, 26, .17, 'oro-vivo', 'oro', 5.5)
    # pedestal
    P = Torno(cx, [(150, 892), (166, 906), (166, 926), (190, 944), (204, 1100), (226, 1114), (226, 1150)], .17)
    zp = torneado(L, P, 'marmol', 6.5, (0, 14, 12, .4), aros=[P.en(y) for y in (926, 946, 1100)])
    r = np.random.default_rng(3)
    for x, y in ((420, 980), (650, 1010), (470, 1060)):
        q = np.cumsum(np.concatenate([[(x, y)], r.normal((14, 8), 9, (6, 2))]), axis=0)
        L.tinta(curva(q), 3.4, '#a79cc4', dentro=zp, opaco=.6, vivo=0, punta=(.4, .6))
    L.forma(curva([(cx - 104, 976), (cx, 990), (cx + 104, 976), (cx + 106, 1056), (cx, 1072), (cx - 106, 1056)], True, 9, picos=(0, 2, 3, 5)), 'oro-vivo', tinta=5, sombra=(0, 7, 6, .4), filo=(6, .16, .14))
    for d, w in ((-14, 64), (12, 46)):
        L.tinta(curva([(cx - w, 1022 + d), (cx, 1030 + d), (cx + w, 1022 + d)]), 7, '#8a5206', vivo=0, punta=(.05, .05))
    # laurel y estrella
    for s in (-1, 1):
        ramo_de_laurel(L, curva([(cx + s * 14, 520), (cx + s * 110, 486), (cx + s * 160, 400), (cx + s * 150, 300), (cx + s * 112, 252)], n=14), 7, 84, 36, 'olivo', 'corazon', 3.8, ('olivo', 'menta-fresca'), 9)
    estrella(L, cx, 384, 96, 'pluma-blanca', 6.5, sombra=(0, 10, 9, .45))
    monyo(L, (cx, 528), .72, 'tela-roja', tinta=4.2)
    for x, y, s in ((180, 150, 34), (930, 560, 28), (770, 120, 24), (300, 620, 20)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()
