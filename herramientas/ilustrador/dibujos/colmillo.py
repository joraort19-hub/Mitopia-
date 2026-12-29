"""Colmillo en pose de duelo: lentes redondos en la punta de la nariz, un libro abierto en una aleta y la otra señalando el renglón exacto."""
import numpy as np

from lamina import Lamina, curva, elipse, gira
from personaje import cel, coloca, raya, suelta, tono

TINTA = '#06123f'
MAR, HONDO, CLARO = '#5fa9d6', '#3f7cb4', '#8fdcfb'
ALETA = [(560, 1300), (640, 1236), (692, 1158), (704, 1136), (724, 1098), (746, 1070), (790, 1049), (838, 1032), (880, 975), (946, 975), (985, 1000), (1000, 1040),
         (1004, 1084), (990, 1110), (915, 1232), (820, 1320), (640, 1380), (560, 1370)]
HUECO = [(560, 1300), (680, 1168), (690, 1118), (726, 1066), (786, 1040), (838, 1026), (850, 1024), (1012, 994), (1022, 1064), (1030, 1100), (1010, 1258), (905, 1262),
         (820, 1330), (640, 1390), (560, 1380)]
RAIZ = [(830, 1016), (872, 1022), (930, 1020), (976, 1026), (1010, 960), (830, 940)]
OTRA = [(1120, 1262), (1170, 1254), (1240, 1246), (1330, 1226), (1345, 1218), (1400, 1210), (1400, 1400), (1250, 1400)]
EJE, GIRO = np.array([900., 900.]), 4


def _hoja(lado, e=0):
    """Contorno de una página abierta; `e` la baja para dibujar el canto."""
    p = [(0, -128), (-60, -168), (-170, -182), (-312, -150), (-330, 150), (-190, 112), (-70, 124), (0, 168)]
    q = curva(np.array(p, float), True, 10, (0, 3, 4, 7)) + [0, e]
    return q * [lado, 1]


def _libro(L, c, giro):
    f = lambda p: suelta(p, c, giro)
    tapa = [(0, -96), (-60, -140), (-180, -164), (-352, -140), (-374, 186), (-200, 158), (-70, 172), (0, 214), (70, 172), (200, 158), (374, 186), (352, -140), (180, -164), (60, -140)]
    cel(L, f(curva(np.array(tapa, float), True, 10, (0, 3, 4, 7, 10, 11))), '#c8553f', '#93302f', TINTA, 14, cae=(10, 20, 16, .28), luz=(6, 9, '#e98463', 1.6, .8))
    for s in (-1, 1):
        cel(L, f(np.array([(330, 176), (368, 180), (362, 112), (346, 116)], float) * [s, 1]), '#ffdf86', '#dd9c33', '#5b2b10', 6)
        for e in (30, 20, 10):
            z = L.mancha(f(_hoja(s, e)))
            L.pon(z, '#e9d3a4')
            L.tinta(f(_hoja(s, e)), 5, '#a07a4c', cerrada=True, vivo=0)
        z = cel(L, f(_hoja(s)), '#fffaea', '#f4e3bd', TINTA, 11)
        tono(L, z, f(np.array([(0, -200), (54, -200), (40, 0), (58, 200), (0, 200)], float) * [s, 1]), '#d9bd8a', 14, .75)
    # página derecha: renglones; página izquierda: el dibujo de un tesoro y su descripción
    ola = lambda x0, x1, y, s: [(x, y - 26 * np.sin((x / 330) * np.pi * .8 + .25) + 5 * np.sin(x / 13 + y)) for x in np.linspace(x0, x1, 40) * s]
    ren = [(1, x0, x1, y) for y, x0, x1 in ((-88, 74, 270), (-48, 74, 284), (-8, 74, 250), (32, 74, 288), (72, 74, 276), (112, 74, 210))]
    ren += [(-1, 70, 180, y) for y in (-88, -48, -8)] + [(-1, 70, 296, y) for y in (40, 80, 120)]
    for s, x0, x1, y in ren:
        o = ola(x0, x1, y, 1)
        o = [(s * a, b) for a, b in o]
        L.tinta(curva(f(o)), 7, '#8a6a4a', punta=(.1, .15), minimo=.3, vivo=0)
    joya = f(np.array([(-246, -112), (-208, -78), (-246, -14), (-284, -78)], float))
    cel(L, joya, '#9af0e0', '#2f9fb0', '#123a55', 7, luz=(-7, 4, '#e6fffb', 1.2, .9))
    raya(L, f([(-284, -78), (-246, -68), (-208, -78)]), 5, '#123a55')
    cinta = f(curva(np.array([(14, 150), (40, 158), (52, 250), (62, 300), (38, 282), (18, 306), (14, 230)], float), True, 8, (0, 1, 3, 4, 5)))
    cel(L, cinta, '#ffd76a', '#e39a2c', '#5b2b10', 7)


def _lente(L, c, r, giro, cristal=.38):
    p = lambda k: gira(elipse(0, 0, r[0] * k, r[1] * k), giro) + c
    L.pon(L.mancha(p(.9)), '#e8fbff', cristal)
    z = L.mancha(p(.86))
    for x, a in ((-.42, .16), (-.06, .07)):
        tono(L, z, gira(np.array([(x - a, -1), (x + a, -1), (x + a - .5, 1), (x - a - .5, 1)]) * r, giro) + c, '#ffffff', 1.5, .62)
    L.tinta(p(1), 34, TINTA, cerrada=True, vivo=0)
    L.tinta(p(1), 17, '#f2bd4a', cerrada=True, vivo=0)
    a = np.radians(np.linspace(190, 290, 30))
    L.tinta(gira(np.stack([r[0] * np.cos(a), r[1] * np.sin(a)], 1), giro) + c, 6, '#fff6cf', vivo=0, punta=(.4, .4))


def colmillo(T, px=1600):
    L = Lamina(1900, 1900, px, 2, origen=(-20, 60))
    T = T.sin([(836, 456), (853, 460), (875, 470), (858, 472), (848, 478), (836, 476)], [(144, 611), (158, 611), (180, 621), (178, 627), (160, 648), (144, 650)])
    de = lambda q: gira(np.asarray(q, float) - EJE, GIRO) + EJE
    cuerpo = T.sin(HUECO, suave=4).sin(OTRA)
    lejos, cerca = de((1585, 705)), de((1478, 822))
    _lente(L, lejos, (82, 96), -20, .75)
    # aleta de atrás: sale del vientre, pasa por detrás del libro y lo abraza por la orilla
    brazo = curva(np.array([(1250, 1200), (1480, 1215), (1660, 1290), (1772, 1440), (1796, 1590), (1738, 1712), (1590, 1738), (1650, 1615), (1668, 1540), (1612, 1450), (1470, 1392), (1340, 1330), (1230, 1240)], float), True, 10, (0, 6))
    def abraza(dentro=None):
        cel(L, brazo, '#4d8fc2', '#3a73ab', TINTA, 17, luz=(-15, 17, '#79c2ea', 1.6, .85), dentro=dentro)
    abraza()
    # el pecho y el costado que tapaba la aleta
    pecho = de(curva(np.array([(640, 1000), (850, 1000), (1060, 1040), (1100, 1150), (1060, 1240), (905, 1232), (800, 1198), (700, 1145), (640, 1110)], float), True, 8, (0, 4)))
    z = cel(L, pecho, '#c6e8f8', '#c6e8f8', TINTA, 21)
    tono(L, z, de(curva(np.array([(640, 1030), (740, 1074), (880, 1118), (1010, 1130), (1060, 1158), (1060, 1280), (640, 1280)], float), True, 8, (0, 4, 5, 6))), '#a3cbe0')
    L.pon(L.mancha(de(curva(np.array([(780, 960), (1060, 960), (1050, 1030), (1000, 1052), (920, 1058), (840, 1040), (780, 1036)], float), True, 8, (0, 1)))), '#5aa2ce')
    coloca(L, cuerpo, EJE, giro=GIRO)
    # dientes parejos
    boca = L.mancha(de(curva(np.array([(1186, 1000), (1236, 1030), (1300, 1057), (1370, 1077), (1424, 1093), (1431, 1112), (1428, 1136), (1400, 1141), (1350, 1137), (1300, 1121), (1258, 1092), (1214, 1044)], float), True, 8)))
    L.pon(boca, '#fbfdff')
    dientes = np.array([(1206, 1006), (1226, 1056), (1262, 1048), (1290, 1104), (1322, 1070), (1350, 1126), (1378, 1084), (1400, 1132), (1428, 1096)], float)
    L.tinta(de(dientes), 9, '#1a1a45', vivo=0, dentro=boca)
    # lentes: uno asoma por detrás del hocico, el otro descansa de este lado
    for ancho, color in ((34, TINTA), (17, '#f2bd4a')):
        L.tinta(de(curva(np.array([(1384, 775), (1290, 722), (1160, 690), (1092, 704), (1070, 742)], float))), ancho, color, vivo=0, punta=(0, .12), minimo=.6)
        L.tinta(de(curva(np.array([(1508, 722), (1520, 690), (1552, 684)], float))), ancho, color, vivo=0)
    _lente(L, cerca, (100, 106), -8)
    _libro(L, np.array([1322., 1545.]), -7)
    abraza(L.mancha(np.array([(1560, 1560), (1690, 1500), (1860, 1420), (1860, 1760), (1560, 1760)], float)))
    eje, a, giro, k = (880, 1050), de((912, 1015)), -82 + GIRO, 1.24
    coloca(L, T.corta(ALETA).sin(RAIZ, suave=13), eje, a, giro, k, sombra=(6, 14, 12, .30))
    raya(L, suelta(np.array([(997, 1094), (998, 1062), (992, 1036), (976, 1012)]) - eje, a, giro, k), 19, TINTA, punta=(0, .75))
    return L.encuadra(.03)
