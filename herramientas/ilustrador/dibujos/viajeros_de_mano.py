"""Los viajeros que llevan su oficio en las manos: Kipo con su mapa, Zumbis con su regadera, Ruko con su guitarrita y Rulito con su libro.

Cada criatura es el dibujo de JROV, tomado de su ficha (`originales.py --fichas`): aquí solo se pinta lo que sostiene. El objeto va entre el
cuerpo y las manos, que se separan por su propia línea (`Pieza.despega`) y vuelven a ponerse encima. Las medidas son puntos de la ficha."""
import cv2
import numpy as np

from flores import florecita
from invierno import une
from lamina import Lamina, caja, curva, elipse, espiral, gira
from naturaleza import de_tabla
from orfebre import perla
from papeles import mapa_completo
from personaje import chispa, coloca
from rincones import en_chico, nota

TINTA = '#4a2814'
GRUESO = 8.5


def lienzo(px, x, y, lado, semilla):
    """Un cuadro de la ficha: su esquina y cuánto mide."""
    return Lamina(lado, lado, px, semilla=semilla, origen=(x, y))


def suelo(L, *manchas):
    """La sombra parda y suave que JROV pone bajo las patas. Va antes que todo: (x, y, medio ancho, medio alto)."""
    for x, y, rx, ry in manchas:
        z = L.mancha(elipse(x, y, rx, ry), margen=60 * L.e)
        z.m = cv2.GaussianBlur(z.m, (0, 0), 15 * L.e)
        L.pon(z, '#8a6a58', .34)


def rollo(L, a, b, ancho, mat='pliego', tinta=GRUESO, cinta='gomita-roja', sombra=(4, 10, 8, .36)):
    """Un pliego enrollado, con su lazo: la boca del rollo queda en `b`."""
    a, b = np.array(a, float), np.array(b, float)
    u = (b - a) / np.linalg.norm(b - a)
    n = np.array([-u[1], u[0]])
    g = np.degrees(np.arctan2(u[1], u[0]))
    r = ancho / 2
    lados = np.concatenate([[a + n * r], gira(elipse(0, 0, r * .34, r, de=90, a=270), g) + a, [b - n * r], gira(elipse(0, 0, r * .34, r, de=-90, a=90), g) + b])
    z = L.forma(lados, mat, tinta=tinta, sombra=sombra, filo=(7, .2, .14))
    if cinta:
        m = a + (b - a) * .46
        L.cinta(np.stack([m + n * (r - 2) * np.cos(t) + u * r * .3 * np.sin(t) for t in np.linspace(0, np.pi, 24)]), 17, cinta, tinta * .7, (1, 4, 3, .3), filo=(3, .2, .14), redondas=False, dentro=z)
    boca = gira(elipse(0, 0, r * .34, r), g) + b
    q = L.forma(boca, mat, vol=(-.2, -.2, .95), tinta=tinta * .8, sombra=None, sube=-.10)
    L.tinta(gira(espiral(0, 0, r * .84, r * .12, 40, 2.3) * [.34, 1], g) + b, tinta * .5, de_tabla(mat, .12), dentro=q, vivo=0)


def kipo(fig, px=2048):
    """Kipo, el cartógrafo: enseña el mapa que va dibujando, con el lápiz detrás de la oreja y sus rollos a un lado."""
    L = lienzo(px, 60, 190, 1760, 901)
    suelo(L, (900, 1812, 640, 58), (1580, 1786, 200, 40))
    # lápiz, detrás de la oreja
    a, b = np.array([596., 712.]), np.array([1096., 426.])
    u = (b - a) / np.linalg.norm(b - a)
    n = np.array([-u[1], u[0]])
    P = lambda s, t: a + u * s + n * t
    largo = np.linalg.norm(b - a)
    L.forma(np.array([P(30, -25), P(largo - 78, -25), P(largo - 78, 25), P(30, 25)]), 'gomita-amarilla', vol='placa', bisel=16, tinta=GRUESO, sombra=(3, 8, 7, .3))
    for t in (-8, 9):
        L.tinta(np.array([P(62, t), P(largo - 80, t)]), 4, '#b87606', opaco=.7, punta=None)
    L.forma(np.concatenate([[P(4, 25)], [P(-12, 16), P(-14, 0), P(-12, -16)], [P(4, -25), P(34, -25), P(34, 25)]]), 'gomita-rosa', tinta=GRUESO * .9, sombra=None)
    L.forma(np.array([P(30, -27), P(62, -27), P(62, 27), P(30, 27)]), 'laton-vivo', vol='placa', bisel=8, tinta=GRUESO * .8, sombra=None)
    madera = np.concatenate([[P(largo - 78, -25)], [P(largo, 0)], [P(largo - 78, 25)], curva([P(largo - 78, 25), P(largo - 88, 13), P(largo - 76, 0), P(largo - 88, -13), P(largo - 78, -25)])])
    L.forma(madera, 'madera-cortada', tinta=GRUESO * .8, sombra=None)
    L.forma(np.array([P(largo - 26, -8.5), P(largo + 3, 0), P(largo - 26, 8.5)]), 'carbon', tinta=5, sombra=None)
    # canasto con los mapas que ya terminó
    for q in (((1520, 1640), (1450, 1268), 84), ((1660, 1640), (1716, 1246), 84), ((1590, 1650), (1584, 1184), 92)):
        rollo(L, *q[:2], q[2], cinta=('gomita-azul', 'gomita-verde', 'gomita-roja')[int(q[0][0]) % 3])
    boca, base = 1500, 1790
    cesto = curva([(1408, boca), (1428, 1650), (1462, base - 14), (1588, base + 8), (1714, base - 14), (1748, 1650), (1768, boca), (1588, boca + 44)], True, 12, picos=(0, 6))
    z = L.forma(cesto, 'madera-clara', tinta=GRUESO, sombra=(8, 16, 14, .34), filo=(9, .2, .14))
    for j in range(7):                                                                                        # tejido: va y viene, una hilera sí y otra no
        for i in range(-1, 11):
            x, y = 1412 + i * 36 + 18 * (j % 2), boca + 52 + j * 38
            dy = 40 * (1 - ((x - 1588) / 180) ** 2)
            L.forma(caja(x, y + dy - 34, 32, 26, 12), 'madera-clara', vol='infla', tinta=3.6, sombra=(1, 3, 3, .34), dentro=z, sube=.05 if (i + j) % 2 else -.03)
    L.cinta(curva([(1404, boca - 4), (1470, boca + 26), (1588, boca + 40), (1706, boca + 26), (1772, boca - 4)], n=12), 34, 'madera-clara', GRUESO * .9, (2, 9, 8, .4), filo=(6, .22, .14))
    L.tinta(cesto, GRUESO, TINTA, cerrada=True, vivo=.3)
    coloca(L, fig, sombra=(3, 9, 9, .22))
    # el mapa, entre la panza y las manos
    en_chico(L, mapa_completo, 1196, 1744, 392, giro=-2.4, trazo=1.9, sombra=(5, 14, 12, .40))
    izquierda = fig.despega([(890, 1290), (1000, 1266), (1050, 1258), (1122, 1280), (1184, 1330), (1210, 1400), (1200, 1452), (1150, 1486), (1086, 1480), (1040, 1444), (1016, 1424), (890, 1424)],
                            [(1203, 1398), (1190, 1462), (1080, 1470), (1030, 1430)])
    derecha = fig.despega([(1210, 1400), (1236, 1330), (1272, 1262), (1400, 1262), (1402, 1370), (1372, 1424), (1312, 1466), (1248, 1458), (1216, 1430)], [(1218, 1408), (1236, 1448), (1340, 1444)])
    coloca(L, izquierda, sombra=(3, 9, 8, .42), funde=((892, 1430), (892, 1250), 60))
    coloca(L, derecha, sombra=(3, 9, 8, .42))
    return L


def _flor(L, x, y, alto, mat, r, lado=1, giro=0):
    """Una flor con su tallo y dos hojas, sembrada en (x, y)."""
    tallo = curva([(x, y), (x + 10 * lado, y - alto * .5), (x + 2 * lado, y - alto)], n=10)
    for t, s in ((.30, -1), (.48, 1)):
        p = tallo[int(t * (len(tallo) - 1))]
        L.forma(gira(curva([(0, 0), (r * .5, -r * .42), (r * 1.25, -r * .1), (r * .6, r * .24)], True, 8, (0, 2)), -28 if s > 0 else 208) + p, 'trebol', tinta=GRUESO * .62, sombra=None)
    L.cinta(tallo, [13, 11, 10], 'trebol', GRUESO * .62, None, filo=(3, .2, .14))
    florecita(L, x + 2 * lado, y - alto, r, mat, GRUESO * .66, giro)


def zumbis(fig, px=2048):
    """Zumbis, la jardinera viajera: sostiene su regadera por el asa y riega lo que acaba de sembrar; su sombrero de flores descansa a un lado."""
    L = lienzo(px, 40, 390, 1690, 902)
    suelo(L, (930, 1690, 420, 50), (600, 1962, 260, 40), (1420, 1836, 250, 40), (250, 1984, 150, 24))
    coloca(L, fig, sombra=(3, 9, 9, .22))
    # sombrero de palma con su corona de flores, recargado en el suelo
    c = np.array([1430., 1716.])
    H = lambda q: gira(np.array(q, float), 7) + c
    ala = H(curva([(-282, 40), (-250, -18), (-120, -44), (0, -50), (120, -44), (250, -18), (282, 40), (200, 104), (0, 128), (-200, 104)], True, 10))
    z = L.forma(ala, 'palma', tinta=GRUESO, sombra=(6, 16, 15, .36), filo=(8, .2, .14))
    for k in (.92, .80, .68):
        L.tinta((ala - H([(0, 30)])[0]) * [k, k] + H([(0, 30)])[0], 4, '#8a6428', cerrada=True, dentro=z, opaco=.7, vivo=0)
    copa = H(curva([(-150, 34), (-146, -70), (-96, -160), (0, -186), (96, -160), (146, -70), (150, 34), (80, 62), (0, 70), (-80, 62)], True, 10))
    z = L.forma(copa, 'palma', tinta=GRUESO, sombra=(3, 12, 11, .42), filo=(9, .22, .14))
    for k in range(1, 6):
        L.tinta(H(curva([(-150, 40 - k * 34), (0, 74 - k * 36), (150, 40 - k * 34)], n=12)), 4, '#8a6428', dentro=z, opaco=.6, vivo=0)
    banda = H(np.concatenate([curva([(-152, 34), (-80, 62), (0, 70), (80, 62), (152, 34)], n=10), curva([(150, -14), (80, 14), (0, 22), (-80, 14), (-150, -14)], n=10)]))
    L.forma(banda, 'fieltro-verde', vol='placa', bisel=10, tinta=GRUESO * .8, sombra=(1, 5, 4, .3), dentro=None)
    for x, y, r, m, g in ((-128, 4, 25, 'gomita-lila', 10), (118, 8, 27, 'gomita-azul', 40), (-70, 26, 33, 'algodon-rosa', 0), (62, 30, 34, 'gomita-naranja', 24), (-4, 36, 42, 'gomita-roja', 8)):
        q = H([(x, y)])[0]
        florecita(L, *q, r, m, GRUESO * .66, g)
    # regadera esmaltada: el asa pasa por debajo de sus manos
    cx, arriba, abajo = 650, 1790, 1966
    L.cinta(curva([(cx + 128, 1816), (cx + 206, 1822), (cx + 212, 1900), (cx + 122, 1936)], n=14), [30, 30, 30], 'mar-celeste', GRUESO, (4, 10, 9, .34), filo=(6, .22, .14))
    L.cinta(curva([(cx - 106, 1812), (cx - 170, 1807), (cx - 232, 1812)]), [15, 15], 'laton-vivo', GRUESO * .7, (1, 5, 4, .3), filo=(3, .2, .14))
    pico = curva([(cx - 100, 1914), (cx - 200, 1862), (cx - 296, 1746)], n=14)
    L.cinta(pico, [74, 52, 38], 'mar-celeste', GRUESO, (4, 10, 9, .34), filo=(8, .22, .14))
    cuerpo = np.concatenate([elipse(cx, abajo - 22, 146, 34, de=0, a=180), elipse(cx, arriba, 126, 30, de=180, a=360)])
    z = L.forma(cuerpo, 'mar-celeste', tinta=GRUESO, sombra=(6, 16, 14, .38), filo=(11, .22, .14))
    for y, k in ((arriba + 26, 128), (abajo - 34, 144)):
        L.cinta(elipse(cx, y, k, 31, de=2, a=178), 17, 'laton-vivo', GRUESO * .62, (1, 4, 3, .3), filo=(4, .2, .14), redondas=False, dentro=z)
    florecita(L, cx + 4, 1892, 36, 'algodon-crema', GRUESO * .66, 18)
    boca = L.forma(elipse(cx, arriba, 126, 30), 'mar-azul', vol=(0, .3, .9), tinta=GRUESO * .9, sombra=None, sube=-.16)
    L.forma(elipse(cx - 6, arriba + 9, 100, 17), 'hielo', vol=(0, 0, 1), tinta=0, sombra=None, dentro=boca)
    L.cinta(curva([(cx - 112, arriba - 2), (cx - 106, 1716), (cx - 30, 1682), (cx + 34, 1682), (cx + 108, 1716), (cx + 112, arriba - 2)], n=14), [26, 27, 27, 27, 26], 'laton-vivo', GRUESO, (3, 9, 8, .36), filo=(6, .22, .14))
    for x in (cx - 112, cx + 112):
        perla(L, x, arriba - 6, 8, 'laton-vivo', 3.6)
    # la rosa del pico y su lluvia
    p, g = pico[-1], -40
    L.forma(gira(curva([(24, -22), (-34, -58), (-46, 0), (-34, 58), (24, 22)], True, 9, (0, 4)), g + 82) + p, 'laton-vivo', tinta=GRUESO, sombra=(3, 8, 7, .32), filo=(6, .22, .14))
    cara = gira(elipse(-42, 0, 17, 58), g + 82) + p
    z = L.forma(cara, 'laton-vivo', vol=(-.4, -.2, .9), tinta=GRUESO * .8, sombra=None, sube=.08)
    for i in range(-2, 3):
        for j in (-1, 0, 1):
            L.pon(L.mancha(gira(elipse(-42 + j * 7, i * 21 + 6 * j, 2.6, 4.4), g + 82) + p), '#6e3a08', 1, z)
    r = np.random.default_rng(4)
    salida = gira([(-52, 0)], g + 82)[0] + p
    for i in range(15):
        t = .16 + .84 * (i % 5 + r.uniform(.1, .9)) / 5
        x0 = r.uniform(-46, 46)
        q = salida + [x0 - 150 * t, -30 * t + 236 * t * t]
        k = r.uniform(.8, 1.25)
        L.forma(gira(curva([(0, -17), (8, 2), (0, 11), (-8, 2)], True, 8, (0, )), 24 - 20 * t) * k + q, 'gomita-azul', tinta=4, sombra=None, filo=(2, .2, .14))
    # lo que ya brotó, en su montoncito de tierra
    L.forma(curva([(82, 2000), (116, 1970), (180, 1954), (250, 1950), (322, 1956), (384, 1974), (414, 2002), (330, 2016), (170, 2016)], True, 9), 'loma', tinta=GRUESO, sombra=(4, 8, 8, .3), filo=(6, .22, .14))
    _flor(L, 158, 1980, 150, 'algodon-rosa', 34, -1, 12)
    _flor(L, 336, 1982, 118, 'gomita-azul', 28, 1, 30)
    _flor(L, 240, 1990, 190, 'gomita-amarilla', 40, 1)
    for garra in ([(600, 1606), (700, 1606), (700, 1716), (606, 1716)], [(690, 1640), (716, 1606), (806, 1606), (806, 1742), (690, 1742)]):
        coloca(L, fig.corta(garra), sombra=(3, 8, 7, .40))
    return L


def ruko(fig, px=2048):
    """Ruko, el músico de los caminos: la guitarrita cuelga de su cordón; una mano rasguea y la otra pisa las cuerdas."""
    L = lienzo(px, -170, -10, 2090, 903)
    grueso = 11
    suelo(L, (740, 1968, 720, 54))
    coloca(L, fig, sombra=(3, 10, 10, .20))
    c, g = np.array([1040., 1352.]), -40
    G = lambda q: gira(np.array(q, float), g) + c
    # cordón: rodea el cuello por detrás de la cabeza
    L.cinta(curva([tuple(G([(-200, 30)])[0]), (858, 1330), (826, 1130), (850, 940), (892, 800), (912, 640)], n=12), 17, 'gomita-roja', grueso * .62, (3, 8, 7, .34), filo=(4, .2, .14))
    coloca(L, fig.corta([(700, 420), (742, 549), (806, 637), (892, 680), (980, 718), (1038, 739), (1085, 751), (1132, 751), (1166, 744), (1217, 709), (1272, 637), (1350, 420)]), sombra=None)
    # caja: el canto se asoma por abajo
    perfil = [(-214, 0), (-196, -112), (-100, -176), (10, -148), (74, -104), (150, -124), (222, -84), (244, 0), (222, 84), (150, 124), (74, 104), (10, 148), (-100, 176), (-196, 112)]
    tapa = curva(perfil, True, 10)
    L.forma(G(tapa) + [-14, 26], 'madera-oscura', tinta=grueso, sombra=(8, 20, 18, .36))
    z = L.forma(G(tapa), 'madera-clara', vol='placa', bisel=18, tinta=grueso, sombra=None, filo=(10, .2, .14))
    for k in range(-5, 6):                                                                                     # veta
        L.tinta(G(curva([(-230, k * 30), (0, k * 30 + 7 * (-1) ** k), (250, k * 26)], n=10)), 4, '#8a4e20', dentro=z, opaco=.32, vivo=0)
    L.tinta(G((tapa - [6, 0]) * [.90, .86] + [6, 0]), 7, '#6e3412', cerrada=True, dentro=z, opaco=.85, vivo=0)
    L.forma(G(elipse(58, 0, 72)), 'madera-oscura', vol='placa', bisel=9, tinta=grueso * .6, sombra=None)
    for a in range(0, 360, 30):
        L.pon(L.mancha(G(elipse(58 + 61 * np.cos(np.radians(a)), 61 * np.sin(np.radians(a)), 6))), '#ffd766', 1)
    L.forma(G(elipse(58, 0, 49)), 'carbon', vol=(0, 0, 1), tinta=grueso * .6, sombra=None, sube=-.1)
    # mástil, trastes y clavijero
    L.forma(G(np.array([(96, -29), (560, -23), (560, 23), (96, 29)])), 'madera-oscura', vol='placa', bisel=10, tinta=grueso, sombra=(4, 12, 10, .36))
    for x in (178, 238, 294, 346, 394, 438, 480, 520):
        L.tinta(G([(x, -26 + x * .007), (x, 26 - x * .007)]), 6, '#ffe08a', punta=None)
    for x in (266, 370, 459):
        L.pon(L.mancha(G(elipse(x, 0, 7))), '#fff3d0', 1)
    for x in (592, 648):
        for s in (-1, 1):
            L.cinta(G([(x, s * 30), (x + 4, s * 64)]), 11, 'laton-vivo', grueso * .5, None)
            L.forma(G(elipse(x + 5, s * 72, 17, 13)), 'papel-crema', tinta=grueso * .6, sombra=(2, 5, 4, .3))
    L.forma(G(curva([(548, -25), (580, -44), (672, -46), (704, -22), (690, 0), (704, 22), (672, 46), (580, 44), (548, 25)], True, 8, (0, 4, 8))), 'madera-clara', vol='placa', bisel=11, tinta=grueso, sombra=(4, 11, 9, .34))
    for x in (592, 648):
        for y in (-17, 17):
            perla(L, *G([(x, y)])[0], 8, 'laton-vivo', 3.6)
    L.forma(G(caja(546, -28, 15, 56, 4)), 'papel-crema', vol='placa', bisel=4, tinta=5, sombra=None)
    L.forma(G(caja(-134, -56, 27, 112, 11)), 'madera-oscura', tinta=grueso * .7, sombra=(2, 6, 5, .36))
    for i, y in enumerate((-15, -5, 5, 15)):
        fin = (592 + 56 * (i in (1, 2)), -17 if y < 0 else 17)
        L.tinta(G([(-120, y * 1.7), (554, y), fin]), 3.4, '#fffdf2', punta=None, vivo=0)
    # las dos manos, encima
    rasguea = fig.despega([(862, 1186), (872, 1126), (1000, 986), (1086, 890), (1136, 880), (1184, 912), (1206, 1000), (1212, 1084), (1200, 1184), (1158, 1280), (1106, 1330), (1052, 1364), (1040, 1340), (1070, 1262), (1060, 1190),
                           (1010, 1196), (960, 1214), (900, 1236), (866, 1214)], [(1078, 1060), (1068, 1174), (1030, 1186)])
    pisa = fig.corta([(1206, 920), (1300, 834), (1420, 834), (1430, 1330), (1270, 1330), (1270, 1160), (1206, 1160)])
    coloca(L, pisa, sombra=(4, 11, 9, .40))
    coloca(L, rasguea, sombra=(4, 11, 9, .40))
    for x, y, k, m, doble, gi in ((1610, 620, 2.5, 'gomita-lila', False, 10), (1500, 330, 1.9, 'gomita-azul', True, -8), (1770, 930, 1.7, 'gomita-naranja', False, -10)):
        nota(L, x, y, k, m, doble, gi, tinta=grueso * .75)
    return L


def _arbolito(L, c, k, dentro):
    """El Gran Árbol en dorado, como en el escudo del Centro."""
    P = lambda q: np.array(q, float) * k + c
    L.forma(P(curva([(-13, 0), (-12, 52), (-30, 78), (-62, 92), (-22, 88), (0, 99), (22, 88), (62, 92), (30, 78), (12, 52), (13, 0)], True, 7, (3, 5, 7))), 'laton-vivo', tinta=GRUESO * .55, sombra=(1, 3, 3, .3), filo=(4, .22, .14), dentro=dentro)
    copa = une(*[P(elipse(x, y, r, r * .92)) for x, y, r in ((-56, -4, 36), (56, -4, 36), (-34, -50, 38), (34, -50, 38), (0, -76, 36), (0, -22, 44))])
    z = L.forma(copa, 'laton-vivo', tinta=GRUESO * .55, sombra=(1, 4, 3, .3), filo=(4, .22, .14), dentro=dentro)
    for x, y, g in ((-58, -2, -30), (-34, -52, -14), (4, -80, 6), (36, -48, 20), (58, 0, 34), (0, -22, 0)):
        hoja = gira(curva([(0, -15), (9, 0), (0, 15), (-9, 0)], True, 7, (0, 2)), g) + [x, y]
        L.pon(L.mancha(P(hoja)), '#9a6410', .8, z)


def rulito(fig, px=2048):
    """Rulito, el cuentacuentos: abre un libro enorme entre las patas y del cuento salen luces."""
    L = lienzo(px, 60, 220, 1690, 904)
    suelo(L, (850, 1818, 660, 56))
    coloca(L, fig, sombra=(3, 9, 9, .22))
    xs, xi, xd = 1012, 706, 1296                                                                               # lomo y orillas
    arriba = {xi: 1404, xs: 1452, xd: 1396}
    abajo = {xi: 1768, xs: 1826, xd: 1756}
    # hojas: se asoman por arriba, en abanico
    for k in range(4):
        sube, mete = 34 - k * 9, 10 + k * 3
        for x, s in ((xi, 1), (xd, -1)):
            L.forma(np.concatenate([curva([(x + s * mete, arriba[x] - sube), (x + s * 150, arriba[x] - sube - 16 + 10), (xs - s * 10, arriba[xs] - sube + 4)], n=10), [(xs - s * 8, abajo[xs] - 30), (x + s * mete, abajo[x] - 30)]]), 'papel-crema', vol='placa',
                    bisel=6, tinta=GRUESO * .5, sombra=None)
    tapas = []
    for x, s in ((xi, 1), (xd, -1)):
        q = np.concatenate([curva([(x, arriba[x]), ((x + xs) / 2, (arriba[x] + arriba[xs]) / 2 - 7), (xs - s * 16, arriba[xs])], n=12), curva([(xs - s * 16, abajo[xs]), ((x + xs) / 2, (abajo[x] + abajo[xs]) / 2 - 7), (x, abajo[x])], n=12)])
        z = L.forma(q, 'tela-morada', vol='placa', bisel=15, tinta=GRUESO, sombra=(5, 15, 14, .40), filo=(9, .2, .14))
        m = q.mean(0)
        L.tinta((q - m) * [.86, .90] + m, 7, '#ffd766', cerrada=True, dentro=z, vivo=0)
        L.tinta((q - m) * [.79, .85] + m, 3.6, '#f0b832', cerrada=True, dentro=z, vivo=0)
        for y, v in ((arriba[x], 1), (abajo[x], -1)):                                                          # cantoneras
            e = np.array([(x - s * 6, y - v * 6), (x + s * 66, y + v * 4), (x + s * 40, y + v * 34), (x + s * 36, y + v * 40), (x - s * 6, y + v * 66)], float)
            L.forma(curva(e, True, 8, (0, 1, 4)), 'laton-vivo', vol='placa', bisel=9, tinta=GRUESO * .7, sombra=(2, 6, 5, .34))
            perla(L, x + s * 19, y + v * 19, 7, 'laton-vivo', 3.4)
        tapas.append((z, m))
    L.forma(np.concatenate([curva([(xs - 26, arriba[xs] - 4), (xs, arriba[xs] + 8), (xs + 26, arriba[xs] - 4)], n=8), curva([(xs + 26, abajo[xs] - 3), (xs, abajo[xs] + 9), (xs - 26, abajo[xs] - 3)], n=8)]), 'esmalte-morado', tinta=GRUESO, sombra=(3, 9, 8, .34), filo=(8, .22, .14))
    for y in (1530, 1640, 1750):
        L.cinta(curva([(xs - 25, y), (xs, y + 11), (xs + 25, y)], n=8), 15, 'laton-vivo', GRUESO * .55, (1, 4, 3, .3), filo=(4, .2, .14), redondas=False)
    z, m = tapas[1]
    _arbolito(L, m + [0, 6], .98, z)
    z, m = tapas[0]
    L.forma(curva([(0, -38), (9, -10), (38, 0), (9, 10), (0, 38), (-9, 10), (-38, 0), (-9, -10)], True, 6, (0, 2, 4, 6)) + [944, 1652], 'laton-vivo', tinta=GRUESO * .55, sombra=(1, 3, 3, .3), filo=(5, .22, .14), dentro=z)
    # manos y pie, encima del libro
    izquierda = fig.despega([(596, 1300), (832, 1300), (900, 1318), (990, 1378), (1022, 1440), (1018, 1504), (986, 1556), (908, 1566), (846, 1520), (818, 1498), (760, 1492), (690, 1476), (604, 1420)],
                            [(1012, 1404), (1008, 1540), (858, 1552), (1016, 1470)])
    derecha = fig.despega([(1130, 1424), (1172, 1350), (1196, 1330), (1360, 1330), (1352, 1412), (1306, 1486), (1262, 1522), (1190, 1530), (1146, 1496)], [(1140, 1400), (1148, 1486), (1180, 1522), (1250, 1518)])
    pie = fig.despega([(664, 1690), (680, 1622), (706, 1606), (720, 1602), (736, 1574), (766, 1558), (802, 1566), (832, 1556), (874, 1562), (904, 1600), (914, 1690), (904, 1752), (906, 1836), (864, 1874),
                       (780, 1878), (700, 1830), (664, 1800)], [(893, 1588), (906, 1630), (908, 1690)])
    coloca(L, izquierda, sombra=(4, 10, 9, .42), funde=((600, 1430), (600, 1290), 70))
    for parte in (derecha, pie):
        coloca(L, parte, sombra=(4, 10, 9, .42))
    for x, y, r in ((1108, 1300, 26), (1168, 1238, 17), (1040, 1262, 14)):                                      # lo que sale del cuento
        chispa(L, x, y, r)
    return L
