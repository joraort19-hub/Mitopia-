"""Objetos grandes de Aldea Aurora: piñata de reno, iglú, envolvedora, chimenea, lámpara de estalactitas y palacio de hielo."""
import numpy as np

from adornos import corazon, monyo, vela
from invierno import HIELO, NIEVE, carambano, copo, nevado, pelusa, peluche
from lamina import Lamina, caja, curva, densa, elipse, gira
from naturaleza import de_tabla
from objetos_de_aurora import _arcoiris, _cascabel, _mota
from objetos_del_centro import NEGRO, hojita
from orfebre import Torno, estrella, perla, torneado


def _flecos(L, orilla, colores, alto=46, ancho=24, paso_=.80, tinta=3.2, semilla=1):
    """Viste una silueta con hileras de papel crepé picado, de abajo hacia arriba, como una piñata."""
    q = np.asarray(orilla, float)
    z = L.forma(q, colores[0], tinta=5.6, sombra=(5, 18, 15, .36), filo=None)
    x0, y0 = q.min(0)
    x1, y1 = q.max(0)
    r = np.random.default_rng(semilla)
    filas = int((y1 - y0) / (alto * paso_)) + 1
    N = L.infla(z)
    for i in range(filas, -1, -1):
        y = y0 + i * alto * paso_ - alto * .3
        m = colores[(i // 2) % len(colores)]
        n = int((x1 - x0) / ancho) + 2
        for j in range(n):
            x = x0 + (j + .5 * (i % 2)) * ancho - ancho * .5
            h = alto * r.uniform(1.0, 1.18)
            t = curva([(x, y), (x + ancho * 1.04, y), (x + ancho * 1.0, y + h * .72), (x + ancho * .62, y + h), (x + ancho * .08, y + h * .74)], True, 5, picos=(0, 1, 3))
            zt = L.mancha(t)
            if not L.cruce(zt, z).any():
                continue
            a = np.clip(int(zt.y0 + zt.alto / 2 - z.y0), 0, z.alto - 1), np.clip(int(zt.x0 + zt.ancho / 2 - z.x0), 0, z.ancho - 1)
            v = N[a]
            L.forma(t, m, vol=(float(v[0]) * .9, float(v[1]) * .9 - .12, max(float(v[2]), .25)), tinta=tinta * .62, sombra=(0, 5, 4, .22), filo=None, dentro=z, sube=r.uniform(-.05, .05))
    L.tinta(q, 5.6, de_tabla(colores[0], 0), cerrada=True, vivo=.4)
    return z


def pinata(px=1024):
    """Piñata de reno polar: papel crepé picado, cuernos de cartón, nariz de pompón y listones en la panza."""
    L = Lamina(1420, 1500, px, semilla=241, origen=(-20, -20))
    papel, claro = 'papel-crema', 'papel-miel'
    # cuerda con argolla
    L.cinta(np.array([(690, 40), (690, 560)], float), [15, 15], 'cordel', 4, (2, 8, 7, .3))
    L.forma(elipse(690, 48, 40, 40), 'oro-vivo', menos=[elipse(690, 48, 22, 22)], tinta=5, sombra=(1, 7, 6, .34), filo=(5, .24, .18))
    # listones que cuelgan de la panza
    for i, x in enumerate(np.linspace(480, 940, 9)):
        c = ('tela-celeste', 'corazon', 'sol', 'pluma-rosa', 'fieltro-verde')[i % 5]
        l = 250 + 60 * ((i * 7) % 4)
        t = np.linspace(0, 1, 50)
        q = np.stack([x + 20 * np.sin(t * 9 + i) * (0.3 + t), 900 + l * t], 1)
        L.cinta(q, [24, 26, 24], c, 4, (2, 8, 7, .28), filo=(4, .2, .15), redondas=False)
    # patas de atrás, patas de adelante
    pata = lambda x, y, g: gira(curva([(-62, 0), (62, 0), (58, 120), (50, 262), (-50, 262), (-58, 120)], True, 9, picos=(0, 1, 3, 4)), g) + [x, y]
    for x, g in ((450, 6), (900, -7)):
        _flecos(L, pata(x, 850, g), (papel, claro), 40, 24, semilla=int(x))
        p = gira(np.array([[0, 262.0]]), g)[0] + [x, 850]
        L.forma(gira(caja(-54, -22, 108, 62, 14), g) + p, 'cuero', tinta=5.4, sombra=(2, 9, 8, .34), filo=(6, .18, .15))
    # cola
    _flecos(L, curva([(1010, 660), (1070, 590), (1130, 570), (1140, 630), (1080, 720), (1020, 740)], True, 10), ('felpa-papel', papel), 30, 20, semilla=9)
    cuerpo = curva([(380, 760), (390, 620), (520, 560), (760, 560), (960, 580), (1050, 680), (1040, 840), (940, 930), (680, 950), (450, 920)], True, 13)
    _flecos(L, cuerpo, (papel, claro), 48, 27, semilla=2)
    for x, g in ((540, 8), (990, -9)):
        _flecos(L, pata(x, 850, g), (claro, papel), 40, 24, semilla=int(x))
        p = gira(np.array([[0, 262.0]]), g)[0] + [x, 850]
        L.forma(gira(caja(-54, -22, 108, 62, 14), g) + p, 'cuero', tinta=5.4, sombra=(2, 9, 8, .34), filo=(6, .18, .15))
    # manta con copo
    manta = curva([(610, 556), (700, 548), (800, 552), (822, 690), (820, 800), (712, 830), (600, 800), (598, 690)], True, 10, picos=(0, 2))
    z = L.forma(manta, 'fieltro-rojo', tinta=5.6, sombra=(2, 12, 10, .36), filo=(8, .18, .15))
    L.tinta(np.array([710, 690]) + (manta - [710, 690]) * .88, 6, '#ffcf3f', cerrada=True, dentro=z, vivo=0)
    copo(L, 710, 700, 84, NIEVE, 4.4, w=.16)
    # cuernos de cartón, con su canto
    for s, d in ((1, 34), (-1, 0)):
        f = lambda p: np.asarray(p, float) * [1, 1] + [d * 1.0, 0]
        ast = curva([(340, 330), (330, 250), (270, 220), (220, 160), (232, 130), (290, 170), (312, 180), (296, 110), (312, 66), (344, 90), (352, 160), (380, 180), (402, 90), (436, 60), (456, 90), (440, 180), (470, 170), (520, 120), (546, 136), (520, 200), (450, 246), (404, 260), (400, 330)], True, 7)
        q = f(ast) + ([70, 8] if s > 0 else [0, 0])
        L.forma(q + [7, 7], 'cuero', tinta=5, sombra=(3, 12, 10, .34) if s < 0 else None, sube=-.2)
        L.forma(q, 'madera-clara' if s < 0 else 'cuero', vol='placa', tinta=5.4, sombra=None, filo=(6, .2, .16), sube=0 if s < 0 else -.08)
    # cuello y cabeza
    cuello = curva([(420, 760), (380, 620), (330, 500), (420, 420), (520, 470), (600, 600), (580, 720)], True, 11)
    _flecos(L, cuello, (papel, claro), 42, 25, semilla=4)
    for s, g in ((1, -14), (-1, 0)):                                                                      # orejas
        q = gira(curva([(0, 34), (70, -34), (170, -44), (196, -8), (120, 40), (40, 60)], True, 10, picos=(3, )), g) + [476, 368]
        _flecos(L, q, (claro, papel), 28, 19, semilla=5) if s < 0 else L.forma(q + [10, -26], papel, tinta=5, sombra=None, sube=-.15)
        if s < 0:
            L.forma(gira(curva([(40, 26), (90, -14), (156, -22), (110, 20)], True, 9), g) + [476, 368], 'pluma-rosa', tinta=3.8, sombra=None)
    cabeza = curva([(494, 400), (440, 320), (330, 306), (232, 360), (150, 440), (96, 520), (110, 590), (200, 624), (320, 606), (430, 560), (490, 490)], True, 12)
    _flecos(L, cabeza, (claro, papel), 38, 23, semilla=6)
    # hocico blanco, ojo, boca
    hoc = curva([(92, 520), (150, 458), (230, 470), (260, 540), (220, 612), (130, 606)], True, 11)
    _flecos(L, hoc, ('felpa-papel', 'felpa-papel'), 28, 18, semilla=8)
    x, y = 330, 420
    L.pon(L.mancha(elipse(x, y, 27, 36)), NEGRO)
    L.pon(L.mancha(elipse(x, y + 12, 18, 18)), '#6a4a9a', .85)
    L.pon(L.mancha(elipse(x - 8, y - 14, 11, 13)), '#ffffff')
    L.pon(L.mancha(elipse(x + 9, y + 16, 5, 6)), '#ffffff', .95)
    for d in (0, 1, 2):
        L.tinta(curva([(x + 18 + d * 6, y - 28 + d * 9), (x + 34 + d * 7, y - 42 + d * 11), (x + 46 + d * 7, y - 46 + d * 13)]), 6, NEGRO, vivo=0, punta=(.05, .6))
    L.brillo(elipse(290, 500, 40, 24), 11, '#ff6b8a', .7)
    L.tinta(curva([(128, 574), (176, 590), (226, 566)]), 7, NEGRO, vivo=0, punta=(.15, .2))
    _mota(L, 98, 500, 62, 'corazon', 5.6, semilla=3, pelos=36, colores=('#ffb8c0', '#8a1024'))                 # nariz de pompón
    # collar de cascabel
    L.cinta(curva([(352, 604), (420, 660), (500, 660), (570, 606), (590, 556)]), [34, 42, 42, 36, 28], 'fieltro-rojo', 5.4, (2, 10, 9, .36), filo=(6, .2, .15))
    _cascabel(L, 462, 736, 50)
    g = np.random.default_rng(5)
    for i in range(24):                                                                                        # confeti nevado
        x, y = g.uniform(20, 1360), g.uniform(60, 1420)
        if (190 < x < 1190 and 30 < y < 1260) or (20 < x < 300 and 380 < y < 680):
            continue
        L.forma(gira(caja(-11, -7, 22, 14, 3), g.uniform(0, 180)) + [x, y], ('tela-celeste', 'corazon', 'sol', 'pluma-rosa')[i % 4], vol='placa', tinta=2.8, sombra=None) if i % 3 else copo(L, x, y, 21, HIELO, 2.6, sombra=None)
    return L.encuadra()


def iglu(px=1024):
    """Iglú de bloques para Mitpets, con entrada en arco, ventana redonda encendida, banderín y tapete de lana."""
    L = Lamina(1560, 1220, px, semilla=242, origen=(-20, -20))
    cx, piso, R, H = 850, 1000, 580, 640
    L.sombra(L.mancha(elipse(cx - 60, piso + 26, 680, 60)), 0, 0, 20, .22)
    # banderín
    L.cinta(np.array([(cx + 60, 400), (cx + 60, 90)], float), [18, 15], 'cuero', 4.6, (2, 8, 7, .3))
    q = curva([(cx + 66, 96), (cx + 170, 120), (cx + 280, 172), (cx + 170, 204), (cx + 66, 236)], True, 8, picos=(0, 2, 4))
    zb = L.forma(q, 'pluma-rosa', tinta=5.4, sombra=(3, 10, 9, .32), filo=(7, .2, .15))
    L.forma(corazon(cx + 134, 166, 27), 'crema', tinta=3.6, sombra=None, dentro=zb)
    perla(L, cx + 60, 86, 18, 'oro-vivo', 4.6)
    # cúpula: hiladas de bloques en la esfera
    P = lambda a, h: np.array([cx + R * np.sin(np.radians(a)) * np.cos(h), piso - H * np.sin(h) + 60 * np.cos(np.radians(a)) * np.cos(h) - 40])
    borde = np.concatenate([np.array([P(-90, h) for h in np.linspace(0, np.pi / 2, 50)]), np.array([P(90, h) for h in np.linspace(np.pi / 2, 0, 50)]), np.array([P(a, 0) for a in np.linspace(90, -90, 60)])])
    z = L.forma(borde, NIEVE, tinta=7.4, sombra=(5, 20, 17, .36), filo=None)
    r = np.random.default_rng(4)
    hs = np.linspace(0, 1.40, 8)
    for i, (h0, h1) in enumerate(zip(hs[:-1], hs[1:])):
        n = int(round(10 * np.cos(h0) + 2))
        for j in range(-1, n + 1):
            a0, a1 = -90 + 180 * (j + .5 * (i % 2)) / n, -90 + 180 * (j + 1 + .5 * (i % 2)) / n
            a0, a1 = np.clip([a0, a1], -90, 90)
            if a1 - a0 < 2:
                continue
            q = np.concatenate([np.array([P(a, h0 + .012) for a in np.linspace(a0 + .7, a1 - .7, 7)]), np.array([P(a, h1 - .012) for a in np.linspace(a1 - .7, a0 + .7, 7)])])
            m = np.radians((a0 + a1) / 2)
            h = (h0 + h1) / 2
            L.forma(q, NIEVE, vol=(np.sin(m) * np.cos(h) * .8, -np.sin(h) * .75 - .06, .55 + .3 * np.cos(m)), tinta=4, sombra=None, dentro=z, filo=(8, .24, .16), sube=r.uniform(-.06, .05), redondo=1)
    tapa = np.array([P(a, 1.40) for a in np.linspace(-90, 90, 20)])
    L.forma(np.concatenate([tapa, curva([tapa[-1], (cx, piso - H - 64), tapa[0]], n=12)[1:-1]]), NIEVE, tinta=5, sombra=(0, 6, 5, .25), filo=(7, .16, .12))
    L.tinta(borde, 7.4, de_tabla(NIEVE, 0), cerrada=True, vivo=.4)
    # ventana redonda
    x, y = cx + 300, 660
    L.brillo(elipse(x, y, 130, 130), 34, '#fff3b0', .85)
    L.forma(elipse(x, y, 96, 100), HIELO, tinta=6, sombra=(1, 9, 8, .32), filo=(9, .24, .16))
    zv = L.forma(elipse(x, y, 68, 72), 'sol', vol=(0, 0, 1), tinta=5, sombra=None, sube=.18)
    L.brillo(elipse(x, y, 34, 36), 14, '#fffbe0', .9)
    for a in (0, 90):
        L.tinta(gira(np.array([(x - 72, y), (x + 72, y)]), a, (x, y)), 11, '#6a90c8', dentro=zv, vivo=0, punta=None)
    # túnel de entrada
    ex, ey = cx - 270, piso + 30
    fuera = np.concatenate([elipse(ex + 90, ey - 224, 276, 246, 0, 50, de=180, a=360), [(ex + 366, ey - 26), (ex - 186, ey - 26)]])
    L.forma(fuera, NIEVE, tinta=6.4, sombra=(6, 14, 14, .36), filo=(10, .16, .14), sube=-.10)
    frente = np.concatenate([elipse(ex, ey - 226, 272, 254, 0, 60, de=180, a=360), [(ex + 272, ey), (ex - 272, ey)]])
    hueco = np.concatenate([elipse(ex, ey - 206, 176, 170, 0, 60, de=180, a=360), [(ex + 176, ey), (ex - 176, ey)]])
    L.forma(frente, NIEVE, menos=[hueco], tinta=6.6, sombra=(5, 16, 14, .36), filo=(10, .2, .16))
    zh = L.mancha(hueco)
    t = np.clip((zh.xy[1] - (ey - 376)) / 376, 0, 1)[..., None]
    L.pon(zh, np.array([.20, .30, .60]) * (1 - t) + np.array([.98, .80, .46]) * t)
    L.brillo(elipse(ex, ey - 60, 130, 80), 40, '#ffe28a', .85)
    L.tinta(hueco, 6, '#3a5a9a', cerrada=True, vivo=.2)
    for g in np.linspace(180, 360, 8)[1:-1]:                                                                # dovelas
        c, s = np.cos(np.radians(g)), np.sin(np.radians(g))
        L.tinta(np.array([(ex + 178 * c, ey - 206 + 172 * s), (ex + 270 * c, ey - 226 + 252 * s)]), 5, '#6a90c8', vivo=0, opaco=.85, punta=None)
    for s in (-1, 1):
        for h in (ey - 210, ey - 104):
            L.tinta(np.array([(ex + s * 177, h), (ex + s * 271, h)]), 5, '#6a90c8', vivo=0, opaco=.85, punta=None)
    nevado(L, elipse(ex, ey - 226, 268, 250, 0, 60, de=206, a=334), 44, 34, 7, 3, tinta=5.6)
    for i, g in enumerate((222, 246, 270, 294, 318)):                                                        # carámbanos de la entrada
        x, y = ex + 176 * np.cos(np.radians(g)), ey - 206 + 170 * np.sin(np.radians(g))
        carambano(L, x, y - 6, 26, (58, 78, 66, 84, 54)[i], tinta=3.4, sombra=None)
    # cobija adentro y tapete
    L.forma(curva([(ex - 150, ey - 6), (ex - 110, ey - 78), (ex - 10, ey - 60), (ex + 90, ey - 84), (ex + 150, ey - 6)], True, 9, picos=(0, 4)), 'tela-celeste', tinta=5, sombra=None, dentro=zh, filo=(6, .2, .14))
    tap = np.array([(ex - 190, ey - 4), (ex + 190, ey - 4), (ex + 262, ey + 130), (ex - 262, ey + 130)], float)
    for i in range(27):
        p = tap[3] + (tap[2] - tap[3]) * (i + .5) / 27
        L.cinta(np.array([p - [0, 6], p + [(-.5 + i / 27) * 14, 34]]), [13, 10], 'algodon-crema', 3, None)
    zt = L.forma(tap, 'fieltro-rojo', vol=(0, -.2, 1), tinta=6, sombra=(1, 10, 9, .28), filo=(7, .2, .15))
    f = lambda u, v: tap[0] * (1 - u) * (1 - v) + tap[1] * u * (1 - v) + tap[2] * u * v + tap[3] * (1 - u) * v
    for v, c, w in ((.14, '#fff6e6', 11), (.86, '#fff6e6', 13), (.26, '#ffcf3f', 6), (.74, '#ffcf3f', 7)):
        L.tinta(np.array([f(0, v), f(1, v)]), w, c, dentro=zt, vivo=0, punta=None)
    for u in np.linspace(.09, .91, 8):
        L.forma(np.array([f(u - .045, .5), f(u, .33), f(u + .045, .5), f(u, .67)]), ('crema', 'sol')[int(u * 20) % 2], tinta=3, sombra=None, vol=(0, 0, 1))
    # nieve al pie y destellos
    nevado(L, curva([(cx + 190, piso + 28), (cx + 420, piso + 30), (cx + 640, piso + 8)]), 56, 12, 5, 6, tinta=5.6)
    nevado(L, curva([(ex - 380, ey + 14), (ex - 300, ey + 20), (ex - 214, ey + 16)]), 48, 10, 3, 8, tinta=5.4)
    for x, y, s in ((cx - 220, 330, 26), (cx + 400, 420, 24), (cx + 120, 560, 22), (cx + 500, 800, 20)):
        L.destello(x, y, s, '#ffffff')
    for x, y, r in ((130, 300, 34), (260, 170, 24), (1390, 260, 32)):
        copo(L, x, y, r, HIELO, 2.8, giro=x % 40, sombra=None)
    return L.encuadra()


def _regalo(L, x, y, w, h, papel, liston, raya=None):
    """Caja de regalo de frente, con papel a rayas, listón y moño."""
    z = L.forma(caja(x - w / 2, y - h, w, h, 8), papel, vol='placa', tinta=5.2, sombra=(3, 11, 9, .34), filo=(6, .2, .15))
    if raya:
        for a in np.arange(-w, w * 1.5, 40):
            L.pon(L.mancha(np.array([(x + a, y - h), (x + a + 18, y - h), (x + a + 18 - h * .5, y), (x + a - h * .5, y)])), raya, .9, z)
    L.tinta(caja(x - w / 2, y - h, w, h, 8), 5.2, de_tabla(papel, 0), cerrada=True, vivo=.4)
    L.cinta(np.array([(x, y - h + 3), (x, y - 3)]), [26, 26], liston, 4, (2, 4, 4, .28), filo=(4, .22, .15), redondas=False)
    monyo(L, (x, y - h - 4), w / 190, liston, tinta=4.4)


def envolvedora(px=1024):
    """Máquina redonda que envuelve regalos: rollo de papel, brazo que hace moños, palanca y banda de salida."""
    L = Lamina(1620, 1420, px, semilla=243, origen=(-20, -20))
    cx, cy, R, piso = 600, 700, 400, 1290
    m = dict(sombra=(5, 18, 15, .38), filo=(11, .2, .16))
    L.sombra(L.mancha(elipse(780, piso + 14, 700, 40)), 0, 0, 18, .22)
    # patas
    for x in (cx - 250, cx + 190):
        L.forma(curva([(x - 50, 1000), (x + 50, 1000), (x + 60, 1210), (x + 92, 1262), (x + 88, piso), (x - 88, piso), (x - 92, 1262), (x - 60, 1210)], True, 9, picos=(0, 1, 4, 5)), 'plata', tinta=6, **m)
    # banda de salida con sus rodillos
    for x in (1060, 1410):
        L.cinta(np.array([(x, 1130), (x, piso - 6)], float), [44, 50], 'plata', 5.6, (3, 10, 9, .34), filo=(6, .24, .18))
        L.forma(caja(x - 60, piso - 26, 120, 30, 10), 'plata', tinta=5, sombra=None)
    L.forma(caja(860, 1060, 660, 96, 48), 'carbon', tinta=6.4, **m)
    for x in np.linspace(912, 1468, 6):
        L.forma(elipse(x, 1108, 31, 31), 'plata', tinta=4.4, sombra=None, filo=(5, .24, .18))
        perla(L, x, 1108, 9, 'oro-vivo', 2.8, None)
    # rollo de papel arriba, con el papel que entra a la máquina
    L.cinta(np.array([(cx - 250, 380), (cx - 250, 190)], float), [40, 36], 'plata', 5.4, (3, 10, 9, .34))
    L.cinta(np.array([(cx + 190, 380), (cx + 190, 190)], float), [40, 36], 'plata', 5.4, (3, 10, 9, .34))
    L.cinta(np.array([(cx - 290, 170), (cx + 232, 170)], float), [30, 30], 'oro-vivo', 5, (0, 6, 5, .3))
    rollo = caja(cx - 210, 70, 370, 200, 30)
    z = L.forma(rollo, 'tela-celeste', tinta=6.4, **m)
    for a in np.arange(-60, 480, 62):                                                                        # rayas que giran con el rollo
        q = np.stack([cx - 210 + a + 30 * np.sin(np.linspace(-1.2, 1.2, 20)), np.linspace(68, 272, 20)], 1)
        L.tinta(q, 27, '#fff8ef', dentro=z, vivo=0, opaco=.95, punta=None)
    L.tinta(rollo, 6.4, '#2c5a80', cerrada=True, vivo=.4)
    L.brillo(elipse(cx - 30, 104, 150, 12), 8, '#ffffff', .8)
    hoja_ = np.array([(cx - 186, 236), (cx + 136, 236), (cx + 126, 340), (cx - 176, 340)], float)
    z = L.forma(hoja_, 'tela-celeste', vol=(0, .3, .95), tinta=5, sombra=(2, 9, 8, .3))
    for a in np.arange(-150, 160, 62):
        L.tinta(np.array([(cx + a, 236), (cx + a * .95, 340)]), 24, '#fff8ef', dentro=z, vivo=0, opaco=.95, punta=None)
    for s in (-1, 1):
        x = cx - 30 + s * 252
        L.forma(elipse(x, 170, 44, 96), 'oro-vivo', tinta=5.6, sombra=(2, 9, 8, .34), filo=(7, .24, .18))
        perla(L, x, 170, 20, 'corazon', 4.4)
    # cuerpo
    z = L.forma(elipse(cx, cy, R, R), 'corazon', tinta=8, **m)
    L.brillo(gira(elipse(cx - 190, cy - 240, 130, 46), -40, (cx - 190, cy - 240)), 16, '#ffffff', .8)
    q = elipse(cx, cy + 20, R, 96, 0, 80, de=0, a=180)                                                          # cincho con remaches
    L.cinta(q, [48, 60, 48], 'oro-vivo', 5.4, (0, 10, 9, .36), filo=(6, .24, .18), dentro=z)
    for g in np.linspace(12, 168, 13):
        perla(L, cx + R * np.cos(np.radians(g)), cy + 20 + 96 * np.sin(np.radians(g)), 10, 'crema', 3, None)
    L.tinta(elipse(cx, cy, R, R), 8, '#5a0c1e', cerrada=True, vivo=.45)
    # embudo por donde entra el papel
    L.forma(np.array([(cx - 262, 296), (cx + 202, 296), (cx + 130, 400), (cx - 190, 400)], float), 'plata', tinta=6, sombra=(1, 10, 9, .36), filo=(7, .24, .18))
    # mirilla: adentro se ve un regalo
    L.forma(elipse(cx - 30, cy - 70, 158, 150), 'oro-vivo', tinta=6, sombra=(2, 11, 10, .36), filo=(8, .24, .18))
    zv = L.forma(elipse(cx - 30, cy - 70, 124, 117), 'noche', tinta=5, sombra=None)
    L.brillo(elipse(cx - 30, cy - 70, 90, 80), 26, '#ffd86a', .8)
    _regalo(L, cx - 30, cy + 6, 92, 82, 'fieltro-verde', 'sol')
    L.pon(L.mancha(gira(elipse(cx - 88, cy - 124, 40, 17), -40, (cx - 88, cy - 124))), '#ffffff', .55, zv)
    # medidor y botones
    L.forma(elipse(cx + 96, cy + 226, 72, 72), 'plata', tinta=5.4, sombra=(2, 9, 8, .34), filo=(7, .24, .18))
    L.forma(elipse(cx + 96, cy + 226, 53, 53), 'crema', tinta=4, sombra=None)
    for g in np.arange(-210, 31, 40):
        v = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        L.tinta(np.array([v * 36, v * 46]) + [cx + 96, cy + 226], 5, NEGRO, vivo=0, punta=None)
    L.tinta(np.array([(cx + 96, cy + 226), (cx + 124, cy + 196)]), 8, '#c2362e', vivo=0, punta=(.0, .6))
    perla(L, cx + 96, cy + 226, 9, 'corazon', 3, None)
    for i, c in enumerate(('sol', 'fieltro-verde', 'tela-celeste')):
        perla(L, cx - 196 + i * 78, cy + 216, 26, c, 5, (1, 7, 6, .34))
        L.pon(L.mancha(elipse(cx - 204 + i * 78, cy + 206, 7, 5)), '#ffffff', .9)
    # palanca
    L.forma(elipse(cx - R + 6, cy - 40, 50, 60), 'plata', tinta=5.4, sombra=(2, 9, 8, .34), filo=(6, .24, .18))
    L.cinta(np.array([(cx - R, cy - 44), (cx - R - 96, cy - 270)], float), [32, 26], 'plata', 5.4, (3, 11, 10, .34), filo=(5, .24, .18))
    perla(L, cx - R - 102, cy - 286, 46, 'fieltro-verde', 6, (3, 10, 9, .34))
    L.pon(L.mancha(elipse(cx - R - 116, cy - 304, 12, 9)), '#ffffff', .85)
    # boca de salida
    L.forma(np.array([(cx + 212, 900), (cx + 440, 940), (cx + 440, 1090), (cx + 150, 1090)], float), 'plata', tinta=6, sombra=(3, 11, 10, .36), filo=(8, .24, .18))
    L.forma(np.array([(cx + 262, 954), (cx + 418, 976), (cx + 418, 1070), (cx + 226, 1070)], float), 'noche', vol=(0, 0, 1), tinta=4.4, sombra=None)
    # regalo terminado
    _regalo(L, 1290, 1066, 230, 190, 'tela-celeste', 'sol', '#fff8ef')
    # brazo articulado que pone el moño
    A, B, C = np.array([cx + 330, 560.0]), np.array([1110.0, 400.0]), np.array([1290.0, 560.0])
    L.forma(elipse(*A, 62, 62), 'plata', tinta=5.6, sombra=(3, 10, 9, .36), filo=(7, .24, .18))
    L.cinta(np.array([A, B]), [48, 42], 'fieltro-verde', 6, (4, 14, 12, .36), filo=(7, .22, .16))
    L.cinta(np.array([B, C]), [42, 36], 'fieltro-verde', 6, (4, 14, 12, .36), filo=(7, .22, .16))
    for p, r in ((A, 30), (B, 40), (C, 32)):
        perla(L, *p, r, 'oro-vivo', 5.4, (2, 8, 7, .34))
        L.tinta(np.array([p - [r * .4, r * .4], p + [r * .4, r * .4]]), 6, '#8a5410', vivo=0, punta=None)
    for s in (-1, 1):                                                                                          # pinza
        L.cinta(curva([C + [s * 6, 24], C + [s * 52, 70], C + [s * 46, 130], C + [s * 16, 156]]), [22, 24, 18, 10], 'plata', 5, (2, 8, 7, .32), filo=(4, .24, .18))
    monyo(L, C + [0, 176], 1.05, 'corazon', tinta=5)
    for x, y, s in ((1190, 700, 26), (1400, 740, 24), (1180, 560, 18), (1430, 880, 20)):
        L.destello(x, y, s, '#ffe88a')
    for x, y, g, c in ((1130, 690, 20, 'sol'), (1440, 640, -30, 'pluma-rosa'), (1390, 470, 50, 'tela-celeste')):
        L.forma(gira(caja(-13, -8, 26, 16, 3), g) + [x, y], c, vol='placa', tinta=3, sombra=None)
    return L.encuadra()


def _llama(L, x, y, k, color, tinta=5.0, s=1, clara=None):
    f = lambda p: np.asarray(p, float) * [s * k, k] + [x, y]
    q = f(curva([(0, 0), (-74, -30), (-96, -110), (-62, -190), (-58, -250), (-16, -206), (0, -290), (36, -376), (44, -270), (76, -220), (92, -120), (72, -34)], True, 9, picos=(4, 7)))
    L.forma(q, color, tinta=tinta, sombra=None, filo=(8 * k, .2, .06))
    return q


def chimenea(px=1024):
    """Chimenea redonda de piedra con leños felices, fuego, repisa nevada y su calcetín."""
    L = Lamina(1340, 1500, px, semilla=244, origen=(-20, -30))
    cx, piso = 640, 1330
    L.sombra(L.mancha(elipse(cx, piso + 40, 560, 50)), 0, 0, 20, .24)
    r = np.random.default_rng(7)
    # tiro
    tiro = np.array([(cx - 190, 60), (cx + 190, 60), (cx + 236, 420), (cx - 236, 420)], float)
    cuerpo = curva([(cx - 470, 470), (cx + 470, 470), (cx + 540, 760), (cx + 530, 1060), (cx + 440, 1300), (cx - 440, 1300), (cx - 530, 1060), (cx - 540, 760)], True, 11, picos=(0, 1, 4, 5))
    def piedras(orilla, y0, y1, medio, alto, semilla, hueco=None):
        """Mampostería: piedras redondas por hiladas, con su argamasa oscura."""
        z = L.forma(orilla, 'piedra-tibia', tinta=7, sombra=(5, 20, 17, .4), filo=None, sube=-.36)
        g = np.random.default_rng(semilla)
        for i, y in enumerate(np.arange(y0, y1, alto)):
            x = -medio - g.uniform(0, 60)
            while x < medio:
                w = g.uniform(88, 142)
                c = np.array([cx + x + w / 2, y + alto / 2])
                if hueco is None or not hueco(*c):
                    q = curva([(-w / 2 + 9, -alto * .28), (-w * .2, -alto / 2 + 5), (w * .24, -alto / 2 + 6), (w / 2 - 8, -alto * .22), (w / 2 - 7, alto * .26), (w * .2, alto / 2 - 5), (-w * .26, alto / 2 - 6), (-w / 2 + 8, alto * .22)], True, 7) + g.uniform(-3, 3, 2)
                    L.forma(q + c, 'piedra-tibia', tinta=4.6, sombra=(0, 5, 4, .3), dentro=z, filo=(7, .2, .18), sube=g.uniform(-.10, .08))
                    for _ in range(3):
                        L.pon(L.mancha(elipse(*(c + g.uniform(-.3, .3, 2) * [w, alto]), 4, 3)), '#8a7a6c', .5, z)
                x += w
        L.tinta(orilla, 7, de_tabla('piedra-tibia', 0), cerrada=True, vivo=.4)
    piedras(tiro, 70, 430, 250, 74, 2)
    L.forma(caja(cx - 220, 34, 440, 62, 18), 'piedra-tibia', tinta=6.4, sombra=(2, 11, 10, .36), filo=(8, .2, .18))
    nevado(L, np.array([(cx - 214, 44), (cx, 38), (cx + 214, 44)], float), 56, 38, 7, 3, tinta=6)
    ex, ey, ew, eh = cx, 1180, 316, 470
    boca = np.concatenate([elipse(ex, ey - eh + ew * .86, ew, ew * .86, 0, 60, de=180, a=360), [(ex + ew, ey + 30), (ex - ew, ey + 30)]])
    piedras(cuerpo, 480, 1310, 560, 88, 5, lambda x, y: abs(x - ex) < ew - 20 and y > ey - eh + 40 and y < ey + 20)
    # arco de dovelas
    c0 = np.array([ex, ey - eh + ew * .86])
    for i, g in enumerate(np.linspace(180, 360, 12)[:-1]):
        d = 180 / 11
        a = lambda k, t: c0 + [ew * k * np.cos(np.radians(t)), ew * .86 * k * np.sin(np.radians(t))]
        q = np.concatenate([np.array([a(1.0, t) for t in np.linspace(g + .8, g + d - .8, 6)]), np.array([a(1.27, t) for t in np.linspace(g + d - .8, g + .8, 6)])])
        L.forma(q, 'ladrillo-dulce', tinta=5, sombra=(1, 7, 6, .32), filo=(7, .2, .16), sube=(-.04, .05)[i % 2])
    z = L.mancha(boca)
    t = np.clip(np.hypot((z.xy[0] - ex) / 330, (z.xy[1] - ey + 60) / 460), 0, 1)[..., None]
    L.pon(z, np.array([.85, .32, .10]) * (1 - t) + np.array([.16, .07, .08]) * t)
    L.brillo(elipse(ex, ey - 130, 200, 170), 60, '#ffb03a', .85)
    L.tinta(boca, 7, '#2a1008', cerrada=True, vivo=.2)
    # fuego
    for x, y, k, c, s in ((ex - 120, ey - 40, .92, 'fuego-naranja', 1), (ex + 126, ey - 40, .96, 'fuego-naranja', -1), (ex, ey - 40, 1.20, 'fuego-naranja', 1)):
        _llama(L, x, y, k, c, 5, s)
    for x, y, k, s in ((ex - 112, ey - 44, .58, 1), (ex + 116, ey - 44, .60, -1), (ex + 2, ey - 44, .80, 1)):
        _llama(L, x, y, k, 'sol', 3.6, s)
    L.pon(L.mancha(curva([(ex - 44, ey - 50), (ex - 40, ey - 120), (ex, ey - 200), (ex + 40, ey - 120), (ex + 44, ey - 50)], True, 9, picos=(2, ))), '#fffbe0', .9)
    # leños felices
    def leno(x, y, w, g, cara, abre):
        f = lambda p: gira(np.asarray(p, float), g) + [x, y]
        zl = L.forma(f(caja(-w / 2, -46, w, 92, 40)), 'cuero', tinta=6, sombra=(2, 12, 10, .4), filo=(8, .2, .16))
        for d in (-26, 0, 24):
            L.tinta(f(curva([(-w * .42, d), (0, d + 5), (w * .34, d - 2)])), 4, de_tabla('cuero', .06), dentro=zl, vivo=0, opaco=.6, punta=(.2, .3))
        zc = L.forma(f(elipse(w / 2 - 30, 0, 34, 46)), 'madera-clara', tinta=4.6, sombra=None)
        for a in (.68, .38):
            L.tinta(f(elipse(w / 2 - 30, 0, 34 * a, 46 * a)), 3, '#a8763a', cerrada=True, dentro=zc, vivo=0, opaco=.8)
        for s in (-1, 1):
            L.pon(L.mancha(f(elipse(cara + s * 32, -10, 11, 14))), NEGRO)
            L.pon(L.mancha(f(elipse(cara + s * 32 - 3, -15, 4.6, 5.4))), '#ffffff')
            L.brillo(f(elipse(cara + s * 58, 8, 13, 9)), 5, '#ff6b4a', .85)
        if abre:
            L.forma(f(curva([(cara - 18, 6), (cara, 10), (cara + 18, 6), (cara + 11, 26), (cara, 30), (cara - 11, 26)], True, 8, picos=(0, 2))), 'corazon', tinta=3.4, sombra=None, color_tinta=NEGRO)
        else:
            L.tinta(f(curva([(cara - 16, 8), (cara, 18), (cara + 16, 8)])), 6, NEGRO, vivo=0, punta=(.2, .2))
    leno(ex - 116, ey - 8, 330, 5, -40, True)
    leno(ex + 128, ey - 4, 320, -4, -20, False)
    leno(ex + 6, ey - 76, 330, -3, -10, True)
    for x in np.linspace(ex - 230, ex + 230, 9):                                                             # brasas
        L.brillo(elipse(x, ey + 32, 26, 16), 8, '#ff9a3d', .8)
        L.forma(elipse(x + r.uniform(-8, 8), ey + 34, 24, 15), 'granate', tinta=3.4, sombra=None)
    # hogar al frente
    L.forma(curva([(cx - 560, 1262), (cx - 300, 1240), (cx, 1234), (cx + 300, 1240), (cx + 560, 1262), (cx + 580, 1330), (cx + 480, 1380), (cx, 1396), (cx - 480, 1380), (cx - 580, 1330)], True, 11), 'piedra-tibia', tinta=7, sombra=(3, 14, 12, .36), filo=(12, .2, .18))
    for x in (-400, -230, -60, 110, 280, 440):
        L.tinta(curva([(cx + x, 1300), (cx + x + 6, 1340), (cx + x - 4, 1384)]), 5, de_tabla('piedra-tibia', .08), vivo=0, opaco=.7, punta=(.1, .2))
    # repisa
    L.forma(caja(cx - 560, 430, 1120, 84, 24), 'cuero', tinta=7, sombra=(3, 18, 15, .42), filo=(9, .2, .16))
    for d in (452, 482):
        L.tinta(curva([(cx - 520, d), (cx, d + 6), (cx + 520, d - 3)]), 4.4, de_tabla('cuero', .08), vivo=0, opaco=.6, punta=(.1, .1))
    # sobre la repisa: vela, regalo, guirnalda
    vela(L, cx - 400, 424, 110, 32, mat='felpa-blanca', semilla=2)
    vela(L, cx - 310, 424, 76, 28, mat='felpa-blanca', semilla=5)
    _regalo(L, cx + 380, 430, 130, 104, 'tela-celeste', 'corazon', '#fff8ef')
    g = curva([(cx - 520, 500), (cx - 270, 590), (cx, 520), (cx + 250, 590), (cx + 520, 500)], n=24)
    e = densa(g, cada=27)
    for i, p in enumerate(e):
        for d in (-56, 236, 90):
            hojita(L, *p, 58, d + 14 * np.sin(i * 1.7), ('fieltro-verde', 'pasto')[i % 3 == 0], .38, 3.2)
    for i, p in enumerate(e[3::5]):
        perla(L, *p, 17, ('corazon', 'oro-vivo')[i % 2], 4, (1, 6, 5, .3))
    # calcetín
    f = lambda p: gira(np.asarray(p, float), 5) + [cx + 420, 640]
    L.cinta(np.array([(cx + 418, 500), (cx + 418, 640)], float), [10, 10], 'oro-vivo', 3.4, None)
    cal = curva([(-56, 40), (60, 40), (62, 170), (76, 230), (56, 300), (-40, 312), (-120, 290), (-130, 232), (-86, 200), (-58, 160)], True, 11, picos=(0, 1))
    zc = L.forma(f(cal), 'fieltro-rojo', tinta=6, sombra=(4, 14, 12, .38), filo=(9, .2, .15))
    L.forma(f(curva([(-150, 210), (-84, 196), (-66, 320), (-150, 330)], True, 8)), 'fieltro-verde', tinta=4.4, sombra=None, dentro=zc)
    L.forma(f(curva([(40, 180), (90, 170), (96, 310), (24, 316)], True, 8)), 'fieltro-verde', tinta=4.4, sombra=None, dentro=zc)
    L.tinta(f(cal), 6, '#480c16', cerrada=True, vivo=.4)
    copo(L, *f([(2, 124)])[0], 42, NIEVE, 3.4, w=.17)
    q = peluche(f(curva([(-78, -10), (0, -20), (82, -10), (86, 50), (0, 62), (-80, 50)], True, 9)), 8, 22, 3)
    zq = L.forma(q, NIEVE, tinta=5.4, sombra=(2, 9, 8, .34), filo=(7, .16, .14))
    pelusa(L, zq, q, 26, 18, ('#ffffff', '#a0b8e0'), 4)
    for x, y, s in ((ex - 180, ey - 330, 14), (ex + 170, ey - 350, 16), (ex + 40, ey - 400, 12)):
        L.destello(x, y, s, '#ffe88a')
    return L.encuadra()


def estalactitas(px=1024):
    """Lámpara de grutas: cinco estalactitas de hielo que cuelgan de una roca, con su gota de luz en cada punta."""
    L = Lamina(1160, 1480, px, semilla=245, origen=(-20, -20))
    cx = 560
    L.brillo(elipse(cx, 860, 520, 500), 100, '#e1f4ff', .75)
    # argolla y roca
    L.forma(elipse(cx, 66, 48, 48), 'plata', menos=[elipse(cx, 66, 26, 26)], tinta=5.6, sombra=(2, 8, 7, .34), filo=(6, .24, .18))
    for x, w, l, luz in ((-330, 118, 380, 1), (322, 126, 440, 1), (-150, 0, 0, 0)):
        if w:
            carambano(L, cx + x, 300, w, l, giro=-x * .012, luz='#fff3b0', tinta=5.4)
    roca = curva([(cx - 440, 260), (cx - 400, 170), (cx - 260, 120), (cx - 90, 96), (cx + 110, 92), (cx + 280, 128), (cx + 420, 176), (cx + 452, 268), (cx + 380, 340), (cx + 230, 372), (cx + 90, 356), (cx - 60, 384), (cx - 210, 360), (cx - 360, 344)], True, 9)
    carambano(L, cx - 176, 330, 176, 640, giro=1.6, luz='#fff3b0', tinta=6)
    carambano(L, cx + 182, 330, 168, 560, giro=-1.6, luz='#fff3b0', tinta=6)
    carambano(L, cx, 340, 232, 900, luz='#fff3b0', tinta=6.6)
    for x, w, l in ((-262, 56, 150), (92, 52, 130), (262, 50, 160), (-84, 48, 110), (-392, 46, 120), (398, 46, 130)):          # los chiquitos
        carambano(L, cx + x, 330, w, l, tinta=4)
    z = L.forma(roca, 'roca-gruta', tinta=7.4, sombra=(4, 20, 17, .42), filo=(13, .2, .18))
    g = np.random.default_rng(5)
    for q in ([(cx - 380, 200), (cx - 280, 250), (cx - 250, 330)], [(cx - 90, 100), (cx - 60, 190), (cx - 120, 270), (cx - 90, 360)], [(cx + 160, 110), (cx + 130, 210), (cx + 190, 300)], [(cx + 330, 150), (cx + 320, 240), (cx + 400, 290)]):
        L.tinta(curva(q), 6, de_tabla('roca-gruta', .04), dentro=z, vivo=0, opaco=.8, punta=(.1, .5))
        L.tinta(curva(q) + [6, 3], 3.4, de_tabla('roca-gruta', .9), dentro=z, vivo=0, opaco=.5, punta=(.1, .5))
    for i in range(26):
        L.pon(L.mancha(elipse(cx + g.uniform(-400, 400), g.uniform(130, 340), 6, 4)), ('#5a5068', '#c8bcd8')[i % 2], .5, z)
    for x, y, k in ((-300, 150, 1.0), (250, 140, .9), (24, 96, .8)):                                                              # cristales de la roca
        for d, h, m in ((-26, 70, 'cristal-rosa'), (20, 92, HIELO), (56, 58, 'cristal-rosa')):
            q = gira(np.array([(-17, 0), (-19, -h * .68), (0, -h), (19, -h * .68), (17, 0)]) * k, d * .5) + [cx + x + d * k, y + 26]
            L.forma(q, m, vol='placa', tinta=4.4, sombra=(1, 6, 5, .28), bisel=12)
            L.pon(L.mancha(gira(np.array([(-11, -6), (-12, -h * .62), (-4, -h * .76), (-3, -6)]) * k, d * .5) + [cx + x + d * k, y + 26]), '#ffffff', .6)
    L.cinta(np.array([(cx, 108), (cx, 140)], float), [34, 46], 'plata', 5, (1, 6, 5, .3))
    for x, y, s in ((cx - 420, 760, 26), (cx + 380, 900, 28), (cx + 150, 1180, 22), (cx - 230, 1180, 20), (cx + 60, 640, 18)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def _figurita(L, x, y, k, mat, s=1, pelo='cuero'):
    """Patinadora chiquita de porcelana, con vestido, bufanda al viento y una pierna levantada."""
    f = lambda p: np.asarray(p, float) * [s * k, k] + [x, y]
    m = dict(sombra=(1, 5, 4, .28), filo=(4 * k, .18, .14))
    L.cinta(f(curva([(-6, -70), (-46, -62), (-84, -78)])), [13 * k, 11 * k, 9 * k], 'piel-muneca', 3.4, None)
    L.cinta(f([(6, -72), (8, -10)]), [13 * k, 11 * k], 'piel-muneca', 3.4, None)
    for p, q in (((-84, -82), (-100, -64)), ((8, -10), (10, 0))):
        L.forma(f(elipse(p[0], p[1], 12, 9)), 'felpa-blanca', tinta=3, sombra=None)
    L.tinta(f([(-14, 2), (30, 2)]), 4.4 * k, '#3a6aa8', vivo=0, punta=None)
    L.tinta(f([(-104, -96), (-92, -58)]), 4.4 * k, '#3a6aa8', vivo=0, punta=None)
    L.cinta(f(curva([(2, -128), (44, -142), (80, -168)])), [10 * k, 9 * k], 'piel-muneca', 3.2, None)
    L.cinta(f(curva([(-2, -128), (-44, -128), (-78, -146)])), [10 * k, 9 * k], 'piel-muneca', 3.2, None)
    L.forma(f(curva([(-15, -140), (15, -140), (18, -106), (52, -66), (20, -58), (0, -66), (-26, -56), (-50, -70), (-18, -106)], True, 8, picos=(0, 1))), mat, tinta=4, **m)
    L.cinta(f(curva([(14, -146), (-20, -142), (-58, -166), (-92, -154)])), [14 * k, 16 * k, 14 * k, 10 * k], 'corazon' if mat != 'corazon' else 'sol', 3.4, None)
    L.forma(f(elipse(2, -178, 33, 33)), 'piel-muneca', tinta=4, **m)
    L.forma(f(curva([(-32, -176), (-30, -210), (4, -222), (36, -206), (38, -178), (20, -196), (-10, -194), (-20, -168)], True, 9)), pelo, tinta=3.6, sombra=None)
    L.forma(f(elipse(-26, -212, 15, 15)), pelo, tinta=3.4, sombra=None)
    for d in (-3, 19):
        L.pon(L.mancha(f(elipse(d, -176, 3.6, 5))), NEGRO)
    L.tinta(f(curva([(3, -165), (8, -161), (13, -165)])), 2.8 * k, NEGRO, vivo=0)


def _torre_de_hielo(L, x, y, r, alto, remate, tipo='pico', k=.18, ventanas=2):
    """Torre de bloques de hielo con remate de pico o de cúpula lila."""
    T = Torno(x, [(r * 1.12, y - alto), (r * 1.12, y - alto + r * .26), (r * .94, y - alto + r * .40), (r * .98, y)], k)
    z = torneado(L, T, HIELO, 5.4, (3, 12, 10, .32))
    for i, h in enumerate(np.arange(y - alto + r * .8, y - 6, r * .56)):
        L.tinta(elipse(x, h, r * .97, r * k, de=2, a=178), 3, '#6aa4dc', dentro=z, vivo=0, opaco=.55, punta=(.02, .02))
        for g in np.arange(28 + 26 * (i % 2), 168, 52):
            a = np.array([x + r * .97 * np.cos(np.radians(g)), h + r * k * np.sin(np.radians(g))])
            L.tinta(np.array([a, a + [0, r * .56]]), 2.8, '#6aa4dc', dentro=z, vivo=0, opaco=.5, punta=None)
    L.tinta(np.array([(x - r * .62, y - alto + r * .7), (x - r * .64, y - alto * .30)]), r * .16, '#ffffff', dentro=z, vivo=0, opaco=.7, punta=(.2, .4))
    for i in range(ventanas):
        vy = y - alto + r * (1.15 + 1.25 * i)
        w = r * .22
        q = np.concatenate([elipse(x + r * .08, vy, w, w * 1.3, de=180, a=360), [(x + r * .08 + w, vy + w * 1.9), (x + r * .08 - w, vy + w * 1.9)]])
        L.brillo(elipse(x + r * .08, vy + w * .4, w * 1.9, w * 2.4), w * .8, '#ffe9a0', .75)
        L.forma(q, 'sol', vol=(0, 0, 1), tinta=3.6, sombra=None, sube=.2, color_tinta='#5a6ab0')
    a = y - alto
    if tipo == 'pico':
        C = Torno(x, [(4, a - remate), (r * .34, a - remate * .56), (r * .80, a - remate * .20), (r * 1.30, a + r * .08), (r * 1.24, a + r * .18)], k)
        zc = torneado(L, C, HIELO, 5.4, (2, 11, 9, .34))
        for g in (-56, -18, 22, 58):
            L.tinta(np.array([C.punto(u, g) for u in np.linspace(.04, .94, 20)]), 3.4, '#5a94d4', dentro=zc, vivo=0, opaco=.6, punta=(.1, .05))
        L.tinta(np.array([C.punto(u, -44) for u in np.linspace(.2, .84, 20)]), r * .10, '#ffffff', dentro=zc, vivo=0, opaco=.8, punta=(.3, .2))
        copo(L, x, a - remate - r * .30, r * .52, HIELO, 3.6, w=.18, sombra=None)
    else:
        q = curva([(r * .06, a - remate), (r * .30, a - remate * .84), (r * .98, a - remate * .60), (r * 1.22, a - remate * .30), (r * 1.06, a), (r * 1.10, a + r * .12)], n=14)
        C = Torno(x, [tuple(v) for v in q], k)
        zc = torneado(L, C, 'amatista-clara', 5.6, (2, 12, 10, .34))
        for g in (-64, -34, 0, 34, 64):
            L.tinta(np.array([C.punto(u, g) for u in np.linspace(.04, .96, 24)]), 3.8, '#7a4ac0', dentro=zc, vivo=0, opaco=.6, punta=(.1, .05))
        L.tinta(np.array([C.punto(u, -50) for u in np.linspace(.26, .66, 20)]), r * .13, '#ffffff', dentro=zc, vivo=0, opaco=.85, punta=(.3, .3))
        L.cinta(np.array([(x, a - remate + 4), (x, a - remate - r * .5)]), [r * .13, r * .07], 'oro-vivo', 3.4, None)
        estrella(L, x, a - remate - r * .62, r * .30, 'oro-vivo', 3.6)
    q = np.array([T.punto(0, g) for g in np.linspace(-92, 92, 40)])
    for g in np.linspace(-78, 78, 7):
        p = T.punto(T.en(y - alto + r * .3), g)
        carambano(L, *p, r * .17, r * (.34 + .14 * (int(g) % 3)), tinta=2.8, sombra=None)


def palacio(px=1024):
    """Palacio de hielo musical: torres de pico, cúpulas lilas, aurora arriba y su pista con dos patinadoras."""
    L = Lamina(1620, 1660, px, semilla=246, origen=(-20, -30))
    cx, piso = 770, 1190
    # aurora
    for i, (y0, c, w, o) in enumerate(((330, '#7ff0c4', 190, .75), (240, '#8ad4ff', 150, .55), (420, '#c9a7ff', 150, .55))):
        xs = np.linspace(cx - 680, cx + 680, 150)
        lomo = y0 + 84 * np.sin((xs - cx) / 190 + i * 1.5) + 24 * np.sin((xs - cx) / 60 + i)
        z = L.mancha(np.concatenate([np.stack([xs, lomo - w], 1), np.stack([xs, lomo + w * .5], 1)[::-1]]))
        X, Y = z.xy
        X1 = X[0] if X.ndim > 1 else X
        yy = np.interp(X1, xs, lomo)
        borde = np.clip(1 - np.abs((X1 - cx) / 670)**2, 0, 1)**1.3
        z.m = z.m * np.where(Y < yy, np.clip(1 - (yy - Y) / w, 0, 1), np.clip(1 - (Y - yy) / (w * .42), 0, 1)) * borde * (.82 + .18 * np.sin(X1 / 17))
        L.pon(z, _arcoiris(z, np.clip((X - cx + 680) / 1360, 0, 1), (c, '#a8f4ff', c)), o)
    # isla de nieve
    L.sombra(L.mancha(elipse(cx, 1500, 700, 70)), 0, 0, 22, .24)
    L.forma(curva([(cx - 700, 1300), (cx - 560, 1190), (cx - 300, 1150), (cx, 1140), (cx + 300, 1150), (cx + 560, 1190), (cx + 700, 1300), (cx + 650, 1440), (cx + 400, 1540), (cx, 1572), (cx - 400, 1540), (cx - 650, 1440)], True, 12), NIEVE, tinta=7, sombra=None, filo=(14, .16, .16))
    # torres de atrás
    _torre_de_hielo(L, cx - 226, piso - 30, 84, 640, 250, 'pico')
    _torre_de_hielo(L, cx + 226, piso - 30, 84, 640, 250, 'pico')
    _torre_de_hielo(L, cx, piso - 20, 158, 620, 330, 'cupula', ventanas=1)
    # cuerpo con arcos
    muro = np.array([(cx - 420, piso + 10), (cx - 420, 860), (cx + 420, 860), (cx + 420, piso + 10), (cx, piso + 36)], float)
    z = L.forma(muro, HIELO, vol='placa', tinta=6, sombra=(3, 14, 12, .34), filo=(9, .24, .16))
    for i, y in enumerate(np.arange(910, piso + 30, 56)):
        L.tinta(np.array([(cx - 416, y), (cx + 416, y)]), 3.4, '#6aa4dc', dentro=z, vivo=0, opaco=.5, punta=None)
        for x in np.arange(cx - 400 + 44 * (i % 2), cx + 420, 88):
            L.tinta(np.array([(x, y - 56), (x, y)]), 3, '#6aa4dc', dentro=z, vivo=0, opaco=.45, punta=None)
    for x in np.arange(cx - 408, cx + 380, 62):                                                               # almenas de pico
        L.forma(np.array([(x, 868), (x, 826), (x + 21, 788), (x + 42, 826), (x + 42, 868)], float), HIELO, vol='placa', tinta=4.6, sombra=None, filo=(5, .24, .16))
    for x in (-290, -170, 170, 290):
        q = np.concatenate([elipse(cx + x, 1010, 36, 50, de=180, a=360), [(cx + x + 36, 1090), (cx + x - 36, 1090)]])
        L.brillo(elipse(cx + x, 1040, 62, 76), 20, '#ffe9a0', .75)
        c0 = np.array([cx + x, 1040.0])
        L.forma(c0 + (q - c0) * [1.32, 1.18], NIEVE, tinta=4.4, sombra=(1, 6, 5, .28))
        L.forma(q, 'sol', vol=(0, 0, 1), tinta=4, sombra=None, sube=.18, color_tinta='#5a6ab0')
        L.tinta(np.array([(cx + x, 962), (cx + x, 1088)]), 4.4, '#5a6ab0', vivo=0, punta=None)
        L.tinta(np.array([(cx + x - 34, 1030), (cx + x + 34, 1030)]), 4.4, '#5a6ab0', vivo=0, punta=None)
    puerta = lambda d: np.concatenate([elipse(cx, 1020, 92 + d, 118 + d, 0, 50, de=180, a=360), [(cx + 92 + d, piso + 32), (cx - 92 - d, piso + 32)]])
    L.brillo(puerta(20), 24, '#ffe9a0', .7)
    L.forma(puerta(28), NIEVE, tinta=5.6, sombra=(2, 11, 10, .34), filo=(7, .2, .15))
    zp = L.forma(puerta(0), 'amatista-clara', vol='placa', tinta=5.4, sombra=None, filo=(7, .22, .15))
    L.tinta(np.array([(cx, 900), (cx, piso + 32)]), 6, '#5a2a9a', dentro=zp, vivo=0, punta=None)
    for s in (-1, 1):
        L.tinta(np.array([cx + s * 46, 1070]) + (puerta(0) - [cx, 1070]) * [.40, .84], 4.4, '#7a4ac0', cerrada=True, dentro=zp, vivo=0, opaco=.8)
        perla(L, cx + s * 16, 1092, 9, 'oro-vivo', 3)
    copo(L, cx, 872, 54, HIELO, 4.2, w=.17)
    # torres de los lados
    _torre_de_hielo(L, cx - 420, piso + 26, 106, 500, 250, 'cupula')
    _torre_de_hielo(L, cx + 420, piso + 26, 106, 500, 250, 'cupula')
    # pista
    px_, py = cx, 1372
    L.forma(elipse(px_, py + 12, 520, 132), 'plata', tinta=6.4, sombra=(1, 10, 9, .3), filo=(8, .24, .18))
    zp = L.forma(elipse(px_, py, 492, 112), HIELO, vol=(0, -.3, .95), tinta=5, sombra=None, sube=.06)
    L.brillo(elipse(px_ - 60, py - 26, 260, 44), 30, '#ffffff', .7)
    for q in ([(px_ - 330, py + 30), (px_ - 160, py - 40), (px_ - 20, py + 10), (px_ + 120, py + 62)], [(px_ - 120, py + 70), (px_ + 60, py + 30), (px_ + 250, py - 36), (px_ + 370, py + 4)]):
        L.tinta(curva(q), 5, '#7ab4e2', dentro=zp, vivo=0, opaco=.8, punta=(.1, .3))
        L.tinta(curva(q) + [0, 6], 3.4, '#ffffff', dentro=zp, vivo=0, opaco=.9, punta=(.1, .3))
    for x, m, s in ((-150, 'pluma-rosa', 1), (170, 'pluma-rosa', -1)):                                            # reflejo en el hielo
        L.brillo(elipse(px_ + x, py + 46, 40, 16), 9, '#e88ac0', .5)
    _figurita(L, px_ - 150, py + 34, 1.04, 'pluma-rosa', 1)
    _figurita(L, px_ + 176, py + 30, 1.04, 'tela-morada', -1, 'pelo-miel')
    # pinos nevados
    for x, y, k in ((cx - 610, 1290, 1.05), (cx + 610, 1290, 1.05), (cx - 540, 1410, .78), (cx + 546, 1416, .78)):
        L.cinta(np.array([(x, y), (x, y - 44 * k)], float), [22 * k, 17 * k], 'cuero', 4, None)
        for d, w in ((0, 1.0), (46, .80), (88, .58)):
            b = y - 32 * k - d * k
            L.forma(curva([(x - 72 * w * k, b), (x, b - 96 * k), (x + 72 * w * k, b), (x, b + 18 * k)], True, 7, picos=(0, 1, 2)), 'fieltro-verde', tinta=4.4, sombra=(0, 6, 5, .28), filo=(5, .18, .14))
            L.forma(curva([(x - 42 * w * k, b - 38 * k), (x, b - 98 * k), (x + 42 * w * k, b - 38 * k), (x + 14 * k, b - 46 * k), (x - 12 * k, b - 34 * k)], True, 7, picos=(1, )), NIEVE, tinta=3.4, sombra=None)
    for x, y, k in ((cx - 660, 740, 1.0), (cx + 610, 760, 1.0), (cx + 640, 560, .8)):                               # notas de hielo
        f = lambda p: np.asarray(p, float) * k + [x, y]
        L.tinta(f([(18, 30), (18, -54), (60, -40), (60, 34)]), 10 * k, '#3a7ab8', vivo=0, punta=None)
        for a, b in ((0, 32), (43, 38)):
            L.forma(f(elipse(a, b, 23, 18, -20)), HIELO, tinta=4, sombra=None)
    for x, y, s in ((cx - 90, 520, 24), (cx + 330, 560, 24), (cx - 330, 620, 20), (cx + 60, 1330, 18)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()
