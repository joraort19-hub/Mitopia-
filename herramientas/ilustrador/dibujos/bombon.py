"""Bombón en pose de duelo: sentado, con los brazos abiertos para un abrazo; entre sus patas se estiran hilos de chocolate derretido."""
import numpy as np

from lamina import Lamina, curva, elipse
from personaje import cel, coloca, compon, gajo, media_luna, raya, suelta, tono

TINTA = '#2c0f0a'
PELO, PELO2, ORO = '#a8683f', '#8a4f30', '#e9a463'
CHOCO, CHOCO2, BRILLO = '#6f3b22', '#4a2114', '#f0b483'
CREMA, CREMA2, CREMA3 = '#fff6e4', '#fae3c8', '#e6c5a6'
CABEZA = [(380, 300), (640, 90), (960, 90), (1330, 320), (1330, 560), (1262, 640), (1250, 700), (1246, 750), (1215, 766), (1214, 866), (1190, 906), (1148, 958), (1090, 1002), (970, 1050), (790, 1066), (610, 1052), (486, 1006), (428, 954), (384, 860), (370, 600)]
COLA = [(1236, 890), (1330, 780), (1390, 660), (1570, 840), (1550, 960), (1530, 1020), (1480, 1100), (1390, 1110), (1376, 1000), (1330, 940)]


def _chispa_dulce(L, x, y, giro, color, r=(23, 13)):
    cel(L, suelta(elipse(0, 0, *r), (x, y), giro), color, color, TINTA, 7, luz=(3, 5, '#ffffff', 1.5, .75))


def _alegra(L):
    """Boca abierta de gusto, grageas parejas y brillos limpios en los ojos."""
    mancha = lambda p, c, s=4: tono(L, None, curva(np.array(p, float), True, 8), c, s)
    boca = curva(np.array([(622, 914), (650, 930), (680, 906), (712, 934), (762, 930), (742, 984), (696, 1008), (646, 976)], float), True, 8, (0, 2, 4))
    z = cel(L, boca, '#7d2432', '#54131f', TINTA, 11)
    cel(L, elipse(694, 1000, 44, 32), '#ff95a0', '#f0798a', TINTA, 6, dentro=z)
    L.tinta(boca, 11, TINTA, cerrada=True, vivo=0)
    raya(L, [(598, 892), (610, 922), (642, 934), (672, 922), (680, 902)], 14, TINTA, punta=(.15, .1))
    raya(L, [(680, 902), (692, 930), (738, 944), (782, 926), (800, 896)], 14, TINTA, punta=(.1, .15))
    for x, y, e in ((560, 806, 1), (944, 828, 1.15)):
        mancha(elipse(x, y, 26 * e, 26 * e), '#3a1a12', 3)
        L.pon(L.mancha(elipse(x, y, 13 * e, 16 * e, 30)), '#c98a52')
    for x, y, giro, c in ((617, 478, -10, '#ffffff'), (735, 508, 65, '#ff86b8'), (938, 515, 28, '#ff8fc8'), (1022, 508, 45, '#8fdcf2'), (1062, 548, 60, '#ffffff')):
        mancha(elipse(x, y, 34, 32), '#66351f', 5)
        _chispa_dulce(L, x, y, giro, c)


def _brazo(L, hombro, codo, mano, lado):
    """Brazo cortito y abierto, con la pata bañada en chocolate."""
    eje = curva(np.array([hombro, codo, mano], float))
    f = gajo(eje, (216, 206, 214))
    z = cel(L, f, PELO, PELO2, TINTA, 17, cae=(4, 14, 14, .35))
    media_luna(L, z, -10, -22, '#7a4229', 1.8, .9)
    media_luna(L, z, 6, 12, ORO, 1.8, .9)
    d = (eje[-1] - eje[-20]) / np.linalg.norm(eje[-1] - eje[-20])
    n = np.array([-d[1], d[0]])
    if n[1] < 0:
        n = -n
    p = lambda u, v: eje[-1] + d * u + n * v
    guante = curva(np.array([p(-96, -140), p(-70, -60), p(-122, -20), p(-84, 34), p(-132, 74), p(-70, 124), p(40, 160), p(170, 60), p(170, -80), p(60, -150)]), True, 10)
    g = L.mancha(guante)
    L.pon(g, CHOCO, dentro=z)
    tono(L, z, guante + [0, 60], CHOCO2, 10, .55)
    L.tinta(guante, 13, TINTA, cerrada=True, vivo=0, dentro=z)
    for v in (-34, 26):
        raya(L, [p(104, v), p(66, v - 2), p(44, v + 12)], 13, TINTA, punta=(0, .5), dentro=z)
    L.tinta(curva(np.array([p(-10, -70), p(40, -74), p(76, -52)])), 15, BRILLO, punta=(.4, .4), vivo=0)
    L.tinta(f, 17, TINTA, cerrada=True, vivo=.3)
    return p


def _hilo(L, a, b, cae, grueso, gota):
    """Hilo que se estira: grueso donde sale de la pata, delgadito al centro, con una gota por caer."""
    t = np.linspace(0, 1, 90)
    p = np.stack([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + cae * (1 - np.abs(2 * t - 1)**2.4)], 1)
    w = 13 + grueso * np.abs(2 * t - 1)**2.6
    x, y = p[int(90 * gota[0])]
    r = gota[1]
    lagrima = curva(np.array([(x - 8, y - 4), (x - r * .55, y + r * 1.5), (x, y + r * 2.5), (x + r * .55, y + r * 1.5), (x + 8, y - 4)], float), True, 8, (0, 4))
    cel(L, gajo(p, w), CHOCO, CHOCO2, TINTA, 9, mas=(lagrima,))
    L.pon(L.mancha(gajo(p, np.maximum(w - 4, 4)), lagrima), CHOCO)
    L.tinta(p[6:24] - [0, grueso * .05], 6, BRILLO, punta=(.3, .6), vivo=0)
    L.tinta(curva(np.array([(x - r * .18, y + r * 1.2), (x - r * .26, y + r * 1.7), (x - r * .1, y + r * 2)])), 6, BRILLO, punta=(.4, .4), vivo=0)


def bombon(T, px=1600):
    L = Lamina(2050, 2050, px, 2, origen=(-240, 40))
    coloca(L, T.corta(COLA), (1370, 1010), (1200, 1500), 24, 1.12)
    # cuerpo sentado: panza de crema con su capa de chocolate
    cuerpo = curva(np.array([(580, 930), (470, 1110), (380, 1320), (384, 1520), (560, 1660), (800, 1692), (1040, 1660), (1216, 1520), (1220, 1320), (1130, 1110), (1020, 930)], float), True, 10)
    z = cel(L, cuerpo, CREMA, CREMA2, TINTA, 17)
    media_luna(L, z, -30, -50, CREMA3, 3, .8)
    capa = curva(np.array([(400, 900), (380, 1120), (440, 1190), (510, 1130), (580, 1130), (640, 1250), (720, 1262), (764, 1170), (840, 1150), (900, 1210), (950, 1290), (1024, 1270), (1050, 1160), (1110, 1140), (1170, 1190), (1230, 1120), (1200, 900)], float), True, 10)
    m = L.mancha(capa)
    L.sombra(m, 0, 14, 10, .3, dentro=z)
    L.pon(m, CHOCO, dentro=z)
    tono(L, z, curva(np.array([(440, 960), (1160, 960), (1150, 1090), (980, 1150), (800, 1165), (620, 1150), (450, 1090)], float), True, 8), CHOCO2, 16, .75)
    L.tinta(capa, 14, TINTA, cerrada=True, vivo=0, dentro=z)
    for q in ([(610, 1130), (640, 1200), (690, 1226)], [(900, 1130), (936, 1210), (980, 1244)]):
        L.tinta(curva(np.array(q, float)), 17, BRILLO, punta=(.3, .4), vivo=0)
    for x, y, giro, c in ((560, 1096, 20, '#ff8fc8'), (770, 1118, -40, '#ffffff'), (1080, 1100, 50, '#8fdcf2'), (690, 1190, 70, '#ffd76a'), (1000, 1190, -20, '#ff8fc8')):
        _chispa_dulce(L, x, y, giro, c)
    # patas de atrás, con las almohadillas al frente
    for s in (-1, 1):
        e = lambda x, y, rx, ry, g=0: elipse(800 + s * x, y, rx, ry, s * g)
        q = cel(L, e(290, 1560, 150, 172, 14), PELO, PELO2, TINTA, 17, cae=(0, 10, 12, .3))
        media_luna(L, q, -10, -24, '#7a4229', 1.8, .9)
        media_luna(L, q, 7, 11, ORO, 1.8, .9)
        cel(L, e(292, 1600, 66, 58, 14), '#f0937f', '#d9705f', TINTA, 9, luz=(4, 7, '#ffc2ae', 1.5, .8))
        for x, y in ((214, 1512), (278, 1478), (346, 1498)):
            cel(L, e(x, y, 28, 32, 14), '#f0937f', '#d9705f', TINTA, 9, luz=(3, 5, '#ffc2ae', 1.5, .8))
    izq = _brazo(L, (560, 1130), (330, 1140), (110, 980), -1)
    der = _brazo(L, (1040, 1130), (1280, 1130), (1500, 960), 1)
    for u, v, cae, grueso, gota in ((-64, 86, 130, 46, (.30, 22)), (40, 88, 440, 62, (.50, 30)), (-14, 92, 290, 54, (.66, 26))):
        _hilo(L, izq(u, v), der(u, v), cae, grueso, gota)
    coloca(L, compon(T.corta(CABEZA), _alegra), (800, 1000), (800, 1010), -4, 1.0, sombra=(0, 18, 16, .4))
    return L.encuadra(.03)
