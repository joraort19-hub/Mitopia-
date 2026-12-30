"""Objetos de Ciudad Coralina para la repisa y el techo: sopa, pulpito, casita, vitrina, pez globo, candelabro y ballena."""
import cv2
import numpy as np

from adornos import cadena, corazon
from lamina import Lamina, caja, curva, densa, elipse, gira, normales
from mar import NEGRO, alga, aleta, burbuja, caracol, caracola, cauri, coral, estrella_de_mar, labio_de_valva, pez, torrecilla, tornasol, valva
from naturaleza import de_tabla
from objetos_de_aurora_de_mesa import _vapor
from orfebre import estrella, perla, tubos
from plumas import pluma
from vidrio import concha, perla_viva


def _ojos(L, x, y, k, junto=1.0, iris='#5a6ad8', boca='abierta', cachete='#ff7ab0'):
    """Cara grande de caricatura: ojos con iris y dos brillos, cachetes y boca."""
    for s in (-1, 1):
        ex = x + s * 62 * k * junto
        L.pon(L.mancha(elipse(ex, y, 25 * k, 34 * k)), NEGRO)
        L.pon(L.mancha(elipse(ex, y + 12 * k, 16 * k, 16 * k)), iris, .85)
        L.pon(L.mancha(elipse(ex - 8 * k, y - 14 * k, 10 * k, 12 * k)), '#ffffff')
        L.pon(L.mancha(elipse(ex + 9 * k, y + 15 * k, 5 * k, 6 * k)), '#ffffff', .95)
        L.brillo(elipse(x + s * 112 * k * junto, y + 42 * k, 25 * k, 16 * k), 7 * k, cachete, .85)
    if boca == 'abierta':
        q = curva([(x - 30 * k, y + 36 * k), (x, y + 44 * k), (x + 30 * k, y + 36 * k), (x + 20 * k, y + 68 * k), (x, y + 76 * k), (x - 20 * k, y + 68 * k)], True, 9, picos=(0, 2))
        z = L.forma(q, 'corazon', vol=(0, 0, 1), tinta=4.6 * k**.5, sombra=None, color_tinta=NEGRO)
        L.pon(L.mancha(elipse(x, y + 74 * k, 16 * k, 11 * k)), '#ff9ab0', 1, z)
    elif boca:
        L.tinta(curva([(x - 26 * k, y + 36 * k), (x - 12 * k, y + 48 * k), (x, y + 50 * k), (x + 12 * k, y + 48 * k), (x + 26 * k, y + 36 * k)]), 6.4 * k, NEGRO, vivo=0, punta=(.14, .14))


def cuenco(px=1024):
    """Cuenco de almeja con sopa verde, fideos de alga y un pececito de zanahoria."""
    L = Lamina(1260, 1300, px, semilla=261, origen=(-20, -20))
    cx, y, rx, ry = 610, 690, 500, 150
    for x, k, s in ((cx - 200, 1.2, 1), (cx + 60, 1.45, -1), (cx + 270, 1.0, 1)):
        _vapor(L, x, 540, k, s)
    # pie y cuenco
    L.forma(curva([(cx - 200, 1110), (cx + 200, 1110), (cx + 236, 1190), (cx + 210, 1226), (cx, 1240), (cx - 210, 1226), (cx - 236, 1190)], True, 10), 'almeja', tinta=6.4, sombra=(4, 16, 14, .4), filo=(9, .22, .14))
    labio, _ = valva(L, cx, y, rx, ry, 450, 200, 13)
    zh, hueco = labio_de_valva(L, cx, y, labio, rx, ry)
    # caldo
    sopa = elipse(cx, y + 22, rx * .84, ry * .72)
    z = L.forma(sopa, 'pasto', vol=(0, 0, 1), tinta=0, sombra=None, dentro=zh)
    X, Y = z.xy
    tornasol(L, z, (Y - y + 90) / 220, ('#6cc040', '#9be36a', '#c8f59a'), .85)
    L.tinta(elipse(cx, y + 22, rx * .82, ry * .69), 9, '#e4ffc4', cerrada=True, dentro=z, vivo=0, opaco=.7)
    for q, w in (([(-360, 30), (-250, -30), (-120, 10), (-30, -40)], 30), ([(-330, 70), (-200, 50), (-90, 96), (30, 80)], 32), ([(130, -50), (240, -20), (330, 20), (380, 0)], 28), ([(-250, -40), (-130, -66), (0, -60), (90, -84)], 24), ([(180, 84), (270, 56), (350, 62)], 28)):
        L.cinta(curva(np.array(q, float) + [cx, y + 22], n=20), w, 'alga', 4, (1, 5, 4, .3), filo=(4, .22, .14), dentro=zh)
    # pececito de zanahoria, a medio asomar
    pez(L, cx + 90, y + 14, 1.28, 'zanahoria', 'zanahoria', 1, -8, sombra=(2, 8, 7, .34))
    z2 = L.mancha(curva([(cx - 60, y + 74), (cx + 10, y + 58), (cx + 100, y + 70), (cx + 210, y + 54), (cx + 236, y + 100), (cx + 90, y + 122), (cx - 60, y + 110)], True, 10))
    L.pon(z2, '#a9e87a', .82, zh)
    L.tinta(curva([(cx - 50, y + 72), (cx + 10, y + 58), (cx + 100, y + 70), (cx + 208, y + 55)]), 6, '#e4ffc4', vivo=0, opaco=.9, punta=(.2, .2))
    for x, yy, r in ((-290, 10, 26), (-200, 78, 18), (290, 60, 24), (-60, 100, 16), (250, -36, 15), (-90, -44, 14), (340, -14, 14)):
        burbuja(L, cx + x, y + 22 + yy, r, dentro=zh, color='#e4ffc4')
    for x, yy in ((-170, 20), (-20, -16), (300, 20), (-330, 0)):                                               # rodajitas
        L.forma(elipse(cx + x, y + 22 + yy, 25, 14), 'zanahoria', vol=(0, -.2, 1), tinta=3.4, sombra=(1, 4, 3, .28), dentro=zh)
        L.pon(L.mancha(elipse(cx + x, y + 20 + yy, 11, 6)), '#ffd8a0', .9)
    L.tinta(hueco, 4, '#6e2c4e', cerrada=True, vivo=-.3)
    for s in (-1, 1):
        perla_viva(L, cx + s * 196, 1150, 24, 4.4)
    perla_viva(L, cx, 1158, 34, 5)
    return L.encuadra()


def _tentaculo(L, puntos, w0, w1=20, tinta=6.0, ventosas=1, sombra=(3, 12, 10, .34), nace=0.0):
    """Tentáculo que adelgaza hacia la punta, con sus ventosas por un lado."""
    q = curva(puntos, n=22)
    w = np.linspace(w0, w1, 7)
    z = L.cinta(q, w, 'pulpo', tinta, sombra, filo=(8, .2, .14), nace=nace) if nace else L.cinta(q, w, 'pulpo', tinta, sombra, filo=(8, .2, .14))
    if ventosas:
        e = densa(q, cada=2)
        n = normales(e)
        t, i = np.linspace(0, 1, len(e)), int(len(e) * .22)
        while i < len(e) - 12:
            a = w0 + (w1 - w0) * t[i]
            c = e[i] + n[i] * ventosas * a * .27
            L.forma(elipse(*c, a * .155, a * .155), 'almeja', tinta=tinta * .42, sombra=None, dentro=z)
            L.pon(L.mancha(elipse(*c, a * .06, a * .06)), '#b8407c', .55, z)
            i += max(int(a * .24), 9)
    return z


def _lapiz(L, x, y, largo, giro, mat, w=46):
    """Lápiz con la punta hacia arriba: ``(x, y)`` es donde lo agarran."""
    f = lambda q: gira(np.asarray(q, float), giro) + [x, y]
    m = dict(sombra=(2, 8, 7, .3))
    L.forma(f(caja(-w / 2, 120, w, 44, 14)), 'gomita-rosa', tinta=4.6, **m)
    L.forma(f(caja(-w / 2 - 2, 84, w + 4, 42, 5)), 'plata', tinta=4.4, sombra=None, filo=(4, .24, .18))
    for a in (97, 111):
        L.tinta(f([(-w / 2, a), (w / 2, a)]), 3, '#5a6484', vivo=0, opaco=.7, punta=None)
    z = L.forma(f([(-w / 2, 88), (w / 2, 88), (w / 2, -largo + 70), (0, -largo + 78), (-w / 2, -largo + 70)]), mat, vol='placa', tinta=5, sombra=(2, 8, 7, .3), bisel=9)
    for a, c in ((-w * .19, '#ffffff'), (w * .20, de_tabla(mat, .12))):
        L.tinta(f([(a, 84), (a, -largo + 76)]), 5, c, dentro=z, vivo=0, opaco=.6, punta=None)
    q = f(curva([(-w / 2, -largo + 72), (-w * .30, -largo + 82), (-w * .10, -largo + 68), (w * .10, -largo + 82), (w * .30, -largo + 68), (w / 2, -largo + 72), (0, -largo)], True, 5, picos=(0, 5, 6)))
    zp = L.forma(q, 'madera-clara', tinta=4.6, sombra=None)
    L.forma(f([(-w * .21, -largo + 30), (0, -largo - 2), (w * .21, -largo + 30), (0, -largo + 36)]), mat, tinta=3.4, sombra=None)
    return zp


def pulpito(px=1024):
    """Pulpo rosa sentado que sostiene lápices de colores y una pluma de gaviota."""
    L = Lamina(1420, 1420, px, semilla=262, origen=(-20, -20))
    cx = 690
    # lo que sostiene, detrás de las puntas de los tentáculos
    manos = ((-520, 560, -16, 'mar-celeste', 430), (-330, 420, -8, 'pez-sol', 400), (520, 560, 16, 'gomita-verde', 420))
    for x, y, g, m, l in manos:
        _lapiz(L, cx + x, y, l, g, m)
    pluma(L, cx + 336, 640, 560, 150, -80, 'pluma-blanca', 5)
    L.cinta(np.array([(cx + 336, 660), (cx + 324, 560)], float), [14, 11], 'plata', 4, None)
    # tentáculos de atrás, que suben
    for s, pts, w in ((-1, [(-150, 960), (-330, 940), (-470, 800), (-548, 640), (-600, 560), (-540, 498), (-476, 548), (-500, 610)], 116), (1, [(150, 960), (330, 940), (470, 800), (548, 640), (600, 560), (540, 498), (476, 548), (500, 610)], 116),
                      (-1, [(-120, 900), (-250, 800), (-330, 640), (-404, 500), (-400, 400), (-320, 370), (-280, 430), (-316, 484)], 100), (1, [(120, 900), (250, 800), (330, 700), (400, 660), (396, 580), (322, 548), (282, 604), (312, 656)], 100)):
        _tentaculo(L, np.array(pts, float) + [cx, 0], w, 26, ventosas=s)
    # tentáculos de adelante, en el piso
    for s in (-1, 1):
        _tentaculo(L, np.array([(s * 190, 880), (s * 300, 1080), (s * 450, 1190), (s * 590, 1150), (s * 588, 1050), (s * 500, 1046), (s * 502, 1106)], float) + [cx, 0], 128, 28, ventosas=-s)
    for s in (-1, 1):
        _tentaculo(L, np.array([(s * 90, 900), (s * 130, 1110), (s * 230, 1260), (s * 370, 1296), (s * 430, 1220), (s * 366, 1174), (s * 322, 1222)], float) + [cx, 0], 132, 28, ventosas=-s)
    # cabeza
    c = curva([(cx - 274, 740), (cx - 300, 500), (cx - 200, 300), (cx, 226), (cx + 200, 300), (cx + 300, 500), (cx + 274, 740), (cx + 236, 900), (cx + 110, 972), (cx, 986), (cx - 110, 972), (cx - 236, 900)], True, 13)
    z = L.forma(c, 'pulpo', tinta=7.6, sombra=(5, 22, 18, .38), filo=(14, .2, .14))
    L.pon(L.mancha(gira(elipse(cx - 130, 372, 84, 36), -40, (cx - 130, 372))), '#ffffff', .8, z)
    L.pon(L.mancha(elipse(cx - 206, 460, 17, 23, 20)), '#ffffff', .75, z)
    for x, y, r in ((130, 336, 26), (188, 412, 17), (76, 290, 15), (208, 480, 11)):
        L.pon(L.mancha(elipse(cx + x, y, r, r * .84)), '#e26fa0', .5, z)
    _ojos(L, cx, 610, 1.55, iris='#a04a9a')
    concha(L, cx + 128, 330, 128, 'perla-miel', 26, 56, 7, 5)
    perla_viva(L, cx + 118, 330, 22, 4)
    for x, y, r in ((86, 1290, 34), (150, 1220, 20), (1290, 1290, 30), (1240, 1230, 17)):
        burbuja(L, x, y, r, color='#d8b8ff')
    return L.encuadra()


def _ventana_redonda(L, x, y, r, marco='madera-clara'):
    L.brillo(elipse(x, y, r * 1.6, r * 1.6), r * .5, '#ffe9a0', .8)
    L.forma(elipse(x, y, r * 1.28, r * 1.28), marco, tinta=5, sombra=(1, 7, 6, .32), filo=(5, .22, .16))
    z = L.forma(elipse(x, y, r, r), 'sol', vol=(0, 0, 1), tinta=4.2, sombra=None, sube=.18)
    L.brillo(elipse(x, y, r * .5, r * .5), r * .2, '#fffbe0', .9)
    for g in (0, 90):
        L.tinta(gira(np.array([(x - r, y), (x + r, y)]), g, (x, y)), r * .16, '#a8642e', dentro=z, vivo=0, punta=None)


def casita(px=1024):
    """Casita en un caracol grande: puerta redonda, ventanas encendidas, chimenea de coral y buzón."""
    L = Lamina(1500, 1680, px, semilla=263, origen=(-20, -140))
    cx = 700
    # humo de burbujas y chimenea de coral
    p = coral(L, cx + 250, 560, 380, 16, 11, tinta=6, grueso=.17)
    x, y, _ = min(p, key=lambda v: v[1])
    for dx, dy, r in ((10, -50, 26), (44, -108, 34), (6, -170, 22), (56, -210, 15)):
        burbuja(L, x + dx, y + dy, r)
    # isla de arena
    L.sombra(L.mancha(elipse(cx, 1440, 640, 60)), 0, 0, 20, .22)
    zi = L.forma(curva([(cx - 640, 1400), (cx - 560, 1330), (cx - 300, 1300), (cx, 1290), (cx + 340, 1300), (cx + 600, 1340), (cx + 660, 1410), (cx + 540, 1480), (cx, 1510), (cx - 520, 1480)], True, 11), 'arena-blanca', tinta=6.6, sombra=None, filo=(12, .16, .14))
    g = np.random.default_rng(3)
    for _ in range(60):
        L.pon(L.mancha(elipse(cx + g.uniform(-600, 600), g.uniform(1330, 1490), 4, 3)), ('#c8a878', '#ffffff')[int(g.integers(2))], .7, zi)
    for q, w in (([(cx - 520, 1400), (cx - 560, 1230), (cx - 500, 1090), (cx - 556, 950)], 64), ([(cx - 470, 1410), (cx - 440, 1290), (cx - 480, 1180), (cx - 440, 1080)], 52)):
        alga(L, q, w)
    # aguja del caracol y su cuerpo
    torrecilla(L, cx - 24, 690, 600, 520, 'caracol-crema', -5, 5, 6.6, rayas='#e9a35a', boca=False)
    cuerpo = curva([(cx - 300, 690), (cx - 120, 610), (cx + 130, 604), (cx + 318, 690), (cx + 430, 860), (cx + 440, 1080), (cx + 372, 1300), (cx + 200, 1384), (cx - 150, 1390), (cx - 360, 1310), (cx - 430, 1090), (cx - 410, 850)], True, 13)
    z = L.forma(cuerpo, 'caracol-crema', tinta=8, sombra=(6, 24, 20, .4), filo=(15, .2, .14))
    for a, b in ((790, 60), (1010, 74), (1240, 60)):                                                           # franjas que rodean el caracol
        L.cinta(curva([(cx - 470, a - 30), (cx - 200, a + b * .5), (cx + 100, a + b * .6), (cx + 480, a - 50)]), [30, 44, 48, 34], 'caracol-crema', 0, None, dentro=z, sube=-.30)
    for x0 in (-300, -190, 250, 350):
        L.tinta(curva([(cx + x0 * .74, 640), (cx + x0 * 1.16, 900), (cx + x0 * 1.06, 1180), (cx + x0 * .8, 1390)]), 5, de_tabla('caracol-crema', .10), dentro=z, vivo=0, opaco=.45, punta=(.2, .2))
    L.pon(L.mancha(gira(elipse(cx - 262, 800, 30, 88), 20, (cx - 262, 800))), '#ffffff', .7, z)
    L.tinta(cuerpo, 8, '#643612', cerrada=True, vivo=.45)
    # labio del caracol: el portal
    px_, py = cx + 60, 1090
    portal = lambda d: elipse(px_, py, 232 + d, 262 + d)
    L.forma(portal(34), 'almeja', tinta=6.6, sombra=(4, 16, 14, .38), filo=(11, .22, .14))
    for a in range(0, 360, 20):
        v = np.array([np.cos(np.radians(a)), np.sin(np.radians(a))])
        L.tinta(np.array([[px_, py] + v * [236, 266], [px_, py] + v * [262, 292]]), 5, '#b86a90', vivo=0, opaco=.7, punta=(.1, .4))
    zp = L.forma(portal(0), 'mar-celeste', vol='placa', tinta=5.6, sombra=None, bisel=14)
    for a in (-150, -76, 0, 76, 150):
        L.tinta(np.array([(px_ + a, py - 270), (px_ + a, py + 270)]), 5, '#2470a8', dentro=zp, vivo=0, opaco=.7, punta=None)
        L.tinta(np.array([(px_ + a + 6, py - 270), (px_ + a + 6, py + 270)]), 3.4, '#ffffff', dentro=zp, vivo=0, opaco=.5, punta=None)
    for h in (py - 130, py + 130):                                                                              # bisagras de concha
        L.cinta(np.array([(px_ - 236, h), (px_ - 60, h)], float), [38, 20], 'oro-vivo', 4.6, (1, 6, 5, .3), filo=(4, .24, .16), dentro=zp)
        perla(L, px_ - 60, h, 15, 'oro-vivo', 3.8)
    _ventana_redonda(L, px_, py - 70, 66, 'oro-vivo')
    perla_viva(L, px_ + 160, py + 40, 27, 4.8)
    concha(L, px_, py + 128, 104, 'almeja', 0, 56, 7, 4.8)
    L.tinta(portal(0), 5.6, '#123e66', cerrada=True, vivo=.4)
    _ventana_redonda(L, cx - 292, 1010, 60)
    _ventana_redonda(L, cx + 30, 728, 48)
    # escalones y camino
    for a, w, h in ((1360, 220, 40), (1414, 270, 44)):
        L.forma(caja(px_ - w, a, w * 2, h, 20), 'piedra-lila', tinta=5.6, sombra=(2, 10, 9, .34), filo=(7, .2, .16))
    # buzón
    bx, by = cx + 566, 1040
    L.cinta(np.array([(bx, by + 60), (bx + 4, 1420)], float), [34, 40], 'cuero', 5.6, (3, 12, 10, .34), filo=(5, .2, .16))
    L.cinta(np.array([(bx + 66, by - 20), (bx + 66, by - 130)], float), [13, 13], 'oro-vivo', 4, None)
    L.forma(np.array([(bx + 66, by - 134), (bx + 118, by - 114), (bx + 66, by - 90)], float), 'corazon', tinta=4.6, sombra=(1, 5, 4, .3))
    L.forma(np.concatenate([elipse(bx, by - 10, 104, 78, 0, 40, de=180, a=360), [(bx + 104, by + 66), (bx - 104, by + 66)]]), 'coral-rosa', tinta=6.2, sombra=(3, 12, 10, .36), filo=(8, .22, .14))
    L.forma(caja(bx - 62, by - 8, 124, 26, 10), 'noche', vol=(0, 0, 1), tinta=4, sombra=None)
    concha(L, bx, by + 62, 48, 'nacar', 0, 56, 6, 3.6)
    estrella_de_mar(L, cx - 330, 1440, 74, 16, 'estrella-naranja', 5)
    cauri(L, cx - 190, 1462, 42, 'perla-miel', 74, 4)
    for x, y, r in ((130, 640, 30), (80, 560, 19), (1360, 760, 28), (1410, 690, 17)):
        burbuja(L, x, y, r)
    return L.encuadra()


def vitrina(px=1024):
    """Vitrina de madera con nueve caracoles distintos, puertas de vidrio y un coral arriba."""
    L = Lamina(1240, 1560, px, semilla=264, origen=(-20, -20))
    x0, y0, w, h = 130, 380, 940, 1010
    cx = x0 + w / 2
    # corales del remate
    coral(L, cx - 60, y0 - 50, 330, -10, 7, tinta=5.6)
    coral(L, cx + 90, y0 - 50, 260, 20, 5, 'estrella-naranja', tinta=5.2)
    coral(L, cx - 210, y0 - 50, 200, -26, 9, 'mar-lila', tinta=5)
    for x, r in ((cx + 220, 38), (cx + 300, 24)):
        perla_viva(L, x, y0 - 76 - r * .2, r, 4.6)
    # patas, zócalo, cornisa
    for x in (x0 + 60, x0 + w - 60):
        L.forma(curva([(x - 46, y0 + h + 20), (x + 46, y0 + h + 20), (x + 56, y0 + h + 76), (x + 34, y0 + h + 126), (x - 34, y0 + h + 126), (x - 56, y0 + h + 76)], True, 9), 'cuero', tinta=6, sombra=(3, 12, 10, .36), filo=(7, .2, .16))
    L.forma(caja(x0 - 34, y0 + h - 14, w + 68, 64, 16), 'cuero', tinta=6.6, sombra=(3, 14, 12, .36), filo=(8, .2, .16))
    L.forma(caja(x0, y0, w, h, 14), 'cuero', vol='placa', tinta=7, sombra=(6, 22, 20, .4), filo=(9, .2, .16), bisel=18)
    L.forma(curva([(x0 - 46, y0 + 26), (x0 - 40, y0 - 34), (x0 + 60, y0 - 60), (cx, y0 - 72), (x0 + w - 60, y0 - 60), (x0 + w + 40, y0 - 34), (x0 + w + 46, y0 + 26)], True, 9, picos=(0, 6)), 'cuero', tinta=6.8, sombra=(3, 16, 14, .38), filo=(9, .2, .16))
    concha(L, cx, y0 + 18, 82, 'oro-vivo', 0, 56, 7, 4.6)
    # compartimentos
    m, a, b = 54, (w - 54 * 2 - 28 * 2) / 3, (h - 70 - 60 - 28 * 2) / 3
    centros = []
    for i in range(3):
        for j in range(3):
            x, y = x0 + m + j * (a + 28), y0 + 70 + i * (b + 28)
            z = L.forma(caja(x, y, a, b, 16), 'mar-azul', vol=(0, .2, .96), tinta=5, sombra=None, sube=-.16)
            L.brillo(elipse(x + a / 2, y + b * .42, a * .34, b * .30), 30, '#d8f0ff', .65)
            L.pon(L.mancha(caja(x, y, a, 30, 6)), '#1a2a6a', .35, z)
            L.pon(L.mancha(caja(x, y, 18, b, 6)), '#1a2a6a', .25, z)
            L.forma(caja(x + 4, y + b - 34, a - 8, 32, 8), 'corazon', tinta=3.6, sombra=None, dentro=z)
            L.sombra(L.mancha(elipse(x + a / 2, y + b - 32, a * .30, 9)), 0, 4, 5, .4)
            centros.append((x + a / 2, y + b - 38))
    p = centros
    concha(L, p[0][0], p[0][1] - 6, 176, 'almeja', 0, 56, 8, 5)
    caracol(L, p[1][0] - 6, p[1][1] - 74, 104, 'pez-sol', 0, tinta=5)
    torrecilla(L, p[2][0], p[2][1] - 16, 206, 104, 'mar-celeste', 0, 7, 4.4, rayas='#ffffff')
    cauri(L, p[3][0], p[3][1] - 88, 88, 'perla-miel', 0, 5)
    caracola(L, p[4][0] - 18, p[4][1] - 112, .66, 'estrella-rosa', 0, 1, 5)
    concha(L, p[5][0], p[5][1] - 6, 172, 'mar-celeste', 0, 56, 9, 5)
    torrecilla(L, p[6][0], p[6][1] - 14, 196, 122, 'estrella-rosa', 0, 6, 4.4, rayas='#fff0c0')
    caracol(L, p[7][0] + 6, p[7][1] - 74, 104, 'mar-celeste', 0, tinta=5, lado=-1, rayas='#ffffff')
    caracola(L, p[8][0] - 18, p[8][1] - 112, .66, 'pez-sol', 0, 1, 5)
    # puerta de vidrio, con sus bisagras a la izquierda y la perilla a la derecha
    xa, ya, wa, ha = x0 + 24, y0 + 42, w - 48, h - 80
    z = L.mancha(caja(xa, ya, wa, ha, 12))
    L.pon(z, '#dff4ff', .10)
    for d, g, f in ((330, 100, .22), (470, 30, .22), (900, 120, .18), (1060, 30, .18)):
        L.pon(L.mancha(np.array([(xa + d, ya), (xa + d + g, ya), (xa + d + g - 420, ya + ha), (xa + d - 420, ya + ha)], float)), '#ffffff', f, z)
    L.forma(caja(xa, ya, wa, ha, 14), 'madera-clara', menos=[caja(xa + 28, ya + 28, wa - 56, ha - 56, 8)], vol='placa', tinta=5.4, sombra=(2, 7, 7, .3), filo=(5, .22, .16))
    for hh in (.14, .50, .86):
        L.forma(caja(xa - 10, ya + ha * hh - 34, 20, 68, 8), 'oro-vivo', tinta=4, sombra=(1, 4, 3, .28))
    perla(L, xa + wa - 14, ya + ha * .5, 21, 'oro-vivo', 5, (2, 7, 6, .34))
    for i in (0, 4, 8):
        L.destello(p[i][0] + 56, p[i][1] - 170, 24, '#ffffff')
    return L.encuadra()


def pez_globo(px=1024):
    """Lámpara de papel de arroz en forma de pez globo, con espinitas suaves, colgada de su cuerda."""
    L = Lamina(1420, 1560, px, semilla=265, origen=(-20, -20))
    cx, cy, R = 690, 930, 430
    L.brillo(elipse(cx, cy, 450, 430), 76, '#fff3b0', .9)
    # rosetón, cuerda y tapa
    L.forma(elipse(cx, 40, 110, 32), 'oro-vivo', tinta=5.6, sombra=(1, 8, 7, .32), filo=(7, .24, .16))
    L.cinta(np.array([(cx, 60), (cx, cy - R - 16)], float), [20, 20], 'cordel', 4.6, (2, 8, 7, .3))
    for y in (180, 300):
        perla(L, cx, y, 25, 'estrella-naranja', 4.8)
    # cola
    aleta(L, [(cx + 380, cy - 30), (cx + 500, cy - 130), (cx + 610, cy - 160), (cx + 590, cy - 20), (cx + 620, cy + 110), (cx + 500, cy + 90)], 'estrella-naranja', 7, (cx + 380, cy + 6), 6)
    # espinas de la orilla
    def espina(x, y, g, l, a, dentro=None):
        q = gira(curva([(0, -a), (l * .56, -a * .5), (l, 0), (l * .56, a * .5), (0, a)], n=8), g) + [x, y]
        L.forma(q, 'caracol-crema', tinta=4.8 if l > 60 else 4, sombra=(1, 6, 5, .28), filo=(4, .2, .14), dentro=dentro)
    for g in np.arange(-84, 276, 18):
        v = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        espina(*(np.array([cx, cy]) + v * [R - 18, R * .94 - 18]), g, 96, 24)
    c = elipse(cx, cy, R, R * .94, 0, 160)
    z = L.forma(c, 'pez-sol', tinta=8, sombra=(5, 22, 18, .34), filo=(14, .16, .08), sube=.05)
    L.forma(curva([(cx - R - 20, cy + 70), (cx - 200, cy + 130), (cx, cy + 142), (cx + 200, cy + 130), (cx + R + 20, cy + 70), (cx + R, cy + R + 20), (cx - R, cy + R + 20)], True, 10), 'crema', tinta=0, sombra=None, dentro=z, sube=.06)
    L.brillo(elipse(cx, cy + 20, 280, 250), 80, '#fffbe4', .75)
    # costillas del farol de papel
    for h in np.linspace(-.80, .80, 9):
        rx = R * np.sqrt(1 - h * h)
        L.tinta(elipse(cx, cy + R * .94 * h, rx, 34 * np.sqrt(1 - h * h), de=4, a=176), 4, '#d49a28', dentro=z, vivo=0, opaco=.55, punta=(.05, .05))
        L.tinta(elipse(cx, cy + R * .94 * h + 6, rx, 34 * np.sqrt(1 - h * h), de=4, a=176), 3.4, '#ffffff', dentro=z, vivo=0, opaco=.6, punta=(.05, .05))
    for x, y, g in ((-250, -230, 225), (-90, -300, 255), (90, -300, 285), (250, -230, 315), (-330, -90, 195), (330, -90, -15), (0, -200, 270), (-170, 280, 120), (0, 310, 90), (170, 280, 60), (-310, 190, 155), (310, 190, 25)):
        espina(cx + x, cy + y, g, 46, 17)
    L.tinta(c, 8, '#6e420a', cerrada=True, vivo=.4)
    # tapa y argollas
    L.forma(curva([(cx - 104, cy - R * .94 + 34), (cx - 70, cy - R * .94 - 16), (cx, cy - R * .94 - 30), (cx + 70, cy - R * .94 - 16), (cx + 104, cy - R * .94 + 34), (cx, cy - R * .94 + 52)], True, 9), 'estrella-naranja', tinta=5.8, sombra=(1, 9, 8, .32), filo=(7, .2, .14))
    # aletas de los lados y de arriba
    for s in (-1, 1):
        x, y = (cx - 370, cy + 50) if s < 0 else (cx + 262, cy + 80)
        aleta(L, np.array([(s * 6, 0), (s * 92, -96), (s * 178, -70), (s * 168, 22), (s * 184, 108), (s * 74, 98)]) + [x, y], 'estrella-naranja', 5, (x, y), 5.8)
    _ojos(L, cx - 60, cy - 60, 2.05, iris='#c8781c', boca=None)
    L.forma(elipse(cx - 60, cy + 58, 42, 34), 'estrella-naranja', tinta=5.4, sombra=(1, 6, 5, .28), filo=(5, .2, .14))
    L.forma(elipse(cx - 60, cy + 60, 21, 16), 'corazon', vol=(0, .3, .9), tinta=4, sombra=None, color_tinta=NEGRO)
    # borla
    y = cy + R * .94
    perla(L, cx, y + 14, 27, 'estrella-naranja', 5)
    for i, a in enumerate(np.linspace(-20, 20, 7)):
        L.cinta(curva([(cx + a * .4, y + 34), (cx + a * 1.2, y + 90), (cx + a * 1.7, y + 146)]), [10, 13, 9], ('estrella-naranja', 'pez-sol')[i % 2], 3, None)
    return L.encuadra()


def candelabro(px=1024):
    """Candelabro de ramas de coral con perlas que alumbran y sartas de perlitas."""
    L = Lamina(1620, 1480, px, semilla=266, origen=(-20, -20))
    cx = 790
    L.brillo(elipse(cx, 800, 500, 380), 84, '#ffe0ec', .8)
    L.forma(elipse(cx, 40, 120, 34), 'caracol-crema', tinta=5.6, sombra=(1, 8, 7, .32), filo=(7, .22, .14))
    tubos(L, cadena(np.array([(cx, 66), (cx, 380)], float), 0, largo=52, ancho=36, grueso=6.4), 'oro-vivo', 3.4, (2, 8, 7, .32))
    # ramas: de atrás hacia adelante
    luces = []
    brazos = ((-1, 210, 700, 60), (1, 210, 700, 60), (-1, 640, 640, 88), (1, 640, 640, 88), (-1, 430, 760, 96), (1, 430, 760, 96))
    for s, dx, y1, w in brazos:
        q = curva([(cx + s * 20, 940), (cx + s * dx * .42, 1060 if dx > 300 else 1000), (cx + s * dx * .84, 1010 if dx > 300 else 940), (cx + s * dx * 1.0, 860 if dx > 300 else 820), (cx + s * dx, y1)], n=20)
        coral(L, *(q[len(q) * 52 // 100]), 250, s * 26, int(dx + s), tinta=5, grueso=.17, niveles=1)
        z = L.cinta(q, [w * 1.0, w * .9, w * .78, w * .66, w * .6], 'coral-rosa', 6.2, (4, 16, 14, .36), filo=(8, .2, .14))
        e = densa(q, cada=3)
        n = normales(e)
        g = np.random.default_rng(int(dx) + s)
        for i in range(12, len(e) - 6, 9):
            L.pon(L.mancha(elipse(*(e[i] + n[i] * g.uniform(-.3, .3) * w * .7), 5.4, 4.6)), '#a83a66', .55, z)
        luces.append((cx + s * dx, y1, w))
    # tronco
    for dx, y, h, a, k in ((-60, 640, 260, -34, 3), (60, 640, 260, 34, 8)):
        coral(L, cx + dx, y, h, a, k, tinta=5.2)
    z = L.forma(curva([(cx - 62, 400), (cx, 372), (cx + 62, 400), (cx + 58, 560), (cx + 92, 700), (cx + 84, 860), (cx + 130, 960), (cx + 70, 1060), (cx, 1090), (cx - 70, 1060), (cx - 130, 960), (cx - 84, 860), (cx - 92, 700), (cx - 58, 560)], True, 11), 'coral-rosa', tinta=7, sombra=(4, 18, 15, .38), filo=(11, .2, .14))
    g = np.random.default_rng(2)
    for _ in range(46):
        L.pon(L.mancha(elipse(cx + g.uniform(-90, 90), g.uniform(420, 1060), 6, 5)), '#a83a66', .5, z)
    concha(L, cx, 980, 190, 'caracol-crema', 0, 58, 8, 5.6)
    perla_viva(L, cx, 950, 52, 5.6)
    # sartas de perlitas entre las luces
    orden = sorted(luces)
    for (xa, ya, _), (xb, yb, _) in zip(orden[:-1], orden[1:]):
        if xb - xa < 260 and xa * xb:
            c = curva([(xa, ya + 50), ((xa + xb) / 2, max(ya, yb) + 130), (xb, yb + 50)], n=20)
            for p in densa(c, cada=27)[1:-1]:
                perla_viva(L, *p, 12, 3, (1, 4, 3, .28))
    # cada luz en su conchita
    for x, y, w in luces:
        L.brillo(elipse(x, y - 60, 120, 120), 40, '#fff3b0', .95)
        concha(L, x, y + 46, 112, 'caracol-crema', 0, 60, 6, 5, orejas=False)
        zl = L.forma(elipse(x, y - 58, 56, 56), 'perla-miel', tinta=5.2, sombra=(1, 8, 7, .28), sube=.08)
        L.brillo(elipse(x, y - 52, 26, 26), 12, '#fffdf0', .95)
        L.pon(L.mancha(elipse(x - 20, y - 80, 13, 10, -30)), '#ffffff', .95, zl)
        L.forma(curva([(x - 62, y - 14), (x - 30, y + 6), (x, y - 4), (x + 30, y + 6), (x + 62, y - 14), (x + 44, y + 26), (x, y + 40), (x - 44, y + 26)], True, 8), 'caracol-crema', tinta=4.6, sombra=(1, 6, 5, .28), filo=(5, .22, .14))
    # remate de abajo
    L.cinta(np.array([(cx, 1080), (cx, 1130)], float), [16, 12], 'oro-vivo', 4, None)
    for y, r in ((1150, 28), (1204, 21), (1246, 15)):
        perla_viva(L, cx, y, r, 4.4)
    for x, y, r in ((90, 420, 26), (150, 350, 15), (1450, 420, 24), (1400, 340, 14), (cx + 330, 1220, 20), (cx - 330, 1230, 22)):
        burbuja(L, x, y, r, color='#ffd8ec')
    return L.encuadra()


def ballena(px=1024):
    """Ballena azul hecha de burbujas, con chorro de estrellas y sombrero de alga, colgada de dos hilos."""
    L = Lamina(1960, 1560, px, semilla=267, origen=(-100, -20))
    cx = 720
    # aro y dos hilos
    L.forma(elipse(cx + 60, 44, 44, 44), 'oro-vivo', menos=[elipse(cx + 60, 44, 25, 25)], tinta=5.4, sombra=(1, 7, 6, .32), filo=(5, .24, .16))
    ganchos = ((cx - 250, 706), (cx + 370, 790))
    for x, y in ganchos:
        L.cinta(np.array([(cx + 60, 84), (x, y)], float), [9, 9], 'cordel', 3.4, (1, 5, 4, .26))
    # cola
    cola = curva([(cx + 838, 752), (cx + 720, 700), (cx + 610, 560), (cx + 640, 520), (cx + 760, 540), (cx + 856, 610), (cx + 952, 530), (cx + 1076, 500), (cx + 1096, 542), (cx + 1000, 690), (cx + 900, 748)], True, 11, picos=(5, ))
    cuerpo = curva([(cx - 640, 1030), (cx - 600, 850), (cx - 420, 720), (cx - 150, 670), (cx + 180, 700), (cx + 440, 810), (cx + 630, 880), (cx + 744, 830), (cx + 800, 716), (cx + 880, 712), (cx + 890, 860), (cx + 800, 1030), (cx + 560, 1170), (cx + 260, 1270), (cx - 100, 1310), (cx - 420, 1260), (cx - 590, 1160)], True, 13)
    def de_burbujas(orilla, semilla, mat, rmin, rmax, n):
        """Silueta rellena de burbujas apretadas, cada una con su luz."""
        z = L.forma(orilla, mat, tinta=7.4, sombra=(6, 24, 20, .34), filo=(14, .2, .16))
        g = np.random.default_rng(semilla)
        a, b = orilla.min(0), orilla.max(0)
        lin = np.asarray(orilla, np.float32)
        hechas = []
        for r0 in np.linspace(rmax, rmin, 9):
            for _ in range(n):
                p = g.uniform(a, b)
                d = cv2.pointPolygonTest(lin, (float(p[0]), float(p[1])), True)
                if d < r0 * .55 or any(np.hypot(p[0] - x, p[1] - y) < (r + r0) * .93 for x, y, r in hechas):
                    continue
                hechas.append((*p, r0))
        for x, y, r in hechas:
            q = L.mancha(elipse(x, y, r))
            L.pon(q, '#e4f6ff', .22, z)
            L.tinta(elipse(x, y, r), max(r * .055, 2.4), '#ffffff', cerrada=True, dentro=z, vivo=.3, opaco=.55)
            L.tinta(elipse(x, y, r * .95, de=-10, a=130), max(r * .07, 2.4), '#3a5ab8', dentro=z, vivo=0, opaco=.45, punta=(.4, .4))
            L.tinta(elipse(x, y, r * .68, de=196, a=258), max(r * .14, 3), '#ffffff', dentro=z, vivo=0, opaco=.95, punta=(.4, .4))
        return z
    z = de_burbujas(cuerpo, 8, 'mar-azul', 17, 92, 260)
    de_burbujas(cola, 3, 'mar-azul', 14, 44, 160)
    for x, y in ganchos:
        perla(L, x, y, 17, 'oro-vivo', 4.4)
    # panza
    panza = curva([(cx - 660, 1100), (cx - 460, 1090), (cx - 200, 1130), (cx + 100, 1150), (cx + 360, 1126), (cx + 560, 1070), (cx + 760, 940), (cx + 800, 1100), (cx + 560, 1230), (cx + 200, 1330), (cx - 200, 1340), (cx - 560, 1260)], True, 11, picos=(6, ))
    zp = L.forma(panza, 'panza-mar', tinta=0, sombra=None, dentro=z)
    L.tinta(curva([(cx - 640, 1098), (cx - 460, 1090), (cx - 200, 1130), (cx + 100, 1150), (cx + 360, 1126), (cx + 560, 1070), (cx + 756, 944)]), 5, '#365a80', dentro=z, vivo=0, opaco=.8, punta=(.05, .1))
    for i, d in enumerate((40, 78, 114)):
        L.tinta(curva([(cx - 540 + i * 40, 1110 + d), (cx - 200, 1144 + d), (cx + 100, 1160 + d), (cx + 400 - i * 70, 1116 + d)]), 4.4, '#8aaccc', dentro=zp, vivo=0, opaco=.8, punta=(.1, .2))
    L.tinta(cuerpo, 7.4, '#182a6a', cerrada=True, vivo=.45)
    # aleta
    L.forma(curva([(cx - 70, 1120), (cx + 60, 1110), (cx + 150, 1220), (cx + 190, 1370), (cx + 60, 1340), (cx - 60, 1240)], True, 11), 'mar-azul', tinta=6.4, sombra=(3, 14, 12, .36), filo=(9, .2, .14))
    # cara: nivel de la boca sobre la panza
    for x in (cx - 500, cx - 236):
        L.pon(L.mancha(elipse(x, 960, 40, 54)), NEGRO)
        L.pon(L.mancha(elipse(x, 980, 26, 26)), '#5a7ae8', .85)
        L.pon(L.mancha(elipse(x - 12, 938, 16, 19)), '#ffffff')
        L.pon(L.mancha(elipse(x + 14, 985, 8, 9)), '#ffffff', .95)
    for x in (cx - 566, cx - 156):
        L.brillo(elipse(x, 1040, 42, 27), 12, '#ff7ab0', .9)
    b = curva([(cx - 430, 1024), (cx - 368, 1038), (cx - 306, 1024), (cx - 326, 1084), (cx - 368, 1100), (cx - 410, 1084)], True, 9, picos=(0, 2))
    zb = L.forma(b, 'corazon', vol=(0, 0, 1), tinta=5.2, sombra=None, color_tinta=NEGRO)
    L.pon(L.mancha(elipse(cx - 368, 1096, 32, 18)), '#ff9ab0', 1, zb)
    # sombrero de alga
    hx, hy = cx - 470, 770
    for q, w in (([(hx - 60, hy), (hx - 170, hy - 30), (hx - 240, hy + 60), (hx - 300, hy + 40)], 70), ([(hx + 60, hy - 30), (hx + 170, hy - 90), (hx + 250, hy - 40), (hx + 320, hy - 80)], 70), ([(hx - 20, hy - 40), (hx - 80, hy - 140), (hx - 30, hy - 230), (hx - 90, hy - 300)], 74), ([(hx + 10, hy - 40), (hx + 40, hy - 150), (hx + 110, hy - 200), (hx + 90, hy - 290)], 66)):
        alga(L, q, w, tinta=4.8)
    L.forma(gira(elipse(hx, hy - 6, 170, 48), -16, (hx, hy - 6)), 'alga', tinta=6, sombra=(2, 11, 10, .36), filo=(7, .2, .14))
    estrella_de_mar(L, hx + 20, hy - 26, 62, 10, 'estrella-naranja', 4.6)
    # chorro de estrellas
    sx, sy = cx + 30, 668
    L.forma(elipse(sx, sy + 8, 52, 17, 4), 'mar-azul', tinta=5, sombra=None, sube=-.2)
    for s in (-1, 1):
        L.cinta(curva([(sx + s * 8, sy), (sx + s * 26, sy - 130), (sx + s * 100, sy - 220), (sx + s * 190, sy - 190), (sx + s * 214, sy - 120)]), [22, 32, 34, 28, 14], 'hielo', 5, (1, 7, 6, .26), filo=(5, .2, .14))
    for x, y, r, k in ((0, -210, 56, 0), (-130, -260, 38, 16), (136, -268, 40, -14), (-234, -150, 34, 10), (240, -160, 36, -20), (-54, -330, 27, 24), (70, -346, 30, -8), (0, -100, 26, 12)):
        estrella(L, sx + x, sy + y, r, 'pez-sol', 4.8, giro=k)
    for x, y, r in ((90, 560, 34), (40, 470, 20), (1620, 1140, 34), (1560, 1220, 21), (1660, 1050, 17), (300, 1420, 28), (380, 1470, 16)):
        burbuja(L, x, y, r)
    burbuja(L, 1450, 1330, 30, orilla=corazon(1450, 1330, 34))
    return L.encuadra()
