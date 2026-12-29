"""Avellana en pose de duelo: abraza su montón de avellanas y esconde una carta a la espalda.

El trazo se calcó de su dibujo original (1400 puntos de ancho); aquí se corre 60 para dejar aire."""
import cv2
import numpy as np

from lamina import Lamina, Materia, Zona, caja, curva, densa, elipse, gira, hexa, materia, normales, paso, plano, rampa
from duelo import reverso

D = np.array([62, 78])
LINEA = 11.5


def c(p, cerrada=True, n=14, picos=()):
    return curva(np.array(p, float) + D, cerrada, n, picos)


def pelitos(L, z, lineas, color, grueso=9, opaco=.6):
    """Mechones: pinceladas cortas y afiladas, del mismo rumbo que el pelo."""
    for p in lineas:
        q = L.linea(c(p, False), grueso, punta=(.5, .6), minimo=.05)
        q.m = cv2.GaussianBlur(q.m, (0, 0), 1.1 * L.e)
        L.pon(q, color, opaco, dentro=z)


def mancha_suave(L, z, puntos, color, opaco, suave, modo='normal', picos=()):
    q = L.mancha(c(puntos, picos=picos), margen=suave * 3 * L.e + 4)
    q.m = cv2.GaussianBlur(q.m, (0, 0), suave * L.e)
    L.pon(q, hexa(color), opaco, dentro=z, modo=modo)


def avellana_(L, x, y, r, giro, semilla=1):
    """Una avellana: cáscara con punta, vetas y su base clara."""
    p0 = np.array([x, y]) + D
    f = lambda p: gira(np.array(p, float) * r, giro) + p0
    cuerpo = f(
        curva([(0, -1.16), (.20, -.98), (.66, -.72), (.98, -.18), (.90, .40), (.52, .86), (0, 1.0), (-.52, .86), (-.90, .40), (-.98, -.18),
               (-.66, -.72), (-.20, -.98)],
              True,
              8,
              picos=(0, )))
    z = L.mancha(cuerpo)
    L.sombra(z, 5, 9, 7, .55)
    N = L.infla(z, 1.0)
    L.pinta(z, N, 'nuez', filo=(7, .10, .10))
    for k in (-.72, -.46, -.18, .12, .42, .70):
        a = np.linspace(-1.25, .55, 16)
        q = f(np.stack([k * np.cos(a * .95), a * .92], 1))
        L.tinta(q, 3.4, '#5f2a10', punta=(.6, .3), dentro=z, opaco=.55)
        L.tinta(q + [3, 1.5], 2.6, '#f2bd80', punta=(.6, .3), dentro=z, opaco=.45)
    base = f(curva([(-1.05, .34), (-.5, .22), (0, .19), (.5, .22), (1.05, .34), (.8, 1.1), (-.8, 1.1)], True, 8))
    zb = L.mancha(base)
    zb.m = L.cruce(zb, z)
    L.pinta(zb, L.recorta(z, N, zb), 'casco')
    g = np.random.default_rng(semilla)
    for _ in range(16):
        q = f([(g.uniform(-.65, .65), g.uniform(.38, .84))])[0]
        L.pon(L.mancha(elipse(*q, 2.4, 1.9, n=10)), '#a37a45', .65, dentro=zb)
    L.tinta(f(curva([(-1.02, .35), (-.5, .23), (0, .20), (.5, .23), (1.02, .35)], n=8)), 5, materia('nuez').tinta, punta=(.1, .1), dentro=z)
    L.tinta(cuerpo, LINEA * .78, materia('nuez').tinta, cerrada=True, vivo=.45)


def miembro(L, eje, anchos, mano, mat, tinta=LINEA, sombra=(5, 11, 9, .5), filo=(12, .06, .10), nace=0.0):
    """Brazo y mano de una sola pieza: un volumen y un contorno. Con `nace`, el hombro se funde con el cuerpo."""
    eje = densa(eje, cada=3)
    w = np.interp(np.linspace(0, 1, len(eje)), np.linspace(0, 1, len(anchos)), anchos) / 2
    n = normales(eje)
    brazo = np.concatenate([eje + n * w[:, None], (eje - n * w[:, None])[::-1]])
    z = L.mancha(brazo, mano, elipse(*eje[0], w[0], n=40))
    lineas, N = L.orilla(z), L.infla(z, .9)

    def sale(q):
        return paso(nace * .15, nace, L.tubo(q, eje, anchos)[1]) if nace else 1

    z.m = z.m * sale(z)
    L.sombra(z, *sombra)
    L.pinta(z, N, mat, filo=filo)
    for p in lineas:
        q = L.linea(p, tinta, cerrada=True, vivo=.42)
        q.m = q.m * sale(q)
        L.pon(q, materia(mat).tinta)
    return z


def carta(L, x, y, ancho, giro):
    """La carta lleva el reverso de verdad, el mismo que se ve en los duelos."""
    r = reverso(700).imagen().astype(np.float32) / 255
    alto = ancho * r.shape[0] / r.shape[1]
    p0 = np.array([x, y]) + D
    borde_ = gira(caja(-ancho / 2, -alto / 2, ancho, alto, ancho * .10), giro) + p0
    z = L.mancha(borde_)
    L.sombra(z, 8, 12, 10, .5)
    k = ancho * L.e / r.shape[1]
    g = np.radians(giro)
    R = np.array([[np.cos(g), -np.sin(g)], [np.sin(g), np.cos(g)]]) * k
    t = p0 * L.e - [z.x0, z.y0] - R @ [r.shape[1] / 2, r.shape[0] / 2]
    chica = cv2.GaussianBlur(r, (0, 0), max(.42 / k, .1)) if k < .8 else r
    q = cv2.warpAffine(chica[..., :3],
                       np.float32(np.column_stack([R, t])), (z.ancho, z.alto),
                       flags=cv2.INTER_LINEAR,
                       borderMode=cv2.BORDER_REPLICATE)
    L.pon(z, q)
    u = (z.xy[0] - p0[0]) * np.cos(g) + (z.xy[1] - p0[1]) * np.sin(g)
    L.pon(Zona(L, z.x0, z.y0, (z.m * paso(ancho * .05, -ancho * .5, u)).astype(np.float32)), hexa('#8d6f8f'), .75, modo='multiplica')
    L.tinta(borde_, LINEA * .8, '#3a2014', cerrada=True, vivo=.4)
    return z


def avellana(px=1000):
    L = Lamina(1500, 1500, px, semilla=77)
    T = materia('pelo-miel').tinta
    miel, crema = materia('pelo-miel'), materia('pelo-crema')

    # ---- cola: nace del lomo, por detrás del cuerpo
    cola = c([(780, 1190), (835, 1010), (834, 890), (792, 760), (766, 650), (766, 540), (800, 432), (862, 350), (946, 290), (1056, 262), (1024, 284),
              (1130, 274), (1222, 296), (1306, 346), (1268, 350), (1342, 420), (1386, 520), (1386, 620), (1352, 700), (1316, 744), (1322, 690),
              (1280, 730), (1220, 746), (1164, 728), (1136, 690), (1140, 780), (1150, 890), (1188, 856), (1186, 950), (1160, 1030), (1104, 1108),
              (1130, 1100), (1062, 1172), (980, 1216), (890, 1232), (800, 1216)],
             picos=(9, 10, 13, 14, 19, 20, 24, 26, 27, 30, 31))
    z = L.mancha(cola)
    N = L.infla(z, .9)
    L.pinta(z, N, miel, .02, filo=(16, .06, .10))
    mancha_suave(L,
                 z, [(800, 1230), (842, 1010), (836, 880), (850, 790), (872, 880), (890, 800), (915, 910), (940, 990), (985, 880), (1005, 800),
                     (1030, 900), (1058, 930), (1075, 1010), (1040, 1090), (960, 1160), (860, 1190)],
                 '#b8752a',
                 .85,
                 5,
                 picos=(3, 4, 5, 7, 9, 11))
    franja = [(820, 1240), (900, 1185), (985, 1140), (1050, 1070), (1078, 980), (1076, 880), (1050, 790), (1030, 700), (1030, 610), (1062, 530),
              (1120, 480), (1200, 462), (1280, 480), (1336, 530), (1356, 600), (1352, 690), (1310, 780), (1130, 800), (1200, 850), (1200, 960),
              (1110, 1130), (980, 1240)]
    zf = L.mancha(c(franja), margen=8 * L.e)
    zf.m = cv2.GaussianBlur(L.cruce(zf, z), (0, 0), 2.2 * L.e)
    L.pinta(zf, L.recorta(z, N, zf), crema, .04, filo=None)
    mancha_suave(L, z, [(850, 1250), (980, 1190), (1080, 1090), (1120, 960), (1112, 840), (1080, 740), (1076, 640), (1110, 560), (1190, 508),
                        (1270, 520), (1320, 580), (1320, 670), (1310, 780), (1130, 800), (1200, 850), (1200, 960), (1110, 1130), (980, 1250)],
                 '#c9a36b', .62, 7)
    pelitos(L, z, [[(842, 560), (850, 480),
                    (890, 410)], [(884, 540), (896, 470),
                                  (930, 420)], [(980, 330), (930, 370),
                                                (900, 420)], [(1060, 316), (990, 350),
                                                              (950, 400)], [(1010, 440), (1040, 400),
                                                                            (1090, 372)], [(1190, 330), (1130, 336), (1070, 372)]], '#fff0a4', 20,
            .60)
    pelitos(L, z, [[(1280, 400), (1322, 450), (1346, 510)], [(1236, 380), (1290, 410), (1326, 460)], [(806, 560), (806, 640),
                                                                                                      (828, 720)], [(842, 640), (846, 710),
                                                                                                                    (866, 770)]], '#d59a35', 20, .40)
    L.tinta(cola, LINEA, T, cerrada=True, vivo=.38)
    L.tinta(c([(1137, 700), (1144, 640), (1178, 592), (1222, 570), (1262, 580)], False), LINEA * .85, T, punta=(.05, .5))
    for p in ([(1030, 282), (1000, 300), (984, 326)], [(1268, 350), (1290, 360), (1312, 380)], [(1150, 892), (1146, 912),
                                                                                                (1144, 930)], [(1104, 1108), (1084, 1118),
                                                                                                               (1062, 1120)]):
        L.tinta(c(p, False), LINEA * .8, T, punta=(.05, .7))

    # ---- la carta, entre la espalda y la cola
    carta(L, 912, 892, 196, 13)

    # ---- pie de atrás y pierna de atrás
    pie = c([(330, 1236), (240, 1230), (166, 1238), (108, 1264), (84, 1296), (100, 1322), (152, 1330), (236, 1318), (330, 1298), (410, 1286)])
    z = L.forma(pie, miel, tinta=LINEA, sombra=None, filo=(10, .04, .08), sube=-.04)
    for p in ([(172, 1262), (138, 1272), (122, 1294), (126, 1318)], [(212, 1258), (180, 1270), (164, 1292), (166, 1320)]):
        L.tinta(c(p, False), LINEA * .72, T, punta=(.5, .1))
    pierna = c([(250, 960), (172, 990), (134, 1052), (128, 1124), (156, 1194), (208, 1234), (300, 1252), (360, 1150)])
    L.forma(pierna, miel, tinta=LINEA, sombra=(4, 8, 8, .35), filo=(12, .04, .10), sube=-.03)

    # ---- pie de adelante: sale de debajo del cuerpo
    pie = c([(612, 1282), (544, 1290), (500, 1328), (504, 1370), (560, 1390), (630, 1380), (700, 1350), (760, 1310), (800, 1262), (790, 1200),
             (640, 1230)])
    L.forma(pie, miel, tinta=LINEA, sombra=None, filo=(10, .05, .08))
    for p in ([(572, 1314), (540, 1328), (528, 1352), (534, 1380)], [(612, 1312), (584, 1328), (572, 1352), (578, 1386)]):
        L.tinta(c(p, False), LINEA * .72, T, punta=(.5, .1))

    # ---- cuerpo
    cuerpo = c([(230, 690), (196, 760), (176, 860), (178, 960), (192, 1060), (222, 1150), (282, 1226), (372, 1276), (470, 1290), (600, 1292),
                (730, 1284), (806, 1232), (842, 1130), (842, 1030), (814, 932), (768, 846), (704, 758), (650, 676), (440, 640)])
    z = L.mancha(cuerpo)
    L.sombra(z, 2, 16, 10, .42)
    N = L.infla(z, .85)
    L.pinta(z, N, miel, filo=(18, .02, .10))
    mancha_suave(L, z, [(700, 720), (790, 850), (850, 1000), (860, 1150), (800, 1290), (700, 1300), (786, 1180), (790, 1040), (750, 900)], '#c98a30',
                 .55, 14)
    panza = c([(196, 700), (180, 800), (178, 900), (196, 1040), (226, 1140), (286, 1222), (372, 1270), (470, 1284), (580, 1290), (548, 1220),
               (520, 1130), (520, 1040), (560, 960), (520, 880), (500, 800), (500, 700)])
    zp = L.mancha(panza, margen=11 * L.e)
    zp.m = cv2.GaussianBlur(L.cruce(zp, z), (0, 0), 3 * L.e)
    L.pinta(zp, L.recorta(z, N, zp), crema, .03, filo=None)
    mancha_suave(L, z, [(196, 1040), (240, 1130), (320, 1194), (420, 1216), (520, 1200), (560, 1300), (420, 1300), (270, 1240)], '#cfa56b', .60, 9)
    mancha_suave(L, z, [(170, 700), (640, 690), (610, 760), (480, 800), (330, 806), (210, 780)], '#a9682a', .50, 15)

    # ---- brazo que esconde la carta: hombro en el pecho, codo en la espalda y mano por detrás
    mano = c([(800, 966), (806, 926), (846, 914), (884, 926), (904, 962), (902, 1000), (880, 1030), (846, 1038), (812, 1018)])

    # ---- muslo y pie de adelante
    muslo = c([(676, 940), (606, 958), (550, 1016), (518, 1100), (520, 1190), (552, 1254), (620, 1296), (720, 1300), (810, 1256), (862, 1160),
               (860, 1050), (786, 966)])
    zm = L.mancha(muslo)
    L.sombra(zm, -7, 5, 12, .38, dentro=z)
    N = L.infla(zm, .9)
    zm.m = L.cruce(zm, z)
    L.pinta(zm, N, miel, .02, filo=None)
    mancha_suave(L, zm, [(548, 1230), (640, 1240), (736, 1200), (790, 1110), (800, 1010), (870, 1060), (850, 1220), (740, 1320), (590, 1310)],
                 '#c98a30', .55, 10)
    mancha_suave(L, zm, [(556, 1100), (580, 1030), (640, 990), (690, 1000), (640, 1040), (606, 1110), (596, 1170), (566, 1160)], '#fff0a8', .55, 12)
    L.tinta(c([(800, 978), (752, 946), (690, 940), (606, 958), (550, 1016), (518, 1100), (520, 1190), (552, 1254), (606, 1286)], False),
            LINEA * .92,
            T,
            punta=(.35, .06))
    L.tinta(cuerpo, LINEA, T, cerrada=True, vivo=.38)

    # brazo de atrás: una sola pieza, del hombro a la mano
    eje = c([(486, 792), (580, 806), (684, 822), (776, 862), (836, 926), (858, 962)], False, 18)
    miembro(L, eje, [128, 128, 118, 104, 90, 84], mano, miel, sombra=(4, 12, 11, .42), nace=.34)
    for p in ([(852, 1034), (846, 1010), (852, 988)], [(886, 1020), (872, 1000), (872, 976)]):
        L.tinta(c(p, False), LINEA * .72, T, punta=(.05, .5))

    # ---- montón de avellanas, apoyado en la panza
    for i, (x, y, r, g) in enumerate(((214, 846, 60, -42), (430, 838, 60, 40), (322, 812, 64, 6), (170, 918, 54, -80), (470, 922, 56, 74),
                                      (262, 906, 62, -16), (380, 904, 62, 18), (322, 972, 58, 176), (226, 984, 54, -140), (420, 984, 54, 146))):
        avellana_(L, x, y, r, g, i + 1)

    # ---- brazo que abraza: hombro, codo y mano
    mano = c([(366, 958), (396, 936), (424, 930), (454, 940), (478, 972), (472, 1014), (438, 1042), (392, 1048), (352, 1026)])
    eje = c([(268, 706), (190, 780), (130, 868), (124, 950), (172, 1012), (252, 1036), (334, 1026), (390, 1000)], False, 18)
    zb = miembro(L, eje, [100, 106, 108, 104, 100, 94, 90, 88], mano, miel)
    mancha_suave(L, zb, [(112, 960), (164, 1040), (260, 1066), (380, 1040), (400, 1090), (200, 1110), (90, 1040)], '#c98a30', .55, 9)
    for p in ([(474, 966), (446, 962), (428, 974)], [(478, 994), (448, 990), (428, 1000)], [(462, 1024), (440, 1016), (424, 1022)]):
        L.tinta(c(p, False), LINEA * .72, T, punta=(.05, .5))

    # ---- orejas
    oreja = c([(112, 330), (72, 256), (64, 172), (84, 92), (130, 32), (186, 10), (236, 34), (264, 92), (274, 170), (240, 280)])
    zo = L.forma(oreja, miel, tinta=LINEA, sombra=None, filo=(14, .05, .08))
    mancha_suave(L, zo, [(236, 30), (196, 84), (170, 160), (120, 214), (92, 262), (120, 340), (260, 300), (300, 160)], '#c98a30', .62, 7)
    L.tinta(oreja, LINEA, T, cerrada=True, vivo=.38)
    oreja = c([(520, 230), (544, 152), (590, 82), (650, 40), (716, 34), (780, 78), (816, 160), (818, 262), (784, 342), (732, 386), (676, 394),
               (600, 340)])
    zo = L.forma(oreja, miel, tinta=LINEA, sombra=None, filo=(14, .06, .10))
    hueco = c([(606, 290), (606, 206), (634, 132), (688, 86), (744, 90), (788, 138), (806, 210), (798, 284), (762, 338), (710, 362), (650, 350)])
    zh = L.mancha(hueco)
    L.pinta(zh, plano(zh, (.32, .16, 1)), 'rosa', -.04)
    mancha_suave(L, zh, [(590, 300), (600, 190), (640, 110), (700, 70), (730, 88), (680, 140), (664, 220), (680, 300), (720, 370), (640, 370)],
                 '#a8616b', .75, 9)
    L.tinta(hueco, LINEA * .62, T, cerrada=True, vivo=-.3, opaco=.9)

    # ---- cabeza
    cabeza = c([(100, 306), (136, 244), (188, 200), (288, 190), (220, 172), (264, 150), (306, 140), (372, 158), (336, 92), (384, 112), (424, 148),
                (520, 184), (596, 250), (650, 326), (682, 404), (694, 486), (722, 552), (698, 562), (706, 628), (676, 632), (640, 684), (566, 722),
                (480, 742), (390, 752), (292, 748), (196, 726), (108, 682), (52, 624), (44, 608), (16, 604), (40, 566), (8, 548), (34, 518),
                (66, 474), (78, 400)],
               picos=(3, 4, 7, 8, 16, 17, 18, 19, 28, 29, 30, 31))
    z = L.mancha(cabeza)
    L.sombra(z, 2, 22, 16, .42)
    N = L.infla(z, .72)
    L.pinta(z, N, miel, .02, filo=(16, .05, .08))
    cara = [(10, 560), (62, 498), (88, 420), (112, 350), (156, 318), (194, 346), (208, 420), (204, 490), (200, 552), (250, 578), (318, 552),
            (340, 476), (368, 398), (420, 338), (484, 318), (544, 348), (578, 420), (580, 500), (570, 536), (630, 556), (650, 600), (640, 690),
            (540, 740), (380, 770), (200, 740), (90, 690), (30, 630)]
    zc = L.mancha(c(cara), margen=16 * L.e)
    zc.m = cv2.GaussianBlur(L.cruce(zc, z), (0, 0), 4.5 * L.e)
    L.pinta(zc, L.recorta(z, N, zc), crema, .05, filo=None)
    mancha_suave(L, z, [(206, 746), (330, 716), (470, 704), (580, 660), (650, 590), (690, 500), (740, 560), (720, 660), (600, 760), (400, 790)],
                 '#cf9f5c', .52, 13)
    mancha_suave(L, z, [(600, 300), (650, 330), (700, 480), (720, 640), (670, 660), (660, 540), (640, 420)], '#c98a30', .55, 12)
    for x, y, rx, ry in ((92, 566, 46, 28), (508, 612, 62, 32)):
        L.brillo(elipse(x + D[0], y + D[1], rx * .7, ry * .7), 13, '#f79a78', .50)
    pelitos(L, z, [[(300, 210), (352, 220), (400, 250)], [(330, 260), (300, 300), (290, 350)], [(420, 220), (470, 250), (500, 290)]], '#fff0a4', 24,
            .42)
    L.tinta(cabeza, LINEA, T, cerrada=True, vivo=.38)
    # mechón de la oreja, que nace de la cabeza
    mechon = c([(586, 300), (606, 268), (634, 246), (658, 246), (664, 272), (646, 300), (622, 318), (660, 322), (640, 348), (600, 340)], picos=(6, 7))
    zt = L.mancha(mechon)
    N = L.infla(zt, .8)
    zt.m = (zt.m * paso(2, 28, (zt.xy[0] - D[0] - 595) * .65 - (zt.xy[1] - D[1] - 320) * .76)).astype(np.float32)
    L.pinta(zt, N, miel, .04, filo=None)
    L.tinta(c([(588, 296), (606, 268), (634, 246), (658, 246), (664, 272), (646, 300), (622, 318), (662, 322)], False, picos=(6, )),
            LINEA * .8,
            T,
            punta=(.1, .1))
    for p in ([(240, 238), (268, 218), (306, 210)], [(256, 262), (276, 246), (300, 238)], [(556, 716), (610, 700), (650, 668)]):
        L.tinta(c(p, False), LINEA * .6, T, punta=(.4, .5), opaco=.9)

    # ---- ojos: negros y brillantes, como los de su dibujo
    for x, y, rx, ry, g in ((150, 460, 41, 70, 2), (456, 470, 69, 78, 8)):
        p = elipse(x + D[0], y + D[1], rx, ry, g, n=90)
        z = L.mancha(p)
        X, Y = z.xy
        v = np.clip((Y - y - D[1]) / ry, -1, 1)
        tabla = rampa(['#120b0d', '#1c1316', '#38292a', '#6e5550', '#a98a78'])
        t = np.clip(.02 + .74 * paso(.10, .95, v + .10 * np.sin((X - x) / rx * 5)) - .30 * paso(.45, 1, np.abs(X - x - D[0]) / rx), 0, 1)
        L.pon(z, tabla[(t * 511).astype(int)])
        L.tinta(p, LINEA * .55, '#1a0f10', cerrada=True, vivo=0)
        arriba = p[(p[:, 1] < y + D[1] - ry * .30)]
        arriba = arriba[np.argsort(arriba[:, 0])]
        L.tinta(arriba, LINEA * .95, '#2a140c', punta=(.3, .3))
        L.pon(L.mancha(elipse(x + D[0] + rx * .06, y + D[1] - ry * .30, rx * .33, ry * .30, 8)), '#ffffff')
        L.pon(L.mancha(elipse(x + D[0] - rx * .34, y + D[1] + ry * .42, rx * .15, ry * .12)), '#ffffff', .85)
    for p, w in (([(98, 356), (134, 340), (176, 350)], 9), ([(400, 326), (460, 290), (530, 304)], 11)):
        L.tinta(c(p, False), w, '#7a4216', punta=(.35, .45))

    # ---- nariz, boca y diente
    nariz = c([(202, 562), (222, 546), (262, 543), (294, 560), (282, 586), (250, 602), (220, 588)])
    L.forma(nariz, 'rosa', tinta=LINEA * .72, sombra=None, filo=(6, .08, .10), sube=-.04)
    L.pon(L.mancha(elipse(240 + D[0], 558 + D[1], 14, 5.5, -6)), '#fff4ee', .9)
    diente = c([(220, 644), (246, 640), (298, 656), (292, 684), (264, 698), (234, 690)])
    L.forma(diente, Materia(['#cfc2ac', '#ece4d4', '#fbf8f0', '#ffffff'], tinta='#552a10'), tinta=LINEA * .62, sombra=None, filo=None, sube=.1)
    L.tinta(c([(258, 662), (258, 694)], False), LINEA * .36, '#8a6a50', opaco=.7)
    L.tinta(c([(248, 602), (246, 618), (246, 634)], False), LINEA * .62, T, punta=(.05, .05))
    L.tinta(c([(166, 604), (182, 638), (214, 650), (246, 634)], False), LINEA * .72, T, punta=(.35, .05))
    L.tinta(c([(246, 634), (276, 660), (330, 658), (380, 624), (404, 584)], False), LINEA * .78, T, punta=(.05, .35))
    L.tinta(c([(388, 578), (408, 580), (424, 594)], False), LINEA * .62, T, punta=(.4, .4))
    return L.encuadra()
