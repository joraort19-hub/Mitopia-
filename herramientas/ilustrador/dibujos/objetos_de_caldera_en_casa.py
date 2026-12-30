"""Muebles de Caldera de Engranes: robotito tetera, mini caldera, vagoneta cama, organillo, geoda y máquina de sueños."""
import numpy as np

from adornos import corazon
from invierno import une
from lamina import Lamina, caja, curva, elipse, gira
from mar import burbuja
from mecanica import COBRE, LATON, NEGRO, cano, chispas, cuarzo, engranaje, farol, manometro, nubecita, remaches, valvula
from naturaleza import de_tabla
from objetos_de_caldera_de_mesa import roca
from objetos_del_centro import resorte
from orfebre import Torno, estrella, perla, torneado


def _ojo(L, x, y, r, mira=(0, 0)):
    """Ojo de caricatura: negro, con dos luces."""
    L.pon(L.mancha(elipse(x, y, r, r * 1.22)), NEGRO)
    L.pon(L.mancha(elipse(x - r * .30 + mira[0], y - r * .46 + mira[1], r * .38, r * .46)), '#ffffff')
    L.pon(L.mancha(elipse(x + r * .32 + mira[0], y + r * .52 + mira[1], r * .19, r * .22)), '#ffffff', .9)


def _guante(L, x, y, k=1.0, giro=0, lado=1, mat=COBRE, tinta=5.4):
    """Manita de lata: palma, tres dedos y pulgar, con los dedos hacia arriba."""
    f = lambda q: gira(np.asarray(q, float) * [k * lado, k], giro) + [x, y]
    dedos = [f(gira(caja(a - 17, -96, 34, 84, 16), g, (a, 0))) for a, g in ((-32, -14), (0, 0), (32, 14))]
    pulgar = f(gira(caja(28, -30, 36, 70, 17), 62, (30, 0)))
    L.forma(une(f(elipse(0, 8, 54, 50)), pulgar, *dedos), mat, tinta=tinta, sombra=(3, 11, 10, .34), filo=(6 * k, .26, .16))
    for a in (-16, 16):
        L.tinta(f([(a, -20), (a * 1.25, -44)]), tinta * .7, de_tabla(mat, .04), vivo=0, opaco=.8, punta=(.1, .5))


def robotito(px=1024):
    """Robot de cuerpo de tetera: pico por nariz, patitas de resorte y una bandeja con dos tazas de té."""
    L = Lamina(1660, 1720, px, semilla=301, origen=(-60, -30))
    cx, cy = 620, 820
    for x, y, k, s in ((cx - 24, 150, .9, 2), (cx + 60, 74, .66, 5)):
        nubecita(L, x, y, k, s)
    # asa de tetera, por detrás de la tapa
    asa = curva([(cx - 262, 640), (cx - 330, 420), (cx - 200, 250), (cx, 214), (cx + 200, 250), (cx + 330, 420), (cx + 262, 640)], n=24)
    L.cinta(asa, [42, 44, 46, 46, 46, 44, 42], COBRE, 6.4, (4, 16, 14, .36), filo=(6, .26, .16))
    L.cinta(asa[52:93], [66, 74, 76, 74, 66], 'cuero', 6, (2, 9, 8, .32), filo=(7, .2, .16), tapas=(True, True))
    # patitas de resorte con zapatos de cobre
    for s in (-1, 1):
        x = cx + s * 150
        L.cinta(np.array([(x, 1130), (x + s * 14, 1440)], float), [40, 40], 'plata', 4.6, (3, 10, 9, .3))
        resorte(L, np.array([x, 1130.0]), np.array([x + s * 14, 1450.0]), 58, 5, 'plata', 4.6, 24)
        q = curva([(x + s * 14 - 92, 1590), (x + s * 14 - 96, 1520), (x + s * 14 - 46, 1452), (x + s * 14 + 46, 1452), (x + s * 14 + 96, 1520), (x + s * 14 + 92, 1590)], True, 10, picos=(0, 5))
        z = L.forma(q, COBRE, tinta=6.6, sombra=(4, 18, 15, .4), filo=(9, .26, .16))
        L.tinta(np.array([(x + s * 14 - 92, 1558), (x + s * 14 + 92, 1558)]), 6, de_tabla(COBRE, .06), dentro=z, vivo=0, opaco=.7, punta=None)
        remaches(L, [(x + s * 14 + a, 1575) for a in (-60, 0, 60)], 8)
    # brazo de atrás (saluda)
    L.cinta(curva([(cx - 300, 850), (cx - 440, 880), (cx - 520, 780)]), [64, 60, 56], COBRE, 6, (4, 16, 14, .36), filo=(8, .26, .16))
    L.cinta(np.array([(cx - 512, 804), (cx - 528, 744)], float), [82, 82], LATON, 5.4, (2, 8, 7, .32), filo=(6, .26, .16))
    _guante(L, cx - 544, 690, 1.12, -14, 1)
    # cuerpo
    R = 352
    t = np.linspace(-68, 74, 60)
    T = Torno(cx, [(R * np.cos(np.radians(a)), cy + R * .98 * np.sin(np.radians(a))) for a in t], .20)
    z = torneado(L, T, 'mar-celeste', 8.4, (8, 28, 24, .4))
    L.pon(L.mancha(gira(elipse(cx - 210, 620, 100, 34), -46, (cx - 210, 620))), '#ffffff', .85, z)
    L.pon(L.mancha(elipse(cx - 296, 742, 15, 22)), '#ffffff', .8, z)
    zb = L.cinta(T.aro(T.en(1064), -92, 92), [76, 76], COBRE, 6, (0, -5, 7, .28), filo=(7, .26, .16), dentro=z, tapas=(False, False))
    remaches(L, [T.punto(T.en(1064), g) for g in np.linspace(-72, 72, 9)], 13, dentro=zb)
    for s in (-1, 1):                                                                                          # chapas del asa
        L.forma(gira(caja(cx + s * 262 - 40, 590, 80, 104, 24), s * 34, (cx + s * 262, 640)), COBRE, tinta=5.8, sombra=(2, 10, 9, .34), filo=(7, .26, .16))
        perla(L, cx + s * 258, 640, 19, LATON, 4.4)
    # tapa
    B = Torno(cx, [(156, 476), (170, 488), (170, 512), (152, 524)], .22)
    torneado(L, B, COBRE, 6.2, (2, 12, 10, .36))
    D = Torno(cx, curva([(8, 392), (70, 404), (122, 436), (140, 484)], n=14), .22)
    zt = torneado(L, D, 'mar-celeste', 6.4, (2, 10, 9, .3))
    L.pon(L.mancha(gira(elipse(cx - 66, 434, 34, 12), -30, (cx - 66, 434))), '#ffffff', .85, zt)
    perla(L, cx, 372, 38, COBRE, 6, (2, 9, 8, .34))
    # carita con el pico por nariz
    for s in (-1, 1):
        L.forma(elipse(cx + s * 138, 742, 70, 78), 'crema', vol=(0, -.05, 1), tinta=5, sombra=(1, 6, 5, .28))
        L.forma(elipse(cx + s * 138, 742, 78, 86), COBRE, menos=[elipse(cx + s * 138, 742, 62, 70)], tinta=5, sombra=(1, 5, 4, .26), filo=(5, .26, .16))
        _ojo(L, cx + s * 134, 746, 40)
        L.brillo(elipse(cx + s * 236, 850, 46, 28), 12, '#ff8ab4', .85)
        L.tinta(curva([(cx + s * 86, 636), (cx + s * 136, 614), (cx + s * 190, 634)]), 12, '#123e66', vivo=0, punta=(.2, .2))
    L.tinta(curva([(cx - 78, 976), (cx - 36, 1008), (cx, 1014), (cx + 36, 1008), (cx + 78, 976)]), 12, NEGRO, vivo=0, punta=(.16, .16))
    L.forma(elipse(cx, 842, 74, 68), COBRE, tinta=5.6, sombra=(2, 10, 9, .34), filo=(7, .26, .16))
    pico = curva([(cx, 842), (cx - 38, 892), (cx - 112, 896), (cx - 168, 836)], n=22)
    z = L.cinta(pico, [112, 98, 78, 60], 'mar-celeste', 6.6, (4, 18, 15, .4), filo=(8, .2, .16))
    L.tinta(pico[10:52] + [4, -26], 11, '#ffffff', dentro=z, vivo=0, opaco=.8, punta=(.2, .4))
    L.forma(gira(elipse(cx - 172, 832, 45, 23), -34, (cx - 172, 832)), COBRE, tinta=5.4, sombra=(1, 7, 6, .32), filo=(6, .26, .16))
    L.forma(gira(elipse(cx - 174, 829, 28, 12), -34, (cx - 174, 829)), 'noche', vol=(0, 0, 1), tinta=3, sombra=None)
    # bandeja con dos tazas
    bx, by = cx + 560, 830
    L.cinta(curva([(cx + 296, 880), (cx + 400, 1040), (bx - 20, 990)]), [66, 62, 56], COBRE, 6, (4, 16, 14, .36), filo=(8, .26, .16))
    L.cinta(np.array([(bx - 66, 1010), (bx - 12, 978)], float), [82, 82], LATON, 5.4, (2, 8, 7, .32), filo=(6, .26, .16))
    _guante(L, bx + 10, 934, 1.12, 0, -1)
    P = Torno(bx, [(296, by - 8), (308, by + 4), (292, by + 26), (120, by + 48)], .17)
    torneado(L, P, 'plata', 6.6, (4, 18, 15, .4))
    L.forma(elipse(bx, by - 6, 272, 45), 'plata', vol=(-.12, -.3, .95), tinta=4.4, sombra=None, sube=.12)
    for x, m, k, s in ((bx - 126, 'corazon', .9, 3), (bx + 126, 'mar-celeste', .9, 7)):
        L.forma(elipse(x, by - 6, 104, 20), 'crema', vol=(0, -.2, .97), tinta=4.6, sombra=(1, 6, 6, .34), filo=(4, .16, .14))
        L.forma(elipse(x + 82, by - 78, 40, 42), 'crema', menos=[elipse(x + 82, by - 78, 20, 23)], tinta=4.8, sombra=(1, 6, 5, .28))
        C = Torno(x, curva([(82, by - 138), (82, by - 96), (66, by - 44), (42, by - 16)], n=12), .20)
        z = torneado(L, C, 'crema', 5.8, (2, 11, 9, .34))
        L.cinta(C.aro(C.en(by - 96), -90, 90), [15, 15], m, 0, None, dentro=z, tapas=(False, False))
        L.pon(L.mancha(corazon(x, by - 58, 17)), de_tabla(m, .42), 1, z)
        zt = L.forma(elipse(x, by - 138, 72, 13), 'nuez', vol=(0, 0, 1), tinta=4, sombra=None, sube=.12)
        L.pon(L.mancha(elipse(x - 20, by - 140, 24, 4)), '#ffe0b0', .8, zt)
        nubecita(L, x + 4, by - 226, k * .62, s)
    chispas(L, ((cx - 420, 520, 32), (cx + 410, 460, 34), (bx + 260, 660, 26)), '#ffffff')
    return L.encuadra()


def mini_caldera(px=1024):
    """Caldera panzona de cobre remachado con manómetro, válvulas, chimenea con silbato y patas de garra."""
    L = Lamina(1500, 1760, px, semilla=302, origen=(-40, -30))
    cx = 700
    for x, y, k, s in ((cx + 86, 170, 1.0, 4), (cx + 210, 96, .76, 9), (cx - 10, 84, .6, 2)):
        nubecita(L, x, y, k, s)
    # patas de garra: la de atrás y las dos de los lados
    def pata(x, s, k=1.0, mat='chocolate'):
        f = lambda q: np.asarray(q, float) * [s * k, k] + [x, 1330]
        L.forma(f(curva([(-60, -30), (70, -60), (120, 60), (96, 170), (140, 250), (112, 300), (40, 300), (34, 200), (10, 90)], True, 10)), mat, tinta=6.6, sombra=(4, 18, 15, .4), filo=(9, .2, .16))
        for a in (28, 72, 114):
            L.forma(f(curva([(a - 22, 262), (a + 6, 246), (a + 28, 268), (a + 26, 316), (a - 10, 318)], True, 8)), LATON, tinta=4.8, sombra=(1, 6, 5, .32), filo=(4, .26, .16))
    pata(cx - 60, 1, .84)
    # caños que salen de los costados y bajan de vuelta
    for s in (-1, 1):
        cano(L, curva([(cx + s * 330, 720), (cx + s * 500, 700), (cx + s * 540, 840), (cx + s * 520, 1010), (cx + s * 340, 1060)]), 60, COBRE, (.22, .82), tinta=6)
    # chimenea
    C = Torno(cx, [(96, 330), (88, 560)], .22)
    torneado(L, C, COBRE, 6.8, (4, 16, 14, .36))
    L.tinta(np.array([(cx - 50, 360), (cx - 48, 530)]), 13, '#ffffff', vivo=0, opaco=.6, punta=(.2, .2))
    torneado(L, Torno(cx, [(118, 296), (128, 310), (128, 336), (108, 352)], .22), LATON, 6, (1, 9, 8, .34))
    L.forma(elipse(cx, 296, 92, 21), 'noche', vol=(0, 0, 1), tinta=4, sombra=None)
    # silbato en un codo de la chimenea
    cano(L, curva([(cx - 60, 480), (cx - 170, 480), (cx - 190, 420)]), 40, LATON, (), tinta=5)
    torneado(L, Torno(cx - 190, [(42, 250), (42, 330), (34, 342), (34, 356), (46, 368), (46, 420), (24, 440)], .24), LATON, 5.8, (3, 12, 10, .34))
    L.forma(caja(cx - 222, 338, 64, 24, 5), 'noche', vol=(0, 0, 1), tinta=3.4, sombra=None)
    torneado(L, Torno(cx - 190, curva([(6, 214), (30, 222), (42, 250)], n=10), .24), LATON, 5, (1, 5, 4, .28))
    perla(L, cx - 190, 208, 13, COBRE, 4)
    for g in (-158, -186, -212):                                                                                # el silbido
        v = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        q = np.array([[cx - 236, 330] + v * r + np.array([-v[1], v[0]]) * 9 * np.sin(r / 12) for r in np.linspace(26, 118, 30)])
        L.tinta(q, 8, '#8fb4e8', vivo=0, opaco=.95, punta=(.2, .5))
    # panza
    t = np.linspace(-64, 80, 64)
    T = Torno(cx, [(400 * np.cos(np.radians(a))**.86, 930 + 420 * np.sin(np.radians(a))) for a in t], .18)
    z = torneado(L, T, COBRE, 8.8, (9, 30, 26, .42))
    for y in (690, 1180):
        zb = L.cinta(T.aro(T.en(y), -92, 92), [58, 58], LATON, 5.8, (0, 8, 7, .34), filo=(6, .26, .16), dentro=z, tapas=(False, False))
        remaches(L, [T.punto(T.en(y), g) for g in np.linspace(-78, 78, 13)], 13, COBRE, dentro=zb)
    for g in (-58, 58):                                                                                         # costura vertical
        q = np.array([T.punto(v, g) for v in np.linspace(T.en(724), T.en(1150), 40)])
        L.tinta(q, 5, de_tabla(COBRE, .05), dentro=z, vivo=0, opaco=.75, punta=None)
        remaches(L, q[3::6] + [np.sign(g) * 18, 0], 9, COBRE, dentro=z)
    L.pon(L.mancha(gira(elipse(cx - 268, 800, 78, 24), -62, (cx - 268, 800))), '#fff6e6', .8, z)
    N = Torno(cx, [(190, 556), (206, 566), (206, 592), (184, 606)], .20)
    torneado(L, N, LATON, 6.4, (2, 14, 12, .38))
    remaches(L, [N.punto(.5, g) for g in np.linspace(-70, 70, 7)], 11, COBRE)
    # puertita del fogón
    y = 1000
    L.brillo(elipse(cx, y, 210, 190), 34, '#ffb36b', .5)
    L.forma(elipse(cx, y, 172, 166), 'chocolate', tinta=7, sombra=(4, 16, 14, .4), filo=(11, .2, .16))
    L.forma(elipse(cx, y, 128, 122), LATON, tinta=5.4, sombra=None, filo=(6, .26, .16))
    zf = L.forma(elipse(cx, y, 106, 101), 'cristal-magma', vol=(0, 0, 1), tinta=5, sombra=None)
    for a, h, w in ((-56, 104, 42), (52, 116, 44), (0, 160, 58)):
        L.forma(curva([(cx + a - w, y + 104), (cx + a - w * .8, y + 60 - h * .3), (cx + a - 4, y + 90 - h), (cx + a + w * .8, y + 60 - h * .3), (cx + a + w, y + 104)], True, 10, picos=(2, )), 'sol', tinta=0, sombra=None, dentro=zf, sube=.05)
    L.brillo(elipse(cx, y + 64, 54, 34), 14, '#ffffff', .8)
    for a in (-38, 0, 38):
        L.cinta(np.array([(cx + a, y - 118), (cx + a, y + 118)], float), [15, 15], 'chocolate', 3.8, (1, 5, 4, .3))
    for a in (-62, 62):
        L.forma(caja(cx - 206, y + a - 24, 66, 48, 14), LATON, tinta=4.8, sombra=(1, 7, 6, .32), filo=(4, .26, .16))
    L.cinta(np.array([(cx + 142, y), (cx + 216, y - 6)], float), [32, 26], LATON, 5, (2, 9, 8, .34), filo=(4, .26, .16))
    perla(L, cx + 222, y - 6, 24, 'corazon', 4.6)
    # manómetro sobre su cuello y válvulas
    L.cinta(np.array([(cx, 790), (cx, 690)], float), [44, 44], LATON, 5, (2, 9, 8, .32))
    manometro(L, cx, 714, 106, -36, LATON, 6.4)
    for s in (-1, 1):
        x = cx + s * 536
        L.cinta(np.array([(x, 850), (x + s * 40, 850)], float), [40, 34], LATON, 4.8, (2, 8, 7, .32))
        valvula(L, x + s * 26, 850, 78, 'corazon', 18, 5, 5.6)
    for s in (-1, 1):
        pata(cx + s * 226, s)
    # llavecita del frente con su gota
    x, y = cx + 250, 1210
    cano(L, curva([(x - 30, y - 10), (x + 46, y + 4), (x + 52, y + 74)]), 34, LATON, (0, ), tinta=4.8)
    perla(L, x + 18, y - 34, 18, 'corazon', 4.2)
    L.forma(curva([(x + 52, y + 88), (x + 70, y + 122), (x + 52, y + 140), (x + 34, y + 122)], True, 9, picos=(0, )), 'mar-celeste', tinta=3.8, sombra=None)
    chispas(L, ((cx - 470, 560, 30), (cx + 430, 560, 34)))
    return L.encuadra()


def _rueda(L, x, y, r, mat=COBRE, radios=6, giro=10, tinta=6.4, aplasta=1.0):
    """Rueda de carro: llanta, rayos y maza."""
    f = lambda q: gira(np.asarray(q, float), giro) * [aplasta, 1] + [x, y]
    for i in range(radios):
        g = np.radians(i * 360 / radios)
        L.cinta(f([(0, 0), (r * .84 * np.cos(g), r * .84 * np.sin(g))]), [r * .19, r * .15], mat, tinta * .8, (2, 8, 7, .3), filo=(4, .26, .16))
    L.forma(f(elipse(0, 0, r, r)), mat, menos=[f(elipse(0, 0, r * .78, r * .78))], tinta=tinta, sombra=(4, 16, 14, .38), filo=(r * .06, .26, .16))
    L.forma(f(elipse(0, 0, r * .30, r * .30)), LATON, tinta=tinta * .8, sombra=(1, 7, 6, .32), filo=(5, .26, .16))
    perla(L, x, y, r * .13, COBRE, tinta * .7)


def _cojin(L, x, y, w, h, giro=0, mat='corazon', tinta=6.0, boton=LATON):
    """Cojín relleno con sus arrugas en las esquinas y botón."""
    f = lambda q: gira(np.asarray(q, float) * [w / 2, h / 2], giro) + [x, y]
    z = L.forma(f(curva([(-1, -.94), (0, -.78), (1, -.94), (.88, 0), (1, .94), (0, .80), (-1, .94), (-.88, 0)], True, 12, picos=(0, 2, 4, 6))), mat, tinta=tinta, sombra=(4, 16, 14, .36), filo=(9, .18, .14))
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        for d in (-.16, .16):
            L.tinta(f(curva([(a * .88, b * .82), (a * .66 + d * .6, b * .58 - d * .6), (a * .48 + d, b * .40 - d)])), tinta * .66, de_tabla(mat, .08), dentro=z, vivo=0, opaco=.6, punta=(.1, .7))
    L.brillo(f(elipse(-.34, -.42, .30, .22)), 10, '#ffffff', .5)
    if boton:
        perla(L, x, y, 19, boton, tinta * .74)
    return z


def vagoneta(px=1024):
    """Vagoneta de mina con ruedas, llena de cojines y con su manta, y un farolito en la esquina."""
    L = Lamina(1760, 1620, px, semilla=303, origen=(-30, -30))
    cx = 780
    # poste y farol de la esquina, por detrás de la caja
    px_, py = cx + 560, 230
    L.cinta(curva([(px_, 900), (px_, 330), (px_ + 10, 250), (px_ + 70, 210), (px_ + 150, 226)]), [40, 36, 34, 32, 28], 'hierro-lila', 6, (4, 16, 14, .36), filo=(5, .24, .16))
    farol(L, px_ + 150, py + 4, 1.12, COBRE, 'foco', 5.8)
    # ruedas del otro lado
    for s in (-1, 1):
        L.pon(L.mancha(elipse(cx + s * 330 + 30, 1330, 130, 136)), '#3a2c50', .9)
    # fondo de la caja: la pared de atrás se ve por dentro
    L.forma(curva([(cx - 600, 640), (cx - 560, 530), (cx + 560, 530), (cx + 600, 640), (cx + 560, 900), (cx - 560, 900)], True, 8, picos=(0, 1, 2, 3, 4, 5)), 'hierro-lila', vol=(0, .3, .8), tinta=7, sombra=None, sube=-.34)
    L.cinta(np.array([(cx - 566, 532), (cx + 566, 532)], float), [44, 44], 'hierro-lila', 6.4, (2, 10, 9, .3), filo=(6, .24, .16), tapas=(True, True))
    # cojines
    for a in ((-380, 540, 330, 270, -16, 'fieltro-rosa'), (0, 480, 360, 290, 5, 'mar-lila'), (370, 540, 330, 270, 17, 'fieltro-rosa'), (-200, 610, 330, 250, 8, 'pluma-rosa'), (200, 610, 340, 250, -9, 'corazon')):
        x, y, w, h, g, m = a
        _cojin(L, cx + x, y, w, h, g, m if m != 'fieltro-rosa' else 'felpa-papel')
    # caja al frente
    f0 = [(cx - 640, 690), (cx + 640, 690), (cx + 500, 1210), (cx + 440, 1250), (cx - 440, 1250), (cx - 500, 1210)]
    z = L.forma(curva(f0, True, 10, picos=(0, 1, 2, 3, 4, 5)), 'hierro-lila', vol='placa', tinta=8.4, sombra=(8, 28, 24, .42), filo=(12, .24, .16), bisel=34)
    for a, b in ((-.66, -.70), (-.33, -.345), (0, 0), (.33, .345), (.66, .70)):                                  # tablas de lámina
        L.tinta(np.array([(cx + a * 640, 740), (cx + b * 480, 1246)]), 6, de_tabla('hierro-lila', .08), dentro=z, vivo=0, opaco=.6, punta=None)
        L.tinta(np.array([(cx + a * 640 + 7, 740), (cx + b * 480 + 7, 1246)]), 4, de_tabla('hierro-lila', .92), dentro=z, vivo=0, opaco=.6, punta=None)
    for s in (-1, 1):                                                                                            # esquineros
        q = np.array([(cx + s * 640, 700), (cx + s * 556, 700), (cx + s * 424, 1246), (cx + s * 500, 1230)], float)
        L.forma(curva(q, True, 6, picos=(0, 1, 2, 3)), 'hierro-lila', vol='placa', tinta=5.8, sombra=(0, 8, 7, .3), filo=(6, .24, .16), sube=.12, dentro=z, bisel=12)
        remaches(L, [q[0] * (1 - t) + q[2] * t + [-s * 22 * (1 - t) * 0 - s * 34 + s * 34 * t, 0] for t in (.12, .36, .60, .84)], 14)
    L.cinta(np.array([(cx - 510, 1180), (cx + 510, 1180)], float), [54, 54], COBRE, 6, (1, 9, 8, .34), filo=(7, .26, .16), tapas=(True, True))
    remaches(L, [(cx + a, 1180) for a in range(-450, 451, 150)], 13)
    # chapa con huellita
    L.forma(elipse(cx - 300, 960, 108, 104), COBRE, tinta=6, sombra=(2, 11, 9, .36), filo=(8, .26, .16))
    for a, b, w, h in ((0, 26, 40, 33), (-50, -18, 17, 21), (-18, -46, 17, 22), (20, -46, 17, 22), (52, -18, 17, 21)):
        L.forma(elipse(cx - 300 + a, 960 + b, w, h), LATON, tinta=4, sombra=(1, 4, 3, .3), filo=(4, .26, .16))
    # borde del frente
    L.cinta(np.array([(cx - 660, 690), (cx + 660, 690)], float), [66, 66], 'hierro-lila', 7.4, (2, 14, 12, .38), filo=(8, .24, .16), tapas=(True, True), sube=.10)
    # manta que cuelga por encima del borde
    m = curva([(cx + 40, 600), (cx + 200, 570), (cx + 420, 590), (cx + 452, 650), (cx + 456, 840), (cx + 476, 1010), (cx + 380, 1046), (cx + 270, 1020), (cx + 160, 1050), (cx + 44, 1020), (cx + 26, 820), (cx + 16, 660)], True, 12, picos=(5, 9))
    for x, y in zip(np.linspace(cx + 60, cx + 462, 15), 1028 + 14 * np.cos(np.linspace(0, 13, 15))):
        L.cinta(np.array([(x, y - 16), (x + 2, y + 44)], float), [15, 11], 'sol', 3.8, (1, 5, 4, .28), redondas=True)
    z = L.forma(m, 'sol', tinta=7, sombra=(5, 20, 17, .4), filo=(11, .20, .12))
    for a in (110, 214, 318, 410):
        L.tinta(curva([(cx + a, 606), (cx + a + 8, 720), (cx + a - 4, 860), (cx + a + 12, 1036)]), 9, de_tabla('sol', .14), dentro=z, vivo=0, opaco=.42, punta=(.2, .3))
    L.tinta(np.array([(cx + 20, 676), (cx + 456, 676)]), 14, de_tabla('sol', .2), dentro=z, vivo=0, opaco=.35, punta=(.1, .1))
    L.brillo(caja(cx + 40, 640, 400, 26, 12), 8, '#ffffff', .5)
    for x, y, g in ((130, 790, -12), (300, 740, 10), (390, 900, -8), (200, 930, 14), (90, 960, 0), (300, 985, -10)):
        estrella(L, cx + x, y, 38, 'merengue', 3.6, giro=g, sombra=None)
    # ejes y ruedas de este lado
    for s in (-1, 1):
        L.forma(caja(cx + s * 300 - 74, 1226, 148, 92, 22), 'hierro-lila', tinta=6.4, sombra=(2, 12, 10, .36), filo=(8, .24, .16), sube=-.08)
        _rueda(L, cx + s * 300, 1360, 172, COBRE, 6, 14 * s, 7.4)
        lado = cx + s * 300 + s * 190                                                                             # cuña para que no ruede
        L.forma(curva([(lado - s * 112, 1532), (lado + s * 40, 1446), (lado + s * 62, 1532)], True, 5, picos=(0, 1, 2)), 'madera-clara', vol='placa', tinta=5.8, sombra=(3, 12, 10, .36), filo=(7, .2, .16), bisel=16)
    # enganche
    L.cinta(np.array([(cx - 500, 1210), (cx - 640, 1210)], float), [48, 40], 'hierro-lila', 6, (3, 13, 11, .36), filo=(6, .24, .16))
    L.forma(elipse(cx - 676, 1212, 58, 48), 'hierro-lila', menos=[elipse(cx - 676, 1212, 31, 23)], tinta=6, sombra=(2, 10, 9, .34), filo=(7, .24, .16))
    chispas(L, ((cx - 520, 330, 34), (cx + 260, 300, 28), (px_ + 260, 330, 26)))
    return L.encuadra()


def _nota(L, x, y, k=1.0, doble=False, giro=0, tinta=4.4):
    """Nota musical de vapor, de una pieza."""
    f = lambda q: gira(np.asarray(q, float) * k, giro) + [x, y]
    piezas = [f(gira(elipse(0, 0, 36, 27), -22, (0, 0))), f(caja(20, -146, 17, 146, 6))]
    if doble:
        piezas += [f(gira(elipse(104, -14, 36, 27), -22, (104, -14))), f(caja(124, -160, 17, 146, 6)), f([(20, -146), (141, -164), (141, -118), (20, -100)])]
    else:
        piezas += [f(curva([(30, -146), (54, -110), (92, -92), (84, -34), (72, -66), (34, -90)], True, 8, picos=(0, 3)))]
    L.forma(une(*piezas), 'nieve-blanda', tinta=tinta, sombra=None, filo=(5 * k, .1, .1), color_tinta='#8fa8dc')


def organillo(px=1024):
    """Organillo con siete tubos de cobre, teclas de colores, manivela y ruedas."""
    L = Lamina(1720, 1800, px, semilla=304, origen=(-30, -40))
    cx = 740
    # notas y vapor
    altos = (470, 340, 240, 180, 240, 340, 470)
    xs = cx + np.arange(-3, 4) * 146
    for i, k, s in ((0, .7, 1), (2, .8, 4), (4, .7, 7), (6, .74, 9)):
        nubecita(L, xs[i] + 10, altos[i] - 92, k, s)
    for x, y, k, d, g in ((xs[1] - 24, 210, .9, False, -8), (xs[3] - 40, 92, .84, True, 6), (xs[5] + 6, 212, .9, False, 10)):
        _nota(L, x, y, k, d, g)
    # rueda del otro lado y patas
    # tubos de atrás hacia el frente
    for x, y in zip(xs, altos):
        T = Torno(x, [(58, y), (58, 960)], .24)
        z = torneado(L, T, COBRE, 6.4, (5, 16, 14, .38))
        L.tinta(np.array([(x - 30, y + 40), (x - 30, 900)]), 13, '#fff2de', dentro=z, vivo=0, opaco=.7, punta=(.1, .1))
        torneado(L, Torno(x, [(64, y - 8), (68, y), (68, y + 26), (60, y + 38)], .24), LATON, 5, (1, 8, 7, .32))
        L.forma(elipse(x, y - 8, 50, 12), 'noche', vol=(0, 0, 1), tinta=3.4, sombra=None)
        # boca del tubo
        b = 720
        L.forma(curva([(x - 34, b), (x, b - 54), (x + 34, b), (x + 30, b + 26), (x - 30, b + 26)], True, 9, picos=(0, 2, 3, 4)), LATON, tinta=4.4, sombra=(0, 4, 4, .28), filo=(4, .26, .16))
        L.forma(caja(x - 27, b + 2, 54, 18, 5), 'noche', vol=(0, 0, 1), tinta=2.6, sombra=None)
    L.cinta(np.array([(cx - 520, 600), (cx + 520, 600)], float), [50, 50], 'nogal', 6, (2, 12, 10, .36), filo=(6, .2, .16), tapas=(True, True))
    remaches(L, [(x + 73, 600) for x in xs[:-1]] + [(xs[0] - 66, 600), (xs[-1] + 66, 600)], 13)
    # mueble
    x0, x1 = cx - 580, cx + 580
    L.forma(caja(x0, 860, 1160, 560, 34), 'nogal', vol='placa', tinta=8.4, sombra=(8, 28, 24, .42), filo=(12, .2, .16), bisel=30)
    for s in (0, 1):
        x = (x0 - 24, x1 - 66)[s]
        L.forma(caja(x, 850, 90, 590, 26), 'nuez', vol='placa', tinta=6.4, sombra=(4, 14, 12, .36), filo=(8, .2, .16), bisel=20)
        for y in (900, 1390):
            perla(L, x + 45, y, 19, LATON, 4.4)
    # tablero de las teclas
    L.forma(caja(x0 - 10, 836, 1180, 60, 22), 'nuez', tinta=6.6, sombra=(2, 14, 12, .38), filo=(8, .2, .16))
    q = np.array([(x0 + 100, 910), (x1 - 100, 910), (x1 - 60, 1080), (x0 + 60, 1080)], float)
    L.forma(q, 'nuez', vol='placa', tinta=6.4, sombra=(3, 18, 15, .42), filo=(6, .2, .16), bisel=10, sube=-.1)
    n = 10
    for i in range(n):
        a0, a1 = [x0 + 116 + (1160 - 232) * t / n for t in (i, i + 1)]
        b0, b1 = [x0 + 78 + (1160 - 156) * t / n for t in (i, i + 1)]
        m = ('pluma-rosa', 'mar-celeste')[i % 2]
        z = L.forma(curva([(a0 + 4, 922), (a1 - 4, 922), (b1 - 5, 1058), (b0 + 5, 1058)], True, 5, picos=(0, 1, 2, 3)), m, vol='placa', tinta=4.6, sombra=(1, 6, 5, .32), filo=(6, .16, .12), bisel=14)
        L.forma(np.array([(b0 + 5, 1056), (b1 - 5, 1056), (b1 - 7, 1086), (b0 + 7, 1086)]), m, vol=(0, .5, .7), tinta=4, sombra=None, sube=-.14)
    # panel con escudo de engrane y volutas
    zp = L.forma(caja(x0 + 104, 1140, 952, 230, 30), 'madera-clara', vol='placa', tinta=6, sombra=None, filo=(8, .2, .16), bisel=14)
    for y, s in ((1180, 1), (1240, 3), (1310, 6)):
        r = np.random.default_rng(s)
        L.tinta(curva([(x0 + 120 + i * 156, y + r.uniform(-9, 9)) for i in range(7)]), 4, de_tabla('madera-clara', .28), dentro=zp, vivo=0, opaco=.6, punta=(.1, .1))
    for s in (-1, 1):
        e = lambda q: np.asarray(q, float) * [s, 1] + [cx, 1255]
        L.cinta(e(curva([(150, 0), (230, -60), (330, -50), (366, 10), (322, 50), (280, 18), (308, -8)])), [10, 20, 22, 18, 14, 10, 6], LATON, 4, (1, 6, 5, .32), redondas=True)
        L.cinta(e(curva([(170, 20), (240, 70), (300, 78)])), [8, 16, 6], LATON, 3.8, (1, 6, 5, .32), redondas=True)
        perla(L, *e([(404, -58)])[0], 13, LATON, 3.8)
        perla(L, *e([(404, 62)])[0], 13, LATON, 3.8)
    engranaje(L, cx, 1255, 118, 12, LATON, 8, tinta=6, radios=0, sombra=(3, 12, 10, .38))
    L.forma(elipse(cx, 1255, 74, 74), 'esmalte-morado', tinta=5, sombra=None, filo=(6, .22, .16))
    L.forma(une(elipse(cx - 16, 1282, 22, 17), caja(cx - 4, 1208, 11, 76, 4), curva([(cx + 2, 1208), (cx + 20, 1230), (cx + 40, 1240), (cx + 34, 1268), (cx + 26, 1250), (cx + 4, 1240)], True, 7, picos=(0, 3)), fino=6), 'merengue', tinta=3.6, sombra=None)
    # manivela al costado
    hx, hy = x1 + 30, 1210
    L.cinta(np.array([(x1 - 4, hy), (hx + 60, hy)], float), [54, 48], LATON, 5.8, (3, 13, 11, .36), filo=(6, .26, .16))
    L.cinta(np.array([(hx + 62, hy + 10), (hx + 62, hy - 178)], float), [52, 44], 'plata', 5.8, (3, 13, 11, .36), filo=(6, .26, .16))
    L.cinta(np.array([(hx + 50, hy - 176), (hx + 196, hy - 176)], float), [74, 74], 'corazon', 6.2, (3, 14, 12, .36), filo=(9, .24, .14))
    perla(L, hx + 62, hy, 29, COBRE, 5)
    # zócalo y ruedas
    L.forma(caja(x0 - 40, 1410, 1240, 66, 22), 'nuez', tinta=7, sombra=(3, 16, 14, .4), filo=(8, .2, .16))
    for s in (-1, 1):
        _rueda(L, cx + s * 380, 1550, 176, LATON, 8, 6 * s, 7.2)
    chispas(L, ((x0 - 50, 640, 32), (x1 + 80, 700, 36), (x0 - 20, 1000, 24)))
    return L.encuadra()


def _media_geoda(L, cx, cy, rx, ry, giro, semilla, lado=1):
    """Media geoda abierta: cáscara de roca, vetas de ágata y cristales que apuntan al centro."""
    r = np.random.default_rng(semilla)
    f = lambda q: gira(np.asarray(q, float), giro) + [cx, cy]
    g = np.arange(0, 360, 24)
    onda = 1 + r.uniform(-.045, .06, len(g))
    def contorno(k, dx=0, liso=1.0):
        o = 1 + (onda - 1) * liso
        return curva(np.stack([rx * k * o * np.cos(np.radians(g)) + dx, ry * k * o * np.sin(np.radians(g))], 1), True, 9)
    # la cáscara, con su espesor por detrás
    atras = une(f(contorno(1.0)), f(contorno(.96, lado * rx * .30)))
    z = L.forma(atras, 'roca-noche', tinta=8, sombra=(8, 28, 24, .42), filo=(12, .2, .16))
    for _ in range(46):
        p = f([(lado * r.uniform(.5, 1.25) * rx, r.uniform(-.8, .8) * ry)])[0]
        L.pon(L.mancha(elipse(*p, r.uniform(7, 16), r.uniform(5, 11), r.uniform(0, 90))), (de_tabla('roca-noche', .1), de_tabla('roca-noche', .85))[int(r.integers(2))], .5, z)
    for a in (-46, -14, 20, 50):
        u = np.radians(a)
        p = np.array([(lado * rx * (k + .02 * np.sin(k * 40 + a)) * np.cos(u), ry * k * np.sin(u)) for k in np.linspace(1.03, 1.24, 14)])
        L.tinta(f(p), 6, de_tabla('roca-noche', .03), dentro=z, vivo=0, opaco=.7, punta=(.1, .6))
    # corte: roca, ágata lila, crema y rosa
    L.forma(f(contorno(1.0)), 'roca-noche', vol='placa', tinta=7, sombra=None, filo=(9, .22, .16), sube=.12, bisel=12)
    for k, m, t in ((.90, 'esmalte-morado', 5), (.845, 'amatista-clara', 4), (.79, 'merengue', 3.6), (.745, 'cristal-rosa', 4.4)):
        z = L.forma(f(contorno(k, 0, .8)), m, vol=(-.05, -.12, .99), tinta=t, sombra=None)
        L.tinta(f(contorno(k - .018, 0, .8)), 3.4, '#ffffff', cerrada=True, dentro=z, vivo=0, opaco=.45)
    zh = L.forma(f(contorno(.70, 0, .7)), 'esmalte-morado', vol=(0, .2, .9), tinta=6, sombra=None, sube=-.10)
    X, Y = zh.xy
    c = f([(0, 0)])[0]
    d = np.clip(np.hypot((X - c[0]) / rx, (Y - c[1]) / ry) / .66, 0, 1)[..., None]
    L.pon(zh, np.array([1, .95, 1]) * (1 - d) + np.array([.52, .32, .80]) * d, .9)
    # cristales: de adentro hacia la orilla, mirando al centro
    for k, n, alto, ancho, corre in ((.44, 13, .22, .125, 8), (.58, 18, .28, .150, 0), (.74, 25, .33, .180, 7)):
        lista = [(corre + i * 360 / n + r.uniform(-5, 5), i) for i in range(n)]
        for a, i in sorted(lista, key=lambda q: np.sin(np.radians(q[0]))):
            u = np.radians(a)
            p = f([(rx * k * np.cos(u), ry * k * np.sin(u))])[0]
            q = c - p
            hacia = np.degrees(np.arctan2(q[1], q[0])) + 90
            s = r.uniform(.80, 1.16) * (rx + ry) / 2
            cuarzo(L, *p, alto * s, ancho * s, hacia + r.uniform(-10, 10), ('amatista-clara', 'cristal-rosa')[(i + int(k * 10)) % 2], 4.4, (1, 6, 5, .30), dentro=zh, luz=(.10, .04, 0)[int(k > .5) + int(k > .6)])
    L.brillo(elipse(*c, rx * .22, ry * .22), 26, '#ffffff', .95)
    for _ in range(5):
        a, k = r.uniform(0, 2 * np.pi), r.uniform(.2, .56)
        L.destello(*f([(rx * k * np.cos(a), ry * k * np.sin(a))])[0], r.uniform(20, 38), '#ffffff')


def geoda(px=1024):
    """Geoda partida en dos mitades, llena de cristales lila y rosa, sobre su base de roca."""
    L = Lamina(1820, 1500, px, semilla=305, origen=(-30, -30))
    cx = 860
    _media_geoda(L, cx + 390, 640, 350, 480, 12, 8, 1)
    _media_geoda(L, cx - 330, 590, 420, 540, -9, 5, -1)
    # base
    roca(L, [(cx - 800, 1270), (cx - 700, 1130), (cx - 480, 1090), (cx - 250, 1120), (cx + 20, 1060), (cx + 240, 1090), (cx + 500, 1050), (cx + 720, 1110), (cx + 810, 1260), (cx + 660, 1370), (cx + 200, 1404), (cx - 300, 1400), (cx - 680, 1364)], semilla=4, grietas=9, tinta=8, sombra=(4, -6, 12, .34))
    for x, y, h, w, g, m in ((-90, 1150, 200, 84, -14, 'cristal-rosa'), (0, 1160, 260, 96, 3, 'amatista-clara'), (84, 1160, 180, 80, 18, 'cristal-rosa'), (-690, 1210, 150, 66, -22, 'amatista-clara'), (-630, 1220, 190, 76, 4, 'cristal-rosa'), (690, 1190, 170, 70, 18, 'amatista-clara'), (632, 1204, 130, 62, -8, 'cristal-rosa')):
        cuarzo(L, cx + x, y, h, w, g, m, 5)
    for x, y, a, b, s in ((-60, 1214, 130, 62, 2), (90, 1226, 96, 48, 5), (-640, 1264, 120, 54, 7), (670, 1244, 110, 52, 9)):
        roca(L, [(cx + x + a * np.cos(np.radians(g)), y + b * np.sin(np.radians(g))) for g in (200, 240, 290, 330, 20, 70, 110, 160)], semilla=s, grietas=1, tinta=5.6, sombra=(2, 9, 8, .34))
    chispas(L, ((cx + 40, 190, 40), (cx - 780, 300, 30), (cx + 780, 260, 34)), '#e8c8ff')
    return L.encuadra()


def _sueno(L, x, y, r, tipo):
    """Burbuja con un dibujito adentro."""
    k = r / 100
    if tipo == 'corazon':
        L.forma(corazon(x, y + 2 * k, 46 * k), 'corazon', tinta=4, sombra=None, filo=(5, .2, .14))
    elif tipo == 'estrella':
        estrella(L, x, y + 4 * k, 58 * k, 'sol', 4, sombra=None, giro=-8)
    elif tipo == 'luna':
        a = np.concatenate([elipse(x, y, 52 * k, 52 * k, de=-60, a=210), elipse(x + 26 * k, y - 14 * k, 44 * k, 44 * k, de=196, a=-46)])
        L.forma(a, 'sol', tinta=4, sombra=None, filo=(4, .2, .14))
    elif tipo == 'nube':
        nubecita(L, x, y + 6 * k, .78 * k, 3, 3.6)
    elif tipo == 'dulce':
        for s in (-1, 1):
            L.forma(np.array([(x + s * 22 * k, y), (x + s * 62 * k, y - 28 * k), (x + s * 54 * k, y), (x + s * 62 * k, y + 28 * k)]), 'corazon', tinta=3.6, sombra=None)
        L.forma(elipse(x, y, 32 * k, 28 * k), 'pluma-rosa', tinta=4, sombra=None, filo=(4, .2, .14))
        L.tinta(curva([(x - 14 * k, y - 20 * k), (x + 2 * k, y), (x - 8 * k, y + 24 * k)]), 6 * k, '#ff5c9c', vivo=0, punta=(.2, .2))
    elif tipo == 'huella':
        for a, b, w, h in ((0, 18, 28, 23), (-34, -10, 12, 15), (-12, -30, 12, 15), (14, -30, 12, 15), (36, -10, 12, 15)):
            L.forma(elipse(x + a * k, y + b * k, w * k, h * k), 'pluma-rosa', tinta=3.4, sombra=None)
    burbuja(L, x, y, r, color='#e8f8ff')


def maquina_de_suenos(px=1024):
    """Máquina alta con caldera morada, embudo, engranes a la vista, manivela y burbujas con sueños adentro."""
    L = Lamina(2060, 2320, px, semilla=306, origen=(-30, -50))
    cx = 760
    # caño que sube por detrás y acaba en trompeta
    cano(L, curva([(cx + 280, 1060), (cx + 500, 1040), (cx + 540, 860), (cx + 500, 660), (cx + 560, 520), (cx + 700, 470)]), 84, COBRE, (.16, .50, .86), tinta=6.6)
    # embudo con su cuello
    torneado(L, Torno(cx, [(74, 520), (74, 800)], .22), COBRE, 6.4, (4, 16, 14, .36))
    E = Torno(cx, curva([(300, 250), (286, 290), (170, 410), (92, 500), (76, 560)], n=16), .22)
    z = torneado(L, E, LATON, 8, (7, 24, 20, .4))
    L.tinta(np.array([(cx - 186, 340), (cx - 88, 470)]), 18, '#ffffff', dentro=z, vivo=0, opaco=.6, punta=(.2, .3))
    L.forma(elipse(cx, 250, 300, 66), LATON, tinta=7, sombra=None, filo=(8, .26, .16))
    L.forma(elipse(cx, 256, 262, 50), 'esmalte-morado', vol=(0, -.3, .9), tinta=5, sombra=None, sube=-.08)
    # lo que se le echa: almohadita, estrellas y una nube
    nubecita(L, cx - 120, 236, 1.24, 4, 5)
    _cojin(L, cx + 110, 214, 210, 150, 14, 'corazon', 5.4, LATON)
    estrella(L, cx - 6, 176, 82, 'sol', 5.4, giro=-12, sombra=(2, 9, 8, .3))
    frente = np.concatenate([elipse(cx, 256, 262, 50, de=178, a=2, n=50), elipse(cx, 250, 300, 66, de=0, a=180, n=60)])
    L.forma(frente, LATON, tinta=6, sombra=(0, -4, 5, .24), filo=(6, .26, .16))
    remaches(L, [E.punto(.05, g) for g in np.linspace(-70, 70, 9)], 12, COBRE)
    # torre de engranes
    x0, y0, w, h = cx - 270, 640, 540, 400
    L.forma(caja(x0 - 22, y0 - 40, w + 44, 74, 24), COBRE, tinta=6.8, sombra=(2, 14, 12, .36), filo=(9, .26, .16))
    L.forma(caja(x0, y0, w, h, 34), COBRE, vol='placa', tinta=8, sombra=(7, 24, 20, .4), filo=(12, .26, .16), bisel=26)
    zv = L.forma(caja(x0 + 52, y0 + 62, w - 104, h - 110, 40), 'terciopelo', vol=(0, .2, .9), tinta=6, sombra=None, sube=-.12)
    remaches(L, [(x0 + a, y0 + b) for a in (28, w - 28) for b in (52, 130, 208, 286, 362)], 12)
    c = (cx - 86, y0 + 222)
    engranaje(L, *c, 128, 14, LATON, 4, tinta=6, radios=5, sombra=(4, 14, 12, .42), dentro=zv)
    engranaje(L, cx + 98, y0 + 164, 84, 10, 'plata', 12, tinta=5.4, radios=4, sombra=(4, 13, 11, .42), dentro=zv)
    engranaje(L, cx + 124, y0 + 300, 66, 8, COBRE, 4, tinta=5, radios=3, centro=LATON, sombra=(3, 12, 10, .42), dentro=zv)
    engranaje(L, cx - 176, y0 + 92, 48, 7, 'corazon', 6, tinta=4.6, radios=0, sombra=(3, 10, 9, .42), dentro=zv)
    L.pon(L.mancha(np.array([(x0 + 60, y0 + 230), (x0 + 60, y0 + 74), (x0 + 190, y0 + 74)], float)), '#ffffff', .20, zv)
    L.pon(L.mancha(np.array([(x0 + 60, y0 + 290), (x0 + 60, y0 + 256), (x0 + 214, y0 + 74), (x0 + 246, y0 + 74)], float)), '#ffffff', .20, zv)
    # caldera morada
    for s in (-1, 1):                                                                                             # patas de garra
        f = lambda q: np.asarray(q, float) * [s, 1] + [cx + s * 250, 1830]
        L.forma(f(curva([(-70, -70), (90, -110), (146, 50), (118, 170), (168, 262), (130, 320), (40, 320), (30, 200), (0, 70)], True, 10)), COBRE, tinta=7, sombra=(4, 20, 17, .4), filo=(10, .26, .16))
        for a in (30, 82, 134):
            L.forma(f(curva([(a - 24, 282), (a + 6, 264), (a + 30, 288), (a + 28, 338), (a - 12, 340)], True, 8)), LATON, tinta=5, sombra=(1, 6, 5, .32), filo=(4, .26, .16))
    t = np.linspace(-62, 78, 64)
    T = Torno(cx, [(430 * np.cos(np.radians(a))**.80, 1470 + 430 * np.sin(np.radians(a))) for a in t], .18)
    z = torneado(L, T, 'esmalte-morado', 9, (9, 32, 28, .42))
    for y in (1230, 1730):
        zb = L.cinta(T.aro(T.en(y), -92, 92), [64, 64], COBRE, 6, (0, 9, 8, .34), filo=(7, .26, .16), dentro=z, tapas=(False, False))
        remaches(L, [T.punto(T.en(y), g) for g in np.linspace(-78, 78, 13)], 14, dentro=zb)
    L.pon(L.mancha(gira(elipse(cx - 300, 1340, 84, 26), -60, (cx - 300, 1340))), '#ffffff', .8, z)
    torneado(L, Torno(cx, [(236, 1056), (256, 1070), (256, 1104), (230, 1120)], .18), COBRE, 6.8, (2, 15, 13, .38))
    # ojo de buey con la luna dormida
    y = 1500
    L.forma(elipse(cx, y, 214, 206), COBRE, tinta=7.6, sombra=(5, 18, 15, .4), filo=(12, .26, .16))
    remaches(L, [(cx + 184 * np.cos(np.radians(g)), y + 177 * np.sin(np.radians(g))) for g in range(0, 360, 36)], 14)
    zo = L.forma(elipse(cx, y, 154, 148), 'noche', vol=(0, 0, 1), tinta=6, sombra=None)
    X, Y = zo.xy
    d = np.clip((Y - y + 148) / 296, 0, 1)[..., None]
    L.pon(zo, np.array([.24, .17, .50]) * (1 - d) + np.array([.62, .40, .84]) * d)
    for a, b, r in ((-96, -60, 9), (70, -96, 11), (108, -16, 8), (-110, 20, 7), (94, 62, 9), (-20, -118, 7)):
        L.destello(cx + a, y + b, r * 2, '#ffffff')
    q = np.concatenate([elipse(cx - 6, y, 100, 100, de=-52, a=212, n=80), elipse(cx + 46, y - 26, 80, 80, de=190, a=-34, n=60)])
    L.forma(q, 'sol', tinta=5.6, sombra=None, filo=(9, .2, .12))
    for a, b in ((-68, 10), (-18, 44)):
        L.tinta(curva([(cx + a - 16, y + b), (cx + a, y + b + 11), (cx + a + 16, y + b)]), 6.4, NEGRO, vivo=0, punta=(.15, .15))
    L.tinta(curva([(cx - 58, y + 50), (cx - 48, y + 60), (cx - 36, y + 58)]), 5.6, NEGRO, vivo=0, punta=(.2, .2))
    L.brillo(elipse(cx - 84, y + 40, 14, 10), 5, '#ff8ab4', .9)
    L.pon(L.mancha(np.concatenate([elipse(cx, y, 138, 132, de=196, a=248), elipse(cx + 16, y + 16, 124, 118, de=248, a=196)])), '#ffffff', .65)
    # manómetro, válvula y caño del costado izquierdo
    cano(L, curva([(cx - 330, 1250), (cx - 470, 1230), (cx - 500, 1080), (cx - 460, 960), (cx - 280, 940)]), 58, COBRE, (.28, .80), tinta=6)
    manometro(L, cx - 512, 1100, 96, -60, LATON, 6.2)
    valvula(L, cx + 508, 850, 82, 'corazon', 12, 5, 6)
    # manivela
    hx, hy = cx + 470, 1560
    L.cinta(np.array([(cx + 380, hy), (hx + 50, hy)], float), [66, 58], LATON, 6.2, (3, 14, 12, .36), filo=(7, .26, .16))
    L.cinta(np.array([(hx + 52, hy + 12), (hx + 52, hy - 218)], float), [62, 52], 'plata', 6.2, (3, 14, 12, .36), filo=(7, .26, .16))
    L.cinta(np.array([(hx + 38, hy - 216), (hx + 200, hy - 216)], float), [84, 84], 'corazon', 6.6, (3, 15, 13, .36), filo=(10, .24, .14))
    perla(L, hx + 52, hy, 34, COBRE, 5.4)
    # trompeta
    bx, by = cx + 700, 470
    f = lambda q: gira(np.asarray(q, float), -26) + [bx, by]
    zt = L.forma(f(curva([(-70, -52), (20, -62), (110, -108), (190, -190), (214, -196), (214, 196), (190, 190), (110, 108), (20, 62), (-70, 52)], True, 9, picos=(0, 3, 6, 9))), LATON, tinta=7.4, sombra=(5, 18, 15, .38), filo=(10, .26, .16))
    L.tinta(f(curva([(-40, -26), (60, -44), (140, -96), (186, -150)])), 15, '#ffffff', dentro=zt, vivo=0, opaco=.65, punta=(.2, .3))
    L.forma(f(elipse(214, 0, 62, 200)), LATON, tinta=6.6, sombra=None, filo=(8, .26, .16))
    L.forma(f(elipse(220, 0, 44, 166)), 'esmalte-morado', vol=(-.3, 0, .9), tinta=5, sombra=None, sube=-.12)
    # sueños
    for x, y, r, tp in ((cx + 1130, 320, 104, 'corazon'), (cx + 950, 96, 86, 'estrella'), (cx + 1150, 560, 78, 'nube'), (cx + 760, 40, 62, 'luna'), (cx + 1140, 110, 62, 'dulce'), (cx + 600, 200, 62, 'huella')):
        _sueno(L, x, y, r, tp)
    for x, y, r in ((cx + 690, 300, 24), (cx + 1040, 680, 24), (cx + 1060, 200, 20), (cx + 560, 330, 16)):
        burbuja(L, x, y, r, color='#e8f8ff')
    for x, y, k, s in ((cx - 470, 520, 1.0, 3), (cx - 560, 420, .7, 6)):
        nubecita(L, x, y, k, s)
    torneado(L, Torno(cx - 440, [(34, 600), (34, 700), (30, 960)], .22), LATON, 5.6, (3, 12, 10, .34))
    torneado(L, Torno(cx - 440, [(46, 900), (50, 910), (50, 944), (40, 956)], .22), COBRE, 5.2, (1, 8, 7, .32))
    torneado(L, Torno(cx - 440, [(48, 586), (52, 596), (52, 626), (38, 640)], .22), COBRE, 5.4, (1, 8, 7, .32))
    chispas(L, ((cx - 480, 1700, 34), (cx + 420, 1900, 30), (cx - 380, 200, 36)))
    return L.encuadra()
