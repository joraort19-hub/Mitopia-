"""Objetos grandes de la Ciudad de los Héroes: cuadriga, telar, pegaso mecedor, armadura en maniquí, esfera de constelaciones y coliseo."""
import numpy as np

import materiales  # noqa: F401 (registra telas, bronce, mármol y felpas)
from lamina import TAU, Lamina, caja, curva, densa, elipse, gira
from naturaleza import de_tabla
from objetos_de_heroes import NEGRO, _criatura_que_salta
from orfebre import Torno, estrella, perla, torneado
from plumas import penacho, pluma


def _rueda(L, x, y, R, mat='bronce', eje='oro-vivo', rayos=8, giro=12, tinta=6.0, sombra=(4, 12, 10, .4), aplasta=1.0):
    """Rueda de carro: aro con canto, rayos torneados y su cubo."""
    a = lambda r: elipse(x, y, r * aplasta, r)
    for g in np.arange(rayos) * 360 / rayos + giro:
        v = np.array([np.cos(np.radians(g)) * aplasta, np.sin(np.radians(g))])
        p = np.array([x, y]) + v * R * .16, np.array([x, y]) + v * R * .84
        L.cinta(np.array([p[0], (p[0] + p[1]) / 2, p[1]]), [R * .075, R * .125, R * .075], mat, tinta * .7, (1, 5, 4, .35))
    L.forma(a(R), mat, menos=[a(R * .80)], tinta=tinta, sombra=sombra, filo=(R * .05, .18, .16))
    L.tinta(a(R * .90), tinta * .5, de_tabla(mat, .16), cerrada=True, vivo=0, opaco=.7)
    for g in np.arange(rayos) * 360 / rayos + giro + 180 / rayos:
        perla(L, x + np.cos(np.radians(g)) * R * .90 * aplasta, y + np.sin(np.radians(g)) * R * .90, R * .035, eje, tinta * .4, None)
    L.forma(a(R * .24), eje, tinta=tinta * .85, sombra=(1, 6, 5, .4), filo=(R * .03, .2, .16))
    estrella(L, x, y, R * .13, 'oro-claro', tinta * .45, sombra=(0, 3, 2, .4))


def _ojo(L, x, y, k, tinta='#2a1830', iris='#6a4a9a'):
    L.pon(L.mancha(elipse(x, y, 17 * k, 23 * k)), tinta)
    L.pon(L.mancha(elipse(x, y + 7 * k, 11 * k, 12 * k)), iris, .85)
    L.pon(L.mancha(elipse(x - 5 * k, y - 9 * k, 7 * k, 8 * k)), '#ffffff')
    L.pon(L.mancha(elipse(x + 6 * k, y + 10 * k, 3.4 * k, 4 * k)), '#ffffff', .9)


def _potro_de_peluche(L, x, y, k, tinta=5.0, tono='felpa-blanca'):
    """Potro de peluche visto de lado, parado en ``(x, y)``: cachetón, con costuras, crin de plumas y correaje."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    m = dict(tinta=tinta, sombra=(2, 8, 7, .32), filo=(7 * k, .12, .10))
    for i, (g, l) in enumerate(((154, 150), (176, 140), (134, 134), (196, 112))):               # cola de plumas
        pluma(L, *f((-146, -206)), l * k, 58 * k, g, ('pluma-rosa', 'pluma-celeste')[i % 2], tinta * .75, comba=-.16)
    for px_, r in ((-92, -5), (96, 6)):                                                           # patas del otro lado
        L.forma(f(curva([(px_ - 30, -140), (px_ + 34, -140), (px_ + 38 + r, -40), (px_ + 34 + r, -10), (px_ - 28 + r, -10), (px_ - 34 + r, -40)], True, 9)), tono, tinta=tinta, sombra=None, sube=-.14)
    cuerpo = curva([(-158, -190), (-140, -258), (-60, -284), (40, -272), (124, -262), (150, -200), (132, -130), (60, -100), (-60, -98), (-134, -122)], True, 12)
    L.forma(f(cuerpo), tono, **m)
    for px_ in (-116, 66):                                                                        # patas de este lado, con su casco
        pata = curva([(px_ - 40, -168), (px_ + 44, -168), (px_ + 44, -60), (px_ + 48, -14), (px_ + 36, 0), (px_ - 34, 0), (px_ - 44, -14), (px_ - 40, -60)], True, 10)
        z = L.forma(f(pata), tono, **m)
        L.forma(f(curva([(px_ - 60, -46), (px_, -36), (px_ + 60, -46), (px_ + 60, 20), (px_ - 60, 20)], True, 8)), 'pluma-rosa', tinta=tinta * .7, sombra=None, dentro=z)
        L.tinta(f(curva([(px_ - 46, -168), (px_ - 6, -190), (px_ + 50, -172)])), tinta * .9, de_tabla(tono, .08), vivo=0, opaco=.45, punta=(.3, .3))
    # cabeza y cuello, de una sola pieza
    for s, d in ((1, (0, 0)), ):
        L.forma(f(curva([(112, -478), (120, -548), (160, -566), (166, -500), (150, -462)], True, 9)), tono, tinta=tinta, sombra=None, sube=-.12)
    cabeza = curva([(58, -236), (62, -330), (52, -404), (92, -472), (168, -488), (232, -452), (268, -396), (300, -352), (292, -304), (240, -286), (186, -298), (164, -262), (150, -214), (104, -200)], True, 12)
    zc = L.forma(f(cabeza), tono, **m)
    L.forma(f(curva([(74, -456), (66, -536), (98, -574), (128, -520), (124, -466)], True, 9)), tono, **m)
    L.forma(f(curva([(84, -470), (82, -526), (100, -548), (114, -514), (112, -470)], True, 9)), 'pluma-rosa', tinta=tinta * .5, sombra=None)
    L.forma(f(curva([(236, -372), (292, -358), (330, -330), (296, -270), (236, -276), (214, -322)], True, 10)), 'pluma-rosa', tinta=tinta * .6, sombra=None, dentro=zc, sube=.10)
    L.pon(L.mancha(f(elipse(282, -338, 6, 8, 20))), NEGRO)
    L.tinta(f(curva([(228, -306), (250, -296), (276, -300)])), tinta * .8, NEGRO, vivo=0, punta=(.2, .3))
    _ojo(L, *f((196, -398)), 1.12 * k)
    L.brillo(f(elipse(176, -346, 24, 15)), 8 * k, '#ff8ab4', .75)
    for q in ([(-40, -276), (-52, -190), (-44, -102)], [(66, -330), (92, -290), (96, -240)]):       # costuras
        e = densa(f(curva(q)), cada=20 * k)
        L.tinta(e, tinta * .4, de_tabla(tono, .10), dentro=None, vivo=0, opaco=.55)
        for a, b in zip(e[:-1], e[1:]):
            n = np.array([-(b - a)[1], (b - a)[0]]) / np.linalg.norm(b - a) * 7 * k
            L.tinta(np.array([(a + b) / 2 - n, (a + b) / 2 + n]), tinta * .4, de_tabla(tono, .10), vivo=0, opaco=.55, punta=None)
    penacho(L, f(curva([(134, -486), (84, -462), (50, -396), (44, -318), (40, -262)])), 92 * k, 'pluma-rosa', 9, tinta * .8, inclina=0, mats=('pluma-rosa', 'pluma-rosa', 'pluma-celeste'))


def cuadriga(px=1024):
    """Carro dorado de dos ruedas que jalan dos potros de peluche."""
    L = Lamina(1720, 1180, px, semilla=171, origen=(-60, -140))
    piso, X = 930, 1090
    _rueda(L, 520, piso - 206, 178, tinta=5.6, aplasta=.96, sombra=None)
    _potro_de_peluche(L, X + 150, piso - 66, 1.22, 5.6)
    L.cinta(np.array([(640, 760), (820, 752), (980, 716), (1130, 640)], float), [30, 28, 24], 'cuero', 5, (2, 9, 8, .4))
    _potro_de_peluche(L, X, piso, 1.30, 6)
    f = lambda p: np.asarray(p, float) * 1.30 + [X, piso]
    for q in ([(48, -300), (112, -262), (152, -214)], [(-20, -282), (-34, -190), (-16, -100)]):      # pechera y cincha
        L.cinta(f(curva(q)), [26, 26], 'corazon', 4.4, (0, 5, 4, .35), filo=(4, .16, .14))
        for p in densa(f(curva(q)), cada=30)[1:-1]:
            perla(L, *p, 5.5, 'oro-vivo', 2.2, None)
    estrella(L, *f((112, -258)), 26, 'oro-vivo', 4)
    # el costado del carro: alto adelante, bajo atrás
    borde = curva([(232, 712), (330, 676), (456, 640), (560, 556), (608, 440), (644, 356), (706, 330)], n=14)
    costado = np.concatenate([borde, curva([(706, 330), (752, 390), (758, 540), (746, 700), (722, 806)], n=12), np.array([(236, 806)])])
    z = L.forma(costado, 'oro-vivo', tinta=7, sombra=(3, 14, 12, .42), filo=(10, .18, .16), bisel=26)
    q = np.array([530, 640.0]) + (costado - [530, 640]) * [.86, .80] + [10, 22]
    zr = L.forma(q, 'corazon', tinta=4.4, sombra=None, dentro=z, sube=.02)
    for g in np.arange(-180, 0, 22.5):                                                             # medio sol sobre la rueda
        v = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        c = np.array([640, 706.0])
        n = np.array([-v[1], v[0]])
        L.forma(np.array([c + v * 62 + n * 13, c + v * 128, c + v * 62 - n * 13]), 'oro-vivo', tinta=3, sombra=(0, 4, 3, .3), dentro=zr)
    L.forma(elipse(640, 706, 56, 56), 'oro-vivo', tinta=4.6, sombra=(0, 5, 4, .35))
    estrella(L, 640, 706, 34, 'oro-claro', 3, sombra=None)
    L.cinta(np.array([(206, 806), (480, 812), (744, 806)], float), [34, 34], 'cuero', 5.6, (0, 9, 8, .4))
    baranda = np.concatenate([borde, curva([(706, 330), (756, 330), (778, 372), (756, 404)], n=10)[1:]])
    L.cinta(baranda, [24, 28, 30, 26, 18], 'oro-vivo', 5.6, (2, 8, 7, .4))
    perla(L, 754, 402, 17, 'corazon', 4.6)
    perla(L, 230, 712, 22, 'corazon', 5)
    L.cinta(curva([f((236, -318)), f((150, -330)), f((-40, -372)), (800, 420), (712, 344)]), [10, 10], 'corazon', 3.6, (1, 5, 4, .3))
    _rueda(L, 456, piso - 178, 178, tinta=6.4)
    for x, y, s in ((560, 500, 24), (300, 700, 18), (1420, 330, 22)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def telar(px=1024):
    """Telar vertical con un tapiz a medio tejer, lanzadera, peine y ovillos al pie."""
    L = Lamina(1200, 1360, px, semilla=172, origen=(-20, -30))
    madera, m = 'cuero', dict(tinta=6, sombra=(3, 10, 9, .4))
    x0, x1, arriba, abajo = 250, 950, 190, 1080
    for x in (x0 - 40, x1 + 40):                                                                    # patas
        L.forma(curva([(x - 120, 1240), (x - 96, 1196), (x - 36, 1170), (x + 36, 1170), (x + 96, 1196), (x + 120, 1240), (x + 112, 1262), (x - 112, 1262)], True, 10, picos=(0, 5, 6, 7)), madera, filo=(7, .16, .14), **m)
    L.cinta(np.array([(x0 - 40, 1150), (x1 + 40, 1150)], float), [40, 40], madera, 5.4, (0, 8, 7, .4))
    # urdimbre
    n = 44
    xs = np.linspace(x0 + 40, x1 - 40, n)
    L.sombra(L.mancha(caja(x0 + 34, arriba, x1 - x0 - 68, abajo - arriba)), 10, 14, 10, .18)
    for i, x in enumerate(xs):
        L.tinta(np.array([(x, arriba), (x, abajo)]), 6.4, '#b98e5a', vivo=0, punta=None)
        L.tinta(np.array([(x - 1, arriba), (x - 1, abajo)]), 3.6, '#fff3dc', vivo=0, punta=None)
    # el tapiz: lo tejido llega más alto donde ya se avanzó
    alto = lambda x: 640 + 34 * np.sin((x - x0) / 86) + 40 * ((x - x0) / (x1 - x0))
    xt = np.repeat(np.linspace(x0 + 30, x1 - 30, 23), 2)[1:-1]
    yt = np.repeat([alto(x) for x in np.linspace(x0 + 30, x1 - 30, 23)[:-1] + 14], 2)
    orilla_ = np.stack([xt, np.round(yt / 16) * 16], 1)
    tela = np.concatenate([orilla_, [(x1 - 30, 1070), (x0 + 30, 1070)]])
    z = L.forma(tela, 'tela-crema', vol='placa', tinta=5, sombra=(0, 8, 7, .35), bisel=6)
    def franja(y, h, color, claro):
        q = caja(x0 + 20, y, x1 - x0 - 40, h)
        L.pon(L.mancha(q), color, 1, z)
        L.tinta(np.array([(x0 + 30, y), (x1 - 30, y)]), 3.4, NEGRO, dentro=z, opaco=.45, vivo=0, punta=None)
        L.tinta(np.array([(x0 + 30, y + 4), (x1 - 30, y + 4)]), 3, claro, dentro=z, opaco=.6, vivo=0, punta=None)
    for y, h, c, k in ((1010, 60, '#c2362e', '#f08a7c'), (984, 26, '#ffe066', '#fff6c0'), (944, 40, '#3f86d8', '#a8d4ff'), (620, 130, '#c2362e', '#f08a7c'), (560, 60, '#ffe066', '#fff6c0'), (740, 30, '#ffe066', '#fff6c0')):
        franja(y, h, c, k)
    franja(770, 174, '#7fb8ff', '#d8ecff')
    paso_ = 58
    for i, x in enumerate(np.arange(x0 + 46, x1 - 40, paso_)):                                       # olas, rombos y dientes
        L.pon(L.mancha(np.array([(x, 1062), (x + paso_ / 2, 1020), (x + paso_, 1062)])), '#ffe066', 1, z)
        L.pon(L.mancha(np.array([(x + 6, 964), (x + paso_ / 2, 950), (x + paso_ - 6, 964), (x + paso_ / 2, 978)])), '#fff8ef', 1, z)
        L.pon(L.mancha(np.array([(x, 690), (x + paso_ / 2, 658), (x + paso_, 690), (x + paso_ / 2, 722)])), '#7fb8ff', 1, z)
        L.pon(L.mancha(np.array([(x + 16, 690), (x + paso_ / 2, 674), (x + paso_ - 16, 690), (x + paso_ / 2, 706)])), '#fff8ef', 1, z)
    # la historia: una criatura que salta sobre las olas hacia una estrella
    g = lambda p: np.asarray(p, float) * [.86, .70] + [540, 856]
    _criatura_que_salta(L, g, z)
    estrella(L, 800, 832, 44, 'oro-vivo', 4, sombra=None)
    for x in (330, 400, 700, 884):
        L.tinta(curva([(x - 26, 926), (x - 8, 906), (x + 12, 910), (x + 10, 926), (x + 30, 926)]), 6, '#fff8ef', dentro=z, vivo=0, punta=(.2, .3))
    for y in np.arange(560, 1070, 8):                                                               # la trama
        L.tinta(np.array([(x0 + 30, y), (x1 - 30, y)]), 1.8, NEGRO, dentro=z, opaco=.13, vivo=0, punta=None)
    for x in xs[::1]:
        L.tinta(np.array([(x, 560), (x, 1070)]), 2.2, '#ffffff', dentro=z, opaco=.13, vivo=0, punta=None)
    L.tinta(orilla_, 4.6, '#4a1a20', vivo=0, punta=None)
    # largueros, rodillos y remates
    for x in (x0 - 40, x1 + 40):
        L.forma(caja(x - 30, 130, 60, 1080, 10), madera, vol='placa', filo=(7, .18, .16), **m)
        for y in (420, 760):
            L.tinta(curva([(x - 14, y - 120), (x - 6, y), (x - 16, y + 130)]), 3, de_tabla(madera, .14), vivo=0, opaco=.5, punta=(.3, .4))
        T = Torno(x, [(18, 54), (30, 74), (22, 96), (34, 112), (38, 136)], .16)
        torneado(L, T, 'oro-vivo', 4.6, (0, 6, 5, .35))
        perla(L, x, 40, 25, 'oro-vivo', 4.6)
    for y, w in ((arriba, 62), (abajo, 66)):
        zr = L.cinta(np.array([(x0 - 78, y), (x1 + 78, y)], float), [w, w], madera, 6, (0, 12, 10, .42))
        for x in (x0 + 6, x1 - 6):
            L.cinta(np.array([(x, y - w * .56), (x, y + w * .56)]), [16, 16], 'oro-vivo', 3.6, (0, 4, 3, .3))
        for x in xs:
            L.tinta(np.array([(x, y - w * .30), (x, y + w * .34)]), 4.6, '#fff3dc', dentro=zr, vivo=0, punta=None, opaco=.9)
        for s in (x0 - 84, x1 + 84):
            perla(L, s, y, w * .40, 'oro-vivo', 4.6)
    # lanzadera con su hilo
    lz = curva([(424, 556), (500, 524), (620, 520), (700, 548), (620, 580), (500, 586)], True, 12, picos=(0, 3))
    L.cinta(curva([(690, 550), (790, 566), (868, 616), (906, 676), (926, 742)]), [8, 8], 'corazon', 3, (0, 6, 5, .3))
    L.forma(lz, 'oro-vivo', filo=(5, .16, .14), **m)
    zi = L.forma(curva([(486, 554), (530, 538), (600, 536), (642, 550), (600, 566), (530, 570)], True, 9), 'corazon', tinta=3.6, sombra=None)
    for x in range(500, 640, 14):
        L.tinta(np.array([(x + 5, 530), (x - 5, 576)]), 3, '#7a1430', dentro=zi, opaco=.6, vivo=0, punta=None)
    for x in xs[1::2]:                                                                              # la lanzadera pasa entre los hilos
        L.tinta(np.array([(x, 480), (x, 604)]), 6.4, '#b98e5a', vivo=0, punta=None)
        L.tinta(np.array([(x - 1, 480), (x - 1, 604)]), 3.6, '#fff3dc', vivo=0, punta=None)
    # ovillos
    def ovillo(x, y, r, mat, semilla):
        zo = L.forma(elipse(x, y, r, r * .96), mat, tinta=5, sombra=(2, 9, 8, .4))
        for j, g in enumerate((20, 75, 130)):
            for d in np.linspace(-.72, .72, 6):
                q = elipse(0, 0, r * 1.02, r * .40 * (1 - abs(d) * .4), 0, de=195, a=345) + [0, d * r * .9]
                L.tinta(gira(q, g + semilla * 17) + [x, y], 3.6, de_tabla(mat, .10), dentro=zo, opaco=.32 if j else .6, vivo=0, punta=(.1, .1))
    ovillo(486, 1196, 66, 'sol', 1)
    ovillo(716, 1190, 72, 'corazon', 2)
    ovillo(600, 1206, 78, 'tela-celeste', 3)
    L.cinta(curva([(764, 1236), (830, 1262), (886, 1240), (940, 1266), (990, 1256)]), [9, 9], 'corazon', 3, (0, 5, 4, .3))
    for x, y, s in ((560, 460, 20), (800, 600, 24), (320, 640, 18)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def _ala_de_madera(L, x, y, cerca):
    """Ala abierta hacia atrás y arriba; la de lejos (``cerca`` = -1) se asoma por delante del cuello."""
    capas = ((7, 400, 96, 'pluma-rosa'), (6, 280, 88, 'merengue'), (5, 170, 78, 'pluma-rosa'))
    for j, (n, largo, ancho, mat) in enumerate(capas):
        for i in range(n):
            u = i / (n - 1)
            g = -168 + 74 * (1 - u) if cerca > 0 else -150 + 60 * (1 - u)
            o = np.array([x - 40 + 36 * (1 - u), y - 14 + 46 * u - 6 * j])
            pluma(L, *o, largo * (1 - .40 * u**1.3), ancho, g, mat, 4.6, comba=-.12, sombra=(1, 7, 6, .3), barbas=3)
    if cerca > 0:
        L.forma(curva([(x - 82, y + 48), (x - 70, y - 30), (x - 10, y - 62), (x + 44, y - 30), (x + 40, y + 36), (x - 14, y + 72)], True, 10), 'pluma-rosa', tinta=5.4, sombra=(1, 8, 7, .35), filo=(7, .14, .12))
        estrella(L, x - 16, y + 2, 34, 'oro-vivo', 4.4)


def pegaso(px=1024):
    """Pegaso de madera pintada sobre su balancín, con crin de listones y las alas abiertas."""
    L = Lamina(1360, 1360, px, semilla=173, origen=(-60, -60))
    tono, m = 'merengue', dict(tinta=6.5, sombra=(3, 11, 10, .36), filo=(11, .14, .12))
    _ala_de_madera(L, 716, 500, -1)
    # balancín: dos arcos y las tablitas donde pisan los cascos
    arco = lambda dy: curva([(130, 1010 + dy), (260, 1122 + dy), (440, 1186 + dy), (640, 1206 + dy), (840, 1186 + dy), (1020, 1122 + dy), (1150, 1010 + dy)], n=14)
    L.cinta(arco(-46) + [26, 0], [26, 34, 38, 34, 26], 'oro-vivo', 5, (0, 8, 7, .35))
    for eje, w in (([(480, 760), (410, 860), (420, 960), (396, 1096)], [92, 74, 50, 54]), ([(800, 740), (880, 830), (912, 940), (952, 1066)], [92, 74, 50, 54])):
        L.cinta(curva(eje), w, tono, 6, (2, 8, 7, .3), sube=-.14)
    for a, b in (((330, 1096), (470, 1140)), ((862, 1130), (1010, 1086))):
        L.cinta(np.array([a, b], float), [38, 38], 'cuero', 5, (0, 6, 5, .35))
    for i, (dx, mat) in enumerate(((-70, 'pluma-celeste'), (-20, 'tela-celeste'), (24, 'pluma-celeste'), (52, 'merengue'))):       # cola
        q = curva([(372, 624), (300 + dx * .3, 596), (222 + dx * .6, 660), (212 + dx * .5, 770), (176 + dx, 852), (206 + dx, 920 - i * 14)])
        L.cinta(q, [22, 40, 46, 40, 26, 10], mat, 4.4, (2, 7, 6, .35))
    # cuerpo, cuello y cabeza de una sola pieza
    L.forma(curva([(892, 236), (912, 140), (952, 128), (962, 190), (944, 250)], True, 9), tono, tinta=6, sombra=None, sube=-.12)
    cuerpo = curva([(366, 640), (400, 560), (500, 540), (620, 556), (700, 520), (756, 420), (778, 318), (836, 230), (930, 206), (1000, 246), (1046, 318), (1096, 372), (1100, 432), (1050, 464), (980, 446), (926, 424), (900, 470), (896, 580), (880, 690), (820, 780), (700, 812), (560, 806), (440, 800), (378, 736)], True, 13)
    zc = L.forma(cuerpo, tono, **m)
    for eje, w, casco in (([(450, 700), (408, 830), (346, 930), (330, 1090)], [170, 122, 66, 62], (330, 1100)), ([(830, 690), (880, 800), (972, 880), (1010, 1050)], [150, 112, 66, 60], (1010, 1062))):
        L.cinta(curva(eje, n=16), w, tono, 6.5, (2, 9, 8, .3))
        c = np.array(casco, float)
        L.forma(curva([c + d for d in ((-40, -36), (0, -44), (40, -36), (54, 26), (48, 40), (-48, 40), (-54, 26))], True, 9, picos=(3, 5)), 'oro-vivo', tinta=5.4, sombra=(1, 6, 5, .35), filo=(6, .16, .14))
        perla(L, eje[0][0], eje[0][1] + 8, 20, 'oro-vivo', 4.6)
    q = arco(0)
    L.cinta(q, [30, 42, 46, 42, 30], 'oro-vivo', 6.4, (0, 12, 10, .42))
    for u in np.linspace(.12, .88, 9):
        L.pon(L.mancha(elipse(*q[int(u * (len(q) - 1))], 7, 7)), '#fff8ef', .95)
    for x in (122, 1158):
        L.forma(elipse(x, 1002, 34, 34), 'oro-vivo', tinta=5.4, sombra=(0, 6, 5, .35))
        perla(L, x, 1002, 14, 'tela-celeste', 4)
    # manta
    L.forma(curva([(520, 566), (540, 520), (600, 540), (680, 520), (720, 536), (724, 620), (690, 700), (600, 716), (536, 690)], True, 11), 'tela-celeste', tinta=5.4, sombra=(1, 8, 7, .36), filo=(7, .16, .14))
    L.tinta(curva([(536, 580), (556, 676), (610, 700), (684, 684), (708, 616), (708, 552)]), 5, '#fff8ef', vivo=0, opaco=.9, punta=None)
    # cara
    _ojo(L, 946, 326, 1.55, iris='#3f86d8')
    L.tinta(curva([(912, 290), (940, 278), (970, 288)]), 6, '#6a5a7a', vivo=0, punta=(.2, .3))
    L.brillo(elipse(934, 392, 34, 20), 10, '#ff8ab4', .7)
    L.forma(curva([(1020, 330), (1072, 352), (1106, 404), (1070, 476), (1000, 462), (984, 404)], True, 10), 'pluma-rosa', tinta=4, sombra=None, dentro=zc, sube=.12)
    L.pon(L.mancha(elipse(1070, 392, 7, 10, 20)), NEGRO)
    L.tinta(curva([(1000, 430), (1030, 446), (1066, 440)]), 5.4, NEGRO, vivo=0, punta=(.2, .3))
    # oreja y crin de listones
    L.forma(curva([(838, 250), (836, 140), (870, 104), (904, 160), (902, 244)], True, 9), tono, tinta=6, sombra=(2, 7, 6, .3), filo=(6, .14, .12))
    L.forma(curva([(852, 240), (852, 160), (870, 138), (888, 170), (886, 236)], True, 9), 'pluma-rosa', tinta=3.4, sombra=None)
    mats = ('pluma-celeste', 'tela-celeste', 'pluma-celeste', 'merengue')
    nuca = curva([(850, 226), (790, 300), (758, 400), (724, 500), (690, 548)])
    for i, u in enumerate(np.linspace(1, 0, 8)):
        p = nuca[int(u * (len(nuca) - 1))]
        L.cinta(curva([p, p + [-44, 4], p + [-88, 44], p + [-74, 100], p + [-104, 146]]), [34, 44, 42, 30, 8], mats[i % 4], 4.4, (2, 8, 7, .34))
    L.cinta(nuca, [20, 30, 32, 28], 'tela-celeste', 4.4, (2, 6, 5, .3), filo=(4, .16, .14))
    L.cinta(curva([(868, 226), (920, 200), (960, 228), (962, 272), (990, 292)]), [26, 38, 34, 24, 8], 'pluma-celeste', 4.4, (1, 6, 5, .3))
    estrella(L, 862, 232, 28, 'oro-vivo', 4.4)
    _ala_de_madera(L, 606, 624, 1)
    for x, y, s in ((240, 420, 26), (1120, 190, 24), (820, 940, 18)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def armadura(px=1024):
    """Peto de bronce con su sol, falda de tiras, casco con penacho y capa, en un maniquí de madera."""
    L = Lamina(1160, 1580, px, semilla=174, origen=(-20, -110))
    cx, m = 560, dict(tinta=6.5, sombra=(3, 12, 11, .38), filo=(11, .18, .16))
    # base y poste
    T = Torno(cx, [(20, 1150), (22, 1230), (46, 1250), (30, 1276), (60, 1304), (150, 1330), (196, 1352), (204, 1390), (196, 1408)], .20)
    torneado(L, T, 'cuero', 6, (0, 16, 14, .42), aros=[T.en(y) for y in (1250, 1304, 1352)])
    # capa por detrás
    capa = curva([(cx - 210, 470), (cx - 300, 640), (cx - 372, 860), (cx - 420, 1130), (cx - 330, 1176), (cx - 220, 1140), (cx - 110, 1196), (cx, 1150), (cx + 110, 1196), (cx + 220, 1140), (cx + 330, 1176), (cx + 420, 1130), (cx + 372, 860), (cx + 300, 640), (cx + 210, 470)], True, 12)
    zc = L.forma(capa, 'tela-roja', **m)
    for x0, x1 in ((-230, -350), (-200, -250), (-150, -130), (150, 130), (200, 250), (230, 350)):
        q = curva([(cx + x0, 560), (cx + (x0 + x1) / 2, 820), (cx + x1, 1170)])
        L.tinta(q, 26, de_tabla('tela-roja', .16), dentro=zc, opaco=.55, vivo=0, punta=(.35, .1))
        L.tinta(q + [14, 0], 12, de_tabla('tela-roja', .74), dentro=zc, opaco=.45, vivo=0, punta=(.4, .15))
    L.tinta(curva([(cx - 412, 1096), (cx - 330, 1144), (cx - 220, 1108), (cx - 110, 1164), (cx, 1118), (cx + 110, 1164), (cx + 220, 1108), (cx + 330, 1144), (cx + 412, 1096)]), 12, '#ffcf3f', dentro=zc, vivo=0, punta=None)
    # falda de tiras: la de atrás de cuero y la de adelante con placas
    for fila, (n, y0, l, w, mat) in enumerate(((8, 850, 236, 66, 'cuero'), (7, 838, 196, 70, 'tela-roja'))):
        for i in range(n):
            u = (i - (n - 1) / 2) / ((n - 1) / 2)
            a, b = np.array([cx + 168 * u, y0 + 20 * (1 - u * u)]), np.array([cx + 246 * u, y0 + l + 26 * (1 - u * u)])
            d = (b - a) / np.linalg.norm(b - a)
            s = np.array([-d[1], d[0]]) * w / 2
            L.forma(curva([a - s * .8, a + s * .8, b + s - d * 24, b + d * 14, b - s - d * 24], True, 8, picos=(0, 1, 2, 3, 4)), mat, tinta=5, sombra=(1, 8, 7, .36), filo=(6, .16, .14), vol='placa')
            if fila:
                for t in (.36, .62, .86):
                    c = a + (b - a) * t
                    L.forma(curva([c - s * .66 - d * 17, c + s * .66 - d * 17, c + s * .70 + d * 17, c - s * .70 + d * 17], True, 6, picos=(0, 1, 2, 3)), 'oro-vivo', tinta=3.4, sombra=(0, 3, 3, .3))
    # tiras de los hombros
    for s in (-1, 1):
        for i in range(5):
            g = np.radians(24 + i * 24)
            a = np.array([cx + s * 214, 452.0])
            v = np.array([s * np.cos(g), np.sin(g)])
            L.cinta(np.array([a + v * 30, a + v * 92, a + v * 150]), [44, 46, 40], ('cuero', 'tela-roja')[i % 2], 4.8, (1, 7, 6, .36))
            perla(L, *(a + v * 136), 9, 'oro-vivo', 3, None)
    # cuello de madera y peto
    L.cinta(np.array([(cx, 250), (cx, 420)], float), [96, 104], 'cuero', 6, (0, 8, 7, .35))
    peto = curva([(cx - 70, 386), (cx - 150, 366), (cx - 226, 396), (cx - 222, 470), (cx - 206, 560), (cx - 196, 660), (cx - 170, 760), (cx - 180, 856), (cx - 90, 884), (cx, 892), (cx + 90, 884), (cx + 180, 856), (cx + 170, 760), (cx + 196, 660), (cx + 206, 560), (cx + 222, 470), (cx + 226, 396), (cx + 150, 366), (cx + 70, 386), (cx + 44, 430), (cx, 446), (cx - 44, 430)], True, 11, picos=(7, 11))
    zp = L.forma(peto, 'bronce', **m)
    for s in (-1, 1):                                                                              # músculos repujados
        for q, w in (([(cx + s * 12, 600), (cx + s * 90, 632), (cx + s * 170, 588)], 11), ([(cx + s * 30, 700), (cx + s * 90, 716), (cx + s * 140, 690)], 8), ([(cx + s * 26, 780), (cx + s * 80, 794), (cx + s * 126, 772)], 8)):
            L.tinta(curva(q), w, de_tabla('bronce', .10), dentro=zp, opaco=.7, vivo=0, punta=(.25, .35))
            L.tinta(curva(q) + [0, 9], w * .7, de_tabla('bronce', .86), dentro=zp, opaco=.7, vivo=0, punta=(.25, .35))
    L.tinta(np.array([(cx, 660), (cx, 846)]), 8, de_tabla('bronce', .10), dentro=zp, opaco=.6, vivo=0, punta=(.3, .3))
    L.cinta(curva([(cx - 70, 388), (cx - 44, 432), (cx, 448), (cx + 44, 432), (cx + 70, 388)]), [22, 22], 'oro-vivo', 4.6, (0, 5, 4, .35))
    # sol del pecho
    for i in range(16):
        g = TAU * i / 16
        v, n = np.array([np.sin(g), -np.cos(g)]), np.array([np.cos(g), np.sin(g)])
        c, r = np.array([cx, 552.0]), 104 if i % 2 == 0 else 82
        L.forma(np.array([c + v * 48 + n * 14, c + v * r, c + v * 48 - n * 14]), 'oro-vivo', tinta=3.6, sombra=(1, 4, 3, .3))
    zs = L.forma(elipse(cx, 552, 56, 56), 'oro-vivo', tinta=5, sombra=(0, 6, 5, .35), filo=(6, .18, .16))
    for s in (-1, 1):
        L.pon(L.mancha(elipse(cx + s * 19, 546, 6.5, 9)), '#5a3004', 1, zs)
        L.brillo(elipse(cx + s * 32, 566, 9, 6), 4, '#ff8a5a', .7)
    L.tinta(curva([(cx - 13, 566), (cx, 576), (cx + 13, 566)]), 5, '#5a3004', vivo=0, punta=(.2, .2))
    # cinturón
    L.cinta(curva([(cx - 184, 838), (cx - 90, 868), (cx, 876), (cx + 90, 868), (cx + 184, 838)]), [46, 48, 46], 'cuero', 5.4, (0, 8, 7, .4))
    for d in (-130, -78, 78, 130):
        perla(L, cx + d, 868 - abs(d) * .09, 10, 'oro-vivo', 3.4)
    L.forma(elipse(cx, 876, 40, 34), 'oro-vivo', tinta=5, sombra=(0, 6, 5, .4), filo=(5, .18, .16))
    estrella(L, cx, 876, 21, 'oro-claro', 3, sombra=None)
    for s in (-1, 1):                                                                              # broches de la capa
        L.forma(elipse(cx + s * 176, 412, 38, 38), 'oro-vivo', tinta=5, sombra=(0, 6, 5, .4), filo=(5, .18, .16))
        perla(L, cx + s * 176, 412, 16, 'corazon', 4)
    # casco: penacho, copa, visera y carrilleras
    penacho(L, curva([(cx - 168, 226), (cx - 150, 130), (cx - 70, 66), (cx + 20, 52), (cx + 116, 90), (cx + 166, 176)]), 118, 'pluma-celeste', 17, 4.6, inclina=0, mats=('pluma-celeste', 'tela-celeste', 'pluma-celeste'))
    L.forma(elipse(cx, 232, 116, 122), 'cuero', tinta=6, sombra=(0, 8, 7, .35))
    copa_ = curva([(cx - 158, 246), (cx - 152, 150), (cx - 88, 84), (cx, 66), (cx + 88, 84), (cx + 152, 150), (cx + 158, 246), (cx + 84, 218), (cx + 30, 214), (cx + 20, 262), (cx, 300), (cx - 20, 262), (cx - 30, 214), (cx - 84, 218)], True, 11, picos=(0, 6, 8, 10, 12))
    L.forma(copa_, 'bronce', **m)
    for s in (-1, 1):
        car = curva([(cx + s * 160, 236), (cx + s * 164, 320), (cx + s * 122, 388), (cx + s * 74, 372), (cx + s * 88, 312), (cx + s * 104, 236)], True, 10, picos=(0, 5))
        L.forma(car, 'bronce', **m)
        perla(L, cx + s * 136, 262, 11, 'oro-vivo', 3.6)
        L.tinta(curva([(cx + s * 140, 300), (cx + s * 128, 344), (cx + s * 104, 362)]), 6, '#ffcf3f', dentro=None, vivo=0, punta=(.2, .3))
    L.cinta(curva([(cx - 156, 236), (cx - 84, 206), (cx, 200), (cx + 84, 206), (cx + 156, 236)]), [20, 24, 20], 'oro-vivo', 4.6, (0, 5, 4, .35))
    estrella(L, cx, 152, 34, 'oro-vivo', 4.4)
    for x, y, s in ((cx - 120, 430, 22), (cx + 120, 700, 20), (cx - 90, 120, 18)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


# Las constelaciones: estrellas en una caja de −1 a 1 y las uniones entre ellas
LEONCITO = ([(-.95, -.30), (-.62, -.62), (-.30, -.46), (-.22, -.10), (-.55, .02), (.30, -.18), (.74, -.10), (.94, -.52), (.62, .30), (.70, .72), (.06, .16), (-.26, .26), (-.34, .74)],
            [(0, 1), (1, 2), (2, 3), (3, 4), (4, 0), (3, 5), (5, 6), (6, 7), (6, 8), (8, 9), (8, 10), (10, 11), (11, 12), (11, 4)])
DRAGONCITO = ([(-.92, -.36), (-.56, -.60), (-.34, -.30), (-.08, .02), (.30, .12), (.62, -.10), (.94, .14), (-.06, -.74), (.42, -.70), (-.20, .56), (.36, .62)],
              [(0, 1), (1, 2), (2, 0), (2, 3), (3, 4), (4, 5), (5, 6), (3, 7), (7, 8), (8, 4), (3, 9), (4, 10)])
CONEJITO = ([(-.10, .06), (-.46, -.86), (-.26, -.12), (.14, -.90), (.16, -.10), (.44, .22), (.70, .62), (.20, .82), (-.42, .74), (-.44, .26)],
            [(2, 1), (1, 0), (0, 3), (3, 4), (4, 5), (5, 6), (6, 7), (7, 8), (8, 9), (9, 2), (2, 4)])


def _constelacion(L, figura, x, y, k, dentro, fuerte=1.0):
    estrellas, uniones = figura
    p = np.asarray(estrellas, float) * k + [x, y]
    for a, b in uniones:
        L.brillo(np.array([p[a], p[b], p[b] + [2, 2], p[a] + [2, 2]]), 7, '#7fd3ff', .8 * fuerte)
        L.tinta(np.array([p[a], p[b]]), 4.6 * fuerte, '#a8e4ff', dentro=dentro, vivo=0, opaco=.95 * fuerte, punta=None)
    for i, q in enumerate(p):
        r = (15, 11, 12.5)[i % 3] * (.7 + .3 * fuerte)
        L.brillo(elipse(*q, r * 1.5, r * 1.5), 7, '#ffffff', .75 * fuerte)
        L.pon(L.mancha(elipse(*q, r * .56, r * .56)), '#fff8ef', 1)
        L.destello(*q, r * 2.0, '#ffffff', opaco=fuerte)


def esfera(px=1024):
    """Esfera de alambre dorado con la noche adentro: tres criaturas de estrellas, colgada de su cadena."""
    L = Lamina(1200, 1500, px, semilla=175, origen=(-60, -40))
    cx, cy, R = 540, 800, 420
    L.brillo(elipse(cx, cy, R * 1.04, R * 1.04), 60, '#b8b8ff', .55)
    # gancho y cadena
    T = Torno(cx, [(84, 30), (92, 46), (70, 64), (30, 74), (18, 90)], .22)
    torneado(L, T, 'oro-vivo', 5, (0, 8, 7, .35))
    for i in range(7):
        y = 112 + i * 36
        if i % 2:
            L.forma(elipse(cx, y, 10, 26), 'oro-vivo', tinta=4, sombra=(0, 4, 3, .3))
        else:
            L.forma(elipse(cx, y, 20, 27), 'oro-vivo', menos=[elipse(cx, y, 9, 15)], tinta=4, sombra=(0, 4, 3, .3))
    # la noche
    z = L.mancha(elipse(cx, cy, R, R))
    L.pinta(z, L.infla(z), 'bosque-noche', sube=.02)
    L.brillo(elipse(cx - 90, cy + 40, 260, 120, -28), 70, '#8a6ad8', .55)
    L.brillo(elipse(cx + 120, cy - 60, 190, 90, -28), 60, '#4a8ad8', .45)
    r = np.random.default_rng(12)
    for _ in range(170):
        g, q = r.uniform(0, TAU), R * .95 * np.sqrt(r.uniform(0, 1))
        s = r.uniform(1.4, 4.2)
        L.pon(L.mancha(elipse(cx + q * np.cos(g), cy + q * np.sin(g), s, s)), ('#ffffff', '#cfe4ff', '#ffe6b0')[r.integers(3)], r.uniform(.45, .95), z)
    # alambres de atrás: apenas se ven
    def meridiano(a, w, mat, opaco, tinta, frente):
        t = np.linspace(-np.pi / 2, np.pi / 2, 60)
        x, y = np.cos(t) * np.sin(a), np.sin(t)
        q = np.stack([cx + R * x, cy + R * y], 1)
        if frente:
            L.cinta(q, [w * .6, w, w * .6], mat, tinta, (2, 7, 6, .34))
        else:
            L.tinta(q, w * .55, '#8a7440', dentro=z, vivo=0, opaco=opaco, punta=None)
    def paralelo(h, w, frente):
        c, k = np.sqrt(1 - h * h), .20
        t = np.linspace(0, np.pi, 70) + (0 if frente else np.pi)
        q = np.stack([cx + R * c * np.cos(t), cy + R * h + R * c * k * np.sin(t)], 1)
        if frente:
            L.cinta(q, [w * .7, w, w * .7], 'oro-vivo', 4.4, (0, 8, 7, .34))
        else:
            L.tinta(q, w * .55, '#8a7440', dentro=z, vivo=0, opaco=.6, punta=None)
    for a in (-60, -20, 20, 60):
        meridiano(np.radians(a + 14), 16, 'oro-vivo', .55, 4, False)
    for h in (-.56, 0, .56):
        paralelo(h, 18, False)
    _constelacion(L, DRAGONCITO, cx - 158, cy - 178, 150, z)
    _constelacion(L, CONEJITO, cx + 196, cy - 92, 146, z)
    _constelacion(L, LEONCITO, cx - 84, cy + 232, 146, z)
    # alambres de adelante, por los huecos entre criaturas
    for a in (-90, 90):
        meridiano(np.radians(a), 26, 'oro-vivo', 1, 5, True)
    for a in (-74, 74):
        meridiano(np.radians(a), 14, 'oro-vivo', 1, 4, True)
    for h in (-.80, .84):
        paralelo(h, 16, True)
    meridiano(np.radians(9), 15, 'oro-vivo', 1, 4, True)
    # el aro del zodiaco pasa por delante
    media = elipse(cx, cy + 14, R + 34, 104, -9, de=4, a=176)
    L.cinta(media, [22, 30, 34, 30, 22], 'oro-vivo', 5.4, (0, 12, 10, .42))
    for u in np.linspace(.08, .92, 11):
        p = media[int(u * (len(media) - 1))]
        perla(L, *p, 8, 'tela-celeste', 2.8, None)
    L.pon(L.mancha(curva([(cx - 300, cy - 180), (cx - 210, cy - 300), (cx - 90, cy - 364), (cx - 150, cy - 312), (cx - 244, cy - 210), (cx - 286, cy - 120)], True, 10)), '#ffffff', .34)
    # remates de arriba y abajo, con su estrella colgante
    for y, s in ((cy - R, -1), (cy + R, 1)):
        T = Torno(cx, [(28, y - 26), (56, y - 14), (62, y + 6), (40, y + 22)] if s > 0 else [(22, y - 34), (40, y - 20), (62, y - 4), (58, y + 16)], .22)
        torneado(L, T, 'oro-vivo', 5, (0, 8, 7, .38))
    L.cinta(np.array([(cx, cy + R + 24), (cx, cy + R + 84)], float), [7, 7], 'oro-vivo', 2.6, (0, 4, 3, .3))
    for d in (40, 62):
        perla(L, cx, cy + R + d, 10, 'tela-celeste', 3)
    estrella(L, cx, cy + R + 124, 48, 'oro-vivo', 5)
    for x, y, s in ((cx - 250, cy - 250, 30), (cx + 330, cy + 250, 22), (cx + 300, cy - 300, 20)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def coliseo(px=1024):
    """Coliseo ovalado visto desde arriba: arcos, gradas llenas, cancha, figuritas y su pelota."""
    L = Lamina(1560, 1370, px, semilla=176, origen=(-40, -140))
    cx, cy, A, B, H = 740, 440, 660, 330, 330            # el borde de arriba, sus dos medidas y lo alto del muro
    m = dict(tinta=6, sombra=(0, 12, 11, .38))
    ov = lambda k, dy=0, de=0, a=360: elipse(cx, cy + dy, A * k, B * k, de=de, a=a)
    base = np.concatenate([ov(1.03, H, 0, 180), ov(1.03, H - 60, 180, 360)])
    L.forma(elipse(cx, cy + H + 22, A * 1.10, B * 1.10), 'pasto', tinta=6, sombra=(0, 16, 14, .35))
    L.forma(base, 'marmol', **m)
    # muro de afuera: la mitad que mira hacia acá
    zm = L.forma(np.concatenate([ov(1.0, 0, 180, 360), ov(1.0, H, 0, 180)]), 'galleta', vol='placa', filo=(8, .14, .12), **m)
    luz = L.mancha(np.concatenate([ov(1.0, 0, 180, 360), ov(1.0, H, 0, 180)]))
    X, _ = luz.xy
    L.pon(luz, '#5a3550', .40 * np.clip((X - cx) / A - .1, 0, 1)**1.2, None, 'multiplica')
    L.pon(luz, '#fff2cc', .50 * np.clip(-(X - cx) / A + .1, 0, 1)**1.4)
    for piso_, (y0, alto_, w) in enumerate(((150, 124, 88), (12, 104, 78))):                          # dos pisos de arcos
        n = 13
        for i in range(n):
            g = np.radians(180 - (i + .5) * 180 / n)
            c, s = np.cos(g), np.sin(g)
            x, y = cx + A * c, cy + B * s + y0
            k = max(abs(s), .10)
            ww = w * (.16 + .84 * k)
            arco_ = np.concatenate([elipse(x, y + ww * .62 + 14, ww * .5, ww * .62, de=180, a=360), [(x + ww * .5, y + alto_), (x - ww * .5, y + alto_)]])
            marco = np.array([x, y + 60]) + (arco_ - [x, y + 60]) * [1.32, 1.14] - [0, 2]
            L.forma(marco, 'marmol', vol='placa', tinta=3.6, sombra=(0, 4, 4, .3), dentro=zm)
            za = L.forma(arco_, 'cuero', vol=(0, .3, .9), tinta=3.6, sombra=None, sube=-.34, dentro=zm)
            if piso_ == 0 and k > .3:                                                                # adentro hay luz
                L.brillo(elipse(x, y + alto_ - 12, ww * .4, 24), 9, '#ffcf6a', .55)
            elif k > .3:                                                                             # y banderines en el de arriba
                L.forma(np.array([(x - ww * .34, y + 34), (x + ww * .34, y + 34), (x, y + 84)]), ('tela-celeste', 'corazon', 'sol')[i % 3], tinta=2.8, sombra=None, dentro=za)
    for dy, w in ((134, 24), (H - 8, 30)):                                                          # cornisas
        L.cinta(ov(1.0, dy, 178, 2), [w * .2, w, w, w, w * .2], 'marmol', 5, (0, 10, 8, .4))
    # por dentro: el borde, las gradas y la cancha
    L.forma(ov(1.018, 4), 'marmol', **m)
    L.forma(ov(.93, 6), 'marmol', vol=(0, .5, .86), tinta=4.4, sombra=None, sube=-.20)
    colores = ('#ff6bb5', '#7fb8ff', '#ffe066', '#7fd36a', '#c79bff', '#ff9a5a', '#fff8ef')
    r = np.random.default_rng(6)
    filas = 6
    for f in range(filas):                                                                          # cada grada es un escalón más abajo
        k = .92 - f * .072
        dy = 8 + f * 15
        L.forma(ov(k, dy), 'marmol', vol=(0, -.12 + .1 * (f % 2), .95), tinta=3.4, sombra=(0, 5, 4, .30) if f else None, sube=-.02 - .02 * f)
        nn = int(86 * k)
        for i in range(nn):
            g = TAU * (i + .5 * (f % 2) + r.uniform(-.16, .16)) / nn
            if abs((np.degrees(g) + 30) % 60 - 30) < 3.2:                                             # escaleras
                continue
            x, y = cx + A * (k - .036) * np.cos(g), cy + dy + B * (k - .036) * np.sin(g)
            c = colores[r.integers(len(colores))]
            L.pon(L.mancha(elipse(x, y - 1, 12.5, 11)), NEGRO, 1)
            L.pon(L.mancha(elipse(x, y - 1, 10, 8.6)), c, 1)
            L.pon(L.mancha(elipse(x, y - 13, 10.4, 10)), NEGRO, 1)
            L.pon(L.mancha(elipse(x, y - 13, 8, 7.8)), ('#ffd9b8', '#f0b27a', '#fff0dc', '#c98a5a')[r.integers(4)], 1)
    k, dy = .92 - filas * .072, 8 + filas * 15
    L.forma(ov(k + .012, dy), 'cuero', tinta=5, sombra=None, sube=-.06)
    zp = L.forma(ov(k - .012, dy + 16), 'pasto', tinta=5, sombra=None, vol=(0, 0, 1))
    for i in range(-6, 7, 2):                                                                       # pasto cortado a franjas
        L.pon(L.mancha(caja(cx + i * 54 - 27, 200, 54, 700)), '#ffffff', .16, zp)
    yc = cy + dy + 16
    blanco = dict(vivo=0, opaco=.95, dentro=zp, punta=None)
    L.tinta(ov(k - .06, dy + 16), 5.4, '#ffffff', cerrada=True, **blanco)
    L.tinta(np.array([(cx, yc - B * (k - .06)), (cx, yc + B * (k - .06))]), 5, '#ffffff', **blanco)
    L.tinta(elipse(cx, yc, 66, 33), 5, '#ffffff', cerrada=True, **blanco)
    for s in (-1, 1):                                                                              # porterías
        x = cx + s * A * (k - .10)
        for y in (yc - 36, yc + 36):
            L.cinta(np.array([(x, y), (x, y - 54)], float), [9, 9], 'oro-vivo', 3, (0, 4, 3, .3))
        L.cinta(np.array([(x, yc - 90), (x, yc - 18)], float), [9, 9], 'oro-vivo', 3, None)
    def figurita(x, y, color, salta=0, espejo=1):
        L.pon(L.mancha(elipse(x, y + 4, 26, 9)), '#2c5a24', .45, zp)
        y -= salta
        q = lambda p: np.asarray(p, float) * [espejo, 1] + [x, y]
        L.forma(q(curva([(-20, 0), (-24, -30), (-14, -52), (14, -52), (24, -30), (20, 0), (0, 4)], True, 8)), color, tinta=3.6, sombra=None)
        for s in (-1, 1):
            L.forma(q(curva([(s * 8, -86), (s * 24, -112), (s * 26, -80)], True, 6, picos=(1,))), 'felpa-blanca', tinta=3.4, sombra=None)
        L.forma(q(elipse(0, -68, 28, 25)), 'felpa-blanca', tinta=3.6, sombra=(0, 3, 3, .3))
        for s in (-1, 1):
            L.pon(L.mancha(q(elipse(s * 10 + 4, -68, 3.6, 5))), NEGRO)
        L.tinta(q(curva([(0, -58), (4, -55), (8, -58)])), 2.6, NEGRO, vivo=0)
    figurita(cx - 196, yc - 16, 'corazon', 0, 1)
    figurita(cx + 190, yc - 24, 'tela-celeste', 0, -1)
    figurita(cx - 86, yc + 52, 'corazon', 12, 1)
    figurita(cx + 104, yc + 62, 'tela-celeste', 0, -1)
    L.pon(L.mancha(elipse(cx + 12, yc + 34, 20, 7)), '#2c5a24', .45, zp)
    zb = L.forma(elipse(cx + 12, yc - 2, 23, 23), 'azucar', tinta=4, sombra=None)
    for g in range(0, 360, 72):
        L.pon(L.mancha(elipse(cx + 12 + 17 * np.cos(np.radians(g - 90)), yc - 2 + 17 * np.sin(np.radians(g - 90)), 5.4, 5.4)), '#ff6bb5', 1, zb)
    L.pon(L.mancha(elipse(cx + 12, yc - 2, 6, 6)), '#7fb8ff', 1, zb)
    # el borde de este lado va encima, y las banderas alrededor
    L.cinta(ov(.985, 3, 178, 2), [6, 30, 32, 30, 6], 'marmol', 5, (0, 8, 7, .35))
    for i, g in enumerate((200, 236, 270, 304, 340, 20, 160)):
        x, y = cx + A * .97 * np.cos(np.radians(g)), cy + B * .97 * np.sin(np.radians(g))
        L.cinta(np.array([(x, y + 4), (x, y - 118)], float), [10, 8], 'oro-vivo', 3.4, (1, 5, 4, .3))
        q = curva([(x + 4, y - 114), (x + 34, y - 122), (x + 62, y - 106), (x + 92, y - 112), (x + 78, y - 88), (x + 90, y - 62), (x + 58, y - 60), (x + 30, y - 72), (x + 4, y - 66)], True, 8, picos=(0, 3, 4, 5, 8))
        L.forma(q, ('tela-celeste', 'corazon', 'sol')[i % 3], tinta=4, sombra=(1, 6, 5, .3), filo=(4, .14, .12))
        perla(L, x, y - 122, 9, 'oro-vivo', 3)
    for x, y, s in ((cx - 420, cy + 210, 22), (cx + 520, cy - 60, 20), (cx - 40, yc - 90, 16)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()
