"""Objetos de Aldea Aurora para la repisa: tazón, lámpara raspado, casita de adviento, esfera nevada, carillón y ventana."""
import cv2
import numpy as np

from adornos import corazon, monyo, vela
from dulceria import baston
from invierno import NIEVE, copo, nevado, numero
from lamina import TAU, Lamina, caja, curva, densa, elipse, gira
from objetos_de_aurora import _arcoiris
from objetos_del_centro import NEGRO, hojita
from orfebre import Torno, estrella, perla, torneado
from vidrio import esfera


def _punto(L, T, z, v0, v1, filas, columnas, claro, oscuro, w=4.4):
    """Tejido de punto en V ceñido a un torno."""
    for i in range(filas):
        a, b = v0 + (v1 - v0) * i / filas, v0 + (v1 - v0) * (i + 1.15) / filas
        for j in range(columnas):
            g = -90 + 180 * (j + .5) / columnas
            d = 90 / columnas
            q = np.array([T.punto(a, g - d), T.punto(b, g), T.punto(a, g + d)])
            k = np.cos(np.radians(g))
            if k < .12:
                continue
            L.tinta(q, w * 1.9, claro, dentro=z, vivo=0, opaco=.9, punta=(.1, .1))
            L.tinta(q + [0, w], w * .8, oscuro, dentro=z, vivo=0, opaco=.6, punta=(.1, .1))


def _vapor(L, x, y, k=1.0, s=1, color='#ffffff'):
    """Voluta de vapor en espiral."""
    t = np.linspace(0, 1, 90)
    g = -np.pi * .5 + t**1.5 * 4.6
    r = 62 * (1 - t * .78)
    q = np.concatenate([curva([(0, 0), (26, -60), (-22, -130), (14, -196)], n=16), np.stack([14 + s * (r[0] - r * np.cos(g + np.pi * .5)) * .9, -196 - r * np.sin(g + np.pi * .5) - 20 * t], 1)[8:]]) * [k * s, k] + [x, y]
    L.cinta(q, np.array([10, 24, 28, 26, 22, 14, 6]) * k, 'nieve-blanda', 3.4 * k, None, color_tinta='#a8bce0')


def tazon(px=1024):
    """Tazón de chocolate con suéter tejido, malvavisco dormido y bastón de menta."""
    L = Lamina(1160, 1420, px, semilla=231, origen=(-20, -20))
    cx, boca, base, k = 520, 590, 1310, .20
    T = Torno(cx, [(330, boca), (326, boca + 60), (330, base - 130), (300, base - 30), (268, base)], k)
    _vapor(L, cx - 190, 420, 1.15, 1)
    _vapor(L, cx + 140, 330, .85, -1)
    # asa
    L.cinta(curva([(cx + 300, 760), (cx + 460, 740), (cx + 510, 880), (cx + 470, 1040), (cx + 300, 1100)]), [70, 72, 70], 'pluma-coral', 6.6, (4, 14, 12, .38), filo=(9, .2, .15))
    v = np.linspace(-90, 90, 90)
    frente = np.concatenate([np.array([T.punto(0, g) for g in v]), np.array([T.punto(u, 90) for u in np.linspace(0, 1, 60)])[1:-1], np.array([T.punto(1, g) for g in v[::-1]]), np.array([T.punto(u, -90) for u in np.linspace(1, 0, 60)])[1:-1]])
    z = L.forma(frente, 'pluma-coral', tinta=7, sombra=(6, 22, 18, .42), filo=(11, .2, .16))
    L.tinta(np.array([T.punto(u, -64) for u in np.linspace(.04, .12, 12)]), 20, '#ffffff', dentro=z, vivo=0, opaco=.8, punta=(.2, .3))
    # suéter
    v0, v1 = T.en(boca + 170), T.en(base - 120)
    zona = np.concatenate([np.array([T.punto(v0, g) for g in np.linspace(-92, 92, 80)]) * 1, np.array([T.punto(v1, g) for g in np.linspace(92, -92, 80)])])
    c0 = np.array([cx, 0])
    zs = L.forma((zona - c0) * [1.035, 1] + c0, 'algodon-crema', tinta=6, sombra=(2, 10, 9, .36), filo=(8, .16, .14))
    _punto(L, T, zs, v0 + .04, v1, 13, 19, '#fffaf0', '#c0a070')
    for g in (-46, 0, 46):                                                                               # trenzas del tejido
        for s in (-1, 1):
            u = np.linspace(v0 + .05, v1 - .04, 60)
            q = np.array([T.punto(a, g + s * 7.5 * np.sin((a - v0) * 44)) for a in u])
            L.cinta(q, [24, 24], 'algodon-crema', 3.6, (1, 4, 3, .28), dentro=zs, filo=(3, .16, .14))
    for vv in (v0, v1):                                                                                      # puños acanalados
        q = np.array([T.punto(vv, g) for g in np.linspace(-90, 90, 90)])
        q = (q - c0) * [1.045, 1] + c0
        L.cinta(q, [44, 50, 52, 50, 44], 'fieltro-rojo', 5.4, (1, 8, 7, .34), filo=(6, .18, .14), tapas=(False, False))
        for g in np.linspace(-84, 84, 27):
            p = (T.punto(vv, g) - c0) * [1.045, 1] + c0
            L.tinta(np.array([p + [0, -21], p + [0, 21]]), 4, '#6a1420', vivo=0, opaco=.6, punta=(.15, .15))
    # chocolate
    L.forma(elipse(cx, boca, 330, 330 * k), 'pluma-coral', vol=(0, -.2, .95), tinta=6, sombra=None, sube=.05)
    zc = L.forma(elipse(cx, boca + 10, 296, 296 * k), 'chocolate', vol=(0, -.15, .98), tinta=4.6, sombra=None)
    for w, o in ((230, .5), (150, .4)):
        L.tinta(elipse(cx - 20, boca + 12, w, w * k, de=150, a=390), 6, '#c48a5a', dentro=zc, vivo=0, opaco=o, punta=(.2, .3))
    # bastón de menta, por detrás del malvavisco
    baston(L, curva([(cx + 60, boca + 30), (cx + 170, 360), (cx + 218, 210), (cx + 270, 130), (cx + 350, 146), (cx + 366, 226)]), [46, 46], 'azucar', 'corazon', tinta=5)
    # malvavisco dormido
    M = Torno(cx - 90, [(128, boca - 176), (142, boca - 160), (146, boca - 20), (140, boca + 16)], .26)
    torneado(L, M, 'felpa-blanca', 6, (4, 14, 12, .34))
    L.forma(elipse(cx - 90, boca - 172, 132, 132 * .26), 'felpa-blanca', vol=(0, -.2, .95), tinta=4.6, sombra=None, sube=.06)
    x, y = cx - 90, boca - 74
    for s in (-1, 1):
        L.tinta(curva([(x + s * 46 - 22, y - 6), (x + s * 46, y + 10), (x + s * 46 + 22, y - 6)]), 7.4, NEGRO, vivo=0, punta=(.12, .12))
        L.brillo(elipse(x + s * 78, y + 22, 22, 13), 7, '#ff8ab4', .85)
    L.forma(elipse(x, y + 30, 10, 12), 'corazon', tinta=3.6, sombra=None, color_tinta=NEGRO)
    q = elipse(x, boca + 8, 150, 30, 0, 60, de=0, a=180)                                                     # chocolate que lo rodea
    L.cinta(q, [10, 18, 10], 'chocolate', 3.4, None)
    # borde de adelante
    L.cinta(np.array([T.punto(0, g) for g in np.linspace(-94, 94, 90)]), [26, 34, 36, 34, 26], 'pluma-coral', 5.6, (0, 9, 8, .36), filo=(6, .24, .14))
    for x, y, s in ((cx + 60, 300, 18), (cx - 330, 470, 20)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def raspado(px=1024):
    """Lámpara de raspado: cono de papel a rayas, hielo de tres sabores encendido por dentro y su cuchara de luz."""
    L = Lamina(1100, 1640, px, semilla=232, origen=(-60, -150))
    cx = 480
    L.brillo(elipse(cx, 500, 400, 400), 80, '#ffe3f3', .8)
    # base: aro de madera con patas y nieve
    B = Torno(cx, [(196, 1230), (214, 1250), (220, 1330), (262, 1380), (262, 1410)], .22)
    torneado(L, B, 'cuero', 6.4, (4, 18, 15, .42), aros=(B.en(1330), ))
    L.forma(elipse(cx, 1230, 190, 190 * .22), 'nogal', vol=(0, -.1, 1), tinta=4.6, sombra=None)
    q = np.array([B.punto(B.en(1372), g) for g in np.linspace(-94, 94, 60)])
    nevado(L, q, 30, 24, 7, 3, tinta=5)
    # cuchara de luz, clavada atrás
    C = lambda p: gira(np.asarray(p, float), 27) + [cx + 214, 294]
    L.cinta(C([(0, 300), (0, 90), (0, -110)]), [30, 28, 30], 'plata', 5.4, (3, 12, 10, .34), filo=(5, .24, .18))
    L.brillo(C(elipse(0, -220, 150, 170)), 50, '#fff3b0', .95)
    L.forma(C(curva([(-26, -110), (-80, -170), (-92, -250), (-50, -330), (0, -346), (50, -330), (92, -250), (80, -170), (26, -110)], True, 11)), 'sol', tinta=6, sombra=(2, 9, 8, .3), filo=(9, .26, .08), sube=.12)
    L.pon(L.mancha(C(curva([(-50, -200), (-58, -252), (-30, -306), (0, -314), (30, -306), (58, -252), (50, -200), (0, -170)], True, 11))), '#fffbe0', .9)
    L.tinta(C(curva([(-26, -196), (-14, -252), (0, -214), (14, -252), (26, -196)])), 6, '#f0a030', vivo=0, punta=None)
    # hielo raspado: bola grande de granos en tres colores
    R = 318
    q = np.concatenate([elipse(cx, 560, R, R * 1.03, 0, 120, de=172, a=368), curva([(cx + 290, 640), (cx, 700), (cx - 290, 640)], n=12)[1:-1]])
    g = np.random.default_rng(4)
    t = np.linspace(0, TAU, len(q))
    c0 = np.array([cx, 540.0])
    q = c0 + (q - c0) * (1 + .018 * np.sin(t * 37) + .014 * np.sin(t * 61 + 1))[:, None]
    z = L.forma(q, 'nieve-blanda', tinta=6.6, sombra=(5, 18, 15, .36), filo=(12, .2, .14))
    X, Y = z.xy
    u = (X - cx) / R * .92 + .10 * np.sin((Y - 400) / 46)
    col = np.where((u < -.32)[..., None], [1, .62, .78], np.where((u < .34)[..., None], [1, .88, .40], [.61, .89, .42]))
    L.pon(z, cv2.GaussianBlur(col.astype(np.float32), (0, 0), 9 * L.e), .86, z, 'multiplica')
    L.brillo(elipse(cx - 20, 520, 170, 170), 70, '#fffbe6', .55)
    for i in range(520):                                                                                    # granos de hielo
        a, r = g.uniform(0, TAU), R * np.sqrt(g.uniform(0, .95))
        x, y, s = cx + r * np.cos(a), 545 + r * np.sin(a), g.uniform(5, 11)
        p = gira(np.array([(-s, -s * .5), (s * .2, -s), (s, s * .2), (-s * .1, s * .9)]), g.uniform(0, 360)) + [x, y]
        L.pon(L.mancha(p), '#ffffff' if i % 3 else '#5a4a8a', (.62 if i % 3 else .16), z)
    L.pon(L.mancha(gira(elipse(cx - 140, 390, 62, 30), -34, (cx - 140, 390))), '#ffffff', .7, z)
    L.tinta(q, 6.6, '#8a4a7a', cerrada=True, vivo=.45)
    # cono de papel
    boca = np.array([(cx + s, y) for s, y in ((-306, 640), (0, 706), (306, 640))], float)
    cono = np.concatenate([curva(boca, n=20), curva([(cx + 306, 640), (cx + 60, 1262), (cx, 1290), (cx - 60, 1262), (cx - 306, 640)], n=16, picos=(1, 3))[1:-1]])
    zc = L.forma(cono, 'tela-celeste', tinta=7, sombra=(5, 18, 15, .4), filo=(11, .2, .16))
    p = np.array([cx, 1330.0])
    for i in range(9):                                                                                         # rayas que se juntan en la punta
        a, b = -306 + 612 * (i + .25) / 9, -306 + 612 * (i + .75) / 9
        ya = lambda s: 706 - 66 * (s / 306)**2
        L.pon(L.mancha(np.array([(cx + a, ya(a) - 40), (cx + b, ya(b) - 40), p, p])), '#fff8ef', .94, zc)
        for s in (a, b):
            L.tinta(np.array([(cx + s, ya(s)), p]), 3.4, '#4a90b8', dentro=zc, vivo=0, opaco=.6, punta=None)
    L.tinta(np.array([(cx - 236, 700), (cx - 70, 1180)]), 22, '#ffffff', dentro=zc, vivo=0, opaco=.6, punta=(.2, .4))
    L.tinta(cono, 7, '#2c5a80', cerrada=True, vivo=.4)
    # doblez del papel con picos
    n = 11
    e = curva(boca, n=60)
    pts = [e[int(i * (len(e) - 1) / n)] for i in range(n + 1)]
    for a, b in zip(pts[:-1], pts[1:]):
        L.forma(np.array([a + [0, -16], b + [0, -16], b + [0, 26], (a + b) / 2 + [0, 72], a + [0, 26]]), 'pluma-rosa', vol='placa', tinta=4.6, sombra=(0, 8, 7, .32))
    monyo(L, (cx, 1190), 1.05, 'corazon', tinta=5)
    copo(L, cx, 900, 88, 'hielo', 4.6, w=.15)
    for x, y, s in ((cx - 360, 330, 24), (cx + 60, 180, 20), (cx + 370, 640, 20)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def _glasea(L, q, w=17, tinta=4.0, dentro=None, cerrada=False):
    """Cordón de glaseado blanco, como salido de duya."""
    e = densa(np.asarray(q, float), cerrada, max(w * .95, 6))
    for p in e:
        L.forma(elipse(*p, w * .60, w * .54), 'merengue', tinta=tinta * .7, sombra=(0, 3, 3, .22), dentro=dentro, filo=(2, .1, .1))


def adviento(px=1024):
    """Casita alta de jengibre con 24 ventanitas numeradas, techo nevado y chimenea con humo."""
    L = Lamina(1180, 1660, px, semilla=233, origen=(-30, -20))
    cx, x0, x1, alero, base = 550, 180, 920, 560, 1530
    # base de nieve
    L.sombra(L.mancha(elipse(cx, base + 60, 520, 40)), 0, 0, 14, .25)
    L.forma(curva([(cx - 520, base + 40), (cx - 420, base - 30), (cx - 200, base - 50), (cx, base - 40), (cx + 220, base - 54), (cx + 430, base - 24), (cx + 520, base + 40), (cx + 380, base + 88), (cx, base + 100), (cx - 380, base + 88)], True, 11), NIEVE, tinta=6, sombra=None, filo=(10, .14, .14))
    # chimenea con humo
    L.forma(curva([(752, 90), (716, 60), (740, 22), (790, 20), (816, 52), (870, 40), (902, 80), (880, 124), (820, 130), (800, 168), (764, 160), (772, 120)], True, 11), NIEVE, tinta=4.6, sombra=None, color_tinta='#a8bce0')
    L.forma(np.array([(716, 190), (838, 190), (838, 470), (716, 380)], float), 'ladrillo-dulce', vol='placa', tinta=5.6, sombra=(3, 10, 9, .34))
    for i, y in enumerate(np.arange(222, 440, 34)):
        L.tinta(np.array([(718, y), (836, y)]), 4, '#fff4e4', vivo=0, opaco=.85, punta=None)
        L.tinta(np.array([(750 + 40 * (i % 2), y - 32), (750 + 40 * (i % 2), y)]), 4, '#fff4e4', vivo=0, opaco=.85, punta=None)
    nevado(L, np.array([(698, 196), (858, 196)], float), 44, 30, 4, 2, tinta=5)
    # pared
    pared = np.array([(x0, alero), (cx, 150), (x1, alero), (x1, base), (x0, base)], float)
    z = L.forma(pared, 'galleta', vol='placa', tinta=7, sombra=(6, 20, 17, .42), filo=(12, .16, .16))
    g = np.random.default_rng(3)
    for i in range(90):
        p = (g.uniform(x0 + 10, x1 - 10), g.uniform(260, base - 10))
        L.pon(L.mancha(elipse(*p, g.uniform(2, 4.4), g.uniform(2, 4))), ('#7a4214', '#f4c080')[i % 2], .42, z)
    # 24 ventanitas: seis pisos de cuatro
    orden = [7, 18, 3, 12, 21, 1, 15, 9, 5, 23, 10, 17, 14, 2, 20, 8, 11, 19, 6, 22, 4, 13, 16, 24]
    w, h = 124, 112
    n = 0
    for fila in range(6):
        for col in range(4):
            num = orden[n]
            n += 1
            x, y = x0 + 104 + col * 177, alero + 78 + fila * 143
            abierta, grande = num in (3, 12, 9, 14, 6, 24), num == 24
            if abierta:
                L.brillo(elipse(x, y, 92, 86), 24, '#ffe28a', .8)
            hueco = np.concatenate([elipse(x, y - h * .16, w / 2, h * .36, 0, 24, de=180, a=360), [(x + w / 2, y + h / 2), (x - w / 2, y + h / 2)]])
            c0 = np.array([x, y])
            L.forma(c0 + (hueco - c0) * 1.16, 'merengue', tinta=4, sombra=(1, 6, 5, .3))
            if abierta:
                L.forma(hueco, 'sol', vol=(0, 0, 1), tinta=4, sombra=None, sube=.16)
                L.brillo(elipse(x, y + 10, 34, 34), 14, '#fffbe0', .9)
                dibujo = {3: 'estrella', 12: 'corazon', 9: 'copo', 14: 'bola', 6: 'baston', 24: 'estrella'}[num]
                if dibujo == 'estrella':
                    estrella(L, x, y + 4, 34 if grande else 29, 'oro-vivo', 3.6, sombra=(0, 4, 3, .3))
                elif dibujo == 'corazon':
                    L.forma(corazon(x, y + 4, 26), 'corazon', tinta=3.6, sombra=(0, 4, 3, .3))
                elif dibujo == 'copo':
                    copo(L, x, y + 4, 41, 'hielo', 3.4, w=.19)
                elif dibujo == 'bola':
                    perla(L, x, y + 10, 25, 'fieltro-verde', 3.8, (0, 4, 3, .3))
                    perla(L, x, y - 18, 7, 'oro-vivo', 2.8, None)
                else:
                    baston(L, curva([(x - 6, y + 36), (x - 4, y - 8), (x + 8, y - 28), (x + 26, y - 14)]), [14, 14], 'azucar', 'corazon', tinta=2.8, sombra=None)
                for s in (-1, 1):                                                                             # postigos abiertos, con su número en uno
                    a = x + s * w / 2
                    p = np.array([(a, y - h * .34), (a + s * 25, y - h * .46), (a + s * 25, y + h * .60), (a, y + h * .5)])
                    L.forma(p, 'fieltro-rojo', vol=(s * .3, 0, .95), tinta=3.8, sombra=(1, 5, 4, .3))
            else:
                zv = L.forma(hueco, ('fieltro-rojo', 'fieltro-verde', 'crema')[(fila + col) % 3], vol='placa', tinta=4.2, sombra=None, filo=(4, .2, .14))
                claro = (fila + col) % 3 == 2
                L.tinta(np.array([(x, y - h * .5), (x, y + h * .5)]), 2.8, NEGRO, dentro=zv, vivo=0, opaco=.30, punta=None)
                numero(L, num, x, y + 4, 54, '#c2362e' if claro else '#fff8ef', .18, orilla=None if claro else '#3a1008')
                perla(L, x, y + h * .5 - 9, 5.4, 'oro-vivo', 2, None)
    _glasea(L, [(x0 + 12, alero + 6), (x1 - 12, alero + 6)], 20)
    for x in (x0 + 10, x1 - 10):
        _glasea(L, [(x, alero + 20), (x, base - 34)], 18)
    # rosetón del tímpano
    L.brillo(elipse(cx, 406, 110, 110), 26, '#ffe28a', .8)
    L.forma(elipse(cx, 406, 82, 82), 'merengue', tinta=4.6, sombra=(1, 7, 6, .3))
    L.forma(elipse(cx, 406, 62, 62), 'sol', tinta=4, sombra=None, sube=.12)
    for a in (0, 90):
        L.tinta(gira(np.array([(cx - 62, 406), (cx + 62, 406)], float), a, (cx, 406)), 9, '#fff8ef', vivo=0, punta=None)
    for s in (-1, 1):
        L.forma(corazon(cx + s * 178, 494, 30), 'gomita-roja', tinta=4, sombra=(1, 5, 4, .3))
    # techo nevado
    for s in (-1, 1):
        L.forma(np.array([(cx, 96), (cx, 176), (cx + s * 432, alero + 52), (cx + s * 470, alero - 14)], float), 'chocolate', vol='placa', tinta=6, sombra=(1, 12, 10, .38))
    lado = lambda s: curva([(cx, 124), (cx + s * 230, 330), (cx + s * 458, alero - 10)], n=20)
    for s in (-1, 1):
        q = lado(s) if s > 0 else lado(s)[::-1]
        nevado(L, q, 58, 46, 8, 5 + s, tinta=6)
    L.forma(curva([(cx - 74, 150), (cx - 52, 84), (cx, 58), (cx + 52, 84), (cx + 74, 150), (cx, 176)], True, 10), NIEVE, tinta=5.4, sombra=(0, 7, 6, .28), filo=(7, .14, .14))
    for s in (-1, 1):                                                                                          # gomitas en la nieve
        q = lado(s)
        for i, u in enumerate((.24, .44, .64, .84)):
            p = q[int(u * (len(q) - 1))] - [0, 34]
            L.forma(np.concatenate([elipse(*p, 25, 25, 0, 24, de=180, a=360), [p + [26, 12], p + [-26, 12]]]), ('gomita-roja', 'gomita-verde', 'gomita-amarilla', 'gomita-azul')[(i + (s > 0)) % 4], tinta=4, sombra=(0, 5, 4, .28))
    estrella(L, cx, 56, 50, 'oro-vivo', 5.4)
    # nieve al pie y dulces
    nevado(L, curva([(x0 - 70, base + 8), (cx - 180, base - 6), (cx + 160, base - 4), (x1 + 70, base + 8)]), 46, 10, 7, 9, tinta=5.6)
    for x, m in ((x0 - 60, 'gomita-verde'), (x1 + 62, 'gomita-roja'), (x0 + 60, 'gomita-amarilla'), (x1 - 50, 'gomita-azul')):
        L.forma(np.concatenate([elipse(x, base + 30, 32, 32, 0, 24, de=180, a=360), [(x + 33, base + 46), (x - 33, base + 46)]]), m, tinta=4.4, sombra=(1, 6, 5, .3))
    return L.encuadra()


def _casita(L, x, y, k, pared, techo):
    f = lambda p: np.asarray(p, float) * k + [x, y]
    L.forma(f([(24, -112), (44, -112), (44, -60), (24, -80)]), 'cuero', vol='placa', tinta=3.4, sombra=None)
    L.forma(f([(-50, -60), (50, -60), (50, 0), (-50, 0)]), pared, vol='placa', tinta=4.2, sombra=(1, 6, 5, .28))
    L.forma(f([(-10, 0), (-10, -36), (12, -36), (12, 0)]), 'cuero', vol='placa', tinta=3, sombra=None)
    for a in (-32, 32):
        L.brillo(f(elipse(a, -30, 14, 14)), 5 * k, '#ffe28a', .8)
        L.forma(f(caja(a - 9, -40, 18, 18, 3)), 'sol', vol=(0, 0, 1), tinta=2.8, sombra=None, sube=.2)
    L.forma(f(curva([(-68, -52), (0, -112), (68, -52)], True, 6, picos=(0, 1, 2))), techo, tinta=4.2, sombra=(0, 5, 4, .28))
    nevado(L, f(curva([(-66, -58), (0, -114), (66, -58)], n=12)), 15 * k, 15 * k, 5, int(x) % 9, tinta=3.6)


def esfera_nevada(px=1024):
    """Esfera de nieve con la Aldea Aurora en miniatura, su trineo y la aurora pintada en el vidrio."""
    L = Lamina(1160, 1400, px, semilla=234, origen=(-20, -20))
    cx, cy, R, k = 560, 520, 450, .20
    B = Torno(cx, [(322, 920), (340, 950), (352, 1050), (398, 1120), (404, 1190), (420, 1220), (420, 1270)], k)
    z = torneado(L, B, 'cuero', 7, (6, 22, 18, .42), aros=(B.en(1118), B.en(1216)))
    for g in np.linspace(-78, 78, 11):                                                                         # grecas talladas
        x, y = B.punto(B.en(1168), g)
        c = np.cos(np.radians(g))
        L.forma(gira(np.array([(-17, 0), (0, -26), (17, 0), (0, 26)], float), 0) * [c, 1] + [x, y], 'oro-vivo', tinta=3, sombra=None, dentro=z)
    L.forma(np.concatenate([np.array([B.punto(B.en(1010), g) for g in np.linspace(-32, 32, 30)]) + [0, -34], np.array([B.punto(B.en(1010), g) for g in np.linspace(32, -32, 30)]) + [0, 38]]), 'oro-vivo', tinta=5, sombra=(1, 7, 6, .34), filo=(6, .24, .18))
    for d in (-108, 108):
        estrella(L, cx + d, 1066, 19, 'oro-claro', 3, sombra=None)
    copo(L, cx, 1076, 41, 'hielo', 3.4, w=.18)
    # adentro: noche con aurora
    bola = elipse(cx, cy, R, R)
    z = L.mancha(bola)
    Y = z.xy[1]
    t = np.clip((Y - cy + R) / (1.5 * R), 0, 1)[..., None]
    L.pon(z, np.array([.13, .17, .42]) * (1 - t) + np.array([.55, .75, .98]) * t)
    for i, (y0, c, w) in enumerate(((cy - 270, '#7ff0c4', 1.0), (cy - 200, '#8ad4ff', .8), (cy - 320, '#c9a7ff', .8))):
        xs = np.linspace(cx - R, cx + R, 150)
        lomo = y0 + 46 * np.sin((xs - cx) / 110 + i * 1.6) + 18 * np.sin((xs - cx) / 41 + i)
        cortina = np.concatenate([np.stack([xs, lomo - 100 * w], 1), np.stack([xs, lomo + 40], 1)[::-1]])
        zz = L.mancha(cortina)
        yy = np.interp(zz.xy[0][0] if zz.xy[0].ndim > 1 else zz.xy[0], xs, lomo)
        zz.m = zz.m * np.clip(1 - np.abs(zz.xy[1] - yy) / (100 * w), 0, 1)**1.3
        L.pon(zz, c, .78, z)
    g = np.random.default_rng(6)
    for i in range(26):
        L.pon(L.mancha(elipse(cx + g.uniform(-380, 380), cy + g.uniform(-400, -160), 3.4, 3.4)), '#ffffff', .85, z)
    # lomas y pinos
    L.forma(curva([(cx - 470, cy + 60), (cx - 260, cy - 60), (cx - 60, cy + 30), (cx + 160, cy - 90), (cx + 470, cy + 60), (cx + 470, cy + 500), (cx - 470, cy + 500)], True, 10, picos=(5, 6)), NIEVE, tinta=4.6, sombra=None, dentro=z, sube=-.12)
    def pino(x, y, k):
        L.cinta(np.array([(x, y), (x, y - 34 * k)], float), [17 * k, 13 * k], 'cuero', 3, None)
        for d, w in ((0, 1.0), (34, .80), (64, .58)):
            b = y - 24 * k - d * k
            L.forma(curva([(x - 54 * w * k, b), (x, b - 72 * k), (x + 54 * w * k, b), (x, b + 14 * k)], True, 7, picos=(0, 1, 2)), 'fieltro-verde', tinta=3.6, sombra=(0, 4, 3, .26))
            L.pon(L.mancha(curva([(x - 30 * w * k, b - 26 * k), (x, b - 70 * k), (x + 30 * w * k, b - 26 * k), (x, b - 36 * k)], True, 7, picos=(1, ))), '#ffffff', .95)
    for x, y, kk in ((cx - 300, cy + 70, 1.0), (cx + 320, cy + 50, 1.1), (cx + 236, cy + 10, .8), (cx - 212, cy + 24, .7)):
        pino(x, y, kk)
    _casita(L, cx - 80, cy + 90, 1.30, 'pluma-rosa', 'fieltro-rojo')
    _casita(L, cx + 150, cy + 130, 1.45, 'crema', 'tela-morada')
    _casita(L, cx - 236, cy + 190, 1.50, 'tela-celeste', 'fieltro-rojo')
    L.forma(curva([(cx - 460, cy + 210), (cx - 200, cy + 176), (cx + 80, cy + 214), (cx + 300, cy + 176), (cx + 460, cy + 210), (cx + 460, cy + 560), (cx - 460, cy + 560)], True, 10, picos=(5, 6)), 'nieve-blanda', tinta=5, sombra=None, dentro=z, filo=(8, .12, .1))
    # trineo con regalos
    x, y = cx + 70, cy + 316
    L.cinta(curva([(x - 160, y + 34), (x + 110, y + 34), (x + 168, y + 10), (x + 176, y - 26), (x + 150, y - 34)]), [13, 13], 'oro-vivo', 4, (0, 8, 6, .3))
    for a in (-110, 70):
        L.cinta(np.array([(x + a, y + 30), (x + a, y - 4)], float), [11, 11], 'oro-vivo', 3.6, None)
    for a, b, w, h, m, l in ((-104, -92, 82, 74, 'fieltro-verde', '#ffcf3f'), (-16, -112, 74, 96, 'tela-celeste', '#ff8fc6'), (-66, -148, 62, 60, 'sol', '#c2362e')):
        zz = L.forma(caja(x + a, y + b, w, h, 6), m, vol='placa', tinta=4, sombra=(1, 5, 4, .28))
        L.tinta(np.array([(x + a + w / 2, y + b), (x + a + w / 2, y + b + h)]), 11, l, dentro=zz, vivo=0, punta=None)
        for s in (-1, 1):
            L.tinta(curva([(x + a + w / 2, y + b), (x + a + w / 2 + s * 20, y + b - 20), (x + a + w / 2 + s * 24, y + b - 4), (x + a + w / 2, y + b)]), 7, l, vivo=0, punta=None)
    L.forma(curva([(x - 158, y - 74), (x - 130, y - 40), (x + 90, y - 34), (x + 140, y - 76), (x + 126, y + 4), (x + 90, y + 16), (x - 130, y + 14)], True, 10, picos=(0, 3)), 'fieltro-rojo', tinta=5, sombra=(1, 7, 6, .3), filo=(6, .2, .15))
    for i in range(95):                                                                                          # nieve suspendida
        a, r = g.uniform(0, TAU), (R - 40) * np.sqrt(g.uniform(0, 1))
        s = g.uniform(3.4, 9)
        L.pon(L.mancha(elipse(cx + r * np.cos(a), cy + r * np.sin(a), s, s)), '#ffffff', .92, z)
    for x, y, r in ((cx - 170, cy - 130, 26), (cx + 120, cy - 180, 30), (cx + 290, cy - 100, 22), (cx - 310, cy - 60, 20)):
        copo(L, x, y, r, 'hielo', 2.4, giro=x % 50, sombra=None)
    esfera(L, z, cx, cy, R)
    L.cinta(np.array([B.punto(0, a) for a in np.linspace(-93, 93, 80)]) - [0, 4], [26, 36, 38, 36, 26], 'oro-vivo', 5.4, (0, 9, 8, .38), filo=(6, .24, .16))
    return L.encuadra()


def _campana_de_hielo(L, x, y, r):
    """Campana de cristal con su badajo; ``(x, y)`` es de donde cuelga."""
    f = lambda p: np.asarray(p, float) * r + [x, y]
    L.forma(elipse(x, y + r * .10, r * .17, r * .20), 'oro-vivo', menos=[elipse(x, y + r * .10, r * .08, r * .10)], tinta=3.8, sombra=None)
    L.cinta(f([(0, 1.4), (0, 1.98)]), [r * .08, r * .08], 'oro-vivo', 3, None)
    perla(L, x, y + r * 2.02, r * .17, 'oro-vivo', 4)
    q = curva([(0, .26), (.34, .32), (.54, .58), (.62, 1.0), (.72, 1.42), (1.0, 1.74), (.86, 1.86), (0, 1.94), (-.86, 1.86), (-1.0, 1.74), (-.72, 1.42), (-.62, 1.0), (-.54, .58), (-.34, .32)], True, 10)
    z = L.forma(f(q), 'hielo', tinta=5.6, sombra=(3, 12, 10, .32), filo=(r * .07, .24, .16))
    for h, w in ((1.46, .80), (.66, .60)):
        L.tinta(f(curva([(-w, h - .02), (0, h + .10), (w, h - .02)])), r * .07, '#ffffff', dentro=z, vivo=0, opaco=.85, punta=(.05, .05))
        L.tinta(f(curva([(-w, h + .06), (0, h + .18), (w, h + .06)])), r * .035, '#5a94c8', dentro=z, vivo=0, opaco=.7, punta=(.05, .05))
    L.pon(L.mancha(f(curva([(-.36, .50), (-.22, .46), (-.28, .90), (-.40, 1.34), (-.54, 1.36), (-.46, .90)], True, 8))), '#ffffff', .8, z)
    copo(L, *f((.06, 1.04)), max(r * .27, 21), 'hielo', 2.6, sombra=None, dentro=z)


def carillon(px=1024):
    """Carillón de seis campanas de hielo bajo un arco de luces, con martillitos de copo y base de nieve."""
    L = Lamina(1460, 1400, px, semilla=235, origen=(-20, -20))
    cx, base = 700, 1180
    # arco con luces
    L.sombra(L.mancha(elipse(cx, base + 70, 620, 50)), 0, 0, 16, .24)
    arco_ = curva([(cx - 560, base), (cx - 548, 700), (cx - 430, 330), (cx - 200, 140), (cx, 96), (cx + 200, 140), (cx + 430, 330), (cx + 548, 700), (cx + 560, base)], n=20)
    L.cinta(arco_, [66, 58, 54, 54, 54, 58, 66], 'plata', 7, (5, 18, 15, .36), filo=(8, .24, .18))
    e = densa(arco_, cada=66)
    for i, p in enumerate(e[1:-1]):
        c = ('#ffe066', '#ff9ec7', '#8ad4ff', '#a8f08a')[i % 4]
        L.brillo(elipse(*p, 40, 40), 13, c, .85)
        perla(L, *p, 18, ('sol', 'pluma-rosa', 'tela-celeste', 'pasto')[i % 4], 4, None)
        L.pon(L.mancha(elipse(p[0] - 5, p[1] - 6, 5, 6)), '#ffffff')
    # travesaño
    L.cinta(np.array([(cx - 520, 470), (cx, 452), (cx + 520, 470)], float), [36, 40, 36], 'oro-vivo', 6, (2, 12, 10, .36), filo=(6, .24, .18))
    for s in (-1, 1):
        L.forma(elipse(cx + s * 512, 470, 40, 40), 'oro-vivo', tinta=5.4, sombra=(2, 9, 8, .34), filo=(6, .24, .18))
        estrella(L, cx + s * 512, 470, 23, 'oro-claro', 3, sombra=None)
    campanas = ((-400, 118), (-210, 104), (-44, 90), (106, 78), (240, 68), (356, 58))                             # de la más grave a la más aguda
    for x, r in campanas:
        y = 458 + 30
        L.tinta(np.array([(cx + x, 462), (cx + x, y + r * .06)]), 10, '#8a5410', vivo=0, punta=None)
        L.cinta(np.array([(cx + x - 17, 463), (cx + x + 17, 463)], float), [48, 48], 'corazon', 4, (0, 5, 4, .3))
        _campana_de_hielo(L, cx + x, y, r)
    # un martillito para cada campana, todos con la misma inclinación
    for x, r in campanas:
        y, g, lado = 474 + r * 3.3, -11, 28 + r * .30
        f = lambda p: gira(np.asarray(p, float), g) + [cx + x, y]
        L.cinta(f(np.array([(0, 0), (0, base - y - 10)], float)), [17, 21], 'madera-clara', 4.4, (2, 8, 7, .32), filo=(4, .2, .16))
        copo(L, *f([(0, -10)])[0], lado, 'nieve-blanda', 4.4, giro=g, w=.19)
        perla(L, *f([(0, -10)])[0], 13, 'corazon', 3.4, None)
    # base de porcelana y nieve
    P = Torno(cx, [(600, base - 10), (612, base + 10), (612, base + 70), (580, base + 108)], .10)
    z = torneado(L, P, 'porcelana-azul', 7, (5, 18, 15, .4))
    for g in np.linspace(-76, 76, 13):
        x, y = P.punto(P.en(base + 48), g)
        c = np.cos(np.radians(g))
        L.forma(np.array([(-24 * c, 0), (0, -20), (24 * c, 0), (0, 20)]) + [x, y], 'tela-celeste', tinta=3, sombra=None, dentro=z)
    nevado(L, np.array([P.punto(.12, g) for g in np.linspace(-92, 92, 70)]), 84, 40, 11, 5, tinta=6)
    for x, y, h in ((cx - 60, 320, 1.0), (cx + 170, 270, .85), (cx - 250, 290, .8)):                                    # notas heladas
        f = lambda p: np.asarray(p, float) * h + [x, y]
        L.tinta(f([(18, 30), (18, -54), (60, -40), (60, 34)]) if x != cx + 170 else f([(18, 30), (18, -54), (50, -30)]), 9 * h, '#3a7ab8', vivo=0, punta=None)
        L.forma(f(elipse(0, 32, 22, 17, -20)), 'hielo', tinta=4, sombra=None)
        if x != cx + 170:
            L.forma(f(elipse(43, 38, 22, 17, -20)), 'hielo', tinta=4, sombra=None)
    return L.encuadra()


def ventana(px=1024):
    """Ventana arqueada de madera roja con escarcha de estrellas y criaturas, alféizar nevado y su vela."""
    L = Lamina(1220, 1660, px, semilla=236, origen=(-30, -90))
    cx, arriba, abajo, w = 570, 470, 1240, 380
    arco_ = lambda d: np.concatenate([elipse(cx, arriba, w + d, w + d, 0, 80, de=180, a=360), [(cx + w + d, abajo + d), (cx - w - d, abajo + d)]])
    L.forma(arco_(84), 'fieltro-rojo', menos=[arco_(0)], tinta=7.4, sombra=(6, 20, 17, .42), filo=(12, .2, .16))
    for d in (24, 60):
        L.tinta(arco_(d), 4.6, '#7a1420', cerrada=True, vivo=0, opaco=.6)
        L.tinta(arco_(d - 5), 3, '#ffb8a8', cerrada=True, vivo=0, opaco=.55)
    z = L.mancha(arco_(0))
    t = np.clip((z.xy[1] - (arriba - w)) / (abajo - arriba + w), 0, 1)[..., None]
    L.pon(z, np.array([.16, .22, .50]) * (1 - t) + np.array([.52, .74, .96]) * t)
    u = (z.xy[1] - (arriba - 200) + 60 * np.sin(z.xy[0] / 80)) / 320                                                       # aurora afuera
    zz = L.mancha(arco_(0))
    zz.m = zz.m * np.clip(1 - np.abs(u - .5) * 2, 0, 1)
    L.pon(zz, _arcoiris(zz, (z.xy[0] - cx + w) / (2 * w)), .62)
    g = np.random.default_rng(3)
    for i in range(30):
        L.pon(L.mancha(elipse(cx + g.uniform(-360, 360), arriba + g.uniform(-340, 120), 3.4, 3.4)), '#ffffff', .9, z)
    # escarcha: crece desde las orillas y las esquinas
    blanco = '#ffffff'
    def helecho(x, y, largo, giro, abre=46, nivel=2):
        a = np.radians(giro)
        q = curva([(x, y), (x + largo * .5 * np.cos(a) - largo * .07 * np.sin(a), y + largo * .5 * np.sin(a) + largo * .07 * np.cos(a)), (x + largo * np.cos(a), y + largo * np.sin(a))])
        L.tinta(q, 3 + nivel * 1.5, blanco, dentro=z, vivo=0, opaco=.88, punta=(.02, .5))
        if nivel:
            for v in np.linspace(.20, .88, 6):
                p = q[int(v * (len(q) - 1))]
                for s in (-1, 1):
                    helecho(*p, largo * .36 * (1.12 - v), giro + s * abre, abre, nivel - 1)
    for x, y, l, gg in ((cx - 372, abajo - 8, 270, -58), (cx - 372, abajo - 6, 200, -20), (cx + 372, abajo - 8, 270, -122), (cx + 372, abajo - 6, 200, -160), (cx - 376, 760, 170, -20), (cx + 376, 760, 170, -160), (cx - 8, 800, 150, -140), (cx + 8, 820, 150, -40),
                        (cx - 340, 300, 180, 20), (cx + 340, 300, 180, 160), (cx - 200, 150, 160, 62), (cx + 200, 150, 160, 118), (cx - 8, abajo - 6, 170, -128), (cx + 8, abajo - 6, 170, -52), (cx - 376, 600, 130, 30), (cx + 376, 600, 130, 150)):
        helecho(x, y, l, gg)
    # estrellas y criaturas de escarcha
    for x, y, r in ((cx - 190, 420, 56), (cx + 210, 470, 48), (cx + 100, 300, 36), (cx - 90, 290, 30)):
        L.brillo(elipse(x, y, r * 1.5, r * 1.5), r * .4, '#ffe88a', .7)
        estrella(L, x, y, r, 'sol', 4, sombra=None)
    def conejo(x, y, k, s=1):
        f = lambda p: np.asarray(p, float) * [s * k, k] + [x, y]
        for q in (elipse(0, 20, 78, 58), elipse(74, -44, 44, 40), gira(elipse(0, -46, 14, 48), -16) + [62, -72], gira(elipse(0, -46, 14, 48), 14) + [90, -70], elipse(-78, 10, 22, 22), elipse(40, 66, 40, 16)):
            L.pon(L.mancha(f(q)), '#eef8ff', .92, z)
        L.pon(L.mancha(f(elipse(88, -50, 6, 8))), '#3a5a9a', .9, z)
        for q in ([(-50, 0), (-10, -20), (30, 4)], [(-40, 30), (0, 14), (34, 38)]):
            L.tinta(f(curva(q)), 4, '#8ab4e0', dentro=z, vivo=0, opaco=.8, punta=(.2, .2))
    def ave(x, y, k, s=1):
        f = lambda p: np.asarray(p, float) * [s * k, k] + [x, y]
        for q in (curva([(-70, 10), (0, -26), (60, -30), (84, -14), (62, 6), (20, 34), (-30, 34)], True, 9), curva([(0, -10), (-34, -90), (-80, -110), (-60, -40), (-30, 10)], True, 9), curva([(-60, 14), (-120, -6), (-130, 26), (-66, 32)], True, 8)):
            L.pon(L.mancha(f(q)), '#eef8ff', .92, z)
        L.pon(L.mancha(f(elipse(62, -18, 5, 6))), '#3a5a9a', .9, z)
        L.pon(L.mancha(f([(80, -20), (106, -10), (80, -6)])), '#ffe88a', .95, z)
    conejo(cx - 190, 1080, 1.05)
    ave(cx + 200, 960, 1.15, -1)
    # cruceta
    L.cinta(np.array([(cx, arriba - w), (cx, abajo)], float), [44, 44], 'fieltro-rojo', 6, (2, 10, 9, .34), filo=(6, .22, .16), redondas=False)
    L.cinta(np.array([(cx - w, 720), (cx + w, 720)], float), [44, 44], 'fieltro-rojo', 6, (2, 10, 9, .34), filo=(6, .22, .16), redondas=False)
    L.forma(elipse(cx, 720, 42, 42), 'oro-vivo', tinta=5.4, sombra=(1, 8, 7, .34), filo=(6, .24, .18))
    copo(L, cx, 720, 27, 'hielo', 2.6, sombra=None)
    # nieve en el arco
    a = elipse(cx, arriba, w + 80, w + 80, 0, 90, de=206, a=334)
    nevado(L, a, 52, 34, 11, 4, tinta=6)
    # alféizar
    L.forma(np.array([(cx - w - 130, abajo + 60), (cx + w + 130, abajo + 60), (cx + w + 150, abajo + 150), (cx - w - 150, abajo + 150)], float), 'fieltro-rojo', vol='placa', tinta=7, sombra=(4, 18, 15, .4), filo=(8, .2, .16))
    for s in (-1, 1):
        L.forma(curva([(cx + s * 330, abajo + 150), (cx + s * 460, abajo + 150), (cx + s * 440, abajo + 210), (cx + s * 380, abajo + 250), (cx + s * 340, abajo + 220)], True, 9, picos=(0, 1)), 'fieltro-rojo', tinta=6, sombra=(2, 10, 9, .34), filo=(7, .2, .16))
    nevado(L, np.array([(cx - w - 126, abajo + 78), (cx, abajo + 72), (cx + w + 126, abajo + 78)], float), 74, 44, 10, 7, tinta=6)
    vela(L, cx + 250, abajo + 34, 170, 44, mat='felpa-blanca', semilla=3)
    for x, r in ((cx - 300, 30), (cx - 236, 24)):                                                                             # bayas de acebo
        perla(L, x, abajo + 20, r, 'corazon', 4.6, (1, 7, 6, .3))
    for x, y, gg in ((cx - 340, abajo + 10, -150), (cx - 206, abajo + 6, -40), (cx - 270, abajo - 4, -96)):
        hojita(L, x, y, 120, gg, 'fieltro-verde', .46, 4.6)
    return L.encuadra()
