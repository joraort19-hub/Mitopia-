"""Alas de vapor: el ala de arriba es de JROV; abajo se pintan completas las varillas, el papel, las láminas y la manguera."""
import numpy as np

from lamina import curva, densa, elipse, normales
from pares import cano, dos_lados, mezcla, rueda
from personaje import bolas, cel, coloca, gajo, media_luna, raya, tinte

NEGRO = '#1a0c06'


def _c(puntos, picos=()):
    return curva(np.array(puntos, float), True, 12, picos)


def manguera(L, eje, ancho, tonos, linea=12):
    """Manguera de anillos."""
    z = cano(L, eje, ancho, *tonos, NEGRO, linea)
    p = densa(curva(np.array(eje, float)), cada=4)
    n = normales(p)
    for i in range(10, len(p) - 6, 10):
        a, b = p[i] - n[i] * ancho * .5, p[i] + n[i] * ancho * .5
        raya(L, [a, (a + b) / 2 + (p[i + 3] - p[i]) * .5, b], 7, NEGRO, (.1, .1), dentro=z)


def varilla(L, eje, anchos, claro, oscuro, luz, linea=13, cae=(3, 8, 7, .3)):
    p = densa(curva(np.array(eje, float)), cada=6)
    z = cel(L, gajo(p, anchos), claro, oscuro, NEGRO, linea, cae=cae)
    n = normales(p)
    n *= np.where(n @ [-.45, -.9] > 0, 1, -1)[:, None]
    w = np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, np.size(anchos)), anchos)
    L.tinta(p + n * w[:, None] * .16, [w[0] * .24, w[len(w) // 2] * .24, w[-1] * .2], luz, dentro=z, punta=(.1, .3), vivo=0)
    return z


# --- de farol ---

def farol(original, px=1600):
    """De farol: el papel cierra en dos picos más, cada uno con su varilla entera."""
    entero = original.encoge(4)
    ala = entero.corta(_c([(80, 250), (120, 200), (400, 300), (640, 385), (760, 430), (690, 330), (690, 100), (860, 40), (1070, 130), (1180, 420), (1200, 520), (1200, 860), (1160, 960), (1040, 1036), (900, 1038), (806, 1050), (780, 1100), (720, 1170), (690, 1214), (650, 1222), (620, 1206), (590, 1186), (520, 1144), (430, 1112), (366, 1126), (340, 1100), (380, 960), (300, 760), (170, 700), (180, 660), (240, 600), (200, 340)], (0, 10, 11, 24, 25, 27, 28, 29)))
    centro = entero.corta(_c([(1240, 860), (1290, 826), (1340, 836), (1374, 880), (1374, 1200), (1340, 1254), (1280, 1256), (1240, 1200), (1180, 1182), (1080, 1140), (1036, 1050), (1070, 940), (1170, 898)]))

    def lado(L):
        papel = _c([(150, 268), (230, 400), (252, 560), (214, 690), (330, 820), (384, 960), (376, 1104), (520, 1146), (610, 1204), (672, 1300), (694, 1420), (668, 1470), (780, 1424), (876, 1462), (934, 1580), (980, 1430), (1050, 1230), (1120, 1110), (1180, 1000), (1040, 720), (940, 560), (640, 420), (400, 330)], (0, 3, 6, 11, 14, 16))
        z = L.mancha(papel)
        mezcla(L, z, [(300, 480, 150, '#efd49d'), (480, 900, 150, '#f3d794'), (650, 1100, 130, '#f6d998'), (860, 1150, 130, '#e9c48a'), (800, 1330, 120, '#efcf98'), (980, 1330, 110, '#dfb67c'), (900, 700, 130, '#c98f55'), (1080, 1080, 90, '#b9814b'), (640, 520, 120, '#d9ab70')])
        media_luna(L, z, 6, -34, '#c08f58', 16, .5)
        for pliegue in ([(1010, 1130), (860, 1190), (740, 1290)], [(1050, 1200), (930, 1320), (840, 1410)], [(1080, 1230), (990, 1380), (930, 1500)], [(880, 1080), (760, 1160), (690, 1240)]):
            raya(L, pliegue, 7, '#c5975f', (.4, .4), dentro=z)
        for orilla in ([(384, 1112), (450, 1118), (520, 1146), (610, 1204), (668, 1296), (690, 1420)], [(672, 1466), (780, 1424), (876, 1462), (934, 1578)]):
            raya(L, orilla, 17, '#6d4c2c', (0, 0))
        coloca(L, ala)
        L.brillo(elipse(652, 910, 56, 100), 34, '#fff4b0', .75)
        manguera(L, [(1204, 1160), (1206, 1270), (1166, 1366), (1096, 1408), (1016, 1406)], 58, ('#c99562', '#9d6b42', '#6e4526'))
        varilla(L, [(1090, 1140), (1040, 1250), (1000, 1360), (964, 1480), (930, 1610)], [66, 56, 46, 32, 12], '#b57a45', '#7c4d27', '#d9a066')
        varilla(L, [(1080, 1090), (960, 1160), (850, 1256), (750, 1366), (652, 1494)], [64, 58, 50, 36, 12], '#b57a45', '#7c4d27', '#d9a066')
        coloca(L, centro, sombra=(-2, 12, 9, .35))
    return dos_lados(2820, 1660, (22, 10), 1432, lado, px)


# --- de laca ---

def lamina_de_laca(L, base, punta, gordo, brillo=True):
    """Pluma de laca: filo guinda, punta negra, centro rojo con su reflejo."""
    base, punta = np.array(base, float), np.array(punta, float)
    d = punta - base
    n = np.array([d[1], -d[0]]) * gordo

    def en(q):
        return np.array([base + d * u + n * v for u, v in q])
    contorno = curva(en([(0, -.30), (.45, -.42), (.86, -.30), (1, -.04), (.94, .34), (.76, .74), (.54, .80), (.28, .56), (0, .30)]), True, 12, (3,))
    z = L.mancha(contorno)
    L.sombra(z, 3, 10, 9, .35)
    tinte(L, z, '#a83238', '#7a1b22', dentro=None)
    pecho = curva(en([(.02, -.10), (.45, -.20), (.82, -.12), (.93, .04), (.88, .30), (.74, .54), (.54, .60), (.30, .38), (.02, .14)]), True, 12, (3,))
    y = L.mancha(pecho)
    tinte(L, y, '#2c1816', '#180b0a', dentro=z)
    rojo = L.mancha(curva(en([(-.05, -.4), (.35, -.5), (.60, -.30), (.68, .02), (.66, .34), (.56, .66), (.3, .9), (-.05, .4)]), True, 12))
    L.pon(rojo, '#a92620', dentro=y)
    L.brillo(en([(.40, -.10), (.56, -.06), (.54, .22), (.42, .30), (.34, .10)]), 12, '#e0483a', .75)
    L.brillo(en([(-.02, -.3), (.18, -.3), (.22, .3), (-.02, .3)]), 26, '#3b0b0a', .75)
    if brillo:
        L.pon(L.mancha(curva(en([(.66, -.05), (.76, -.10), (.86, -.02), (.80, .06), (.70, .06)]), True)), '#fdf3ee', .92, dentro=y)
        L.pon(L.mancha(curva(en([(.44, -.13), (.62, -.12), (.64, -.02), (.52, -.04)]), True)), '#f3b3a4', .55, dentro=y)
    L.tinta(contorno, 15, NEGRO, cerrada=True, vivo=.3)


def laca(original, px=1600):
    """De laca: tres láminas más que bajan en abanico con su filo dorado, y la nubecita del costado."""
    entero = original.encoge(4)
    ala = entero.corta(_c([(130, 260), (180, 236), (310, 250), (560, 350), (790, 460), (690, 330), (690, 80), (900, 60), (1040, 160), (1130, 420), (1165, 520), (1165, 820), (1250, 900), (1180, 1060), (1060, 1050), (990, 1052), (850, 1102), (750, 1136), (650, 1150), (560, 1124), (480, 1078), (400, 1002), (470, 986), (330, 900), (210, 680), (270, 660), (180, 500)], (11, 14, 15, 21, 22, 24, 25)))
    placa = entero.corta(_c([(1240, 860), (1290, 826), (1340, 836), (1362, 880), (1362, 1200), (1340, 1250), (1280, 1252), (1236, 1200), (1230, 1040)]))
    oro = ('#e9b76c', '#b98340', '#fff0b4')

    def lado(L):
        nube = ('#f6efe4', '#e2d6c6', '#7d6f66')
        cel(L, _c([(676, 1206), (600, 1216), (520, 1252), (430, 1262), (420, 1372), (500, 1366), (570, 1300), (620, 1246)], (0,)), *nube, 12, (-6, -16, '#cbbcab', .8))
        bolas(L, [(462, 1322, 50), (352, 1168, 58), (288, 1262, 84), (398, 1254, 72), (362, 1338, 68)], *nube, '#cbbcab', 12)
        for base, punta, gordo, eje, anchos, linea in (
                ((1110, 1080), (596, 1436), .27, None, None, None), ((1130, 1110), (806, 1590), .29, [(1050, 1150), (930, 1316), (820, 1480)], [36, 34, 26], 11),
                ((1150, 1130), (1052, 1668), .30, [(1096, 1180), (1034, 1370), (1000, 1540)], [34, 32, 24], 11)):
            lamina_de_laca(L, base, punta, gordo)
            if eje:
                varilla(L, eje, anchos, *oro, linea)
        for blanco in ([(280, 370), (400, 400), (640, 560), (420, 520), (290, 430)], [(370, 750), (460, 770), (560, 830), (430, 830)], [(590, 1000), (670, 1010), (670, 1060), (600, 1050)]):
            L.pon(L.mancha(_c(blanco)), '#fbeeea')
        coloca(L, ala)
        varilla(L, [(1040, 1086), (880, 1196), (716, 1306)], [48, 48, 42], *oro, 14)
        manguera(L, [(1206, 1170), (1210, 1290), (1170, 1380), (1096, 1414)], 56, ('#d6a068', '#a87443', '#754a26'))
        coloca(L, placa, sombra=(-2, 10, 8, .3))
        rueda(L, 1157, 1040, 166, 8, ('#f0c684', '#bd8844', '#9a6630', '#2a1208', '#ffe9b4'), 14, giro=4, hueco=.60)
        z = cel(L, elipse(1157, 1040, 92), '#7a1f1a', '#4a100e', '#2a1208', 11, (12, 16, '#330a08', .8))
        for a in range(4):
            u = np.array([np.sin(a * np.pi / 2), -np.cos(a * np.pi / 2)])
            raya(L, [np.array([1157, 1040]) + u * 30, np.array([1157, 1040]) + u * 88], 17, '#f0c36a', (0, .2), dentro=z)
        cel(L, elipse(1157, 1040, 38), '#ffe39c', '#cf9646', '#2a1208', 9, (-5, -7, '#b27a34', .8))
        L.brillo(elipse(1145, 1026, 9, 7), 3, '#ffffff', .9)
    return dos_lados(2820, 1760, (7, 10), 1417, lado, px)
