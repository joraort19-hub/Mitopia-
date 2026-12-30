"""Alas de la espalda: el ala de arriba es de JROV, en grande; la de abajo y los remates, que venían cortados, se pintan aquí.

Se arma el lado derecho y se refleja: así las dos quedan iguales. Las medidas van en puntos de su dibujo ampliado."""
import numpy as np

from lamina import Lamina, curva, elipse, hexa
from pares import dentro_de, dos_lados, mezcla
from personaje import cel, chispa, coloca, media_luna, raya, tinte


def rayo(L, puntos, z, claro='#fff9a4', oscuro='#ffe86c', tinta='#6f5a1c', linea=9):
    """Rayo de sus alas: amarillo con filo aceituna, más grueso del lado de la sombra, y un resplandor detrás."""
    p = np.array(puntos, float)
    L.brillo(p, 34, '#d9f79a', .5)
    q = L.mancha(p)
    L.sombra(q, 5, 9, 5, .3)
    tinte(L, q, claro, oscuro)
    L.tinta(p, linea, tinta, cerrada=True, vivo=.6)


def vetita(L, puntos, z, opaco=.85):
    L.pon(L.mancha(np.array(puntos, float)), '#eafffa', opaco, dentro=z)


# --- mariposa de rayos ---

BAJA_MENTA = [(1462, 850), (1600, 858), (1800, 852), (1990, 872), (2125, 960), (2198, 1080), (2196, 1210), (2140, 1330), (2105, 1440), (2030, 1545), (1910, 1590), (1790, 1555), (1690, 1455), (1610, 1320), (1535, 1180), (1470, 1040)]


def rayos_menta(original, px=1600):
    """Alas de mariposa de rayos: las de abajo, del mismo verde y redondas, con su rayo más chico."""
    arriba = original.corta(curva(np.array([(1440, 640), (1440, 812), (1500, 822), (1600, 846), (1700, 866), (1850, 877), (2000, 872), (2150, 850), (2300, 770), (2500, 600), (2500, 0), (1900, 0), (1440, 560)], float), True, 12, (0, 1, 9, 10, 11, 12)))

    def lado(L):
        p = curva(np.array(BAJA_MENTA, float), True)
        z = L.mancha(p)
        mezcla(L, z, [(1500, 930, 150, '#7fd0b8'), (1700, 1000, 170, '#93e8c8'), (1950, 980, 170, '#9af0c4'), (2060, 1160, 150, '#8fe6c0'), (1900, 1300, 180, '#a0f2c4'), (1930, 1480, 150, '#86dcc4'), (1650, 1250, 130, '#86ddc6')])
        media_luna(L, z, -30, -34, '#5fb99f', 12, .45)
        media_luna(L, z, 26, 30, '#c0ffe2', 9, .8)
        rayo(L, [(1612, 948), (1800, 1040), (1772, 1092), (1905, 1128), (1880, 1182), (2020, 1356), (1806, 1228), (1826, 1176), (1700, 1132), (1730, 1072)], z)
        vetita(L, [(2145, 1030), (2060, 1092), (2078, 1126), (2000, 1184), (2100, 1138), (2084, 1098)], z)
        vetita(L, [(1560, 1010), (1622, 1130), (1602, 1150), (1668, 1262), (1650, 1140), (1674, 1120)], z)
        vetita(L, [(1770, 1400), (1862, 1440), (1868, 1414), (1978, 1462), (1880, 1478), (1868, 1500)], z)
        L.tinta(p, 28, '#3f6c5c', cerrada=True, vivo=.25)
        coloca(L, arriba, sombra=(4, 18, 14, .28))
        raya(L, [(1440, 824), (1520, 836), (1610, 852), (1720, 868)], 27, '#3f6c5c', (0, .8))

    def cuerpo(L):
        p = elipse(1412, 852, 72, 226)
        z = cel(L, p, '#a5c6b6', '#7fa694', '#3f6c5c', 30, (-20, -14, '#5f8b79', .6), (14, 22, '#cfe6da', .7))
        for y in (770, 850, 930, 1005):
            raya(L, [(1360, y - 8), (1412, y + 12), (1464, y - 8)], 9, '#5f8b79', (.3, .3), dentro=z)
    return dos_lados(2140, 1700, (342, -50), 1412, lado, px, cuerpo)


# --- hada ---

BAJA_HADA = [(1494, 994), (1620, 1024), (1800, 1034), (1950, 1046), (2080, 1130), (2160, 1262), (2178, 1410), (2130, 1540), (2020, 1624), (1890, 1630), (1770, 1552), (1670, 1420), (1586, 1262), (1518, 1110)]


def vena(L, puntos, z, grueso=11):
    raya(L, puntos, grueso, '#fffdfa', (.05, .5), dentro=z)


def hada(original, px=1600):
    """Alas de hada: las de abajo con el mismo tornasol, sus venas y su punta redonda."""
    arriba = original.corta(curva(np.array([(1440, 960), (1484, 1000), (1600, 1027), (1750, 1040), (1900, 1037), (2020, 1018), (2150, 980), (2300, 880), (2440, 600), (2580, 200), (2480, 40), (2200, 40), (1700, 420), (1440, 850)], float), True, 12, (0, 8, 9, 10, 11, 12, 13)))

    def lado(L):
        p = curva(np.array(BAJA_HADA, float), True)
        z = L.mancha(p)
        mezcla(L, z, [(1500, 1040, 90, '#e0c3e0'), (1610, 1130, 90, '#cfd8e6'), (1760, 1180, 110, '#b9f0d6'), (1880, 1290, 110, '#c6f3c8'), (1930, 1130, 100, '#d9f0bb'), (2060, 1230, 100, '#ffe6c2'), (2090, 1420, 110, '#f9d0d2'), (1980, 1500, 110, '#f3cfe6'), (1840, 1480, 100, '#d9cdf2'), (1700, 1330, 80, '#c2e6e2')])
        L.tinta(dentro_de(p, 34), 34, '#fff6ee', cerrada=True, vivo=0, opaco=.62)
        base = (1492, 1012)
        vena(L, [base, (1640, 1060), (1800, 1110), (1960, 1130), (2090, 1190)], z)
        vena(L, [base, (1650, 1120), (1800, 1230), (1960, 1310), (2140, 1360)], z, 13)
        vena(L, [base, (1620, 1150), (1740, 1310), (1860, 1450), (1990, 1590)], z, 13)
        vena(L, [base, (1580, 1160), (1670, 1320), (1780, 1470)], z)
        vena(L, [(1800, 1230), (1850, 1160), (1950, 1170), (2010, 1240), (1990, 1322)], z, 9)
        vena(L, [(1740, 1310), (1840, 1300), (1920, 1360), (1940, 1460), (1900, 1500)], z, 9)
        for x, y, r in ((2070, 1290, 7), (2050, 1318, 5), (1700, 1180, 6), (1722, 1200, 4), (1880, 1400, 6), (2010, 1440, 8), (2036, 1462, 5), (1850, 1200, 5)):
            L.pon(L.mancha(elipse(x, y, r, r)), '#ffffff', .95)
        for x, y, r in ((1900, 1230, 24), (2080, 1480, 30), (1960, 1545, 20)):
            L.destello(x, y, r)
        L.tinta(p, 30, '#c4949a', cerrada=True, vivo=.25)
        coloca(L, arriba, sombra=(2, 14, 14, .16))

    def destellos(L):
        for x, y, r in ((1212, 236, 84), (1676, 176, 40), (1430, 1330, 62), (2330, 1130, 74), (500, 1190, 58), (1130, 1580, 36), (1500, 1640, 30)):
            chispa(L, x, y, r, '#ffffff', '#fbe3f2', '#b98aa8', '#ffe3f4')
    return dos_lados(2380, 1760, (240, -20), 1430, lado, px, destellos)


# --- pixel ---

COLORES = dict(W='#fffefe', C='#b0fbfa', c='#d8ffff', T='#76dde3', t='#86ecd6', Y='#ffde70', y='#fff3bc', O='#ffb669', P='#f084d6', p='#ec5b96', M='#e0559c', R='#ff9dcc',
               V='#cf5edf', v='#dfa4f0', L='#b9b1f7', l='#957bf4', D='#9a60e4', d='#8a4ec6', B='#8bcaf6', b='#4f95d2', G='#74e7b3', g='#56bfcb', i='#6d78d2')
ALA = '''
.XXXX............
XlccCXX..........
XvVWCCCXX........
XvVVWCCWcXX......
XvRVvTTttyyX.....
XvRPDWWWWyYYX....
XLVPDWBBLPyYYX...
.XLlDWBBBPPyYX...
.XLLDWcBBvPPyOX..
..XVPdBcBLvPpOOX.
..XdPVdcccvvPMOX.
...XVdgbbbcvvPMOX
....XGGGGgiivvPMX
.....XXXGGggiiVMX
........XXXXXXXXX
........XXVcGGgiX
.......XVvcTGGgdX
......XVvWcTGgdX.
.....XRVvWBTGidX.
.....XRPvWBBTidX.
.....XyRPvWBgidX.
.....XYyRPvBbiX..
.....XOYyRPvidX..
......XOYRPVdX...
......XpORPVX....
.......XpMVX.....
........XXX......'''.split()


def pixel(px=1620):
    """Alas en cuadros: la cuadrícula de JROV pasada en limpio, y las de abajo cerradas en gota."""
    filas = [f + '..' + f[::-1] for f in ALA]
    lado = round(px / len(filas[0]))
    L = Lamina(len(filas[0]), len(filas), len(filas[0]) * lado, 1)
    for i, fila in enumerate(filas):
        t = i / (len(filas) - 1)
        orilla = hexa('#476291') * (1 - t)**1.6 + hexa('#2f2b5c') * (1 - (1 - t)**1.6)
        for j, letra in enumerate(fila):
            if letra != '.':
                L.c[i * lado:(i + 1) * lado, j * lado:(j + 1) * lado] = [*(orilla if letra == 'X' else hexa(COLORES[letra])), 1]
    return L
