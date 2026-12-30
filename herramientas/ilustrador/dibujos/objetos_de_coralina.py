"""Accesorios de Ciudad Coralina: snorkel, tocado, collar, farolillo, tiara, aletas, libro y manto."""
import numpy as np

from adornos import corazon
from invierno import une
from lamina import Lamina, Zona, caja, curva, densa, elipse, gira, normales, paso
from mar import NEGRO, alga, aleta, burbuja, caracol, coral, escamas, estrella_de_mar, pez, tornasol
from naturaleza import de_tabla
from objetos_del_centro import _carita
from orfebre import cordon, perla
from vidrio import concha, perla_viva

TORNASOL = ('#7ff0c4', '#7fb8ff', '#c9a7ff', '#ff9ec7')


def snorkel(px=1024):
    """Visor redondo de silicona con tubo de rayas, burbujas pegadas al borde y una aleta en la correa."""
    L = Lamina(1420, 1240, px, semilla=251, origen=(-20, -20))
    cx, cy = 620, 720
    # correa por detrás, con su aleta de pez
    L.cinta(curva([(cx - 420, cy - 20), (cx - 470, cy - 150), (cx - 300, cy - 240), (cx, cy - 268), (cx + 300, cy - 240), (cx + 470, cy - 150), (cx + 420, cy - 20)]), [70, 60, 52, 50, 52, 60, 70], 'mar-celeste', 5.6, (2, 9, 8, .32), filo=(6, .2, .14))
    aleta(L, [(cx - 130, cy - 268), (cx - 96, cy - 400), (cx + 30, cy - 470), (cx + 20, cy - 372), (cx + 92, cy - 300), (cx + 60, cy - 262)], 'estrella-naranja', 6, (cx - 30, cy - 240), 5.4)
    L.cinta(curva([(cx - 170, cy - 262), (cx - 30, cy - 268), (cx + 110, cy - 262)]), [30, 34, 30], 'mar-celeste', 4.6, (1, 6, 5, .28), filo=(4, .2, .14))
    # tubo: sube por la derecha y se dobla arriba
    tubo = curva([(cx + 280, cy + 270), (cx + 420, cy + 262), (cx + 512, cy + 160), (cx + 528, cy - 80), (cx + 530, cy - 330), (cx + 500, cy - 480), (cx + 410, cy - 560)], n=22)
    e = densa(tubo, cada=3)
    n = normales(e)
    z = L.cinta(tubo, [84] * 7, 'pez-sol', 6.4, (5, 16, 14, .36), filo=(9, .22, .14))
    for i in range(20, len(e) - 40, 38):                                                                    # rayas que abrazan el tubo
        j = min(i + 16, len(e) - 1)
        c = (e[min(i + 26, len(e) - 1)] - e[i]) * .30
        q = np.concatenate([curva([e[i] + n[i] * 44, e[i] + c, e[i] - n[i] * 44]), curva([e[j] - n[j] * 44, e[j] + c, e[j] + n[j] * 44])])
        L.pon(L.mancha(q), de_tabla('estrella-rosa', .56), .92, z)
    L.tinta(e + n * 22, 9, '#ffffff', dentro=z, vivo=0, opaco=.65, punta=(.1, .1))
    L.tinta(e - n * 30, 14, '#a8640c', dentro=z, vivo=0, opaco=.22, punta=(.1, .1))
    L.tinta(np.concatenate([e + n * 42, (e - n * 42)[::-1]]), 6.4, '#6e420a', cerrada=True, vivo=.3)
    p, u = e[-1], (e[-1] - e[-8]) / np.linalg.norm(e[-1] - e[-8])
    g = np.degrees(np.arctan2(u[1], u[0]))
    L.forma(gira(elipse(0, 0, 26, 56), g) + p, 'mar-celeste', tinta=6, sombra=(2, 8, 7, .34), filo=(6, .22, .14))
    L.forma(gira(elipse(4, 0, 13, 36), g) + p, 'noche', vol=(0, 0, 1), tinta=4, sombra=None)
    L.forma(caja(cx + 408, cy - 74, 176, 62, 24), 'mar-celeste', tinta=5.6, sombra=(2, 9, 8, .34), filo=(6, .22, .14))
    perla(L, cx + 440, cy - 43, 12, 'pez-sol', 3.4)
    # boquilla: lo que se muerde, su labio y el codo
    L.forma(curva([(cx + 66, cy + 246), (cx + 150, cy + 236), (cx + 176, cy + 272), (cx + 150, cy + 312), (cx + 66, cy + 300), (cx + 50, cy + 272)], True, 9), 'mar-celeste', tinta=5, sombra=(2, 8, 7, .32), filo=(6, .22, .14))
    L.forma(curva([(cx + 128, cy + 200), (cx + 168, cy + 196), (cx + 178, cy + 272), (cx + 166, cy + 348), (cx + 126, cy + 342), (cx + 112, cy + 270)], True, 9), 'mar-celeste', tinta=5.4, sombra=(2, 9, 8, .34), filo=(6, .22, .14))
    L.forma(curva([(cx + 168, cy + 236), (cx + 250, cy + 218), (cx + 330, cy + 222), (cx + 336, cy + 318), (cx + 250, cy + 326), (cx + 168, cy + 308), (cx + 152, cy + 272)], True, 10), 'mar-celeste', tinta=5.6, sombra=(2, 9, 8, .34), filo=(7, .22, .14))
    # visor
    marco = curva([(cx - 430, cy - 10), (cx - 370, cy - 176), (cx - 160, cy - 230), (cx + 160, cy - 230), (cx + 370, cy - 176), (cx + 430, cy - 10), (cx + 350, cy + 160), (cx + 170, cy + 186), (cx + 70, cy + 112), (cx, cy + 92), (cx - 70, cy + 112), (cx - 170, cy + 186), (cx - 350, cy + 160)], True, 12)
    L.forma(marco, 'mar-celeste', tinta=7.4, sombra=(5, 20, 17, .38), filo=(12, .22, .14))
    c0 = np.array([cx, cy - 26])
    vid = c0 + (marco - c0) * [.86, .78]
    zv = L.forma(vid, 'hielo', vol=(-.1, -.2, .97), tinta=5.6, sombra=None, sube=-.05)
    X, Y = zv.xy
    tornasol(L, zv, (Y - cy + 200) / 380, ('#e4f8ff', '#a8e6ff', '#74c8f4'), .8)
    for x0, w in ((-250, 74), (-140, 28), (150, 58), (232, 22)):                                              # reflejos
        L.pon(L.mancha(np.array([(cx + x0, cy - 210), (cx + x0 + w, cy - 210), (cx + x0 + w - 120, cy + 160), (cx + x0 - 120, cy + 160)])), '#ffffff', .55, zv)
    L.tinta(vid, 5.6, '#123e66', cerrada=True, vivo=.4)
    L.tinta(curva([(cx - 390, cy - 60), (cx - 340, cy - 160), (cx - 160, cy - 208), (cx + 20, cy - 212)]), 11, '#ffffff', vivo=0, opaco=.8, punta=(.4, .4))
    # nariz
    zn = L.forma(curva([(cx - 74, cy + 106), (cx - 46, cy + 20), (cx, cy - 14), (cx + 46, cy + 20), (cx + 74, cy + 106), (cx + 62, cy + 160), (cx, cy + 178), (cx - 62, cy + 160)], True, 10), 'mar-celeste', tinta=5.6, sombra=(2, 10, 9, .34), filo=(8, .22, .14))
    L.pon(L.mancha(elipse(cx - 20, cy + 46, 12, 30, 14)), '#ffffff', .8, zn)
    for s in (-1, 1):                                                                                        # hebillas
        L.forma(caja(cx + s * 412 - 34, cy - 62, 68, 96, 18), 'pez-sol', tinta=5.4, sombra=(2, 8, 7, .34), filo=(6, .22, .14))
        L.forma(caja(cx + s * 412 - 13, cy - 40, 26, 52, 9), 'mar-celeste', tinta=3.6, sombra=None)
    # burbujas pegadas al borde
    for x, y, r in ((-300, 176, 46), (-366, 118, 30), (-236, 214, 27), (330, -196, 40), (392, -140, 24), (268, -232, 24)):
        burbuja(L, cx + x, cy + y, r)
    for x, y, r in ((cx + 330, cy - 640, 30), (cx + 268, cy - 700, 20), (cx + 390, cy - 690, 16)):           # corazones de aire
        burbuja(L, x, y, r, orilla=corazon(x, y, r * 1.1))
    return L.encuadra()


def _aro(cx, cy, rx, ry, de=180, a=360, n=70):
    return elipse(cx, cy, rx, ry, 0, n, de=de, a=a)


def _diadema(L, cx, cy, rx, ry, ancho, mat):
    """Banda de diadema: la parte de atrás, más oscura, y la de adelante."""
    q = _aro(cx, cy, rx, ry, 176, 364)
    w = ancho * (.62 + .38 * np.sin(np.linspace(0, np.pi, len(q)))**.7)
    return q, L.cinta(q, w, mat, 6, (3, 14, 12, .34), filo=(7, .22, .14))


def tocado(px=1024):
    """Diadema con tres estrellas de mar con carita y perlas entre ellas."""
    L = Lamina(1360, 1100, px, semilla=252, origen=(-20, -20))
    cx, cy = 660, 960
    _diadema(L, cx, cy, 520, 620, 74, 'mar-celeste')
    L.tinta(_aro(cx, cy, 532, 632, 200, 262), 8, '#ffffff', vivo=0, opaco=.75, punta=(.3, .4))
    for s in (-1, 1):
        perla_viva(L, cx + s * 520, cy + 6, 30, 5)
    p = lambda g, d=0: np.array([cx + (520 + d) * np.cos(np.radians(g)), cy + (620 + d) * np.sin(np.radians(g))])
    for g, r in ((198, 22), (207, 27), (216, 22), (324, 22), (333, 27), (342, 22), (247, 27), (254, 36), (261, 27), (279, 27), (286, 36), (293, 27)):
        perla_viva(L, *p(g, 4 if r > 30 else 0), r, 4.4)
    for g, r, k, m in ((232, 166, -28, 'estrella-rosa'), (308, 166, 28, 'pez-sol')):
        x, y = p(g, 26)
        estrella_de_mar(L, x, y, r, k, m, 6)
        _carita(L, x, y - 2, 1.75, NEGRO)
    x, y = p(270, 56)
    estrella_de_mar(L, x, y, 218, 0, 'estrella-naranja', 6.6)
    _carita(L, x, y - 4, 2.3, NEGRO)
    for x, y, s in ((cx - 430, 420, 26), (cx + 440, 400, 28), (cx + 190, 190, 22), (cx - 220, 200, 20)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def _ancla(L, x, y, k, mat='plata'):
    """Ancla con argolla, cepo y uñas; ``(x, y)`` es el centro de la argolla."""
    f = lambda q: np.asarray(q, float) * k + [x, y]
    brazo = curva([(-118, 178), (-96, 236), (0, 276), (96, 236), (118, 178)], n=18)
    n = normales(brazo)
    w = (18 + 12 * np.sin(np.linspace(0, np.pi, len(brazo))))[:, None]
    una = lambda s: np.array([(s * 160, 190), (s * 122, 118), (s * 78, 182), (s * 116, 172)])
    q = une(f(caja(-15, 26, 30, 246, 10)), f(caja(-84, 62, 168, 32, 14)), f(np.concatenate([brazo + n * w, (brazo - n * w * .6)[::-1]])), f(una(-1)), f(una(1)), f(elipse(-84, 78, 21)), f(elipse(84, 78, 21)))
    L.forma(f(elipse(0, 0, 42)), mat, menos=[f(elipse(0, 0, 22))], tinta=5.4, sombra=(2, 8, 7, .34), filo=(5, .24, .18))
    L.forma(q, mat, tinta=5.6, sombra=(3, 12, 10, .36), filo=(6, .26, .18))


def collar(px=1024):
    """Collar de cuerda de red con siete perlas de colores y un ancla."""
    L = Lamina(1240, 1420, px, semilla=253, origen=(-20, -20))
    cx = 600
    eje = curva([(cx - 330, 60), (cx - 470, 330), (cx - 380, 640), (cx - 180, 850), (cx, 910), (cx + 180, 850), (cx + 380, 640), (cx + 470, 330), (cx + 330, 60)], n=22)
    cordon(L, eje, 34, 'cordel', 3.6, sombra=(3, 10, 9, .34), cerrado=False)
    e = densa(eje, cada=2)
    # nudos de red con sus hebras cruzadas
    n = normales(e)
    m = len(e)
    abajo = -1 if n[m // 2][1] < 0 else 1
    red_ = [e[int(m * t)] + n[int(m * t)] * abajo * 104 for t in np.linspace(.20, .80, 13)]
    arriba = [e[int(m * t)] for t in np.linspace(.175, .825, 14)]
    for i, q in enumerate(red_):
        for a in (arriba[i], arriba[i + 1]):
            L.cinta(np.array([a, q]), [13, 13], 'cordel', 3, (1, 5, 4, .28))
    for a, b in zip(red_[:-1], red_[1:]):                                                                  # la hebra de abajo cierra la malla
        h = (a + b) / 2 - np.array([cx, 420.0])
        L.cinta(curva([a, (a + b) / 2 + h / np.linalg.norm(h) * 14, b]), [13, 13, 13], 'cordel', 3, (1, 5, 4, .28))
    for q in red_:
        perla(L, *q, 15, 'cordel', 3.4)
    for a in arriba:
        perla(L, *a, 23, 'cordel', 3.8)
    cordon(L, eje, 34, 'cordel', 3.6, sombra=None, cerrado=False)
    # perlas: la mayor al centro
    for i, (t, r, c) in enumerate(((.235, 48, 'nacar'), (.325, 56, 'perla-rosada'), (.41, 64, 'perla-celeste'), (.59, 64, 'perla-miel'), (.675, 56, 'nacar'), (.765, 48, 'perla-rosada'))):
        perla_viva(L, *e[int(m * t)], r, 5.4, mat=c)
    x, y = e[m // 2]
    L.forma(elipse(x, y + 92, 20, 34), 'plata', menos=[elipse(x, y + 92, 9, 21)], tinta=4.4, sombra=(1, 5, 4, .3))
    perla_viva(L, x, y, 82, 6, mat='perla-celeste')
    _ancla(L, x, y + 142, .98)
    # broche
    for s in (-1, 1):
        perla(L, cx + s * 330, 58, 26, 'oro-vivo', 5)
    for x, y, s in ((cx - 420, 760, 26), (cx + 430, 740, 28), (cx + 250, 1080, 22), (cx - 250, 1080, 20)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def farolillo(px=1024):
    """Pez linterna redondo con sonrisa; su antena se curva en asa y lleva la luz en la punta."""
    L = Lamina(1440, 1360, px, semilla=254, origen=(-20, -60))
    cx, cy, R = 560, 820, 330
    luz = np.array([cx + 380, 380.0])
    L.brillo(elipse(*luz, 210, 210), 70, '#fff3b0', .95)
    # antena
    ant = curva([(cx - 40, cy - R + 30), (cx - 90, cy - R - 190), (cx + 20, cy - R - 420), (cx + 230, cy - R - 440), (cx + 372, cy - R - 300), luz - [0, 78]], n=24)
    L.cinta(ant, [62, 50, 46, 44, 38, 30], 'mar-lila', 6.4, (4, 14, 12, .34), filo=(8, .22, .14))
    e = densa(ant, cada=3)
    n = normales(e)
    for i in range(30, len(e) - 20, 34):
        L.tinta(np.array([e[i] + n[i] * 21, e[i] + (e[min(i + 6, len(e) - 1)] - e[i]) * .8, e[i] - n[i] * 21]), 4, de_tabla('mar-lila', .1), vivo=0, opaco=.55, punta=(.2, .2))
    # cola y aletas de atrás
    aleta(L, [(cx + 290, cy), (cx + 390, cy - 130), (cx + 510, cy - 170), (cx + 470, cy - 20), (cx + 520, cy + 130), (cx + 400, cy + 110)], 'mar-lila', 7, (cx + 280, cy), 6)
    aleta(L, [(cx + 60, cy - R + 24), (cx + 120, cy - R - 86), (cx + 236, cy - R - 60), (cx + 300, cy - 170), (cx + 210, cy - 200)], 'mar-lila', 5, (cx + 130, cy - 180), 5.6)
    aleta(L, [(cx - 60, cy + R - 26), (cx - 90, cy + R + 76), (cx + 10, cy + R + 104), (cx + 60, cy + R - 16)], 'mar-lila', 4, (cx - 10, cy + R - 70), 5.6)
    # cuerpo
    c = curva([(cx - R, cy + 10), (cx - R * .80, cy - R * .68), (cx - 20, cy - R), (cx + R * .78, cy - R * .66), (cx + R * 1.02, cy), (cx + R * .76, cy + R * .68), (cx, cy + R * .98), (cx - R * .78, cy + R * .70)], True, 14)
    z = L.forma(c, 'mar-azul', tinta=7.6, sombra=(5, 20, 17, .38), filo=(13, .2, .14))
    escamas(L, Zona(L, z.x0, z.y0, z.m * paso(cx + 40, cx + 180, z.xy[0]).astype(np.float32)), cx + 40, cy - R, cx + R + 30, cy + R, 74, '#2c4ca8', 3.6, opaco=.6, luz=.5)
    zp = L.forma(curva([(cx - R - 10, cy + 90), (cx - 190, cy + 78), (cx + 20, cy + 116), (cx + 150, cy + 200), (cx + 190, cy + 340), (cx - 40, cy + R + 40), (cx - R, cy + R)], True, 10), 'panza-mar', tinta=0, sombra=None, dentro=z)
    L.tinta(curva([(cx - R + 4, cy + 90), (cx - 190, cy + 78), (cx + 20, cy + 116), (cx + 150, cy + 200), (cx + 176, cy + 280)]), 4.6, '#365a80', dentro=z, vivo=0, opaco=.7, punta=(.05, .3))
    for i, h in enumerate((150, 204, 256)):
        L.tinta(curva([(cx - 220 + i * 40, cy + h + 6), (cx - 60, cy + h + 26), (cx + 90 - i * 10, cy + h + 14)]), 4, '#8aaccc', dentro=zp, vivo=0, opaco=.7, punta=(.3, .3))
    L.pon(L.mancha(gira(elipse(cx - 130, cy - 236, 96, 30), -28, (cx - 130, cy - 236))), '#ffffff', .75, z)
    L.tinta(c, 7.6, '#182a6a', cerrada=True, vivo=.45)
    # cara
    for x in (cx - 226, cx - 24):
        y = cy - 34
        L.pon(L.mancha(elipse(x, y, 42, 56)), NEGRO)
        L.pon(L.mancha(elipse(x, y + 20, 27, 27)), '#5a6ad8', .85)
        L.pon(L.mancha(elipse(x - 12, y - 22, 17, 20)), '#ffffff')
        L.pon(L.mancha(elipse(x + 14, y + 26, 8, 9)), '#ffffff', .95)
    for x in (cx - 286, cx + 62):
        L.brillo(elipse(x, cy + 52, 38, 24), 11, '#ff7ab0', .8)
    b = curva([(cx - 190, cy + 40), (cx - 126, cy + 54), (cx - 60, cy + 40), (cx - 82, cy + 104), (cx - 126, cy + 122), (cx - 170, cy + 104)], True, 10, picos=(0, 2))
    zb = L.forma(b, 'corazon', vol=(0, 0, 1), tinta=5.4, sombra=None, color_tinta=NEGRO)
    L.pon(L.mancha(elipse(cx - 126, cy + 116, 34, 20)), '#ff9ab0', 1, zb)
    for s in (-1, 1):                                                                                          # colmillitos
        L.pon(L.mancha(curva([(cx - 126 + s * 36, cy + 48), (cx - 126 + s * 16, cy + 50), (cx - 126 + s * 25, cy + 68)], True, 6, picos=(0, 1, 2))), '#ffffff', 1, zb)
    aleta(L, [(cx + 120, cy + 70), (cx + 210, cy + 20), (cx + 300, cy + 70), (cx + 270, cy + 160), (cx + 170, cy + 160)], 'mar-lila', 5, (cx + 118, cy + 96), 5.4)
    # la luz
    L.forma(elipse(*(luz - [0, 74]), 30, 20), 'mar-lila', tinta=5, sombra=(1, 5, 4, .3))
    zl = L.forma(elipse(*luz, 74, 74), 'sol', tinta=6, sombra=(2, 9, 8, .3), filo=(9, .2, .1), sube=.12)
    L.brillo(elipse(*luz, 40, 40), 16, '#fffbe0', .95)
    L.pon(L.mancha(elipse(luz[0] - 26, luz[1] - 30, 17, 13, -30)), '#ffffff', .95, zl)
    for x, y, r in ((120, 520, 28), (180, 430, 18), (90, 440, 13)):
        burbuja(L, x, y, r)
    for a, d in ((-60, 120), (0, 124), (60, 122), (120, 124), (180, 122)):
        L.tinta(np.array([luz + np.array([np.cos(np.radians(a)), np.sin(np.radians(a))]) * d, luz + np.array([np.cos(np.radians(a)), np.sin(np.radians(a))]) * (d + 36)]), 9, '#ffd23f', vivo=0, punta=(.3, .3))
    return L.encuadra()


def tiara(px=1024):
    """Tiara de ramas de coral con perlas en las puntas y una caracola al centro."""
    L = Lamina(1420, 1120, px, semilla=255, origen=(-20, -20))
    cx, cy = 690, 1000
    p = lambda g: np.array([cx + 540 * np.cos(np.radians(g)), cy + 560 * np.sin(np.radians(g))])
    puntas = []
    for g, h, a, k in ((214, 250, -46, 3), (326, 250, 46, 12), (232, 340, -28, 5), (308, 340, 28, 6), (252, 420, -13, 8), (288, 420, 13, 9)):
        puntas += coral(L, *(p(g) + [0, 24]), h, a, k, tinta=5.4)
    q, _ = _diadema(L, cx, cy, 540, 560, 70, 'coral-rosa')
    n = normales(q)
    r = np.random.default_rng(4)
    for i in range(6, len(q) - 5, 3):
        L.pon(L.mancha(elipse(*(q[i] + n[i] * r.uniform(-20, 20)), 5, 4)), '#a83a66', .5)
    for x, y, w in puntas:
        perla_viva(L, x, y, max(w * 1.25, 15), 4.2, (1, 6, 5, .32))
    for g in (190, 200, 340, 350):
        perla_viva(L, *p(g), 19, 4)
    for s in (-1, 1):
        perla_viva(L, cx + s * 540, cy + 6, 32, 5)
    x, y = p(270)
    for s in (-1, 1):
        concha(L, x + s * 122, y + 36, 128, 'almeja', s * 62, 56, 7, 5)
    caracol(L, x - 6, y - 8, 132, 'caracol-crema', 28, tinta=5.8, rayas='#ff9ec7')
    for x, y, k, m, d in ((96, 130, .62, 'pez-sol', 1), (1290, 120, .62, 'mar-celeste', -1)):
        pez(L, x, y, k, m, 'estrella-naranja' if m == 'pez-sol' else 'mar-lila', d, -12, tinta=4)
    for x, y, s in ((cx - 60, 110, 24), (cx + 340, 200, 26), (cx - 360, 210, 22)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def _aletita(L, s, x):
    """Una aleta: zapato de escamas que se abre en abanico ondulado."""
    f = lambda q: np.asarray(q, float) * [s, 1] + [x, 0]
    tela = curva([(-60, 520), (-150, 640), (-236, 820), (-262, 940), (-214, 990), (-160, 962), (-110, 1016), (-50, 986), (6, 1038), (60, 990), (118, 1018), (166, 960), (216, 984), (252, 920), (206, 780), (130, 630), (70, 520)], True, 9)
    z = L.forma(f(tela), 'mar-verde', tinta=6.8, sombra=(4, 18, 15, .36), filo=(10, .2, .14))
    X, Y = z.xy
    tornasol(L, z, (Y - 540) / 480 + .06 * np.sin((X - x) / 40), ('#7ff0c4', '#7fe0f0', '#7fb8ff', '#c9a7ff'), .72)
    L.pinta(z, L.infla(z), 'mar-verde', opaco=.38)
    for a in np.linspace(-236, 230, 9):                                                                      # varillas
        L.tinta(f(curva([(a * .20, 560), (a * .62, 780), (a * .98, 1000)])), 6, '#2c6aa8', dentro=z, vivo=0, opaco=.55, punta=(.1, .4))
        L.tinta(f(curva([(a * .20 + 6, 560), (a * .62 + 7, 780), (a * .98 + 8, 1000)])), 4, '#ffffff', dentro=z, vivo=0, opaco=.6, punta=(.1, .4))
    c0 = np.array([0, 700.0])
    L.tinta(f(c0 + (tela - c0) * .93), 12, '#d8c0ff', cerrada=True, dentro=z, vivo=0, opaco=.85)
    L.tinta(f(tela), 6.8, '#0c4c5a', cerrada=True, vivo=.45)
    # empeine con escamas
    bota = curva([(-104, 236), (0, 214), (104, 236), (122, 360), (128, 520), (104, 640), (0, 700), (-104, 640), (-128, 520), (-122, 360)], True, 12, picos=(0, 2))
    z = L.forma(f(bota), 'mar-azul', tinta=6.6, sombra=(3, 14, 12, .36), filo=(10, .2, .14))
    X, Y = z.xy
    tornasol(L, z, (Y - 230) / 470, ('#c9a7ff', '#7fb8ff', '#7ff0c4'), .45)
    escamas(L, z, x - 140, 250, x + 140, 700, 62, '#234a9a', 3.4, opaco=.75, luz=.7)
    L.tinta(f(bota), 6.6, '#182a6a', cerrada=True, vivo=.45)
    # boca y aletita del tobillo
    aleta(L, f([(112, 330), (190, 262), (250, 282), (222, 360), (232, 430), (150, 440)]), 'mar-lila', 4, f([(104, 380)])[0], 5)
    L.forma(f(elipse(0, 236, 112, 40)), 'mar-lila', tinta=5.8, sombra=(1, 8, 7, .32), filo=(6, .22, .14))
    L.forma(f(elipse(0, 236, 84, 25)), 'noche', vol=(0, .4, .9), tinta=4.4, sombra=None)
    concha(L, x, 372, 92, 'almeja', 0, 56, 7, 4.6)
    perla_viva(L, x, 372, 17, 3.6)


def aletas(px=1024):
    """Par de aletas de sirenito, con escamas tornasol y orillas onduladas."""
    L = Lamina(1260, 1140, px, semilla=256, origen=(-20, 60))
    _aletita(L, -1, 300)
    _aletita(L, 1, 900)
    for x, y, r in ((600, 330, 34), (560, 250, 20), (640, 230, 15), (600, 560, 18), (52, 470, 22), (1150, 480, 24), (1180, 420, 14)):
        burbuja(L, x, y, r)
    return L.encuadra()


def libro(px=1024):
    """Libro grueso de la biblioteca: tapa de escamas tornasol, broche de concha y separador de alga."""
    L = Lamina(1260, 1400, px, semilla=257, origen=(-40, -40))
    # contratapa, hojas y lomo: el libro mira tres cuartos
    x0, y0, w, h, d = 150, 110, 760, 1010, 128
    L.forma(np.array([(x0 + d, y0 + d * .62), (x0 + w + d, y0 + d * .62), (x0 + w + d, y0 + h + d * .62), (x0 + d, y0 + h + d * .62)], float), 'mar-verde', vol='placa', tinta=7, sombra=(6, 20, 18, .4), redondo=26)
    alga(L, [(640, 1080), (668, 1180), (628, 1270), (690, 1345)], 92, sombra=(2, 8, 7, .3))
    hojas = np.array([(x0 + 24, y0 + h - 10), (x0 + w - 16, y0 + h - 10), (x0 + w - 16, y0 + 26), (x0 + w + d - 26, y0 + d * .62 + 22), (x0 + w + d - 26, y0 + h + d * .62 - 24), (x0 + d + 4, y0 + h + d * .62 - 24)], float)
    z = L.forma(hojas, 'crema', vol=(.2, .3, .9), tinta=5.4, sombra=None)
    for t in np.linspace(.10, .92, 9):
        a, b = np.array([x0 + 24, y0 + h - 10]) + np.array([d - 20, d * .62 - 14]) * t, np.array([x0 + w - 16, y0 + h - 10]) + np.array([d - 10, d * .62 - 14]) * t
        L.tinta(np.array([a, b, b - [0, h - 36]]), 3, '#c8a878', dentro=z, vivo=0, opaco=.75, punta=None)
    # tapa
    tapa = caja(x0, y0, w, h, 34)
    z = L.forma(tapa, 'mar-verde', vol='placa', tinta=7.4, sombra=(6, 12, 12, .36), filo=(12, .22, .16), bisel=26)
    X, Y = z.xy
    tornasol(L, z, ((X - x0) / w + (Y - y0) / h) / 2, TORNASOL, .74)
    escamas(L, z, x0, y0, x0 + w, y0 + h + 40, 96, '#1f5a94', 4, opaco=.75, luz=.75)
    L.forma(np.array([(x0 + 4, y0 + 20), (x0 + 74, y0 + 6), (x0 + 74, y0 + h - 6), (x0 + 4, y0 + h - 20)], float), 'mar-azul', vol=(-.45, 0, .85), tinta=5, sombra=(4, 2, 6, .3), dentro=z)
    for y in (y0 + 170, y0 + 330, y0 + h - 330, y0 + h - 170):
        L.cinta(np.array([(x0 + 2, y), (x0 + 74, y)], float), [30, 30], 'oro-vivo', 4.4, (1, 5, 4, .3), filo=(4, .24, .16), dentro=z)
    L.tinta(tapa, 7.4, '#0c3c4c', cerrada=True, vivo=.45)
    q = caja(x0 + 104, y0 + 44, w - 148, h - 88, 28)                                                           # filete dorado
    L.tinta(q, 11, '#8a5a10', cerrada=True, vivo=0)
    L.tinta(q, 7, '#ffd75a', cerrada=True, vivo=0)
    for s, t, g in ((0, 0, 315), (1, 0, 45), (0, 1, 225), (1, 1, 135)):                                       # esquineras de concha
        x, y = x0 + 104 + (w - 148) * s, y0 + 44 + (h - 88) * t
        concha(L, x + (26 if s == 0 else -26) * -1 + (0), y + (26 if t == 0 else -26) * -1, 96, 'caracol-crema', g + 180, 50, 5, 4.4, orejas=False)
    # medallón con perla
    mx, my = x0 + 104 + (w - 148) / 2, y0 + h * .46
    L.forma(elipse(mx, my, 196, 214), 'oro-vivo', tinta=6, sombra=(3, 12, 10, .36), filo=(9, .24, .18))
    zm = L.forma(elipse(mx, my, 164, 182), 'mar-azul', tinta=5, sombra=None, vol=(0, .2, .95), sube=-.10)
    for a, k, s in ((-62, 210, -24), (62, 210, 24)):
        coral(L, mx + a * 1.3, my + 176, k * 1.25, s * .4, 6 if a < 0 else 9, tinta=4.4, sombra=(1, 6, 5, .3), dentro=zm)
    L.tinta(elipse(mx, my, 164, 182), 5, '#182a6a', cerrada=True, vivo=.3)
    concha(L, mx, my + 86, 176, 'almeja', 0, 58, 8, 5)
    perla_viva(L, mx, my + 60, 46, 5)
    # broche de concha
    yb = y0 + h * .46
    L.forma(curva([(x0 + w - 96, yb - 40), (x0 + w + 20, yb - 44), (x0 + w + d - 14, yb + 20), (x0 + w + d - 14, yb + 96), (x0 + w + 20, yb + 44), (x0 + w - 96, yb + 40)], True, 6, picos=(0, 1, 2, 3, 4, 5)), 'oro-vivo', tinta=5.6, sombra=(2, 9, 8, .34), filo=(6, .24, .18))
    concha(L, x0 + w - 18, yb + 62, 118, 'caracol-crema', 0, 56, 7, 5)
    perla_viva(L, x0 + w - 18, yb + 40, 21, 4)
    for x, y, r in ((1080, 300, 36), (1130, 210, 24), (1060, 190, 15)):
        burbuja(L, x, y, r)
    return L.encuadra()


def manto(px=1024):
    """Manto en forma de mantarraya: alas onduladas, cara sonriente en el cuello y cola fina."""
    L = Lamina(1660, 1560, px, semilla=258, origen=(-20, -20))
    cx = 800
    # cola
    cola = curva([(cx, 1010), (cx - 24, 1140), (cx + 60, 1270), (cx + 30, 1400), (cx + 120, 1480)], n=24)
    L.cinta(cola, [96, 58, 34, 22, 12], 'mar-azul', 6.4, (4, 14, 12, .34), filo=(8, .2, .14))
    # el revés, que asoma por las orillas de abajo
    reves = curva([(cx - 700, 640), (cx - 560, 800), (cx - 440, 850), (cx - 330, 960), (cx - 190, 970), (cx - 80, 1090), (cx, 1060), (cx + 80, 1090), (cx + 190, 970), (cx + 330, 960), (cx + 440, 850), (cx + 560, 800), (cx + 700, 640), (cx, 420)], True, 11)
    L.forma(reves, 'mar-lila', tinta=6.4, sombra=(6, 24, 20, .38), filo=(8, .2, .14))
    alas = curva([(cx - 150, 246), (cx - 330, 300), (cx - 560, 430), (cx - 756, 596), (cx - 720, 668), (cx - 600, 720), (cx - 520, 804), (cx - 400, 800), (cx - 310, 900), (cx - 180, 900), (cx - 90, 1016), (cx, 984),
                  (cx + 90, 1016), (cx + 180, 900), (cx + 310, 900), (cx + 400, 800), (cx + 520, 804), (cx + 600, 720), (cx + 720, 668), (cx + 756, 596), (cx + 560, 430), (cx + 330, 300), (cx + 150, 246), (cx, 226)], True, 10)
    z = L.forma(alas, 'mar-azul', tinta=7.8, sombra=(3, 14, 13, .34), filo=(14, .2, .14))
    X, Y = z.xy
    tornasol(L, z, np.abs(X - cx) / 760, ('#7fb8ff', '#8ac4ff', '#9fd0ff', '#c9a7ff'), .50)
    # pliegues que nacen del cuello
    for s in (-1, 1):
        for a, b, c in (((70, 440), (110, 700), (92, 1000)), ((120, 420), (250, 640), (310, 890)), ((160, 400), (400, 580), (520, 796)), ((180, 370), (480, 490), (720, 650))):
            q = np.array([a, b, c], float) * [s, 1] + [cx, 0]
            L.tinta(curva(q), 26, '#2c4ca8', dentro=z, vivo=0, opaco=.20, punta=(.5, .1))
            L.tinta(curva(q), 5.4, '#2c4ca8', dentro=z, vivo=0, opaco=.7, punta=(.5, .05))
            L.tinta(curva(q) - [s * 15, 5], 7, '#ffffff', dentro=z, vivo=0, opaco=.45, punta=(.5, .3))
        for x, y, r in ((170, 560, 25), (270, 470, 32), (330, 640, 27), (430, 520, 23), (450, 690, 20), (560, 590, 25), (220, 760, 22), (640, 640, 15), (90, 850, 19), (360, 780, 15)):
            zm = L.mancha(elipse(cx + s * x, y, r, r * .84, s * 14))
            L.pon(zm, '#fff8ef', .95, z)
            L.tinta(elipse(cx + s * x, y, r, r * .84, s * 14), 3, '#5a86d8', cerrada=True, dentro=z, vivo=.3, opaco=.8)
    c0 = np.array([cx, 620.0])
    L.tinta(c0 + (alas - c0) * [.965, .945], 14, '#e0ccff', cerrada=True, dentro=z, vivo=0, opaco=.9)
    L.tinta(alas, 7.8, '#182a6a', cerrada=True, vivo=.45)
    # cabeza en el cuello
    for s in (-1, 1):                                                                                        # aletas de la cabeza
        L.forma(curva([(cx + s * 120, 246), (cx + s * 150, 120), (cx + s * 226, 50), (cx + s * 250, 110), (cx + s * 214, 230), (cx + s * 190, 320)], True, 10), 'mar-azul', tinta=6.4, sombra=(2, 11, 10, .34), filo=(9, .2, .14))
    cab = curva([(cx - 206, 330), (cx - 190, 214), (cx - 100, 150), (cx, 138), (cx + 100, 150), (cx + 190, 214), (cx + 206, 330), (cx + 130, 420), (cx, 446), (cx - 130, 420)], True, 12)
    z = L.forma(cab, 'mar-azul', tinta=7, sombra=(2, 14, 12, .36), filo=(12, .2, .14))
    L.forma(curva([(cx - 156, 336), (cx, 300), (cx + 156, 336), (cx + 120, 408), (cx, 436), (cx - 120, 408)], True, 10), 'panza-mar', tinta=0, sombra=None, dentro=z)
    L.pon(L.mancha(elipse(cx - 70, 184, 62, 18, -10)), '#ffffff', .75, z)
    for s in (-1, 1):
        x, y = cx + s * 104, 276
        L.pon(L.mancha(elipse(x, y, 25, 33)), NEGRO)
        L.pon(L.mancha(elipse(x - 8, y - 13, 10, 12)), '#ffffff')
        L.pon(L.mancha(elipse(x + 9, y + 14, 5, 6)), '#ffffff', .95)
        L.brillo(elipse(cx + s * 152, 330, 26, 17), 8, '#ff7ab0', .85)
    L.tinta(curva([(cx - 56, 346), (cx - 26, 372), (cx, 376), (cx + 26, 372), (cx + 56, 346)]), 7, NEGRO, vivo=0, punta=(.12, .12))
    L.tinta(cab, 7, '#182a6a', cerrada=True, vivo=.45)
    # broche de perla con sus cordones
    concha(L, cx, 500, 88, 'almeja', 0, 56, 7, 5)
    perla_viva(L, cx, 484, 25, 4.4)
    for x, y, r in ((130, 300, 34), (190, 220, 20), (1470, 290, 32), (1420, 210, 19), (cx - 180, 1240, 24), (cx + 230, 1220, 20)):
        burbuja(L, x, y, r)
    return L.encuadra()
