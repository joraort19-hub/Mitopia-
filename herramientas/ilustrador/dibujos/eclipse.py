"""Eclipse Dorado: frasco de cristal tallado con un reloj de oro, un eclipse adentro y tapón de garra de piedra."""
import cv2
import numpy as np

from lamina import Lamina, Materia, TAU, Zona, curva, densa, elipse, espejo, espiral, gira, materia, normales, paso, rampa
from naturaleza import corteza, de_tabla
from orfebre import GEMAS, Torno, borde, gema, grabado, perla, torneado, tubos

TINTA = '#2a1830'


def doble(p, lado, x=500):
    p = np.array(p, float)
    return p if lado > 0 else espejo(p, x)


def humo(L, eje, ancho, color, opaco=.42):
    """Voluta de vapor: ancha y suave en el arranque, delgada al enroscarse."""
    eje = densa(eje, cada=3)
    z = L.linea(eje, ancho, punta=(.35, .5), minimo=.05, margen=40 * L.e)
    N, S, T = L.tubo(z, eje, np.array(ancho) * 1.02)
    m = cv2.GaussianBlur(z.m, (0, 0), 3.2 * L.e)
    vivo = paso(0, .16, S) * paso(1, .62, S)
    z.m = (m * vivo * (.50 + .50 * np.abs(T)**1.6)).astype(np.float32)
    L.pon(z, color, opaco)
    for k in (-.55, .0, .5):
        n = normales(eje)
        w = np.interp(np.linspace(0, 1, len(eje)), np.linspace(0, 1, len(ancho)), ancho) / 2
        L.tinta(eje + n * (w * k)[:, None], 2.2, '#ffffff', punta=(.4, .5), opaco=.30)


def eslabon(centro, a, b, largo, ancho, grueso):
    """Un eslabón en el espacio: un aro alargado en la dirección `a`, abierto hacia `b`."""
    f = np.linspace(0, TAU, 60)[:, None]
    return centro + np.asarray(a) * largo / 2 * np.cos(f) + np.asarray(b) * ancho / 2 * np.sin(f), grueso


def cadena(puntos, z, largo=25, ancho=17, grueso=2.9):
    """Cadena que cuelga: un eslabón de frente y el siguiente de canto, cada uno metido en el anterior."""
    c = densa(puntos, cada=largo * .72)
    t = np.gradient(c, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    return [
        eslabon([*c[i], z], [*t[i], 0],
                np.array([-t[i, 1], t[i, 0], 0]) * (1 if i % 2 == 0 else .30) + [0, 0, .25 if i % 2 == 0 else .95], largo, ancho, grueso)
        for i in range(len(c))
    ]


def collar(cx, y, r, inclina=.15, largo=25, ancho=17, grueso=2.9):
    """Cadena que rodea un cuello de radio `r`: en las orillas los eslabones se ven de lado y se van hacia atrás."""
    n = int(round(np.pi * r / (largo * .72)))
    lista = []
    for i in range(n + 1):
        g = -np.pi / 2 + np.pi * i / n
        s, c = np.sin(g), np.cos(g)
        fuera, sigue = np.array([s, inclina * c, c]), np.array([c, -inclina * s, -s])
        lista.append(
            eslabon(
                np.array([cx, y, 0]) + fuera * r, sigue,
                np.array([0, .95, .1]) + fuera * .25 if i % 2 == 0 else fuera + [0, .28, 0], largo, ancho, grueso))
    return lista


def eclipse(px=1000):
    L = Lamina(1000, 1200, px, semilla=41)
    CX, CY, R = 500, 716, 292
    # vapor: sale del cristal y sube, distinto de cada lado
    for p, w, c, o in (([(330, 560), (232, 540), (170, 470), (196, 388), (262, 330), (258, 256), (206, 226), (178, 262), (200, 284)], [
            40, 74, 70, 58, 44, 30, 18, 9, 4
    ], '#8f6fe2', .62), ([(262, 640), (150, 640), (92, 560), (112, 480), (84, 410),
                          (52, 420)], [36, 62, 56, 40, 20, 5], '#b9a2f5', .55), ([(300, 880), (176, 890), (104, 820), (118, 742), (84, 700)], [
                              30, 56, 50, 30, 5
                          ], '#a58cf0', .50), ([(660, 540), (764, 520), (846, 440), (822, 352), (744, 306), (742, 226), (806, 176), (858, 204),
                                                (838, 238)], [40, 76, 76, 62, 48, 34, 22, 10, 4], '#8f6fe2', .62), ([
                                                    (742, 650), (858, 660), (926, 590), (900, 510), (930, 430), (966, 446)
                                                ], [36, 60, 56, 40, 20, 5], '#b9a2f5', .55), ([(700, 890), (820, 908), (900, 850), (892, 776),
                                                                                               (930, 730)], [30, 58, 52, 30, 5], '#a58cf0', .50)):
        humo(L, curva(p, n=22), w, c, o)
    # pie de oro, con su collar que agarra el vidrio
    P = Torno(
        CX, np.concatenate([curva([(150, 968), (140, 1000), (152, 1030), (182, 1052)], n=16), [(196, 1058), (204, 1068), (204, 1086), (194, 1096)]]),
        .13)
    torneado(L, P, 'oro-claro', tinta=4.6, sombra=None, aros=[P.en(1056), P.en(1070)])
    for g in np.linspace(-66, 66, 5):
        c = P.punto(P.en(1020), g)
        f = max(np.cos(np.radians(g)), .4)
        L.forma(elipse(*c, 23 * f, 19), 'oro', vol='placa', bisel=5, tinta=2.6, sombra=(2, 3, 3, .4))
        gema(L, elipse(*c, 16 * f, 13, n=8, giro=22), 'amatista', 2.0, semilla=int(c[0]), linea=.7)
        if g < 60:
            q = P.punto(P.en(1020), g + 16.5)
            perla(L, *q, 5, 'oro-claro', 1.8)
    # cuello de cristal con el tapón adentro
    cuello = Torno(CX, curva([(96, 356), (88, 392), (90, 430), (116, 462), (150, 480)], n=16), .13)
    zc = cuello.zona(L)
    L.pinta(zc, zc.N, 'cristal', -.10)
    corcho = L.mancha(np.array([[428, 340], [572, 340], [560, 432], [440, 432]], float))
    L.pinta(corcho, zc_n(L, corcho, CX, 74), 'garra', -.05, opaco=.80, dentro=zc)
    L.pon(corcho, '#5a35b8', .35, dentro=zc)
    borde(L, zc, 4.6, TINTA)
    # cuerpo: cristal tallado en caras
    n = 16
    cara = lambda r, giro=0, m=n: np.stack(
        [CX + r * np.sin(np.radians(np.arange(m) * 360 / m + giro)), CY - r * np.cos(np.radians(np.arange(m) * 360 / m + giro))], 1)
    fuera, medio, dentro_ = cara(R, 360 / n / 2), cara(R * .885), cara(R * .74, 360 / n / 2)
    z = L.mancha(densa(fuera, True))
    L.sombra(z, 0, 10, 10, .5)
    X, Y = z.xy
    u, v = (X - CX) / R, (Y - CY) / R
    r2 = np.sqrt(u * u + v * v)
    vacio = rampa(['#4a2fa0', '#6f4fd0', '#a58cf0', '#dcd0ff'])
    t = np.clip(.36 - .26 * v - .16 * u + .32 * paso(.7, 1, r2), 0, 1)
    L.pon(z, vacio[(t * 511).astype(int)])
    # líquido casi negro con la orilla encendida
    nivel = CY - 116
    ola = lambda x: nivel + 7 * np.sin((x - CX) / 62 + .6) + 3 * np.sin((x - CX) / 23)
    x = np.linspace(CX - R, CX + R, 160)
    liq = L.mancha(np.concatenate([np.stack([x, ola(x)], 1), [[CX + R, CY + R + 5], [CX - R, CY + R + 5]]]))
    bajo = Zona(L, z.x0, z.y0, L.cruce(z, liq))
    tinto = rampa(['#120a2c', '#1d1145', '#33207a', '#6a3fd0', '#b586ff', '#ffd7ff'])
    t = np.clip(.10 + .62 * paso(.55, 1.0, r2) * (.55 + .45 * paso(-.4, .9, v + .5 * u)) + .10 * paso(.3, -.4, v), 0, 1)
    L.pon(bajo, tinto[(t * 511).astype(int)])
    r = np.random.default_rng(4)
    for k in range(5):
        e = espiral(CX + 6, CY + 6, 40, 268, 40 + k * 72, .42, 60, .9)
        q = L.linea(e, [10, 34, 46, 30, 8], punta=(.4, .5), margen=60 * L.e)
        q.m = cv2.GaussianBlur(q.m, (0, 0), 13 * L.e)
        L.pon(q, ['#7b3fd6', '#c04fc8', '#4a5fe0'][k % 3], .40, dentro=bajo)
    # superficie del líquido
    ancho_s = np.sqrt(R**2 - (nivel - CY)**2) * .965
    sup = curva([(CX - ancho_s, nivel + 2), (CX - ancho_s * .6, nivel - 24), (CX, nivel - 33), (CX + ancho_s * .6, nivel - 24),
                 (CX + ancho_s, nivel + 2), (CX + ancho_s * .55, nivel + 19), (CX, nivel + 25), (CX - ancho_s * .55, nivel + 19)], True, 14)
    zs = L.mancha(sup)
    Xs, Ys = zs.xy
    t = np.clip(.52 - .25 * (Ys - nivel) / 30 - .16 * (Xs - CX) / R, 0, 1)
    L.pon(zs, rampa(['#3a2290', '#6a45cf', '#a786f5', '#e6d8ff'])[(t * 511).astype(int)], .92, dentro=z)
    for k, (w, o) in enumerate(((.82, .6), (.62, .5), (.42, .45))):
        L.tinta(elipse(CX + 10, nivel - 3, ancho_s * w, 27 * w), 2.0, '#efe4ff', cerrada=True, vivo=0, dentro=zs, opaco=o)
    L.tinta(sup, 2.6, '#f0e2ff', cerrada=True, vivo=0, dentro=z, opaco=.8)
    for _ in range(26):
        an, q = r.uniform(0, TAU), R * np.sqrt(r.uniform(.5, .86))
        c = (CX + q * np.cos(an), CY + q * np.sin(an))
        if c[1] > nivel + 40:
            L.pon(L.mancha(elipse(*c, r.uniform(1.4, 3.4), n=16)), '#fff3ff', r.uniform(.5, 1))
    # facetas del cristal
    L_facetas(L, z, fuera, medio, dentro_, r)
    # brillos del vidrio: ventanas de luz arriba a la izquierda y rebote abajo a la derecha
    for p, o in (([(-.80, -.36), (-.62, -.62), (-.50, -.52), (-.66, -.28)], .80), ([(-.55, -.70), (-.40, -.80), (-.33, -.68),
                                                                                    (-.45, -.59)], .62), ([(-.86, -.20), (-.80, -.27), (-.70, -.20),
                                                                                                           (-.76, -.08)], .45)):
        q = np.array(p) * R + [CX, CY]
        L.pon(L.mancha(curva(q, True, 8, picos=(0, 1, 2, 3))), '#ffffff', o)
    luz = L.linea(elipse(CX, CY, R * .93, de=18, a=74), [4, 13, 4], punta=(.4, .4), margen=20 * L.e)
    luz.m = cv2.GaussianBlur(luz.m, (0, 0), 2.2 * L.e)
    L.pon(luz, '#e2c4ff', .75)
    L.tinta(densa(fuera, True), 7.0, TINTA, cerrada=True, vivo=.5)
    # cincho de oro que sostiene el reloj contra el vidrio
    for lado in (-1, 1):
        q = curva(doble([(684, 688), (740, 694), (787, 690), (792, 716), (787, 742), (740, 744), (684, 748)], lado), True, 10, picos=(0, 2, 4, 6))
        zb = L.mancha(q)
        L.sombra(zb, 2, 7, 5, .5, dentro=z)
        Xb, _ = zb.xy
        ub = np.clip((Xb - CX) / R, -.98, .98)
        L.pinta(zb, np.dstack([ub, np.full_like(ub, -.10), np.sqrt(1 - ub * ub)]).astype(np.float32), 'oro-claro', filo=(5, .16, .16))
        L.tinta(q, 3.6, materia('oro').tinta, cerrada=True, vivo=.4)
        for y in (703, 731):
            grabado(L, np.array(doble([(690, y), (782, y - 1)], lado)), 1.8, 'oro', zb, punta=None)
        grabado(L, curva(doble([(700, 717), (722, 709), (744, 725), (766, 710), (782, 718)], lado)), 2.2, 'oro', zb)
    # carátula: aro de oro, y dentro el eclipse
    RA, RI = 206, 158
    esfera = L.mancha(elipse(CX, CY, RI + 4))
    Xe, Ye = esfera.xy
    d = np.hypot(Xe - CX, Ye - CY)
    an = np.arctan2(Ye - CY, Xe - CX)
    rayo = .5 + .5 * np.sin(an * 16) * np.sin(an * 7 + 1.3)
    fuego = rampa(['#1a0d3a', '#3a1766', '#8a2f8c', '#e8703a', '#ffb93c', '#ffe88e', '#fffbe8'], [0, .16, .34, .54, .70, .86, 1])
    t = np.clip(1.10 - (d - 88) / 74 * (1.18 - .34 * rayo), 0, 1)
    L.pon(esfera, fuego[(t * 511).astype(int)])
    for k in range(48):
        g = k * 360 / 48
        l = (62 if k % 4 == 0 else 44 if k % 2 == 0 else 28) * r.uniform(.85, 1.1)
        u_ = np.array([np.sin(np.radians(g)), -np.cos(np.radians(g))])
        c0 = np.array([CX, CY]) + u_ * 88
        L.tinta(np.array([c0, c0 + u_ * l]), 6.5 if k % 4 == 0 else 4, '#fff1b0', punta=(0, .95), opaco=.75, minimo=.02, dentro=esfera)
    L.brillo(elipse(CX, CY, 97), 9, '#fff4c4', .9)
    luna = elipse(CX, CY, 90)
    zl = L.mancha(luna)
    Xl, Yl = zl.xy
    q = np.stack([(Xl - CX) / 90, (Yl - CY) / 90], -1)
    q2 = np.minimum((q**2).sum(-1), .99)
    L.pinta(zl,
            np.dstack([q[..., 0], q[..., 1], np.sqrt(1 - q2)]).astype(np.float32),
            Materia(['#140b2e', '#1f1244', '#33205f', '#4b3384', '#6c50ac', '#9a7fd6'], contraste=1.0, agua=.05, escalones=.35), -.16)
    for x_, y_, r_ in ((-38, -30, 15), (30, -48, 9), (42, 26, 13), (-20, 44, 11), (-58, 14, 8), (6, -66, 6), (12, 66, 7)):
        L.pon(L.mancha(elipse(CX + x_, CY + y_, r_, r_ * .92)), '#120927', .45)
        L.tinta(elipse(CX + x_, CY + y_, r_, r_ * .92, de=10, a=130), 1.8, '#8d72cc', opaco=.8)
    L.tinta(luna, 2.4, '#fff6cf', cerrada=True, vivo=0, opaco=.9)
    # aro labrado con las horas
    zr = L.mancha(elipse(CX, CY, RA), menos=[elipse(CX, CY, RI)])
    L.sombra(zr, 4, 9, 7, .55, dentro=z)
    d = L.placa(zr, 13, .95)
    L.pinta(zr, d, 'oro-claro', filo=(4, .08, .08))
    for q_, w in ((RA - 11, 2.4), (RI + 10, 2.4)):
        grabado(L, elipse(CX, CY, q_), w, 'oro', zr, cerrada=True)
    for h in range(12):
        u_ = np.array([np.sin(np.radians(h * 30)), -np.cos(np.radians(h * 30))])
        w_ = np.array([-u_[1], u_[0]])
        c = np.array([CX, CY]) + u_ * (RA + RI) / 2
        if h % 3:
            q = densa(np.array([c + u_ * 13, c + w_ * 5.5, c - u_ * 13, c - w_ * 5.5]), True, 1.5)
            L.pon(L.mancha(q), '#6a3f14', .5, dentro=zr)
            grabado(L, q, 1.8, 'oro', zr, cerrada=True)
        g = np.linspace(h * 30 + 8.5, h * 30 + 21.5, 14)
        rr = (RA + RI) / 2 + 6 * np.sin(np.linspace(0, TAU, 14))
        grabado(L, np.stack([CX + rr * np.sin(np.radians(g)), CY - rr * np.cos(np.radians(g))], 1), 2.0, 'oro', zr)
    L.tinta(elipse(CX, CY, RA), 4.6, materia('oro').tinta, cerrada=True, vivo=.45)
    L.tinta(elipse(CX, CY, RI), 3.6, materia('oro').tinta, cerrada=True, vivo=-.35)
    L.sombra(zr, 3, 8, 6, .55, dentro=L.mancha(elipse(CX, CY, RI - 2)))
    for h in (0, 90, 180, 270):
        u_ = np.array([np.sin(np.radians(h)), -np.cos(np.radians(h))])
        w_ = np.array([-u_[1], u_[0]])
        c = np.array([CX, CY]) + u_ * (RA + RI) / 2
        q = densa(np.array([c + u_ * 44, c + w_ * 17, c - u_ * 33, c - w_ * 17]), True, 2)
        L.forma(q, 'oro-claro', vol='placa', bisel=12, tinta=3.2, sombra=(3, 5, 4, .5))
        gema(L, elipse(*c, 12, n=8, giro=22), 'amatista', 2.2, semilla=h, linea=.8)
    # manecillas detenidas en la hora dorada, sujetas al mismo perno
    for g, l, w in ((-52, 98, 15), (62, 134, 12)):
        u_ = np.array([np.sin(np.radians(g)), -np.cos(np.radians(g))])
        w_ = np.array([-u_[1], u_[0]])
        c = np.array([CX, CY])
        q = np.array([
            c - u_ * 22 + w_ * 4, c + w_ * 4.5, c + u_ * l * .52 + w_ * 3.4, c + u_ * l * .66 + w_ * w, c + u_ * l, c + u_ * l * .66 - w_ * w,
            c + u_ * l * .52 - w_ * 3.4, c - w_ * 4.5, c - u_ * 22 - w_ * 4
        ])
        L.forma(densa(q, True, 2), 'oro-claro', vol='placa', bisel=6, tinta=3, sombra=(3, 7, 4, .6), filo=None)
        L.tinta(np.array([c + u_ * l * .58, c + u_ * l * .95]), 1.6, '#fffbe0', dentro=None, opaco=.8)
    perla(L, CX, CY, 17, 'oro-claro', 3, (2, 5, 4, .6))
    gema(L, elipse(CX, CY, 8.5, n=8, giro=22), 'amatista', 1.6, sombra=None, linea=.5)
    # hombro del cuello sobre el cuerpo y aro de oro
    hombro = Torno(CX, curva([(120, 452), (134, 462), (134, 476), (120, 486)], n=10), .13)
    torneado(L, hombro, 'oro-claro', tinta=4, sombra=(2, 9, 6, .5))
    # labio de cristal
    labio = Torno(CX, curva([(98, 330), (122, 336), (130, 350), (122, 366), (96, 374)], n=12), .13)
    zl = torneado(L, labio, 'cristal', tinta=4.6, sombra=(1, 8, 6, .5))
    L.pon(L.mancha(curva(np.array([(396, 350), (430, 356), (430, 362), (396, 358)]), True, 6)), '#ffffff', .8)
    # tapón: garra de piedra que sostiene un cristal
    garra(L, CX)
    # cadenita de plata con la flecha verde de brújula
    lista = collar(CX, 398, 88) + [(p + [0, 0, 12], g) for p, g in collar(CX, 424, 92)]
    lista += cadena(curva([(566, 440), (598, 470), (628, 516), (640, 560)], n=12), 105)
    tubos(L, lista, 'plata', 2.2, (3, 7, 5, .5), .25)
    flecha(L, 644, 572)
    L.halo(L.zona_de(L), 30, '#8f6cf0', .30)
    for x, y, q in ((180, 420, 18), (820, 474, 22), (150, 800, 15), (858, 640, 14), (330, 250, 14)):
        L.destello(x, y, q, '#fff4c8')
    L.destello(CX - R * .60, CY - R * .56, 30, '#ffffff')
    return L.encuadra(.04)


def zc_n(L, z, cx, r):
    x = np.clip((z.xy[0] - cx) / r, -.98, .98)
    return np.dstack([x, np.zeros_like(x), np.sqrt(1 - x * x)]).astype(np.float32)


def L_facetas(L, z, fuera, medio, dentro_, r):
    """Velo de luz de cada cara del cristal, más claro arriba a la izquierda."""
    n = len(fuera)
    c = fuera.mean(0)
    R = np.linalg.norm(fuera[0] - c)
    caras = []
    for i in range(n):
        j = (i + 1) % n
        caras += [
            np.array([fuera[i], fuera[j], medio[j]]),
            np.array([fuera[i], medio[i], medio[j]]),
            np.array([medio[i], medio[j], dentro_[i]]),
            np.array([dentro_[i], dentro_[j], medio[j]])
        ]
    for q in caras:
        d = (q.mean(0) - c) / R
        luz = -(d[0] * .62 + d[1] * .78) + r.uniform(-.32, .32)
        f = L.mancha(q, margen=2)
        if luz > 0:
            L.pon(f, '#e9ddff', min(.10 + .42 * luz, .52), dentro=z)
        else:
            L.pon(f, '#1d0f4a', min(.08 - .26 * luz, .34), dentro=z)
    for q in caras:
        L.tinta(np.vstack([q, q[:1]]), 1.7, '#efe6ff', punta=None, dentro=z, opaco=.50)


def garra(L, cx):
    """Cuatro dedos de piedra con nudillos y uña, y el cristal que aprietan."""
    base = Torno(cx, curva([(66, 286), (92, 292), (100, 310), (96, 330), (82, 342)], n=12), .13)

    def dedo(puntos, ancho, atras=False, s=0):
        eje = curva(puntos, n=16)
        z = corteza(L, eje, ancho, 'garra', 4, None if atras else (4, 7, 6, .5), vetas=0, sube=-.12 if atras else 0, nace=0 if atras else .26)
        n = normales(z.eje)
        for a in (.30, .44, .58, .72):
            i = int(a * (len(z.eje) - 1))
            w = z.w[i]
            t = np.array([n[i][1], -n[i][0]])
            q = curva([z.eje[i] - n[i] * w * .98, z.eje[i] + t * w * .42, z.eje[i] + n[i] * w * .98], n=8)
            L.tinta(q + t * 2.4, 2.4, de_tabla('garra', .85), dentro=z, opaco=.5, punta=(.2, .2))
            L.tinta(q, 2.8, materia('garra').tinta, dentro=z, punta=(.1, .1))
        return z

    for lado in (-1, 1):
        dedo(doble([(530, 300), (560, 250), (562, 190), (536, 132)], lado), [40, 44, 34, 6], True)
    # cristal
    p = np.array([(500, 88), (548, 142), (560, 214), (540, 286), (460, 286), (440, 214), (452, 142)], float)
    zc = L.mancha(p)
    tabla = rampa(GEMAS['amatista'])
    caras = [([(500, 88), (452, 142), (484, 160)], .88), ([(500, 88), (484, 160), (524, 152)], .74), ([(500, 88), (524, 152), (548, 142)], .42),
             ([(452, 142), (440, 214), (474, 236), (484, 160)], .70), ([(484, 160), (474, 236), (526, 244), (524, 152)], .55),
             ([(524, 152), (526, 244), (560, 214), (548, 142)], .30), ([(440, 214), (460, 286), (474, 236)], .46),
             ([(474, 236), (460, 286), (540, 286), (526, 244)], .66), ([(526, 244), (540, 286), (560, 214)], .22)]
    for q, t in caras:
        f = L.mancha(np.array(q, float))
        y = f.xy[1]
        L.pon(f, tabla[(np.clip(t + .10 * np.sin((y - 88) / 34), 0, 1) * 511).astype(int)])
    for q, _ in caras:
        L.tinta(np.array(q + q[:1], float), 1.8, tabla[470], punta=None, dentro=zc, opaco=.75)
    L.pon(L.mancha(np.array([(462, 150), (474, 160), (466, 214), (454, 200)], float)), '#ffffff', .75, dentro=zc)
    L.tinta(densa(p, True), 4.4, TINTA, cerrada=True, vivo=.45)
    torneado(L, base, 'garra', tinta=4.6, sombra=(0, 8, 6, .5), aros=[base.en(326)])
    dedo(doble([(566, 316), (606, 262), (604, 186), (556, 120)], -1), [42, 50, 40, 5])
    dedo(doble([(566, 316), (606, 262), (604, 186), (556, 120)], 1), [42, 50, 40, 5])
    dedo([(500, 334), (503, 290), (502, 246), (498, 190)], [44, 48, 36, 5])


def flecha(L, x, y):
    """Aguja verde de brújula, colgada de su argolla."""
    tubos(L, [(np.column_stack([elipse(x, y, 10, n=50), np.zeros(50)]), 3)], 'plata', 2.2, (2, 5, 4, .5))
    c = np.array([x + 3, y + 8], float)
    f = lambda p: gira(np.array(p, float) + c, -7, c)
    p = f([(-9, 6), (9, 6), (12, 62), (40, 54), (0, 132), (-40, 54), (-12, 62)])
    z = L.mancha(p)
    L.sombra(z, 5, 9, 7, .5)
    tabla = rampa(GEMAS['esmeralda'])
    for q, t in (([(-9, 6), (0, 0), (0, 132), (-40, 54), (-12, 62)], .66), ([(9, 6), (0, 0), (0, 132), (40, 54),
                                                                             (12, 62)], .34), ([(-12, 62), (0, 74), (0, 132),
                                                                                                (-40, 54)], .82), ([(12, 62), (0, 74), (0, 132),
                                                                                                                    (40, 54)], .46)):
        L.pon(L.mancha(f(q)), tabla[int(t * 511)], dentro=z)
    for q in ([(0, 4), (0, 132)], [(-12, 62), (0, 74), (12, 62)]):
        L.tinta(f(q), 1.8, tabla[480], punta=None, dentro=z, opaco=.8)
    L.pon(L.mancha(f([(-7, 12), (-2, 12), (-3, 50), (-8, 54)])), '#ffffff', .7, dentro=z)
    L.tinta(densa(p, True), 3.8, '#0c3320', cerrada=True, vivo=.45)
