"""Brasita en pose de duelo: salta hacia adelante con las garras abiertas, echando chispas y con las llamas al máximo."""
import numpy as np

from lamina import Lamina, curva, gira
from personaje import cel, coloca, compon, suelta, tono

TINTA, BRASA = '#1c0808', '#7a120e'
EJE, GIRO = np.array([900., 900.]), 13
MELENA = [(462, 560), (486, 600), (500, 660), (535, 748), (590, 670), (650, 600), (700, 560), (790, 500), (870, 440), (956, 446), (962, 290), (900, 60), (770, 60), (560, 210), (440, 420)]
LOMO = [(1040, 770), (1125, 800), (1190, 842), (1240, 890), (1320, 910), (1332, 820), (1290, 740), (1240, 640), (1200, 640), (1100, 720)]
COLA = [(1332, 570), (1350, 480), (1400, 470), (1500, 360), (1520, 500), (1552, 620), (1540, 690), (1518, 740), (1500, 700), (1472, 660), (1450, 790), (1420, 720), (1350, 690)]
MANO = [(880, 1140), (925, 1100), (1000, 1060), (1080, 1060), (1066, 1140), (1090, 1190), (1098, 1262), (1150, 1240), (1150, 1300), (1060, 1480), (980, 1570), (840, 1570), (750, 1510),
        (790, 1370), (850, 1370), (900, 1270), (906, 1230), (888, 1180)]
HOMBRO = [(850, 1030), (1110, 1030), (1100, 1084), (1010, 1092), (900, 1150), (850, 1160)]
OTRA = [(462, 1170), (500, 1222), (532, 1176), (560, 1182), (600, 1192), (668, 1238), (720, 1250), (690, 1330), (600, 1430), (420, 1480), (290, 1430), (330, 1320), (450, 1280)]
PIERNA = [(1166, 1206), (1164, 1100), (1186, 1030), (1290, 960), (1372, 1010), (1386, 1090), (1392, 1140), (1450, 1140), (1480, 1390), (1400, 1490), (1190, 1470), (1196, 1390),
          (1262, 1316), (1200, 1290)]
PANZA = [(1040, 1150), (1082, 1066), (1096, 1070), (1078, 1140), (1098, 1158), (1100, 1188), (1174, 1138), (1180, 1230), (1060, 1300)]
SUELTAS = [[(420, 130), (560, 130), (560, 320), (420, 320)], [(1170, 230), (1280, 230), (1280, 510), (1170, 510)], [(1500, 280), (1590, 280), (1590, 436), (1530, 436)]]


def _sana(L):
    """Lo que en la copia chica venía cortado: puntas de fuego, el mechón de la cola y los colmillos."""
    mancha = lambda p, color, suave=5: tono(L, None, curva(np.array(p, float), True, 8), color, suave)
    orilla = lambda p, picos=(), grueso=13, tinta=BRASA, punta=(.1, .2): L.tinta(curva(np.array(p, float), False, 12, picos), grueso, tinta, punta=punta, minimo=.25, vivo=0)
    # la punta derecha de la flama de la cola
    punta = [(1552, 616), (1572, 588), (1580, 548), (1593, 584), (1600, 612), (1610, 584), (1624, 640), (1616, 706), (1588, 752), (1536, 802)]
    z = L.mancha(curva(np.array([*punta, (1534, 700)], float), True, 8, (0, 2, 4, 5, 9)))
    L.pon(z, '#ff8a36')
    tono(L, z, np.array([(1520, 660), (1560, 690), (1572, 730), (1530, 810), (1500, 800)], float), '#ffc24d', 9)
    orilla(punta, (2, 4, 5))
    # la flama de atrás de la oreja
    mancha([(1050, 600), (1084, 590), (1068, 640), (1076, 664), (1104, 672), (1050, 690), (1030, 660)], '#ff7f33', 2)
    orilla([(1102, 560), (1080, 604), (1066, 642), (1078, 668), (1112, 672)], (3,))
    # el mechón de la cola
    mancha([(1496, 946), (1528, 932), (1552, 908), (1536, 946), (1500, 988), (1476, 1010)], '#f58d2e', 1.5)
    orilla([(1506, 936), (1532, 926), (1555, 904), (1536, 948), (1496, 1000)], (2,), 14, TINTA, (.3, .3))
    for p, c in (([(650, 1218), (680, 1238), (664, 1272), (640, 1290)], '#5e191c'), ([(432, 648), (448, 650), (450, 674), (440, 680)], '#b5402f'), ([(684, 628), (704, 606), (706, 624), (690, 640)], '#c9482f')):
        mancha(p, c, 2)
    # dos colmillos completos
    for p in ([(424, 1010), (484, 1030), (494, 1066), (470, 1092), (446, 1070)], [(604, 1040), (680, 1030), (690, 1070), (650, 1092), (612, 1084)]):
        mancha(p, '#ffd552', 3)
    for p in ([(430, 1012), (486, 1034), (476, 1062), (466, 1094), (446, 1056)], [(610, 1036), (676, 1028), (668, 1060), (648, 1096), (624, 1064)]):
        cel(L, curva(np.array(p, float), True, 8, (0, 1, 3)), '#fff6dc', '#f6d9a0', TINTA, 9)
    orilla([(404, 1000), (440, 1018), (490, 1038), (560, 1046), (620, 1036), (680, 1028), (740, 1000)], (), 14, TINTA)


def _pavesa(L, T, p, giro, k):
    coloca(L, T.corta(SUELTAS[1]), (1220, 380), p, giro, k)


def brasita(T, px=1600):
    L = Lamina(2300, 2300, px, 2, origen=(-320, -420))
    T = compon(T, _sana)
    de = lambda q: gira(np.asarray(q, float) - EJE, GIRO) + EJE
    F = T.sin(*SUELTAS)
    flama, cola = F.corta(MELENA), F.corta(COLA)
    mano, otra, pierna = F.corta(MANO).sin(HOMBRO, suave=13), F.corta(OTRA), F.corta(PIERNA)
    cuerpo = F.sin(MANO, OTRA, PIERNA).sin(PANZA, [(1160, 1024), (1270, 1000), (1312, 1012), (1312, 1070), (1180, 1090)], suave=9)
    for giro, k, alto in ((26, 1.30, 1.25), (-4, 1.28, 1.2), (10, 1.34, 1.45)):
        coloca(L, flama, (690, 620), de((700, 600)), GIRO + giro, k, estira=(1, alto))
    coloca(L, cola, (1490, 780), de((1490, 780)), GIRO + 6, 1.4, estira=(1, 1.2))
    coloca(L, pierna.tine('#4a1016', .45), (1290, 1050), de((1220, 1060)), GIRO - 30, .98)
    coloca(L, otra, (620, 1200), de((640, 1170)), GIRO + 42, 1.12)
    # la panza y el hombro que tapaban las patas
    cel(L, de(curva(np.array([(780, 1180), (980, 1100), (1180, 1080), (1290, 1140), (1200, 1236), (1080, 1262), (900, 1290), (800, 1280)], float), True, 8)), '#c8741f', '#a9551a', TINTA)
    costado = de(curva(np.array([(850, 1130), (960, 1030), (1160, 960), (1340, 960), (1370, 1100), (1290, 1160), (1160, 1196), (1050, 1222), (960, 1238), (870, 1232)], float), True, 8))
    L.pon(L.mancha(costado), '#93312c')
    L.tinta(costado, 5, '#4d1722', cerrada=True, vivo=0)
    coloca(L, cuerpo, EJE, giro=GIRO)
    coloca(L, pierna, (1290, 1050), de((1290, 1050)), GIRO - 52, 1.05, sombra=(4, 10, 10, .35))
    puesta = lambda p: suelta(np.array(p, float) - (985, 1110), de((985, 1100)), GIRO + 48, 1.14)
    cel(L, puesta([(1090, 1272), (1130, 1240), (1168, 1196), (1160, 1262), (1130, 1320)]), '#e0531f', '#c9421c', TINTA)
    coloca(L, mano, (985, 1110), de((985, 1100)), GIRO + 48, 1.14, sombra=(4, 14, 12, .4))
    for x, y, giro, k in ((180, 180, 20, .85), (1480, -130, 30, .9), (40, 760, 40, .62), (330, -40, 8, .5), (1790, 420, 34, .6), (-60, 1240, 66, .5), (560, -250, 24, .62)):
        _pavesa(L, T, (x, y), giro, k)
    g = np.random.default_rng(5)
    for _ in range(26): # chispas menudas que se quedan atrás
        a, r = g.uniform(150, 400), g.uniform(760, 1010)
        p = np.array([880, 640]) + r * np.array([np.cos(np.radians(a)), np.sin(np.radians(a))])
        t = g.uniform(7, 17)
        cel(L, curva(suelta([(t * .5, -t * 1.5), (t * .42, 0), (0, t), (-t * .5, 0)], p, g.uniform(-10, 40)), True, 8, (0,)), '#ffd45a', '#ff7a2e', BRASA, 5)
    return L.encuadra(.03)
