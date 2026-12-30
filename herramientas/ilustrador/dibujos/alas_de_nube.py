"""Alas de nube dorada: el ala es de JROV y aquí se cierran por abajo (caño, plumas, aros y copos)."""
import numpy as np

from lamina import Lamina, Zona, curva, elipse, espiral
from pares import aro, cano, copo, dos_lados, refleja, rueda
from personaje import cel, coloca, media_luna, raya, suelta, tinte, tono

COBRE = ('#e9a468', '#bd7443', '#93542d', '#5a2c12', '#ffcf96')


def _c(puntos, picos=()):
    return curva(np.array(puntos, float), True, 12, picos)


def remache(L, x, y, r, giro):
    """Tornillo de cabeza redonda con su ranura, como el de la pluma de arriba."""
    z = cel(L, elipse(x, y, r), '#f3b070', '#b8713c', COBRE[3], 12, (-6, -8, '#8f5128', .6), (5, 7, '#ffdcae', .8), cae=(2, 5, 4, .3))
    raya(L, suelta([(-r, 0), (r, 0)], (x, y), giro - 60), 12, COBRE[3], (0, 0), dentro=z)


def cobre(original, px=1600):
    """De cobre: el caño da la vuelta completa y vuelve a entrar al ala por su abrazadera."""
    ala = original.encoge(5).corta(
        _c([(1240, 700), (1330, 690), (1330, 420), (1560, 380), (1640, 300), (1700, 100), (2060, 60), (2200, 0), (2440, 0), (2440, 700), (2260, 900), (2236, 1012), (2128, 1012), (2116, 950), (2104, 1000), (2060, 1070), (1980, 1112), (1836, 1122), (1800, 1170), (1730, 1212), (1640, 1240), (1500, 1212), (1300, 1220), (1240, 1000)],
           (3, 4, 12, 13, 14)),
        menos=(_c([(1418, 1080), (1470, 1082), (1498, 1122), (1444, 1124)], (0, 1, 2, 3)), _c([(1240, 700), (1396, 672), (1430, 560), (1512, 484), (1548, 380), (1240, 380)], (0, 1, 2, 3, 4, 5))))

    def lado(L):
        cano(L, [(2180, 990), (2176, 1080), (2136, 1178), (2050, 1248), (1950, 1262), (1868, 1222), (1800, 1150)], 74, '#eda766', '#c97d48', '#9c5a30', '#4f2811', 15)
        cel(L, _c([(1846, 1104), (1900, 1178), (1842, 1240), (1770, 1190)], (0, 1, 2, 3)), '#d58a55', '#a9633a', '#4f2811', 15, (-8, -12, '#8a4d29', .8), (6, 8, '#f5bd86', .7))
        coloca(L, ala, sombra=(2, 12, 9, .3))
        raya(L, [(1500, 1176), (1570, 1203), (1650, 1216), (1730, 1206), (1790, 1176)], 22, '#5a2c12', (.5, .5))
        remache(L, 2216, 610, 46, 20)
        rueda(L, 1462, 570, 134, 9, COBRE, 14, giro=8)
        rueda(L, 1694, 1096, 74, 8, COBRE, 11, giro=10)
    return dos_lados(2420, 1330, (3, -10), 1213, lado, px)


# --- de escarcha ---

FRIO = '#718b9a'


def pluma(L, contorno, hielo, luz, linea=16):
    """Pluma esponjosa con la punta escarchada: `hielo` es la orilla en picos donde empieza la nieve."""
    z = L.mancha(contorno)
    L.sombra(z, 2, 9, 9, .22)
    tinte(L, z, '#fdebbd', '#ecc37e', (.2, .98))
    media_luna(L, z, -8, -30, '#dca863', 10, .5)
    L.brillo(np.array(luz, float), 13, '#fffbea', .7)
    nieve = L.mancha(np.array(hielo, float))
    L.pon(nieve, '#eef9ff', dentro=z)
    media_luna(L, z, 16, -26, '#b9dcef', 9, .9, dentro=Zona(L, z.x0, z.y0, L.cruce(z, nieve)))
    L.tinta(np.array(hielo, float), 7, '#5a7fa3', cerrada=True, dentro=z, vivo=0)
    L.tinta(contorno, linea, '#a87847', cerrada=True, vivo=.3)


def carambano(L, x, y, ancho, largo):
    p = _c([(x - ancho, y), (x - ancho * .72, y + largo * .45), (x, y + largo), (x + ancho * .72, y + largo * .45), (x + ancho, y)], (0, 2, 4))
    z = cel(L, p, '#f4fcff', '#a9d6ee', FRIO, 13, (-ancho * .5, -4, '#8fc3e2', .7))
    raya(L, [(x - ancho * .35, y + 10), (x - ancho * .28, y + largo * .5)], 9, '#ffffff', (.2, .5), dentro=z)


def escarcha(original, px=1600):
    """De escarcha: tres plumas más con su nieve, carámbanos y copos completos."""
    ala = original.encoge(4).corta(
        _c([(130, 900), (180, 460), (300, 440), (480, 566), (560, 682), (620, 730), (710, 777), (810, 810), (900, 834), (980, 860), (1050, 904), (1110, 984), (1165, 1085), (1280, 1180), (1330, 1320), (1280, 1440), (1140, 1500), (1080, 1512), (1000, 1476), (900, 1420), (760, 1392), (600, 1384), (480, 1402), (300, 1330), (260, 1200)]))
    ala = ala.corta([(0, 300), (1500, 300), (1500, 1600), (1060, 1600), (1010, 1466), (900, 1396), (760, 1366), (640, 1362), (606, 1500), (0, 1500)], 15)

    def lado(L):
        copo(L, 905, 716, 168, 12)
        for x, ancho, largo in ((836, 32, 130), (914, 40, 186), (992, 32, 140)):
            carambano(L, x, 1690, ancho, largo)
        abajo = L.capa()
        pluma(abajo, _c([(1130, 1440), (1112, 1560), (1060, 1668), (960, 1738), (846, 1744), (786, 1690), (800, 1610), (860, 1520), (930, 1400)]),
              [(760, 1800), (1120, 1800), (1150, 1560), (1062, 1600), (1040, 1672), (990, 1622), (948, 1690), (904, 1640), (862, 1682), (830, 1622), (760, 1650)], [(930, 1500), (1010, 1500), (990, 1580), (920, 1590)])
        pluma(abajo, _c([(960, 1430), (900, 1560), (800, 1650), (690, 1682), (612, 1650), (606, 1580), (660, 1520), (760, 1440), (860, 1380)]),
              [(560, 1720), (820, 1720), (800, 1634), (752, 1640), (742, 1588), (694, 1606), (690, 1556), (640, 1560), (560, 1480)], [(760, 1500), (850, 1480), (820, 1560), (750, 1580)])
        pluma(abajo, _c([(860, 1450), (760, 1520), (640, 1556), (530, 1540), (478, 1474), (500, 1410), (580, 1380), (700, 1360), (840, 1372)]),
              [(420, 1600), (640, 1600), (640, 1540), (596, 1520), (600, 1470), (552, 1474), (556, 1424), (520, 1416), (520, 1340), (420, 1340)], [(620, 1410), (760, 1400), (740, 1440), (630, 1450)])
        L.pega(abajo, 21, (2, 10, 8, .2), FRIO)
        coloca(L, ala)
        raya(L, [(598, 1376), (690, 1392), (790, 1430), (850, 1476)], 17, '#a87847', (.5, .4))
        copo(L, 372, 1610, 150, 4)
        for x, y, r in ((250, 1440, 20), (560, 1770, 16), (690, 620, 20), (1110, 720, 15), (200, 1760, 14)):
            cel(L, elipse(x, y, r), '#ffffff', '#c3e4f4', '#8fb2c6', 7)
    return dos_lados(2540, 1500, (100, 420), 1370, lado, px)


# --- orbitales ---

NOCHE = '#363c46'
EJE = 1430
ARO = [(668, 372), (694, 440), (756, 545), (850, 655), (960, 765), (1080, 868), (1200, 958), (1300, 1026), (1400, 1084), (1520, 1140), (1640, 1194), (1800, 1270), (1960, 1340), (2130, 1398), (2280, 1416), (2388, 1376), (2404, 1280), (2336, 1170), (2200, 1040), (2010, 890), (1800, 740), (1610, 624), (1430, 530), (1250, 450), (1100, 385), (950, 326), (800, 290), (706, 304)]


def pluma_de_oro(L, contorno, dentro, luz):
    """Pluma azul acero con el filo de oro por fuera, como las de arriba."""
    z = cel(L, contorno, '#f0d59c', '#bd8c50', NOCHE, 24, (-10, -16, '#a87642', .55), cae=(3, 10, 8, .3))
    azul = L.mancha(dentro)
    tinte(L, azul, '#9db9cd', '#5f7893', dentro=z)
    media_luna(L, azul, -12, -26, '#4f6580', 10, .7)
    L.brillo(np.array(luz, float), 8, '#dff3ff', .8)
    L.tinta(dentro, 6, '#5c4a48', cerrada=True, vivo=.3)


def rizo(L, x, y, r):
    """Rizo de oro: el disco y su espiral hundida."""
    z = cel(L, elipse(x, y, r), '#f3dba4', '#bd8c50', NOCHE, 23, (-10, -14, '#a87642', .6), (7, 9, '#fff0c4', .8), cae=(3, 10, 8, .3))
    q = espiral(x + r * .06, y + r * .04, r * .62, r * .10, 200, 1.35)
    L.tinta(q, [24, 20, 9], NOCHE, dentro=z, punta=(.15, .1), vivo=0)
    L.tinta(q + [3, 6], [9, 7, 2], '#7d8ea8', dentro=z, punta=(.2, .2), vivo=0)


def orbital(original, px=1600):
    """Orbitales: los dos aros enteros, por detrás y por delante, y tres plumas redondas con su filo de oro."""
    ala = original.encoge(5).corta(_c([(300, 380), (340, 200), (420, 170), (520, 290), (640, 420), (700, 500), (790, 540), (770, 480), (770, 420), (815, 390), (880, 440), (1000, 545), (1140, 612), (1240, 700), (1350, 860), (1374, 1010), (1374, 1100), (1290, 1160), (1180, 1230), (1060, 1300), (930, 1350), (800, 1352), (700, 1326), (676, 1240), (694, 1186), (730, 1158), (600, 1130), (510, 1084), (450, 1000), (330, 860), (290, 700), (330, 610)], (5, 6)))

    def lado(L):
        pluma_de_oro(L, _c([(1300, 1160), (1316, 1290), (1280, 1420), (1200, 1512), (1090, 1534), (1010, 1486), (990, 1400), (1060, 1280)]),
                     _c([(1270, 1180), (1276, 1300), (1236, 1410), (1160, 1470), (1090, 1470), (1062, 1410), (1110, 1300)]), [(1130, 1390), (1190, 1330), (1200, 1370), (1140, 1430)])
        for forma, claro, oscuro in (  # detrás de lo que venía casi transparente
                ([(806, 420), (900, 500), (1050, 590), (1200, 680), (1290, 800), (1350, 980), (1240, 940), (1120, 780), (960, 660), (800, 540)], '#f6e3a0', '#d9a24c'),
                ([(900, 660), (1060, 710), (1180, 810), (1240, 930), (1120, 880), (980, 760)], '#8d9fb8', '#5f7795'),
                ([(480, 1010), (520, 950), (760, 960), (1010, 1050), (900, 1110), (700, 1150), (540, 1100)], '#a9c4d8', '#86a0bd'),
                ([(780, 640), (860, 650), (960, 780), (900, 860), (790, 820), (756, 720)], '#d9dcc6', '#b9a884'),
                ([(690, 1240), (720, 1170), (900, 1160), (1000, 1250), (960, 1360), (800, 1366), (710, 1320)], '#f0d59c', '#bd8c50')):
            tinte(L, L.mancha(_c(forma)), claro, oscuro)
        coloca(L, ala)
        for hueco in ([(1000, 568), (1100, 615), (1190, 665), (1250, 725), (1310, 800)], [(494, 1016), (534, 1078), (604, 1122), (700, 1145), (800, 1134)],
                      [(760, 1160), (700, 1196), (686, 1250), (700, 1306), (750, 1352), (830, 1374), (930, 1366)]):  # el contorno, donde el aro viejo lo cortaba
            raya(L, hueco, 25, NOCHE, (.35, .35))
        rizo(L, 1002, 1296, 92)
    L = Lamina(2560, 1640, px, 2, origen=(150, 80))
    aros = []
    for vuelta in (True, False):
        capa = L.capa()
        aro(capa, _c(ARO) * ([-1, 1] if vuelta else 1) + ([2 * EJE, 0] if vuelta else 0), 66, '#ffeaa8', '#f2bd62', '#cd8d3e', '#583416', 11)
        lejos = [(620, 200), (820, 200), (1500, 480), (2300, 1010), (2460, 1290), (2250, 1200), (1300, 560), (800, 360)]
        tono(capa, capa.zona_de(capa), np.array(lejos, float) * ([-1, 1] if vuelta else 1) + ([2 * EJE, 0] if vuelta else 0), '#b8742c', 40, .42)
        aros.append((capa, np.array([(560, 380), (700, 395), (1000, 640), (1440, 900), (2000, 1200), (2300, 1300), (2520, 1290), (2520, 1600), (1500, 1500), (560, 900)], float) * ([-1, 1] if vuelta else 1) + ([2 * EJE, 0] if vuelta else 0)))
        L.pega(capa)
    cel(L, elipse(1806, 338, 74), '#ffd89a', '#d98f45', '#583416', 14, (-14, -18, '#b86d2c', .8), (10, 13, '#fff2cc', .8), cae=(2, 6, 5, .3))
    L.brillo(elipse(1782, 308, 18, 13, -30), 5, '#ffffff', .9)
    refleja(L, EJE, lado)
    for capa, cerca in aros:
        parte = L.mancha(cerca)
        L.pega(capa, parte=parte)
    return L.encuadra()
