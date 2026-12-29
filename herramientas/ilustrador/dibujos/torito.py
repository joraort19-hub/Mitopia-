"""Torito en pose de duelo: plantado con las cuatro patas, que echan raíces; lleva su regadera al cuello y una flor en el cuerno."""
import numpy as np

from lamina import Lamina, curva, elipse, gira
from personaje import cel, coloca, gajo, raya, tono

VERDE = ('#8cc152', '#5f9a37', '#17260f')
TIERRA = ('#a8713f', '#7d4d28', '#22120a')
PASTO = ('#93c653', '#6fa53a', '#17260f')
LAMINA_AZUL = ('#8fd3dc', '#4fa0b6', '#0f2530')


def _suelo(L):
    """Un terrón con su pasto: arriba se paran las pezuñas y por el corte de enfrente se ven entrar las raíces."""
    corte = curva([(318, 1470), (330, 1560), (400, 1640), (520, 1700), (660, 1722), (760, 1766), (880, 1740), (1010, 1776), (1130, 1738), (1260, 1728),
                   (1400, 1680), (1520, 1610), (1590, 1530), (1600, 1450), (1400, 1380), (960, 1350), (500, 1390)], True, 10)
    z = cel(L, corte, '#9a6537', '#6d4122', TIERRA[2], luz=(0, 26, '#b47d49', 5, .8))
    for x, y, r in ((470, 1640, 20), (612, 1668, 13), (836, 1700, 17), (1090, 1702, 22), (1330, 1668, 15), (1478, 1596, 20), (946, 1732, 10), (1210, 1700, 11)):
        cel(L, curva(np.array([(-1.2, .1), (-.7, -.75), (.3, -.85), (1.15, -.2), (.9, .7), (-.4, .85)]) * r + [x, y], True, 8), '#d8b98c', '#a98557',
            TIERRA[2], 6, dentro=z)
    # raíces que asoman por el corte: las mismas de arriba, ya delgadas
    for eje, ancho in (([(560, 1540), (548, 1610), (580, 1668)], 20), ([(575, 1600), (520, 1626), (478, 1612)], 12), ([(700, 1590), (716, 1660), (690, 1712)], 22),
                       ([(712, 1650), (760, 1690), (772, 1738)], 13), ([(884, 1600), (872, 1660), (905, 1722)], 24), ([(876, 1650), (836, 1676), (822, 1662)], 12),
                       ([(1090, 1580), (1112, 1640), (1160, 1690)], 22), ([(1106, 1626), (1070, 1660), (1040, 1740)], 13), ([(1370, 1560), (1392, 1610), (1370, 1664)], 20),
                       ([(1386, 1596), (1436, 1622), (1452, 1600)], 12), ([(1230, 1570), (1222, 1636), (1262, 1690)], 18)):
        p = curva(np.array(eje, float), n=14)
        cel(L, gajo(p, (ancho, ancho * .8, ancho * .22)), '#a9cf74', '#7da64e', '#1d250d', 8, sombra=(-ancho * .2, 0, '#668b3d', 1.2), dentro=z)
    # el pasto cae sobre el corte en hojas de distinto largo
    n, g = 58, np.random.default_rng(11)
    puntas = []
    for i, a in enumerate(np.linspace(np.pi * .985, np.pi * .015, n)):
        largo = 26 + g.uniform(0, 1)**1.4 * 44 if i % 2 else g.uniform(-10, 2)
        puntas.append((960 + 648 * np.cos(a) + (g.uniform(-9, 9) if i % 2 else 0), 1462 + 150 * np.sin(a) + largo * min(1, .25 + 2.2 * np.sin(a))))
    arriba = [(960 + 648 * np.cos(a), 1462 + 128 * np.sin(a)) for a in np.linspace(-.03 * np.pi, -.97 * np.pi, 16)]
    forma = curva(puntas + arriba, True, 6, tuple(range(1, n, 2)))
    z = cel(L, forma, *PASTO, 11, cae=(0, 12, 6, .45), sombra=(0, -30, '#5c8f32', 3, .9), rumbo=(0, 1))
    for x, y, w in ((640, 1500, 210), (905, 1540, 230), (1110, 1424, 170), (1350, 1478, 210)): # sombra de cada pata
        tono(L, z, elipse(x, y, w * .78, 30), '#3f6b27', 7, .75)
    for x, y in ((420, 1462), (520, 1530), (760, 1585), (1190, 1560), (1520, 1450), (1450, 1540), (480, 1420), (1020, 1588)):
        for d in (-13, 0, 13):
            raya(L, [(x + d * .5, y + 6), (x + d, y - 14 - (d == 0) * 12)], 6, '#3c6a24', (.1, .7))


def _raiz(L, eje, ancho, rama=None, hoja=None):
    """Raíz que sale de debajo de la pezuña, serpentea por el pasto y se clava. `rama` es otra más delgada que sale de ella."""
    p = curva(np.array(eje, float), n=18)
    if rama:
        q = curva(np.array(rama, float), n=16)
        cel(L, gajo(q, (ancho * .5, ancho * .42, ancho * .12)), *VERDE, 9, cae=(3, 7, 4, .4))
    z = cel(L, gajo(p, (ancho * 1.1, ancho, ancho * .84, ancho * .62, ancho * .42, ancho * .14)), *VERDE, 10, sombra=(-ancho * .16, -ancho * .20, '#467a2a', 1.5), cae=(4, 9, 5, .42))
    raya(L, p[int(len(p) * .10):int(len(p) * .62)] + [-ancho * .13, -ancho * .14], 5.5, '#cdea98', (.3, .5), opaco=.9)
    for t in (.24, .46):
        i = int(t * len(p))
        d = (p[i + 1] - p[i]) / np.linalg.norm(p[i + 1] - p[i])
        m = np.array([-d[1], d[0]]) * ancho * .34
        raya(L, [p[i] - m * .9, p[i] + d * ancho * .16, p[i] + m * .5], 5, VERDE[2], (.1, .6), dentro=z, opaco=.75)
    if hoja:
        t, giro, r = hoja
        brote(L, p[int(t * (len(p) - 1))], giro, r)


def hojita(L, base, giro, largo, colores=VERDE, linea=9):
    """Hoja de una sola pieza, con su nervio y la mitad de abajo en sombra."""
    f = lambda q: gira(np.array(q, float) * largo, giro) + np.array(base, float)
    forma = f(curva([(0, 0), (.22, -.24), (.58, -.30), (1.02, .02), (.60, .27), (.22, .20)], True, 9, picos=(0, 3)))
    z = cel(L, forma, *colores, linea, cae=(3, 6, 4, .35))
    tono(L, z, f(curva([(0, .02), (.5, .03), (1.05, .02), (.60, .34), (.2, .3)], True, 8, picos=(0, 2))), colores[1], 1.4, .85)
    raya(L, f([(.06, .0), (.45, -.02), (.80, .01)]), linea * .55, colores[2], (.05, .7))


def brote(L, base, giro, r):
    for a, k in ((-38, 1.0), (34, .82)):
        hojita(L, base, giro + a, r * k)


def _flor(L, x, y, r, giro=0):
    """La flor del cuerno: cinco pétalos encimados, uno tras otro, y su botón."""
    for a, k in ((152, 1.25), (24, 1.15), (-128, 1.05)):
        hojita(L, (x, y), a, r * k * 1.25)
    for i in (0, 2, 4, 1, 3):
        g = giro + i * 72
        f = lambda q: gira(np.array(q, float) * r, g) + [x, y]
        forma = f(curva([(0, .10), (-.30, -.30), (-.46, -.74), (-.20, -1.10), (0, -1.0), (.20, -1.10), (.46, -.74), (.30, -.30)], True, 9))
        z = cel(L, forma, '#ffb3cf', '#f286ae', '#4a1226', 10, sombra=(-r * .08, -r * .10, '#dd6796', 2, .85), cae=(2, 5, 4, .35))
        for d in (-16, 0, 16):
            raya(L, gira(np.array([(0, -.34 * r), (0, -.62 * r)]), g + d) + [x, y], 5, '#c94b7e', (.1, .7), dentro=z)
    cel(L, elipse(x, y, r * .30), '#ffe07a', '#f2ab36', '#4a2a08', 9, sombra=(-r * .07, -r * .08, '#d98a22', 1.5), cae=(1, 4, 3, .4))
    for a in range(0, 360, 60):
        L.pon(L.mancha(elipse(x + r * .14 * np.cos(np.radians(a)), y + r * .14 * np.sin(np.radians(a)), r * .032)), '#b96f16', .8)


def _cuerda(L, puntos, ancho):
    """Mecate de dos cabos: contorno, sombra de abajo y las vueltas."""
    p = curva(np.array(puntos, float), n=22)
    z = cel(L, gajo(p, ancho), '#e6c48a', '#c79a58', '#2b1809', 10, sombra=(0, -ancho * .26, '#9d7038', 1.4), cae=(4, 9, 5, .4))
    largo = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    for s in np.arange(ancho * .5, largo[-1], ancho * .62):
        i = min(np.searchsorted(largo, s), len(p) - 2)
        t = (p[i + 1] - p[i]) / np.linalg.norm(p[i + 1] - p[i])
        n = np.array([-t[1], t[0]])
        raya(L, [p[i] - n * ancho * .46 - t * ancho * .28, p[i] + t * .06 * ancho, p[i] + n * ancho * .46 + t * ancho * .30], 5.5, '#5e3b17', (.2, .3), dentro=z)


def _regadera(L, x, y, e=1.0):
    """Regadera de lámina, de tres cuartos: asa, cuerpo, boca, pico con su roseta y una flor pintada."""
    f = lambda q, *a: curva(np.array(q, float) * e, *a) + [x, y]
    claro, oscuro, T = LAMINA_AZUL
    asa = f([(66, -52), (126, -62), (150, -8), (132, 52), (74, 66)], False, 14)
    cel(L, gajo(asa, 22 * e), claro, oscuro, T, 11, sombra=(-5, -6, '#3b8299', 1.5))
    pico = f([(-70, 46), (-120, 22), (-158, -34), (-186, -84)], False, 14)
    cel(L, gajo(pico, np.linspace(46, 22, len(pico)) * e), claro, oscuro, T, 12, sombra=(-6, -9, '#3b8299', 1.5), cae=(5, 10, 6, .35))
    c, s = np.array([-196, -100]) * e + [x, y], gira(np.array([(-44, 6), (44, 6), (30, 30), (-30, 30)], float) * e, -28)
    cel(L, c + s, '#a7dde4', '#5fb0c3', T, 11, cae=(4, 8, 5, .35))
    boca = gira(elipse(0, 0, 46 * e, 15 * e), -28) + c + gira(np.array([[0., 4 * e]]), -28)
    z = cel(L, boca, '#d9f1f2', '#9bd2da', T, 10)
    for i, j in ((-26, 0), (-9, -4), (9, 4), (26, 0), (-9, 5), (9, -5)):
        L.pon(L.mancha(gira(elipse(i * e, j * e, 4.4 * e, 3 * e), -28) + c + gira(np.array([[0., 4 * e]]), -28)), '#1d4a59', dentro=z)
    cuerpo = f([(-84, -78), (-92, 0), (-98, 66), (-70, 94), (0, 104), (70, 94), (98, 66), (92, 0), (84, -78), (0, -62)], True, 10, (0, 8))
    z = cel(L, cuerpo, claro, oscuro, T, 14, sombra=(-26 * e, -14 * e, '#3b8299', 2.5, .95), cae=(6, 14, 8, .42), rumbo=(.6, .8))
    tono(L, z, f([(-72, -56), (-54, -52), (-60, 58), (-82, 50)], True), '#c9eef0', 2, .9)
    for v in (-46, 74): # las cintas de latón
        q = f([(-90, v), (-50, v + 13), (0, v + 17), (50, v + 13), (90, v)], False)
        L.tinta(q, 23 * e, T, punta=None, vivo=0, dentro=z)
        L.tinta(q, 11 * e, '#f0c257', punta=None, vivo=0, dentro=z)
        L.tinta(q[:len(q) // 2] - [0, 2], 4 * e, '#fff0b4', punta=(.3, .4), vivo=0, dentro=z)
    for i in range(5): # la flor pintada
        q = elipse(0, -15 * e, 9.5 * e, 12 * e)
        L.pon(L.mancha(gira(q, i * 72) + np.array([4, 22]) * e + [x, y]), '#fff6e2', dentro=z)
    L.pon(L.mancha(elipse(4 * e + x, 22 * e + y, 7.5 * e)), '#f0a53a', dentro=z)
    cel(L, elipse(0, -78 * e, 84 * e, 21 * e) + [x, y], '#c9eef0', '#8fd3dc', T, 12)
    cel(L, elipse(0, -76 * e, 64 * e, 12.5 * e) + [x, y], '#1f5264', '#2f7488', T, 7)
    arco = f([(-70, -84), (-64, -142), (0, -168), (64, -142), (70, -84)], False, 16)
    cel(L, gajo(arco, 19 * e), claro, oscuro, T, 11, sombra=(-4, -6, '#3b8299', 1.4))


def torito(T, px=1600):
    L = Lamina(1900, 1900, px, 2)
    _suelo(L)
    for raiz in (
        ([(1084, 1366), (1034, 1412), (1016, 1446), (966, 1466)], 32), ([(1116, 1370), (1150, 1420), (1198, 1430), (1234, 1462)], 32),
        ([(1320, 1420), (1276, 1462), (1240, 1488), (1238, 1550)], 40, [(1250, 1480), (1200, 1496), (1160, 1536)]),
        ([(1356, 1424), (1378, 1484), (1356, 1530), (1376, 1600)], 42),
        ([(1376, 1404), (1446, 1444), (1496, 1438), (1560, 1486)], 38, [(1486, 1440), (1498, 1490), (1470, 1540)], (.66, -58, 78)),
        ([(596, 1420), (520, 1456), (466, 1442), (398, 1494)], 40, [(480, 1448), (468, 1496), (496, 1540)], (.66, -124, 82)),
        ([(630, 1440), (612, 1500), (574, 1530), (566, 1604)], 42), ([(664, 1430), (716, 1482), (722, 1532), (700, 1594)], 38),
        ([(860, 1478), (792, 1534), (748, 1544), (704, 1640)], 46, [(760, 1540), (786, 1580), (776, 1626)]),
        ([(888, 1490), (904, 1552), (876, 1594), (886, 1668)], 48),
        ([(924, 1476), (1002, 1520), (1046, 1524), (1094, 1636)], 46, [(1030, 1522), (1090, 1528), (1130, 1572)], (.50, -42, 90)),
    ):
        _raiz(L, *raiz)
    coloca(L, T)
    _cuerda(L, [(966, 742), (962, 842), (910, 946), (826, 1010), (734, 1040)], 30)
    _cuerda(L, [(560, 960), (618, 1020), (700, 1040)], 30)
    _regadera(L, 716, 1206, 1.0)
    nudo = cel(L, curva([(676, 1030), (700, 1006), (738, 1010), (762, 1034), (752, 1066), (716, 1076), (684, 1062)], True, 8), '#e6c48a', '#c79a58', '#2b1809', 11,
               sombra=(-8, -10, '#9d7038', 1.6), cae=(2, 7, 5, .45))
    for q in ([(690, 1012), (712, 1036), (704, 1074)], [(712, 1006), (736, 1034), (730, 1074)], [(736, 1008), (756, 1032), (752, 1060)]):
        raya(L, q, 6.5, '#5e3b17', (.1, .2), dentro=nudo)
    # la cabeza va encima de la cuerda, que da la vuelta por detrás
    coloca(L, T.corta(curva([(340, 700), (330, 860), (372, 940), (420, 990), (500, 1008), (600, 1006), (690, 962), (800, 922), (880, 872), (922, 812), (930, 826),
                             (950, 828), (966, 748), (900, 600), (600, 560)], True, 8, (10, 11, 12))))
    _flor(L, 1052, 402, 84, 14)
    return L.encuadra(.035)
