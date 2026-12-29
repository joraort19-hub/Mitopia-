"""Ventisca en pose de duelo: se levanta sobre las patas de atrás con las alas abiertas y sopla escarcha, que al caer dibuja helechos de hielo."""
import cv2
import numpy as np

from lamina import Lamina, curva, elipse
from personaje import cel, coloca, compon, dobla, raya, suelta, tono

TINTA, HIELO = '#0b2150', '#2b62a8'
AZUL, HONDO = '#6fb7e6', '#4a86c0'
ALA = [(120, 530), (400, 460), (700, 490), (790, 560), (820, 760), (880, 870), (985, 920), (1010, 962), (985, 1005), (945, 1034), (838, 1030), (800, 1008), (740, 975), (610, 1050), (560, 1040), (340, 890)]
CABEZA = [(740, 380), (760, 100), (1240, 60), (1420, 300), (1620, 640), (1620, 820), (1490, 910), (1380, 940), (1320, 908), (1240, 884), (1120, 866), (1040, 834), (992, 790), (958, 716), (870, 760), (780, 620)]
MANO = [(962, 1250), (986, 1130), (1030, 1070), (1100, 1080), (1114, 1130), (1112, 1270), (1146, 1350), (1186, 1398), (1235, 1405), (1256, 1500), (1150, 1530), (1040, 1494), (1020, 1476),
        (1005, 1444), (990, 1402), (968, 1346), (960, 1300)]
OTRA = [(1186, 1346), (1240, 1302), (1292, 1226), (1304, 1130), (1318, 1110), (1330, 1200), (1340, 1350), (1400, 1360), (1440, 1450), (1330, 1490), (1242, 1470), (1222, 1410)]
PANZA = [(934, 1236), (975, 1206), (1000, 1396), (888, 1396), (916, 1360), (934, 1300)]
RINCON = [(978, 1390), (1020, 1390), (1034, 1470), (986, 1448)]
ENTRE = [(1112, 1346), (1190, 1322), (1240, 1420), (1170, 1404)]


def _debajo(L):
    """Lo que tapaban el ala, la cabeza y las manos: lomo, cuello, pecho y panza."""
    panza = curva(np.array([(860, 1280), (960, 1180), (1120, 1090), (1296, 1100), (1306, 1170), (1262, 1262), (1150, 1350), (1010, 1404), (880, 1410)], float), True, 8)
    z = cel(L, panza, '#bdeaee', '#a3d2d8', TINTA, 19)
    for p in ([(964, 1404), (980, 1330), (962, 1262)], [(1064, 1386), (1066, 1300), (1034, 1226)], [(1166, 1340), (1158, 1250), (1112, 1176)]):
        raya(L, p, 9, TINTA, punta=(.2, .5), dentro=z)
    lomo = np.array([(690, 1100), (780, 1026), (850, 985), (930, 950), (1000, 890), (990, 800), (950, 690), (1250, 690), (1240, 900), (1130, 960), (1140, 1080), (1060, 1200), (900, 1250), (700, 1250)], float)
    L.pon(L.mancha(curva(lomo, True, 8)), AZUL)
    L.tinta(curva(lomo[:6]), 19, TINTA, punta=(0, 0), vivo=0)


def _soplo(L):
    """La boca de sonrisa cambia a boca que sopla, con el cachete inflado."""
    for p, c, s in (([(1080, 780), (1166, 726), (1226, 780), (1330, 806), (1456, 860), (1440, 900), (1300, 862), (1184, 838), (1130, 784)], '#6cb5e5', 5),):
        tono(L, None, curva(np.array(p, float), True, 8), c, s)
    cachete = elipse(1236, 790, 62, 44)
    z = L.mancha(cachete, margen=60)
    z.m = cv2.GaussianBlur(z.m, (0, 0), 16)
    L.pon(z, '#a99be6', .6)
    raya(L, [(1128, 742), (1112, 790), (1140, 834)], 15, TINTA, punta=(.4, .5))
    raya(L, [(1418, 826), (1400, 862), (1414, 900)], 12, TINTA, punta=(.4, .4))
    boca = elipse(1462, 872, 38, 31, 62)
    z = cel(L, boca, '#1b2f6b', '#0d1a44', TINTA, 14)
    tono(L, z, elipse(1450, 890, 20, 14, 30), '#e48bb4', 2)


def _hoja(L, p, rumbo, largo, lado):
    """Una hojita del helecho: delgada, con tres dientes por lado, como la escarcha en un vidrio."""
    f = lambda q: suelta(np.array(q, float) * [largo, largo * lado], p, rumbo)
    borde = [(0, -.06), (.22, -.17), (.30, -.10), (.50, -.17), (.58, -.09), (.76, -.13), (1, .04), (.74, .13), (.60, .08), (.46, .18), (.30, .10), (.16, .16), (0, .08)]
    cel(L, f(borde), '#ffffff', '#9fdaf6', HIELO, 7, rumbo=(.2, .98))
    L.tinta(f([(.05, 0), (.8, .02)]), 5, '#74b8e6', punta=(.1, .7), vivo=0)


def _fronda(L, eje, hoja, n):
    """Un helecho de hielo: nervio que se enrosca en la punta y hojas a pares, cada vez más chicas."""
    p = curva(np.array(eje, float), False, 40)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    en = lambda t: np.array([np.interp(t * s[-1], s, p[:, i]) for i in (0, 1)])
    L.tinta(p, 30, HIELO, punta=(0, .8), minimo=.4, vivo=0)
    for t in np.linspace(.04, .93, n)[::-1]:
        q, d = en(t), en(min(t + .02, 1)) - en(t - .02)
        for lado in (-1, 1):
            r = np.degrees(np.arctan2(d[1], d[0])) + lado * (66 - 14 * t)
            _hoja(L, q, r, hoja * (1 - t)**.72 * min(1, .72 + 4 * t) + 14, -lado)
    L.tinta(p, 16, '#eefbff', punta=(0, .8), minimo=.4, vivo=0)


def _copo(L, x, y, r):
    for a in (0, 60, 120):
        q = suelta([(-r, 0), (r, 0)], (x, y), a + 15)
        L.tinta(q, r * .42, HIELO, punta=(0, 0), vivo=0)
    for a in (0, 60, 120):
        q = suelta([(-r, 0), (r, 0)], (x, y), a + 15)
        L.tinta(q, r * .2, '#ffffff', punta=(0, 0), vivo=0)


def ventisca(T, px=1600):
    L = Lamina(2300, 2300, px, 2, origen=(-200, -420))
    eje = np.array([820., 1330.])
    curvo, de = dobla(eje, -17, 640, 1080)
    ala = T.corta(ALA)
    cuerpo = curvo(compon(_debajo, T.sin(ALA, CABEZA, MANO, OTRA, PANZA, RINCON, ENTRE)))
    cabeza = compon(T.corta(CABEZA), _soplo)
    coloca(L, ala.espejo(950).tine('#3d6fae', .30), (950, 960), de((1010, 900)), -24, 1.18)
    coloca(L, T.corta(OTRA).tine('#3d6fae', .18), (1250, 1230), de((1240, 1200)), -50, 1.06)
    coloca(L, cuerpo)
    coloca(L, ala, (960, 965), de((960, 965)), 12, 1.26, sombra=(6, 12, 12, .25))
    coloca(L, T.corta(MANO).sin([(960, 1050), (1130, 1050), (1130, 1110), (1040, 1130), (980, 1190), (940, 1170)], suave=13), (1040, 1130), de((1040, 1130)), -52, 1.08, sombra=(5, 12, 12, .28))
    a, g, k = de((1060, 800)), 3, 1.04
    boca = suelta(np.array([(1466, 874)], float) - (1060, 800), a, g, k)[0]
    m = boca
    _fronda(L, [m + (150, 40), m + (350, 20), m + (520, -80), m + (600, -240), m + (560, -370), m + (450, -400), m + (390, -320), m + (440, -260)], 168, 15)
    _fronda(L, [m + (120, 110), m + (190, 270), m + (180, 450), m + (90, 590), m + (-40, 620), m + (-100, 530), m + (-40, 460)], 150, 14)
    _fronda(L, [m + (160, 80), m + (340, 180), m + (500, 320), m + (590, 500), m + (560, 660), m + (440, 700), m + (370, 610), m + (440, 550)], 184, 17)
    coloca(L, cabeza, (1060, 800), a, g, k, sombra=(2, 16, 14, .35))
    flujo = lambda q: curva(np.array([m + p for p in q], float))
    for ancho, color, op in ((230, '#7fcdfb', .42), (160, '#b9e8ff', .75), (84, '#ffffff', .95)):
        z = L.linea(flujo([(-6, 0), (100, 34), (220, 90), (330, 170)]), ancho, punta=(.8, .45), minimo=.08)
        z.m = cv2.GaussianBlur(z.m, (0, 0), ancho * .06 * L.e)
        L.pon(z, color, op)
    for q in ([(10, -8), (110, -10), (220, 0), (300, -40), (300, -90), (258, -92)], [(10, 14), (90, 80), (130, 170), (100, 250), (50, 250), (52, 208)], [(16, 4), (130, 60), (250, 130), (330, 230), (400, 236), (398, 190)]):
        for ancho, color in ((24, HIELO), (12, '#ffffff')):
            L.tinta(flujo(q), ancho, color, punta=(.45, .4), minimo=.15, vivo=0)
    for x, y, r in ((760, 60, 34), (330, -170, 24), (780, 330, 22), (300, 560, 26), (720, -330, 24), (260, 760, 20)):
        _copo(L, m[0] + x - 60, m[1] + y, r)
    return L.encuadra(.03)
