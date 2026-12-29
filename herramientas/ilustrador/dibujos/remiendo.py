"""Remiendo en pose de duelo: de pie, acaba de sacar dos cartas de la costura abierta de su pecho y el hilo suelto dibuja una curva en el aire."""
import numpy as np

from lamina import Lamina, caja, curva, elipse
from personaje import bolas, cel, chispa, coloca, gajo, media_luna, raya, suelta, tono

TINTA = '#2a1a26'
CABEZA = [(340, 100), (1520, 100), (1520, 570), (1346, 610), (1336, 760), (1240, 886), (1106, 944), (1000, 966), (900, 974), (790, 970), (700, 950), (586, 896), (478, 770), (474, 630), (560, 480), (340, 490)]
BRAZO = [(1061, 985), (1076, 940), (1100, 926), (1132, 916), (1204, 950), (1254, 1010), (1296, 1082), (1338, 1172), (1347, 1210), (1346, 1252), (1334, 1292), (1312, 1322), (1280, 1340),
         (1240, 1343), (1200, 1333), (1174, 1311), (1158, 1290), (1139, 1259), (1119, 1209), (1105, 1160), (1091, 1110), (1078, 1070), (1070, 1040), (1061, 1002)]


def _puntadas(L, eje, n, largo, giro=0, grueso=9, dentro=None):
    """Puntadas de hilo grueso que cruzan una costura."""
    p = np.asarray(eje, float)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    for i, t in enumerate((np.arange(n) + .5) / n):
        c = np.array([np.interp(t * s[-1], s, p[:, k]) for k in (0, 1)])
        d = np.array([np.interp(min(t + .02, 1) * s[-1], s, p[:, k]) - np.interp(max(t - .02, 0) * s[-1], s, p[:, k]) for k in (0, 1)])
        a = np.degrees(np.arctan2(d[1], d[0])) + 90 + giro + (7 if i % 2 else -7)
        L.tinta(suelta([(-largo / 2, 0), (0, 2), (largo / 2, 0)], c, a), grueso, TINTA, punta=(.15, .25), minimo=.45, vivo=0, dentro=dentro)


def _pata(L, s, claro, oscuro, luz, punta, punta2):
    f = lambda q: np.array(q, float) * [s, 1] + [884, 0]
    z = cel(L, f(curva(np.array([(44, 1380), (232, 1380), (236, 1540), (276, 1604), (286, 1676), (226, 1728), (92, 1728), (40, 1680), (36, 1560)], float), True, 10)), claro, oscuro, TINTA, 17, luz=(5 * s, 9, luz, 1.8, .8))
    media_luna(L, z, -9 * s, -26, oscuro, 2, .9)
    puntera = f(curva(np.array([(130, 1602), (214, 1586), (290, 1624), (300, 1700), (220, 1750), (120, 1750), (96, 1680)], float), True, 10))
    q = L.mancha(puntera)
    L.pon(q, punta, dentro=z)
    media_luna(L, q, -8 * s, -22, punta2, 2, .9, dentro=z)
    L.tinta(puntera, 9, TINTA, cerrada=True, vivo=0, dentro=z)
    _puntadas(L, puntera[4:36], 5, 40, dentro=z)
    L.tinta(f(curva(np.array([(44, 1380), (232, 1380), (236, 1540), (276, 1604), (286, 1676), (226, 1728), (92, 1728), (40, 1680), (36, 1560)], float), True, 10)), 17, TINTA, cerrada=True, vivo=.3)


def _cuerpo(L):
    torso = curva(np.array([(690, 930), (640, 1080), (592, 1240), (610, 1390), (710, 1478), (884, 1504), (1060, 1478), (1164, 1390), (1178, 1240), (1130, 1080), (1080, 930)], float), True, 10)
    z = cel(L, torso, '#ef8f9a', '#de7583', TINTA, 17)
    costura = curva(np.array([(852, 920), (800, 1040), (742, 1180), (734, 1320), (800, 1520)], float))
    azul = L.mancha(np.concatenate([costura, [(520, 1540), (520, 900)]]))
    L.pon(azul, '#a8d2e2', dentro=z)
    media_luna(L, z, -16, -52, '#a24a60', 3, .45)
    media_luna(L, z, 9, 6, '#ffd9d6', 3, .5)
    tono(L, z, elipse(884, 900, 330, 130), '#8c4460', 12, .38)
    L.tinta(costura, 9, TINTA, punta=(0, 0), vivo=0, dentro=z)
    _puntadas(L, costura[14:], 6, 46, dentro=z)
    panza = elipse(900, 1262, 172, 204)
    p = L.mancha(panza)
    L.pon(p, '#ffe4b0', dentro=z)
    media_luna(L, p, -12, -44, '#e0b87c', 2.5, .8)
    media_luna(L, p, 8, 14, '#fff6dc', 2, .9)
    L.tinta(panza, 10, TINTA, cerrada=True, vivo=0)
    _puntadas(L, np.roll(panza, 30, 0), 19, 44)
    L.tinta(torso, 17, TINTA, cerrada=True, vivo=.3)


def _costura_abierta(L):
    """El hueco de donde salieron las cartas: la tela se abre, asoma el algodón y quedan puntadas flojas."""
    f = lambda q: suelta(q, (896, 1236), 14)
    hueco = f(curva(np.array([(0, -138), (40, -66), (54, 10), (34, 88), (0, 140), (-38, 76), (-50, 0), (-36, -76)], float), True, 10, (0, 4)))
    cel(L, hueco, '#7a4a35', '#5a3226', TINTA, 13)
    dentro = f(curva(np.array([(0, -112), (26, -56), (36, 10), (20, 76), (0, 112), (-24, 66), (-34, 0), (-22, -64)], float), True, 10, (0, 4)))
    z = L.mancha(dentro)
    L.pon(z, '#3a1c2a')
    bolas(L, [(*f([(-20, 74)])[0], 24), (*f([(16, 84)])[0], 22), (*f([(-6, 52)])[0], 25), (*f([(24, 48)])[0], 17), (*f([(-26, -52)])[0], 13)], '#fffdf6', '#e9e0d6', TINTA, '#c9bdb8', 5)
    for y, a in ((-96, -12), (-50, 14), (46, -10), (100, 8)):
        for s in (-1, 1):
            b = 48 - abs(y) * .16
            raya(L, f(suelta([(s * (b - 14), 0), (s * (b + 6), 2), (s * (b + 26), 0)], (0, y), a)), 9, TINTA, punta=(.2, .3))


def _carta(L, c, giro, claro, oscuro, orla):
    f = lambda q: suelta(q, c, giro)
    cel(L, f(caja(-112, -156, 224, 312, 30)), orla, orla, TINTA, 14, cae=(5, 12, 10, .3))
    cel(L, f(caja(-90, -134, 180, 268, 20)), claro, oscuro, TINTA, 6)
    return f


def _hilo(L, eje):
    p = curva(np.array(eje, float), False, 24)
    L.sombra(L.linea(p, 14), 4, 12, 9, .25)
    for ancho, color in ((21, TINTA), (12, '#e4476c')):
        L.tinta(p, ancho, color, punta=(0, 0), vivo=0)
    L.tinta(p - [0, 2.5], 3.5, '#ffb3c4', punta=(0, 0), vivo=0)


def remiendo(T, px=1600):
    L = Lamina(2000, 2000, px, 2, origen=(-40, -80))
    _pata(L, -1, '#f6aa6c', '#d97b4c', '#ffd9a6', '#cfa3d6', '#a878b4')
    _pata(L, 1, '#9ccbe2', '#669cbd', '#d6f0f8', '#ffe0a8', '#d9b174')
    # brazo que descansa: tela naranja con su parche
    eje = curva(np.array([(720, 1000), (590, 1090), (500, 1236)], float))
    brazo = gajo(eje, (170, 176, 184))
    z = cel(L, brazo, '#f5a673', '#dd7f58', TINTA, 17, luz=(7, 10, '#ffd6ae', 1.8, .8))
    media_luna(L, z, -14, -18, '#b85c46', 2, .7)
    mano = curva(np.array([(380, 1150), (470, 1172), (540, 1212), (610, 1270), (560, 1380), (380, 1360)], float), True, 8)
    m = L.mancha(mano)
    L.pon(m, '#ffe0a8', dentro=z)
    media_luna(L, z, -12, -20, '#c98e5c', 2, .5)
    L.tinta(mano, 9, TINTA, cerrada=True, vivo=0, dentro=z)
    _puntadas(L, mano[2:26], 5, 38, dentro=z)
    L.tinta(brazo, 17, TINTA, cerrada=True, vivo=.3)
    _cuerpo(L)
    _costura_abierta(L)
    f = _carta(L, (1712, 726), 27, '#3f8a5f', '#245a45', '#f0c255')
    for s in (-1, 1):
        cel(L, f(curva(np.array([(0, 70), (s * 58, 20), (s * 50, -50), (0, -88), (s * 8, -10)], float), True, 8, (0, 3))), '#ffe08a', '#e0a53a', '#5a3a10', 6)
    f = _carta(L, (1568, 672), 2, '#fff3d8', '#f7d9ae', '#f58fa4')
    corazon = f(curva(np.array([(0, 62), (-62, 4), (-60, -48), (-28, -62), (0, -34), (28, -62), (60, -48), (62, 4)], float), True, 10, (0, 4)))
    cel(L, corazon, '#ff6f86', '#d93f60', TINTA, 9, luz=(6, 9, '#ffb8c0', 1.8, .9))
    _puntadas(L, f(curva(np.array([(4, -34), (-8, 0), (6, 40)], float))), 4, 34, grueso=7)
    coloca(L, T.corta(BRAZO).entera(), (1130, 990), (1112, 1010), -98, 1.12, sombra=(4, 12, 12, .3))
    pulgar = suelta(elipse(0, 0, 40, 66, 24), (1510, 838))
    cel(L, pulgar, '#f3a273', '#d9774f', TINTA, 14, cae=(3, 7, 7, .3), luz=(5, 7, '#ffd6ae', 1.5, .8))
    _hilo(L, [(900, 1290), (1010, 1370), (1210, 1350), (1360, 1230), (1370, 1100), (1290, 1076), (1246, 1150), (1310, 1260), (1470, 1270), (1650, 1160), (1732, 1010), (1722, 884)])
    coloca(L, T.corta(CABEZA), (900, 960), (884, 972), 4, 1.0, sombra=(0, 16, 14, .4))
    for x, y, r in ((1830, 470, 46), (1830, 1010, 26), (1240, 1420, 30), (1440, 1400, 18), (1690, 1270, 24)):
        chispa(L, x, y, r)
    for x, y, r in ((1090, 1440, 26), (1160, 1500, 16), (1500, 1150, 18)):
        bolas(L, [(x, y, r)], '#fffdf6', '#e9e0d6', TINTA, '#c9bdb8', 6)
    return L.encuadra(.03)
