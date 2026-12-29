"""Mechas en pose de duelo: baja corriendo la ladera, feliz, con la avalancha pisándole las pezuñas."""
import numpy as np

from lamina import Lamina, curva, gira
from personaje import bolas, cel, coloca, compon, media_luna, raya, suelta, tono

TINTA, FRIO = '#1d1024', '#45508f'
EJE, GIRO = np.array([850., 900.]), -9
PIEL, SOMBRA = '#a97c76', '#87605f'
LEJOS = [(492, 1204), (532, 1204), (556, 1226), (590, 1270), (640, 1306), (642, 1262), (690, 1300), (726, 1328), (752, 1312), (748, 1390), (730, 1450), (690, 1490), (480, 1490), (480, 1300)]
MANO = [(836, 1342), (858, 1334), (882, 1294), (900, 1312), (922, 1366), (945, 1342), (958, 1292), (970, 1332), (986, 1346), (1010, 1322), (1034, 1270), (1046, 1312), (1052, 1360), (1078, 1420),
        (1050, 1520), (960, 1550), (830, 1530), (796, 1420)]
PATA = [(1262, 1266), (1282, 1260), (1310, 1242), (1330, 1258), (1346, 1242), (1360, 1202), (1400, 1262), (1420, 1258), (1450, 1192), (1458, 1164), (1482, 1222), (1522, 1228), (1522, 1250),
        (1494, 1262), (1502, 1350), (1480, 1440), (1400, 1480), (1240, 1470), (1236, 1350), (1268, 1300)]
TRAS = [(1052, 1334), (1086, 1320), (1120, 1306), (1150, 1282), (1190, 1242), (1206, 1290), (1220, 1300), (1198, 1350), (1180, 1412), (1050, 1412)]


def rie(L):
    """El hocico serio se abre en una carcajada."""
    tono(L, None, curva(np.array([(476, 890), (560, 880), (720, 885), (742, 900), (730, 940), (640, 950), (560, 936), (480, 940)], float), True, 8), '#f1a79d', 7)
    quijada = curva(np.array([(448, 900), (470, 1010), (540, 1082), (616, 1092), (690, 1066), (752, 980), (762, 890), (600, 930)], float), True, 8, (0, 6))
    cel(L, quijada, '#ee9f98', '#d8837f', TINTA, 15, cae=(4, 12, 10, .3))
    boca = curva(np.array([(484, 896), (600, 926), (728, 888), (716, 968), (660, 1036), (596, 1050), (530, 1022), (492, 960)], float), True, 8, (0, 2))
    z = cel(L, boca, '#6b1f33', '#431021', TINTA, 13)
    lengua = curva(np.array([(520, 1020), (566, 976), (612, 986), (660, 970), (706, 1010), (640, 1070), (560, 1070)], float), True, 8)
    cel(L, lengua, '#ff8f9c', '#ee6f82', TINTA, 8, dentro=z)
    dientes = curva(np.array([(500, 890), (600, 920), (712, 884), (706, 918), (600, 950), (508, 924)], float), True, 8, (0, 2, 3, 5))
    cel(L, dientes, '#fffaf0', '#f1e2d2', TINTA, 7, dentro=z)
    L.tinta(boca, 13, TINTA, cerrada=True, vivo=0)
    for x, y, giro in ((468, 884, -30), (746, 876, 28)): # comisuras
        raya(L, suelta([(-26, 6), (0, -6), (26, 6)], (x, y), giro), 12, TINTA, punta=(.4, .4))


def _pierna(L, pieza, eje, a, giro, k, ancho, y, tono_=0):
    """Pata estirada: el muslo que tapaba el pelo y, encima, la suya con su pezuña."""
    m = suelta(np.array([(-ancho * .54, -190), (ancho * .54, -190), (ancho * .50, y), (-ancho * .50, y)], float), a, giro, k)
    cel(L, m, PIEL if not tono_ else '#8d6664', SOMBRA if not tono_ else '#6f4d50', TINTA, 16)
    coloca(L, pieza.tine('#4b3557', tono_) if tono_ else pieza, eje, a, giro, k)


def mechas(T, px=1600):
    L = Lamina(2450, 2450, px, 2, origen=(-60, -420))
    de = lambda q: gira(np.asarray(q, float) - EJE, GIRO) + EJE
    lejos, cerca = ('#e3ebfc', '#b3c5ec', FRIO, '#8b9fd4'), ('#ffffff', '#d3e1fa', FRIO, '#9fb4e4')
    # la ola de nieve: la de atrás se levanta y se dobla sobre él; la de enfrente ya le alcanza las patas
    bolas(L, [(1960, 330, 190), (2040, 560, 200), (2060, 830, 200), (1880, 160, 190), (1690, 40, 170), (1500, -10, 140), (1345, 40, 104), (1240, 120, 70), (1700, 330, 230), (1880, 640, 260)], *lejos)
    bolas(L, [(1980, 1120, 200), (1900, 850, 180), (1780, 620, 160), (1640, 440, 140), (1500, 330, 104), (1700, 850, 210), (1800, 1180, 240), (1560, 1130, 180), (1620, 1400, 200), (1900, 1400, 180)], *cerca)
    otra, tras, mano, pata = (T.corta(q).entera() for q in (LEJOS, TRAS, MANO, PATA))
    _pierna(L, tras, (1130, 1290), de((1240, 1270)), GIRO - 44, 1.2, 104, 10, .30)
    _pierna(L, otra, (620, 1290), de((520, 1180)), GIRO + 52, 1.16, 190, 40, .22)
    _pierna(L, pata, (1380, 1230), de((1450, 1190)), GIRO - 50, 1.16, 190, 60)
    _pierna(L, mano, (940, 1300), de((850, 1270)), GIRO + 38, 1.2, 180, 50)
    cuerpo = compon(T.sin(LEJOS, TRAS, MANO, PATA).entera(), rie)
    coloca(L, cuerpo, EJE, giro=GIRO, sombra=(4, 14, 14, .3))
    bolas(L, [(x, 1690 - .172 * (x - 200) + d, r) for x, d, r in ((1090, -14, 48), (1200, -24, 74), (1990, -80, 120), (1380, -40, 108), (1800, -80, 150), (1590, -60, 138))], *cerca, cae=(-4, 10, 10, .2))
    # el lomo de nieve por donde baja, liso y con surcos
    x = np.linspace(110, 2110, 60)
    arriba = np.stack([x, 1712 - .172 * (x - 200) + 13 * np.sin(x / 92) + 8 * np.sin(x / 41 + 1)], 1)
    lomo = np.concatenate([arriba, curva(np.array([(2110, 1440), (2150, 1500), (2080, 1620), (1740, 1730), (1240, 1830), (740, 1900), (330, 1916), (110, 1866), (100, 1790)], float), False, 10)])
    z = cel(L, lomo, '#ffffff', '#cbdaf7', FRIO, 15, cae=(0, -10, 14, .16))
    media_luna(L, z, -8, -34, '#9fb4e4', 3, .7)
    for x0, x1, d in ((260, 560, 52), (640, 1010, 66), (1130, 1420, 60), (1500, 1880, 84), (420, 700, 24), (1260, 1640, 26)):
        t = np.linspace(x0, x1, 12)
        L.tinta(np.stack([t, 1712 - .172 * (t - 200) + d + 9 * np.sin(t / 70)], 1), 9, '#a9bce9', punta=(.4, .4), vivo=0, dentro=z)
    bolas(L, [(2110, 1330, 120), (2140, 1470, 96), (2030, 1560, 110), (1890, 1640, 72), (1800, 1690, 44)], *cerca)
    bolas(L, [(120, 1760, 64), (200, 1812, 48), (96, 1850, 40)], *cerca)
    bolas(L, [(740, 1624, 30), (800, 1604, 52), (880, 1620, 34), (1010, 1580, 26)], *cerca, 12)
    for x, y, r in ((1090, -60, 40), (930, 0, 24), (1200, -160, 28), (660, 1590, 26), (600, 1530, 17), (720, 1520, 15), (40, 1620, 30), (150, 1610, 22), (20, 1540, 16), (330, 1560, 26), (250, 1500, 14), (1040, 90, 18), (640, 60, 20), (440, 0, 13), (90, 1080, 15), (1380, -210, 22)):
        bolas(L, [(x, y, r)], *cerca, 9)
    return L.encuadra(.03)
