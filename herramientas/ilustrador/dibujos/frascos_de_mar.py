"""Los frascos de Ciudad Coralina que faltaban: Baño de Burbujas y Trueque de Marea."""
import numpy as np

from lamina import Lamina, Zona, caja, curva, densa, elipse, materia, paso, rampa, ruido
from orfebre import Torno, perla
from vidrio import (
    Liquido,
    Vidrio,
    arco_de_abajo,
    boca_de_frasco,
    concha,
    corcho_adentro,
    cuello_de_vidrio,
    espuma,
    poligono,
    silueta,
)
from adornos import acostada, de_canto, dije, lazada, perla_en_boca, red_de_pesca, vuelta_de_cordel

MAR = ['#0a4a5c', '#13808f', '#35c6d6', '#7be4e6', '#c4f7ee', '#f4fffc']


def pompa(L, x, y, r):
    """Pompa suelta: transparente, con su arcoíris en la orilla."""
    z = L.mancha(elipse(x, y, r))
    X, Y = z.xy
    a, b = (X - x) / r, (Y - y) / r
    d = np.hypot(a, b)
    L.pon(Zona(L, z.x0, z.y0, (z.m * (.16 + .46 * paso(.55, 1, d))).astype(np.float32)), '#c9f4ff')
    for color, c, s in (('#ff9bd0', (.6, .55), .5), ('#ffe08a', (-.7, .3), .4), ('#9b8cff', (.3, -.8), .4)):
        m = np.exp(-((a - c[0])**2 + (b - c[1])**2) / (2 * s * s)) * paso(.55, .95, d)
        L.pon(Zona(L, z.x0, z.y0, (z.m * m * .7).astype(np.float32)), color)
    L.tinta(elipse(x, y, r), max(r * .10, 2.2), '#2f7f9c', cerrada=True, vivo=.3, opaco=.9)
    L.tinta(elipse(x, y, r * .74, de=196, a=262), max(r * .14, 2), '#ffffff', punta=(.4, .4))
    L.pon(L.mancha(elipse(x + r * .42, y + r * .46, r * .12, n=16)), '#ffffff', .9)


def bano(px=1000):
    """Baño de Burbujas: tina de vidrio de mar con patas de concha y la espuma saliéndose."""
    L = Lamina(1200, 1240, px, semilla=11)
    cx, k = 600, .15
    for s in (-1, 1):                                                                                                                      # patas de atrás
        concha(L, cx + s * 196, 1096, 112, 'nacar', giro=s * 8, tinta=3.4, sombra=None)
                                                                                                                                           # la tina: panza redonda y labio que se abre
    perfil = curva([(414, 664), (404, 740), (380, 850), (328, 950), (262, 1006), (196, 1024)], n=16)
    fuera = np.concatenate([
        np.stack([cx + perfil[:, 0], perfil[:, 1]], 1),
        elipse(cx, 1024, 196, 196 * k, de=0, a=180),
        np.stack([cx - perfil[:, 0], perfil[:, 1]], 1)[::-1]
    ])
    V = Vidrio(L, fuera, 'mar', 26)
    V.cuerpo(sombra=(4, 12, 10, .4))
    Q = Liquido(V, 716, MAR, k=k)
    Q.cuerpo(.30, (-.20, .36))
    Q.remolinos([([(-.80, .62), (-.45, .84), (-.02, .66), (.34, .42), (.66, .50)], 90, '#eafffb', .6),
                 ([(-.56, .34), (-.10, .46), (.30, .72)], 76, '#ffd3e6', .40)])
    Q.superficie(ondas=False)
    Q.base(.50, 18)
    Q.animos(20, 7, 30, 6, '#ffffff', (7, 24))
    V.canto()
    V.ventana(726, 930, -1, 20, 50)
    V.ventana(742, 870, 1, 18, 14, .6)
    V.contorno(6)
    for s in (-1, 1):                                                                                                                      # patas de adelante, cada una con su herraje
        concha(L, cx + s * 280, 1138, 158, 'nacar', giro=-s * 10, tinta=4.2)
        perla(L, cx + s * 280, 1136, 17, 'oro-claro', 3, (2, 4, 4, .4))
    boca_de_frasco(L, cx, 636, 412, 'mar', 50, 20, k)
    r = np.random.default_rng(8)
    monton = lambda n, ancho, alto, y, a, b: [(cx + u * ancho, y - alto * (1 - (u * 1.02)**2) * f, q) for u, f, q in zip(
        np.linspace(-1, 1, n) + r.normal(0, .02, n), r.uniform(.35, 1, n), r.uniform(a, b, n))]
    espuma(L, sorted(monton(13, 330, 130, 616, 46, 78), key=lambda c: c[1]))
                                                                                                                                           # cuello, corcho y perla
    T, z = cuello_de_vidrio(L, cx, curva([(72, 296), (70, 400), (78, 456), (116, 510), (160, 548)], n=12), 'mar', .15)
    tapado = L.mancha(np.array([[cx - 60, 290], [cx + 60, 290], [cx + 54, 372], [cx - 54, 372]], float))
    L.pinta(tapado, L.infla(tapado, .6), 'corcho', -.02, dentro=z, opaco=.55)
    ri = boca_de_frasco(L, cx, 276, 74, 'mar', 32, 15)
    perla_en_boca(L, cx, 276, 92, ri)
    K = Torno(cx, [(71, 380), (72, 440)], .15)
    for y in (402, 416):
        vuelta_de_cordel(L, K, y, 14, 'red')
    c = K.punto(K.en(409), 16)
    adelante = sorted(monton(15, 372, 66, 660, 32, 62) + monton(11, 262, 118, 650, 42, 70), key=lambda c: c[1])
    caida = [(cx - 316, 694, 46), (cx - 346, 722, 36), (cx - 298, 740, 40), (cx - 326, 778, 30), (cx - 312, 814, 20), (cx + 208, 712, 44),
             (cx + 250, 724, 38), (cx + 226, 764, 36), (cx + 234, 806, 27), (cx + 228, 842, 18)]
    espuma(L, adelante + caida)
    dije(L, c, c[0] + 6, c[1] + 176, 'corazon', 44, 'red')
    lazada(L, c, 104, 14, 'red', giro=4, semilla=4)
    for x, y, q in ((206, 520, 34), (150, 440, 19), (262, 420, 13), (962, 500, 40), (1030, 410, 22), (922, 394, 15), (1010, 610, 14)):
        pompa(L, x, y, q)
    return L.encuadra(.035)


AGUA_CLARA = ['#0f7f94', '#22a9c0', '#4fc9d2', '#8ee4df', '#c9f6ee', '#f4fffb']
AGUA_HONDA = ['#06283c', '#0a3f56', '#0f5f7a', '#1c829a', '#4bb0bd', '#b4ece8']


def caja_de_carga(L, x, y, w, h, mat='rama', dentro=None):
    """Caja de madera con sus tablas, su marco y su travesaño."""
    p = caja(x, y, w, h, 3)
    z = L.forma(p, mat, vol='placa', bisel=4, tinta=2.6, sombra=(3, 5, 4, .4), filo=(3, .14, .14), dentro=dentro)
    a = w * .15
    for t in (.36, .64):
        L.tinta(np.array([[x + a, y + h * t], [x + w - a, y + h * t]]), 1.6, materia(mat).tinta, punta=None, dentro=z, opaco=.6)
    L.cinta(np.array([[x + a * .9, y + h - a * .9], [x + w - a * .9, y + a * .9]]),
            a * .95,
            mat,
            1.8,
            None,
            filo=None,
            dentro=z,
            sube=.08,
            redondas=False)
    for q in ([[x + a * .5, y + 1], [x + a * .5, y + h - 1]], [[x + w - a * .5, y + 1],
                                                               [x + w - a * .5, y + h - 1]], [[x + 1, y + a * .5],
                                                                                              [x + w - 1, y + a * .5]], [[x + 1, y + h - a * .5],
                                                                                                                         [x + w - 1,
                                                                                                                          y + h - a * .5]]):
        L.cinta(np.array(q, float), a, mat, 1.6, None, filo=None, dentro=z, sube=.12, redondas=False)
    for i, j in ((a * .5, a * .5), (w - a * .5, a * .5), (a * .5, h - a * .5), (w - a * .5, h - a * .5)):
        L.pon(L.mancha(elipse(x + i, y + j, 1.7, n=12)), materia(mat).tinta, .8)
    return z


def barquito(L, x, y, s, dentro):
    """Barquito de carga: casco de tablas, caseta con chimenea, cajas amarradas y una pluma que sube la última."""
    f = lambda p: np.array(p, float) * s + [x, y]
    d = dict(dentro=dentro)
    # jarcia y mástil, detrás de la carga
    for a, b in (((86, -284), (-92, -166)), ((86, -284), (226, -100))):
        L.tinta(f([a, b]), 2.4, '#4a2a18', punta=None, **d)
    L.cinta(f([(86, -60), (86, -290)]), np.array([13, 8]) * s, 'nogal', 2.6, (2, 4, 4, .35), filo=None, **d)
    # banderín: nace del mástil y ondea
    L.forma(curva(f([(88, -288), (118, -296), (142, -284), (172, -290), (150, -272), (168, -254), (138, -256), (114, -264), (88, -258)]),
                  True,
                  10,
                  picos=(0, 3, 4, 5, 8)),
            'granate',
            tinta=2.6,
            sombra=None,
            sube=.10,
            **d)
    # vela cuadrada, inflada por el viento
    vela = curva(f([(30, -262), (86, -268), (142, -262), (150, -214), (138, -172), (86, -160), (34, -172), (22, -214)]), True, 12, picos=(0, 2, 4, 6))
    zv = L.forma(vela, 'crema', tinta=2.8, sombra=(3, 6, 5, .35), sube=.06, **d)
    for k, c in ((-226, '#22a9c0'), (-196, '#22a9c0')):
        L.tinta(curva(f([(18, k), (86, k + 9), (156, k)]), n=10), 11 * s, c, punta=None, dentro=zv, opaco=.80)
    for u in (52, 86, 120):
        L.tinta(curva(f([(u, -266), (u + (u - 86) * .22, -214), (u, -162)]), n=10), 1.5, '#a8875c', punta=(.1, .1), dentro=zv, opaco=.7)
    L.cinta(f([(22, -264), (150, -264)]), 7 * s, 'nogal', 2.2, None, filo=None, **d)
    for u in (30, 58, 114, 142):
        L.tinta(f([(u, -269), (u, -259)]), 4 * s, '#e8dabd', punta=None, **d)
    # chimenea, caseta y su techo
    z = L.cinta(f([(-122, -150), (-122, -214)]), 30 * s, 'granate', 2.8, (3, 4, 4, .35), redondas=False, **d)
    L.pon(L.mancha(f([(-140, -196), (-104, -196), (-104, -182), (-140, -182)])), '#fdf0cf', .95, dentro=z)
    L.forma(elipse(*f([(-122, -214)])[0], 17 * s, 5 * s), 'nogal', tinta=2.4, sombra=None, filo=None, sube=-.2, **d)
    L.forma(poligono(f([(-172, -150), (-84, -150), (-84, -56), (-172, -56)]), 4), 'crema', vol='placa', bisel=8, tinta=3, sombra=(3, 6, 5, .4), **d)
    for u in (-150, -128, -106):
        L.tinta(f([(u, -146), (u, -58)]), 1.4, '#a8875c', punta=None, opaco=.6, **d)
    for u in (-146, -108):
        L.forma(elipse(*f([(u, -106)])[0], 14 * s, 15 * s), 'laton', vol='placa', bisel=4, tinta=2.2, sombra=None, filo=None, **d)
        q = L.mancha(elipse(*f([(u, -106)])[0], 9 * s, 10 * s))
        L.pon(q, '#ffd76a', 1, dentro)
        L.pon(L.mancha(elipse(*f([(u - 3, -110)])[0], 4 * s, 3 * s, giro=-35)), '#fffdf0', .95, dentro)
    L.forma(curva(f([(-186, -148), (-176, -164), (-128, -170), (-80, -164), (-70, -148), (-128, -144)]), True, 10, picos=(0, 4)),
            'granate',
            tinta=3,
            sombra=(2, 6, 4, .45),
            **d)
    # carga
    caja_de_carga(L, *f([(-62, -116)])[0], 60 * s, 58 * s, **d)
    caja_de_carga(L, *f([(2, -110)])[0], 56 * s, 52 * s, 'miel', **d)
    caja_de_carga(L, *f([(-36, -170)])[0], 56 * s, 54 * s, 'miel', **d)
    for q in ([(-60, -118), (-10, -176), (22, -176), (60, -112)], ):
        L.tinta(curva(f(q), n=10), 3.4, '#3a2c1e', punta=None, **d)
        L.tinta(curva(f(q), n=10), 1.8, '#e8dabd', punta=None, **d)
    # costal con su amarre
    L.forma(curva(f([(66, -58), (62, -84), (72, -102), (80, -108), (98, -108), (106, -102), (118, -82), (114, -58)]), True, 10),
            'red',
            tinta=2.6,
            sombra=(2, 4, 4, .35),
            **d)
    L.tinta(curva(f([(76, -103), (89, -99), (102, -103)]), n=8), 4 * s, '#7a4a24', punta=None, **d)
    # barril
    zb = L.forma(curva(f([(130, -60), (125, -84), (131, -108), (165, -112), (171, -88), (166, -64)]), True, 10, picos=(0, 2, 3, 5)),
                 'rama',
                 tinta=2.6,
                 sombra=(2, 4, 4, .35),
                 **d)
    for v in (-100, -72):
        L.tinta(curva(f([(122, v + 2), (148, v + 4), (174, v - 2)]), n=8), 5 * s, '#c98f2f', punta=None, dentro=zb)
    # casco
    casco = curva(f([(-206, -86), (-204, -44), (-184, 14), (-130, 44), (120, 44), (182, 8), (222, -54), (246, -116), (196, -86), (90, -66),
                     (-40, -62), (-150, -70)]),
                  True,
                  14,
                  picos=(0, 7))
    zc = L.forma(casco, 'miel', tinta=3.8, sombra=(3, 6, 6, .35), redondo=.7, **d)
    abajo = L.mancha(np.concatenate([curva(f([(-260, -8), (-60, 6), (90, 4), (280, -44)]), n=14), f([(280, 90), (-260, 90)])]))
    m = Zona(L, zc.x0, zc.y0, L.cruce(zc, abajo))
    L.pinta(m, L.recorta(zc, L.infla(zc, .7), m), 'granate', dentro=dentro)
    L.tinta(curva(f([(-260, -8), (-60, 6), (90, 4), (280, -44)]), n=14), 5, '#fdf0cf', punta=None, dentro=zc)
    for k in (-44, -26):
        L.tinta(curva(f([(-250, k - 14), (-60, k), (90, k - 3), (280, k - 62)]), n=14), 1.8, materia('miel').tinta, punta=None, dentro=zc, opaco=.6)
    for u, v in ((-156, -40), (-96, -32), (-36, -28), (24, -28), (84, -32), (144, -44)):
        c = f([(u, v)])[0]
        L.forma(elipse(*c, 11 * s), 'laton', vol='placa', bisel=3, tinta=2, sombra=None, filo=None, **d)
        L.pon(L.mancha(elipse(*c, 6.6 * s)), '#0f4a66', 1, dentro)
        L.pon(L.mancha(elipse(c[0] - 2 * s, c[1] - 2.4 * s, 2.6 * s, 1.8 * s, giro=-35)), '#ffffff', .9, dentro)
    # regala clara a lo largo de la borda
    L.cinta(curva(f([(-212, -88), (-150, -73), (-40, -65), (90, -69), (196, -89), (252, -122)]), n=14),
            12 * s,
            'crema',
            2.8, (1, 5, 4, .4),
            filo=(3, .1, .16),
            **d)


def olas(L, orilla, hasta, colores, dentro, k0=.86, k1=.18):
    """Un cuerpo de agua: claro en la cresta y hondo hacia el fondo."""
    o = np.asarray(orilla, float)
    z = L.mancha(np.concatenate([o, [[o[-1, 0], hasta], [o[0, 0], hasta]]]))
    Y = z.xy[1]
    i = np.argsort(o[:, 0], kind='stable')
    alto = np.interp(z.xy[0], o[i, 0], np.minimum.accumulate(o[i, 1][::-1])[::-1] * 0 + o[i, 1])
    t = np.clip(k1 + (k0 - k1) * np.exp(-np.maximum(Y - alto, 0) / 58), 0, 1) + .05 * ruido(*z.m.shape, 70 * L.e, L.semilla())
    L.pon(z, rampa(colores)[(np.clip(t, 0, 1) * 511).astype(int)], 1, dentro)
    return z


def cresta(L, q, grueso, dentro, semilla=2, bolas=True):
    """Espuma que corre por el filo de la ola, con sus gotitas."""
    r = np.random.default_rng(semilla)
    q = densa(q, cada=2)
    L.tinta(q + [0, grueso * .55], grueso * 1.1, '#0f6f8a', punta=(.1, .1), dentro=dentro, opaco=.45)
    L.tinta(q, grueso, '#ffffff', punta=(.08, .08), minimo=.4, dentro=dentro)
    if bolas:
        for i in range(6, len(q) - 6, 13):
            b = grueso * r.uniform(.40, .85)
            c = q[i] + [r.uniform(-3, 3), b * .5]
            L.pon(L.mancha(elipse(*c, b, b * .8, n=24)), '#ffffff', 1, dentro)
            L.tinta(elipse(*c, b, b * .8, de=20, a=130, n=20), 1.4, '#7cc9d8', dentro=dentro, opaco=.8)


def trueque(px=1000):
    """Trueque de Marea: botella acostada con un barquito de carga, dos aguas y su amarre de red con dos moños."""
    L = Lamina(1400, 1120, px, semilla=21)
    T, cy = acostada(L), 520
    perfil = np.concatenate([
        curva([(76, 300), (76, 384), (94, 424), (176, 456), (250, 502), (273, 570)], n=16), [(274, 700), (274, 1120)],
        arco_de_abajo(274, 1140, .19)
    ])
    V = Vidrio(T, silueta(cy, perfil), 'mar', 25)
    V.cuerpo(sombra=(8, 6, 10, .4))
    hueco = de_canto(L, V.hueco)
    T.tinta(elipse(cy, 1142, 226, 226 * .19), 5, V.tono(.95), cerrada=True, vivo=0, dentro=V.hueco, opaco=.7)
    T.tinta(elipse(cy, 1146, 226, 226 * .19, de=180, a=360), 3, V.tono(.20), dentro=V.hueco, opaco=.5)
    # cielo dentro de la botella
    for x, y, r in ((560, 420, 90), (980, 360, 120), (760, 330, 80)):
        L.brillo(elipse(x, y, r, r * .5), 40, '#ffffff', .35)
    x = np.linspace(330, 1240, 260)
    atras = np.stack([x, 578 + 9 * np.sin(x / 34) + 5 * np.sin(x / 13 + 1)], 1)
    olas(L, atras, 900, ['#2fa6b4', '#62cdd0', '#97e4de', '#c6f5ec', '#eafffa'], hueco, .9, .35)
    cresta(L, atras, 6, hueco, 3, False)
    barquito(L, 832, 588, .98, hueco)
    # agua clara, por delante del casco
    clara = np.stack([x, 612 + 12 * np.sin(x / 46 + 1.2) + 6 * np.sin(x / 19)], 1)
    olas(L, clara, 900, AGUA_CLARA, hueco, .84, .34)
    for k, (dy, o) in enumerate(((26, .55), (44, .4))):
        L.tinta(clara[20:-20] + [18 * k, dy], 4 - k, '#d8fbf4', punta=(.3, .3), dentro=hueco, opaco=o)
    cresta(L, clara, 9, hueco, 5)
    # agua honda, con su ola en medio
    ola = curva([(330, 712), (430, 716), (530, 700), (620, 664), (690, 644), (750, 654), (780, 686), (770, 716), (745, 715), (749, 694), (728, 688),
                 (708, 712), (728, 736), (800, 738), (880, 712), (970, 694), (1060, 710), (1240, 690)],
                n=16)
    z2 = L.mancha(np.concatenate([ola, [[1240, 900], [330, 900]]]))
    Y, X = z2.xy[1], z2.xy[0]
    t = np.clip(.66 - .52 * paso(650, 790, Y) + .12 * np.sin(X / 90), .06, .9) + .05 * ruido(*z2.m.shape, 60 * L.e, 77)
    L.pon(z2, rampa(AGUA_HONDA)[(np.clip(t, 0, 1) * 511).astype(int)], 1, hueco)
    d2 = Zona(L, z2.x0, z2.y0, L.cruce(z2, hueco))
    for q, w, c, o in (([(440, 752), (570, 724), (650, 684),
                         (704, 662), (742, 670)], 6, '#7fdada', .75), ([(500, 776), (620, 742), (684, 704),
                                                                        (712, 684)], 5, '#4bb0bd', .8), ([(760, 768), (880, 744), (980, 730),
                                                                                                          (1100, 746)], 5, '#4bb0bd', .7)):
        L.tinta(curva(q, n=14), w, c, punta=(.4, .4), dentro=d2, opaco=o)
    cresta(L, ola[:np.argmin(np.abs(ola[:, 0] - 770) + np.abs(ola[:, 1] - 716))], 10, hueco, 7)
    cresta(L, ola[np.argmin(np.abs(ola[:, 0] - 728) + np.abs(ola[:, 1] - 736)):], 6, hueco, 8, False)
    for x_, y_, q in ((790, 640, 8), (806, 656, 5), (772, 628, 4), (816, 634, 4)):
        L.pon(L.mancha(elipse(x_, y_, q, n=20)), '#ffffff', .95, hueco)
        L.tinta(elipse(x_, y_, q, de=10, a=130, n=20), 1.6, '#4bb0bd', dentro=hueco)
    r = np.random.default_rng(6)
    for _ in range(15):
        c = (r.uniform(470, 1130), r.uniform(720, 776))
        b = r.uniform(4, 11)
        L.tinta(elipse(*c, b), 2, '#c9f6ee', cerrada=True, vivo=0, dentro=d2, opaco=.8)
        L.pon(L.mancha(elipse(c[0] - b * .35, c[1] - b * .35, b * .28, n=12)), '#ffffff', .9, d2)
    for c, q in (((940, 430), 17), ((560, 470), 14), ((1060, 520), 12), ((1000, 690), 12), ((500, 700), 11)):
        L.destello(*c, q)
    # vidrio por delante
    corcho_adentro(V, cy, 262, 64, 92, 'corcho')
    V.canto()
    V.ventana(560, 900, -1, 16, 46, .82, .5)
    V.ventana(940, 1050, -1, 18, 34, .6, .4)
    V.ventana(640, 1020, 1, 6, 9, .45, .6)
    V.contorno(6)
    # red sobre el hombro y sobre el asiento, cada una sujeta a su cordel
    C = Torno(cy, np.concatenate([curva([(82, 392), (96, 424), (178, 456), (253, 502), (277, 570)], n=16), [(278, 1126)]]), .19)
    a0, a1, b0, b1 = C.en(404), C.en(560), C.en(1062), C.en(1130)
    red_de_pesca(T, lambda u, v: C.punto(a0 + (a1 - a0) * v, -90 + 180 * u), 9, 4, 6)
    red_de_pesca(T, lambda u, v: C.punto(b0 + (b1 - b0) * v, -90 + 180 * u), 9, 2, 6)
    for altura in (560, 1062):
        vuelta_de_cordel(T, C, altura, 16, 'red')
        vuelta_de_cordel(T, C, altura + 15, 16, 'red')
    # tapón de perla y cuello
    ri = boca_de_frasco(T, cy, 262, 78, 'mar', 40, 18, .19)
    perla_en_boca(T, cy, 262, 94, ri, .19)
    K = Torno(cy, [(80, 340), (80, 384)], .19)
    for altura in (346, 361, 376):
        vuelta_de_cordel(T, K, altura, 15, 'red')
    c = K.punto(K.en(361), 20)[::-1]
    dije(L, c, c[0] - 12, c[1] + 214, 'moneda', 46, 'red')
    lazada(L, c, 118, 15, 'red', giro=6, semilla=4)
    for altura, g, s in ((567, 58, 84), (1069, 58, 84)):
        q = C.punto(C.en(altura), g)[::-1]
        lazada(L, q, s, 13, 'red', giro=-6, semilla=int(altura))
    return L.encuadra(.035)
