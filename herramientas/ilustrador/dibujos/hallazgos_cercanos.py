"""Los secretos escondidos en los mapas: Centro, Aurora, Caldera, Coralina y el mapa del mundo."""
import numpy as np

import materiales  # noqa: F401 (registra maderas, telas, metales y mar)
from adornos import corazon
from cielos import carita, lucecitas
from invierno import nevado, une
from lamina import MATERIAS, Lamina, Materia, Zona, caja, curva, densa, elipse, espiral, gira, hexa, materia, paso
from mar import burbuja, caracola, coral, estrella_de_mar
from mecanica import engranaje, remaches
from naturaleza import Hoja, corteza, hoja, musgo, pasto, piedra
from orfebre import estrella, perla
from plumas import follaje
from rincones import nota, ondas, terron
from vidrio import concha

MATERIAS.update({
    'tejido-aurora': Materia(['#0c6c6a', '#16938a', '#2cc0a6', '#62e0be', '#a8f4da', '#effff6'], brillo=.12, fino=14, rebote='#d8a0ff', tinta='#0a3a4c', escalones=.3, agua=.04),
    'pared-roca': Materia(['#3c3048', '#5a4a68', '#7d6b8a', '#a08eab', '#c8b8d0', '#efe6f2'], rebote='#ffb070', tinta='#241a30', escalones=.45, agua=.10),
    'hielo-hondo': Materia(['#122a72', '#1e429c', '#3266c8', '#5a92e6', '#a0c8fa', '#eaf6ff'], brillo=.35, fino=18, rebote='#c0a0ff', tinta='#101f56', escalones=.3, agua=.08),
    'arenita': Materia(['#c08a4a', '#dcac68', '#f0c98c', '#fbe0b0', '#fff0d2', '#fffbf0'], rebote='#ffc0a0', tinta='#7a4a1c', escalones=.3, agua=.05),
})
CONSTELACION = ((-250, 60), (-150, -70), (-30, -20), (60, -120), (190, -60), (130, 70), (-10, 110))                     # la misma bajo el hielo y en la duna
TRAZOS = ((0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 2), (5, 6))


def _letra(L, trazos, x, y, k, grueso, dentro):
    """Letra tallada: el surco oscuro con su canto de luz."""
    for t in trazos:
        q = curva(np.array(t, float) * k + [x, y], n=10) if len(t) > 2 else np.array(t, float) * k + [x, y]
        L.tinta(q + [2.5, 3], grueso, '#ffe2b0', dentro=dentro, punta=(.08, .08))
        L.tinta(q, grueso * .85, '#4e240c', dentro=dentro, punta=(.08, .08))


# ---------- Centro de Mitopía ----------


def _pie_del_arbol(L):
    """El arranque del Gran Árbol con sus raíces; hacia arriba se desvanece."""
    tronco = curva([(250, 90), (290, 330), (250, 560), (150, 700), (54, 804), (200, 832), (330, 812), (500, 850), (680, 812), (810, 836), (946, 800), (850, 690), (752, 560), (712, 330), (756, 90)], True, 14, picos=(0, 14))
    z = L.forma(tronco, 'raiz', tinta=10, sombra=(4, 14, 13, .34), redondo=.7)
    for q in ([(296, 100), (330, 330), (292, 560), (196, 720), (110, 796)], [(352, 96), (372, 240), (356, 330)], [(704, 100), (672, 330), (712, 560), (806, 716), (890, 792)], [(640, 98), (630, 220), (648, 310)], [(500, 96), (494, 170), (506, 236)], [(256, 640), (238, 730), (268, 808)], [(748, 640), (766, 730), (738, 808)]):
        e = curva(q, n=16)
        L.tinta(e + [5, 3], 5, '#d8a070', dentro=z, opaco=.6)
        L.tinta(e, 7, materia('raiz').tinta, dentro=z, opaco=.75, punta=(.2, .45))
    corte = L.mancha(np.array([(200, 60), (800, 60), (800, 190), (200, 190)], float))                                  # el tronco sigue hacia arriba: se desvanece
    corte.m = corte.m * (1 - paso(96, 186, corte.xy[1]))
    v = L.c[corte.y0:corte.y0 + corte.alto, corte.x0:corte.x0 + corte.ancho]
    v *= (1 - corte.m)[..., None]
    return z


def isla_1(px=1024):
    """La hoja que canta: asomada entre las raíces del Gran Árbol, con sus notas."""
    L = Lamina(1000, 1000, px, semilla=701)
    terron(L, 780, 440, 120)
    _pie_del_arbol(L)
    for s, p, w in ((-1, [(296, 420), (236, 600), (190, 720), (92, 846)], [96, 84, 66, 34]), (1, [(704, 420), (764, 600), (812, 720), (908, 846)], [96, 84, 66, 34])):
        corteza(L, curva(p, n=18), w, 'raiz', 8, vetas=4, nudos=1, semilla=5 + s, nace=.45)
    for q in ([(300, 390), (262, 500), (226, 610)], [(700, 390), (738, 500), (774, 610)]):
        musgo(L, curva(q, n=14), tinta=5, semilla=3, sombra=None)
    h = Hoja((500, 850), (520, 262), 330, comba=-.08, nervios=6)
    L.halo(L.mancha(elipse(510, 540, 220, 280)), 40, '#fff2a0', .9)
    hoja(L, h, 'olivo', tinta=10, sombra=(5, 16, 15, .32))
    carita(L, 508, 566, 1.05, 'feliz', '#163a1c', '#ff9a8c')
    L.pon(L.mancha(elipse(508, 626, 25, 30)), '#5a1420')                                                             # canta: la boca abierta
    L.pon(L.mancha(elipse(508, 642, 16, 12)), '#ff8a90')
    L.tinta(elipse(508, 626, 25, 30), 7, '#163a1c', cerrada=True)
    nota(L, 150, 372, 1.15, 'oro-vivo', True, -8, 7)
    nota(L, 858, 330, 1.15, 'corazon', False, 10, 7)
    nota(L, 900, 560, .74, 'oro-vivo', False, 6, 6)
    nota(L, 96, 590, .74, 'mar-azul', False, -8, 6)
    pasto(L, 372, 846, 54, 6, 38, 13, tinta=5)
    pasto(L, 648, 850, 50, 6, 38, 13, tinta=5, semilla=4)
    lucecitas(L, ((180, 200, 28), (830, 176, 24), (210, 480, 18)))
    return L.encuadra(crece=(.9, 1.04))


def isla_2(px=1024):
    """Iniciales en la banca: un corazón tallado en el respaldo y el sol del primer día."""
    L = Lamina(1000, 1000, px, semilla=702)
    terron(L, 812, 446, 104)
    for x in (236, 764):                                                                                             # patas de atrás y soportes
        L.cinta(np.array([(x, 300), (x, 640)]), [40, 40], 'fierro', tinta=8, sombra=(4, 10, 9, .3), redondas=False)
    r = np.random.default_rng(3)

    def tabla(x0, y0, x1, y1, v=0.0):
        z = L.forma(caja(x0, y0, x1 - x0, y1 - y0, 16), 'madera-clara', vol='placa', bisel=12, tinta=8, sombra=(3, 12, 10, .34), sube=v)
        for _ in range(5):
            y, x, l = r.uniform(y0 + 18, y1 - 18), r.uniform(x0 + 30, x1 - 220), r.uniform(120, 260)
            L.tinta(curva([(x, y), (x + l * .5, y + r.uniform(-5, 5)), (x + l, y)]), 4.2, '#9a5e28', dentro=z, opaco=.55, punta=(.4, .4))
        remaches(L, [(x0 + 96, (y0 + y1) / 2), (x1 - 96, (y0 + y1) / 2)], 10, 'oro-vivo', 4)
        return z

    tabla(120, 246, 880, 322, .03)
    ancha = tabla(120, 336, 880, 510)
    for dy, dx, g in ((0, 0, 15), ):
        q = corazon(500 + dx, 424 + dy, 104)
        L.tinta(q + [3, 3.5], g, '#ffe2b0', cerrada=True, vivo=0, dentro=ancha)
        L.tinta(q, g * .85, '#4e240c', cerrada=True, vivo=0, dentro=ancha)
    _letra(L, ([(-26, 34), (0, -34), (26, 34)], [(-15, 10), (15, 10)]), 446, 408, .82, 11, ancha)
    _letra(L, ([(-13, 0), (13, 0)], [(0, -13), (0, 13)]), 500, 410, .84, 9, ancha)
    _letra(L, ([(-28, 34), (-24, -34), (0, 8), (24, -34), (28, 34)], ), 556, 408, .80, 11, ancha)
    _letra(L, ([(-50, 0), (50, 0)], ), 700, 456, 1, 9, ancha)                                                         # el amanecer del primer día
    L.tinta(elipse(700, 456, 28, 28, de=180, a=360), 9, '#4e240c', dentro=ancha)
    for g in (-64, -32, 0, 32, 64):
        L.tinta(gira(np.array([(0, -40), (0, -60)], float), g) + [700, 456], 7, '#4e240c', dentro=ancha)
    for s in (-1, 1):                                                                                                # brazos y patas de fierro
        x = 500 + s * 330
        L.cinta(curva([(x, 700), (x + s * 34, 760), (x + s * 14, 830), (x + s * 48, 866)], n=14), [42, 36, 34, 30], 'fierro', tinta=8, sombra=(3, 9, 8, .3))
        L.cinta(curva([(x - s * 18, 470), (x + s * 54, 484), (x + s * 74, 548), (x + s * 40, 604), (x + s * 48, 660)], n=16), [38, 40, 38, 34], 'fierro', tinta=8, sombra=(4, 12, 10, .3))
    sill = L.forma(curva([(120, 612), (880, 612), (916, 684), (84, 684)], True, 4, picos=(0, 1, 2, 3)), 'madera-clara', vol=(0, -.55, 1), tinta=8, sombra=(3, 16, 14, .36), sube=.05)
    for y, d in ((636, 14), (660, 26)):
        L.tinta(np.array([(120 - d, y), (880 + d, y)]), 6, '#7a4418', dentro=sill, punta=None)
    L.forma(caja(82, 682, 836, 40, 10), 'madera-oscura', vol='placa', bisel=9, tinta=8, sombra=(2, 12, 10, .36))
    for a, b, w, m in (((236, 650), (330, 628), 44, 'olivo'), ((720, 660), (650, 634), 40, 'estrella-naranja')):
        hoja(L, Hoja(a, b, w, comba=.14, nervios=4), m, tinta=6, sombra=(1, 6, 5, .3))
    for x, k in ((176, 1), (500, 3), (830, 2)):
        pasto(L, x, 866, 48, 6, 40, 12, tinta=5, semilla=k)
    lucecitas(L, ((86, 240, 26), (914, 214, 32), (606, 306, 20), (384, 520, 18)))
    return L.encuadra(crece=(.9, 1.04))


def isla_3(px=1024):
    """La puertecita del tronco: del tamaño de un ratón, con luz del otro lado."""
    L = Lamina(1000, 1000, px, semilla=703)
    terron(L, 806, 450, 112)
    _pie_del_arbol(L)
    arco = lambda r, y0, y1: np.concatenate([elipse(500, y0, r, r, de=180, a=360, n=60), [(500 + r, y1), (500 - r, y1)]])
    L.forma(arco(196, 520, 822), 'madera-oscura', vol='placa', bisel=18, tinta=9, sombra=(3, 12, 11, .4))
    for g in np.linspace(-78, 78, 7):                                                                                 # dovelas del marco
        a, b = gira([(0, -156)], g)[0] + [500, 520], gira([(0, -192)], g)[0] + [500, 520]
        L.tinta(np.array([a, b]), 6, materia('madera-oscura').tinta, punta=(.1, .1))
    L.halo(L.mancha(arco(150, 520, 822)), 26, '#ffe08a', .01)
    puerta = L.forma(arco(152, 520, 818), 'fieltro-rojo', vol='placa', bisel=15, tinta=8.5, sombra=None)
    for x in (398, 449, 500, 551, 602):
        L.tinta(np.array([(x, 372), (x, 818)]), 5.5, materia('fieltro-rojo').tinta, dentro=puerta, punta=None, opaco=.7)
    L.forma(elipse(500, 502, 66), 'oro-vivo', tinta=7, sombra=(2, 7, 6, .35))
    vent = L.mancha(elipse(500, 502, 46))
    L.pon(vent, '#ffd75a')
    L.pon(L.mancha(elipse(500, 516, 30)), '#fff6c0', .9, dentro=vent)
    L.tinta(np.array([(500, 456), (500, 548)]), 9, '#8a4a10', dentro=vent, punta=None)
    L.tinta(np.array([(454, 502), (546, 502)]), 9, '#8a4a10', dentro=vent, punta=None)
    L.tinta(elipse(500, 502, 46), 6, '#6e420a', cerrada=True)
    for y in (610, 744):                                                                                              # bisagras
        L.forma(curva([(350, y - 15), (430, y - 13), (470, y), (430, y + 13), (350, y + 15)], True, 8, picos=(0, 2, 4)), 'fierro', vol='placa', bisel=7, tinta=6, sombra=(1, 6, 5, .35))
        remaches(L, [(376, y), (418, y)], 8, 'plata', 3.4)
    perla(L, 604, 680, 22, 'oro-vivo', 6.5, (2, 7, 6, .4))
    corteza(L, curva([(690, 560), (730, 522), (724, 480)]), [22, 18, 12], 'raiz', 6, vetas=1, semilla=3)                 # rama con su farolito
    L.tinta(np.array([(724, 486), (724, 520)]), 6, '#4a2a16', punta=None)
    L.halo(L.mancha(elipse(724, 566, 40)), 30, '#ffe08a', .8)
    L.forma(elipse(724, 566, 30, 38), 'sol', tinta=6, sombra=None)
    for y, w in ((526, 26), (604, 24)):
        L.forma(caja(724 - w, y - 8, w * 2, 17, 7), 'fierro', vol='placa', bisel=5, tinta=5, sombra=None)
    L.forma(curva([(330, 836), (500, 812), (670, 836), (640, 884), (500, 900), (360, 884)], True, 12), 'piedra', tinta=8, sombra=(1, 8, 8, .35))
    for x, y, k in ((256, 812, 1), (206, 846, .66), (812, 836, .8)):                                                    # honguitos
        L.forma(curva(np.array([(-13, 0), (13, 0), (17, 50), (-17, 50)], float) * k + [x, y], True, 8), 'azucar', tinta=6, sombra=(1, 6, 5, .3))
        s = L.forma(curva(np.array([(-54, 8), (-36, -36), (0, -52), (36, -36), (54, 8), (0, 18)], float) * k + [x, y], True, 10), 'corazon', tinta=6.5, sombra=(1, 7, 6, .3))
        for a, b, r in ((-20, -18, 9), (10, -32, 8), (26, -8, 8)):
            L.pon(L.mancha(elipse(x + a * k, y + b * k, r * k)), '#fffaf0', dentro=s)
    pasto(L, 384, 902, 40, 6, 40, 11, tinta=5)
    pasto(L, 700, 890, 46, 6, 40, 11, tinta=5, semilla=5)
    lucecitas(L, ((150, 480, 28), (846, 420, 30), (838, 636, 18)))
    return L.encuadra(crece=(.9, 1.04))


# ---------- Aldea Aurora ----------


def aurora_1(px=1024):
    """El trineo olvidado: medio enterrado en la nieve, con sus cascabeles y la tabla de la estrella."""
    L = Lamina(1000, 1000, px, semilla=711)
    terron(L, 770, 450, 128, 'nieve-blanda', 'hielo')
    L.cinta(curva([(236, 640), (420, 652), (640, 650), (812, 634)]), [26, 28, 26], 'madera-oscura', tinta=8, sombra=(3, 10, 9, .3), dentro=None)   # patín del fondo
    for x in (318, 500, 682):                                                                                          # montantes
        for dx in (0, 26):
            L.cinta(np.array([(x + dx * .5, 556), (x + dx, 742)]), [24, 22], 'madera-oscura', tinta=7, sombra=(2, 8, 7, .3))
    patin = curva([(150, 460), (112, 520), (128, 640), (230, 742), (420, 768), (660, 768), (836, 742)], n=20)
    L.cinta(patin, [26, 32, 34, 34, 32, 26], 'corazon', tinta=9, sombra=(4, 14, 13, .34))
    L.tinta(curva([(140, 520), (152, 632), (244, 722), (420, 746)]), 6, '#ffffff', opaco=.7)
    asiento = [(198, 500), (770, 484), (858, 560), (196, 580)]
    for i in range(4):                                                                                                # tablas del asiento
        t0, t1 = i / 4, (i + 1) / 4 - .025
        a, b, c, d = [np.array(p, float) for p in asiento]
        q = np.array([a + (d - a) * t0, b + (c - b) * t0, b + (c - b) * t1, a + (d - a) * t1])
        L.forma(densa(q, True), 'madera-clara', vol='placa', bisel=8, tinta=7, sombra=(2, 9, 8, .3))
    L.forma(caja(190, 574, 676, 26, 9), 'madera-oscura', vol='placa', bisel=7, tinta=7, sombra=(2, 9, 8, .3))
    L.cinta(curva([(196, 520), (170, 470), (150, 430), (190, 390), (232, 410)], n=16), [30, 30, 26, 20], 'madera-oscura', tinta=8, sombra=(2, 8, 7, .3))
    # respaldo con su tabla
    for x in (700, 800):
        L.cinta(np.array([(x, 510), (x + 24, 300)]), [28, 26], 'madera-oscura', tinta=8, sombra=(3, 10, 9, .3))
    tb = L.forma(gira(caja(-148, -62, 296, 124, 20), -3) + [750, 344], 'madera-clara', vol='placa', bisel=13, tinta=8.5, sombra=(3, 13, 11, .36))
    estrella(L, 658, 350, 40, 'oro-claro', 5.5, giro=-8, sombra=(1, 4, 3, .3))
    for i, (w, y) in enumerate(((132, 322), (118, 346), (84, 370))):                                                   # el letrero, ya gastado
        x = np.linspace(716, 716 + w, 40)
        L.tinta(np.stack([x, y - i * 1.2 + 5 * np.sin(x * .32 + i)], 1), 5.5, '#6b3a16', dentro=tb, punta=(.05, .1), opaco=.85)
    cuerda = curva([(168, 446), (90, 560), (100, 700), (200, 830), (330, 858)], n=20)
    L.cinta(cuerda, [15, 15], 'fieltro-rojo', tinta=5.5, sombra=(2, 6, 5, .3))
    L.cinta(elipse(362, 860, 32, 21, de=0, a=350), [15, 15], 'fieltro-rojo', tinta=5.5, sombra=(1, 5, 4, .3))
    for u in (.18, .40, .62):                                                                                          # cascabeles
        p = cuerda[int(u * (len(cuerda) - 1))]
        L.forma(elipse(p[0], p[1] + 24, 28), 'oro-vivo', tinta=6.5, sombra=(2, 7, 6, .35))
        L.tinta(elipse(p[0], p[1] + 26, 26, 8, de=0, a=180), 4.5, '#6e420a')
        L.pon(L.mancha(elipse(p[0], p[1] + 40, 6)), '#4a2a08')
        L.pon(L.mancha(elipse(p[0] - 10, p[1] + 14, 8, 6)), '#ffffff', .9)
    for q, h, g in (([(206, 512), (340, 500), (470, 498)], 34, 4), ([(618, 288), (740, 278), (872, 274)], 36, 4), ([(560, 574), (700, 574), (850, 572)], 24, 3)):
        nevado(L, curva(q, n=12), h, 20, g, semilla=len(q) + g, tinta=6)
    L.forma(curva([(470, 822), (560, 742), (700, 724), (850, 742), (926, 806), (820, 862), (640, 872)], True, 14), 'nieve-blanda', tinta=7.5, sombra=(1, 6, 6, .2), redondo=.6)
    lucecitas(L, ((420, 330, 30), (300, 250, 22), (560, 226, 24), (900, 500, 18)), '#6a9ad8', '#ffffff')
    return L.encuadra(crece=(.9, 1.04))


def aurora_2(px=1024):
    """Hielo con estrellas: una ventana en el lago, y abajo un cielo que no es el de arriba."""
    L = Lamina(1000, 1000, px, semilla=712)
    L.forma(curva([(60, 560), (100, 420), (240, 320), (420, 280), (620, 286), (800, 350), (916, 470), (936, 600), (860, 730), (700, 812), (500, 838), (290, 812), (130, 720)], True, 16), 'nieve-blanda', tinta=9, sombra=(4, 18, 18, .28), redondo=.5)
    lago = curva([(150, 560), (190, 450), (320, 382), (500, 356), (690, 378), (824, 460), (852, 566), (800, 676), (660, 744), (490, 764), (310, 740), (186, 668)], True, 16)
    z = L.forma(lago, 'hielo-hondo', vol=(0, -.12, 1), tinta=8, sombra=None)
    X, Y = z.xy
    for cx, cy, a, b, col, o in ((330, 640, 190, 70, '#8a5cf0', .55), (640, 640, 210, 80, '#2cc0c0', .5), (520, 480, 240, 60, '#5a7cf0', .5)):    # aurora de abajo
        L.pon(Zona(L, z.x0, z.y0, np.exp(-(((X - cx) / a)**2 + ((Y - cy) / b)**2)).astype(np.float32) * z.m), col, o)
    r = np.random.default_rng(8)
    for _ in range(70):
        x, y = r.uniform(180, 830), r.uniform(380, 750)
        L.pon(L.mancha(elipse(x, y, r.uniform(1.6, 4.4))), '#eaf4ff', r.uniform(.5, 1), dentro=z)
    pts = [np.array([500 + a * 1.06, 566 + b * .92]) for a, b in CONSTELACION]
    for i, j in TRAZOS:
        L.tinta(np.array([pts[i], pts[j]]), 5.5, '#bfe6ff', dentro=z, opaco=.8, punta=(.12, .12))
    for i, p in enumerate(pts):
        L.brillo(elipse(*p, 24), 15, '#dff4ff', .7)
        estrella(L, *p, 36 if i in (2, 3) else 28, 'oro-claro', 5, giro=(i * 13) % 30 - 12, sombra=None)
    for q in ([(196, 520), (284, 470), (330, 482), (400, 420)], [(330, 482), (346, 540)], [(806, 600), (740, 650), (690, 640), (640, 716)], [(740, 650), (752, 700)]):    # grietas
        L.tinta(np.array(q, float) + [3, 3], 4, '#ffffff', dentro=z, opaco=.9, punta=(.1, .5))
        L.tinta(np.array(q, float), 4, '#a8d8ff', dentro=z, opaco=.8, punta=(.1, .5))
    for a, b, w in (((250, 636), (430, 460), 30), ((300, 660), (470, 494), 12), ((640, 470), (730, 400), 22)):                # reflejos del hielo
        u = (np.array(b, float) - a) / np.linalg.norm(np.array(b, float) - a)
        n = np.array([-u[1], u[0]]) * w / 2
        L.pon(L.mancha(np.array([a - n, a + n, b + n, b - n])), '#ffffff', .22, dentro=z)
    L.tinta(lago, 8, materia('hielo-hondo').tinta, cerrada=True, vivo=.3)
    nevado(L, curva([(150, 560), (190, 450), (320, 382), (500, 356), (690, 378), (824, 460), (852, 560)], n=14), 44, 26, 11, semilla=4, tinta=6.5)
    for x, y, k in ((196, 330, 1), (298, 280, .74), (812, 322, .92)):                                                  # pinitos de la orilla
        L.cinta(np.array([(x, y + 34 * k), (x, y)]), [20 * k, 18 * k], 'madera-oscura', tinta=6, sombra=None)
        for i, (w, h, dy) in enumerate(((78, 84, 0), (62, 74, -50), (44, 66, -98))):
            q = curva(np.array([(-w, 10), (0, -h), (w, 10), (w * .5, 24), (0, 14), (-w * .5, 24)], float) * k + [x, y + dy * k], True, 8, picos=(0, 1, 2))
            L.forma(q, 'verde', tinta=6.5, sombra=(1, 6, 5, .3))
            L.forma(curva(np.array([(-w * .44, -h * .40), (0, -h), (w * .44, -h * .40), (w * .2, -h * .28), (0, -h * .44), (-w * .2, -h * .28)], float) * k + [x, y + dy * k], True, 8, picos=(0, 1, 2)), 'nieve-blanda', tinta=4.6, sombra=None)
            del i
    lucecitas(L, ((500, 236, 32), (620, 200, 20), (400, 208, 20), (90, 800, 22), (906, 790, 24)), '#6a9ad8', '#ffffff')
    return L.encuadra(crece=(.9, 1.04))


def _manopla(L, x, y, k, lado, giro):
    """Guante de una sola pieza con su pulgar, rayado con los colores de la aurora."""
    f = lambda p: gira(np.asarray(p, float) * [lado, 1] * k, giro) + [x, y]
    pulgar = f(curva([(84, 60), (120, -6), (168, -40), (204, -14), (190, 46), (142, 104), (92, 136)], True, 12))
    zp = L.forma(pulgar, 'tejido-aurora', tinta=9, sombra=(4, 13, 12, .32))
    cuerpo = f(curva([(-102, 150), (-118, 20), (-108, -110), (-62, -196), (4, -220), (70, -194), (108, -104), (112, 20), (100, 150)], True, 14, picos=(0, 8)))
    z = L.forma(cuerpo, 'tejido-aurora', tinta=9, sombra=(4, 15, 14, .32), redondo=.8)
    for zona in (z, zp):
        X, Y = zona.xy
        q = gira(np.stack([X.ravel() - x, Y.ravel() - y], 1), -giro) / k
        v = q[:, 1].reshape(X.shape) + 13 * np.sin(q[:, 0].reshape(X.shape) * .052)
        for c, m, w in (('#8a5cf0', -150, 27), ('#ff7ac0', -92, 25), ('#ffd75a', -44, 16), ('#8a5cf0', 14, 22), ('#ff7ac0', 66, 24), ('#ffd75a', 110, 15)):
            capa = Zona(L, zona.x0, zona.y0, (zona.m * np.clip((w - np.abs(v - m)) / 4, 0, 1)).astype(np.float32))
            L.pon(capa, c, .72)
    for j in range(-10, 8):                                                                                            # puntadas en espiga
        yy = j * 22
        for i in range(-6, 7):
            a = f([(i * 18 - 8, yy - 7), (i * 18, yy + 4), (i * 18 + 8, yy - 7)])
            L.tinta(a, 3.2 * k, '#0a3a4c', dentro=z, opaco=.30, punta=(.2, .2))
    L.tinta(f(curva([(-84, -96), (-46, -166), (10, -188)])), 10 * k, '#ffffff', dentro=z, opaco=.65)
    L.tinta(cuerpo, 9, materia('tejido-aurora').tinta, cerrada=True, vivo=.45)
    bolas_ = [elipse(-104 + i * 34.6, 176 + 7 * np.sin(i * 1.3), 40, 44) for i in range(7)]
    puno = une(*[f(b) for b in bolas_], fino=4)
    puno = puno[0] if isinstance(puno, list) else puno
    zz = L.forma(puno, 'nieve-blanda', tinta=8, sombra=(2, 9, 8, .3), redondo=.8)
    for i in range(1, 7):
        L.tinta(f(curva([(-121 + i * 34.6, 160), (-125 + i * 34.6, 180), (-119 + i * 34.6, 200)])), 4.5 * k, '#8aa4cc', dentro=zz, opaco=.7, punta=(.4, .4))
    return f([(0, 214)])[0]


def aurora_3(px=1024):
    """Guantes de mil colores: un par tejido con hilos de aurora, unido por su cordón y todavía tibio."""
    L = Lamina(1000, 1000, px, semilla=713)
    L.halo(L.mancha(elipse(500, 500, 340, 270)), 60, '#c8f6e8', .8)
    c = curva([(320, 730), (344, 880), (420, 920), (500, 856), (580, 920), (656, 880), (680, 730)], n=22)
    L.cinta(c, [20, 20], 'algodon-rosa', tinta=6.5, sombra=(2, 8, 7, .3))
    a = _manopla(L, 334, 500, 1.12, -1, -5)
    b = _manopla(L, 666, 500, 1.12, 1, 5)
    for p in (a, b):
        perla(L, *p, 19, 'oro-vivo', 6, (1, 5, 4, .3))
    for x, y, h in ((300, 170, 100), (504, 206, 88), (704, 170, 100)):                                                    # calorcito
        L.tinta(curva([(x, y), (x - 24, y - h * .3), (x + 18, y - h * .62), (x - 6, y - h)]), 13, '#ffb48a', punta=(.3, .5), opaco=.9)
    lucecitas(L, ((106, 268, 30), (896, 260, 34), (500, 660, 26), (96, 690, 20), (908, 690, 22)))
    return L.encuadra(crece=(.9, 1.04))


# ---------- Caldera de Engranes ----------


def caldera_1(px=1024):
    """El engrane que late: gira solo, con un corazón en medio."""
    L = Lamina(1000, 1000, px, semilla=721)
    L.halo(L.mancha(elipse(500, 480, 330)), 56, '#ffd0a0', .9)
    ondas(L, 500, 480, (404, 446), -26, 26, '#ff8a6a', 15)
    ondas(L, 500, 480, (404, 446), 154, 206, '#ff8a6a', 15)
    engranaje(L, 232, 780, 122, 9, 'cobre-vivo', 10, tinta=7.5)
    engranaje(L, 772, 790, 104, 8, 'cobre-vivo', 4, tinta=7.5)
    engranaje(L, 500, 480, 336, 14, 'laton-vivo', 6, tinta=11, radios=0)
    L.forma(elipse(500, 480, 226), 'cobre-vivo', vol='placa', bisel=16, tinta=8, sombra=None)
    L.forma(elipse(500, 480, 186), 'roca-noche', vol=(0, .1, 1), tinta=7, sombra=None)
    L.brillo(elipse(500, 480, 90), 46, '#ff7a4a', .75)
    remaches(L, [np.array([500, 480]) + 206 * np.array([np.cos(np.radians(g)), np.sin(np.radians(g))]) for g in range(0, 360, 30)], 9, 'laton-vivo', 4)
    q = corazon(500, 478, 138)
    L.forma(q, 'corazon', tinta=9, sombra=(3, 12, 11, .45))
    L.pon(L.mancha(elipse(446, 428, 30, 18, -36)), '#ffffff', .9)
    L.pon(L.mancha(elipse(414, 468, 9, 11)), '#ffffff', .85)
    pulso = np.array([(388, 494), (440, 494), (462, 454), (492, 552), (522, 430), (546, 494), (612, 494)], float)
    L.tinta(pulso, 11, '#fff0f0', punta=(.1, .1))
    lucecitas(L, ((190, 200, 32), (812, 180, 34), (500, 906, 24), (110, 560, 18)))
    return L.encuadra(crece=(.9, 1.04))


def caldera_2(px=1024):
    """Mapa de túneles: dibujado en la roca, baja y baja hasta el Gran Árbol."""
    L = Lamina(1000, 1000, px, semilla=722)
    roca = curva([(130, 160), (260, 84), (450, 96), (640, 60), (840, 130), (916, 320), (884, 520), (926, 720), (820, 884), (610, 902), (420, 930), (200, 890), (84, 720), (112, 520), (70, 330)], True, 7)
    z = L.forma(roca, 'pared-roca', vol='placa', bisel=42, tinta=11, sombra=(5, 18, 17, .34))
    for q in ([(120, 330), (190, 360), (176, 440)], [(884, 400), (820, 430), (846, 506)], [(220, 880), (250, 810), (206, 760)], [(836, 850), (790, 800), (828, 748)], [(640, 78), (622, 130), (668, 160)]):
        L.tinta(np.array(q, float) + [4, 4], 6, '#efe0f4', dentro=z, opaco=.45, punta=(.1, .5))
        L.tinta(np.array(q, float), 7, materia('pared-roca').tinta, dentro=z, opaco=.8, punta=(.1, .5))
    tunel = curva([(300, 190), (430, 210), (560, 190), (690, 226), (706, 320), (590, 368), (430, 352), (304, 396), (300, 500), (420, 548), (560, 536), (662, 580), (640, 650), (560, 676)], n=16)
    ramas = ([(690, 226), (790, 210)], [(304, 396), (210, 420), (196, 500)], [(420, 548), (330, 610), (240, 620)], [(662, 580), (770, 600), (800, 660)])
    for g, c, o in ((56, '#35263f', .55), (40, '#ffe9c8', .95), (24, '#7a5a80', .35)):                                    # trazo de gis, ancho como un túnel
        for q in ramas:
            L.tinta(curva(q, n=12) if len(q) > 2 else np.array(q, float), g * .74, c, dentro=z, opaco=o, punta=(.02, .12))
        L.tinta(tunel, g, c, dentro=z, opaco=o, punta=(.02, .02))
    for x, y in ((210, 500), (240, 620), (800, 660), (792, 210)):
        L.tinta(np.array([(x - 18, y - 18), (x + 18, y + 18)]), 8, '#ff9a5a', dentro=z)
        L.tinta(np.array([(x + 18, y - 18), (x - 18, y + 18)]), 8, '#ff9a5a', dentro=z)
    L.forma(elipse(300, 190, 46), 'laton-vivo', tinta=7, sombra=(1, 5, 4, .35))                                           # la entrada
    L.pon(L.mancha(np.concatenate([elipse(300, 190, 24, 26, de=180, a=360, n=30), [(324, 210), (276, 210)]])), '#35263f')
    # el Gran Árbol, abajo de todo
    a = np.array([500., 770.])
    L.brillo(elipse(a[0], a[1] - 20, 120, 100), 44, '#ffe08a', .7)
    for s in (-1, 1):
        corteza(L, curva([a + [s * 6, 64], a + [s * 44, 98], a + [s * 118, 106]]), [26, 20, 9], 'raiz', 6, vetas=1, semilla=3 + s)
    corteza(L, curva([a + [0, 100], a + [-4, 50], a + [2, -20]]), [62, 40, 34], 'raiz', 6.5, vetas=2, semilla=6)
    follaje(L, [(a[0], a[1] - 48, 124, 62), (a[0] - 72, a[1] - 18, 62, 42), (a[0] + 72, a[1] - 18, 62, 42)], ('#5ca044', '#8ccc58', '#c0ea84', '#f2ffc8'), n=150, largo=36, ancho=19, semilla=4, tinta=4, color_tinta='#24481c')
    # el pico y la lámpara de quien pasó por ahí
    L.cinta(np.array([(806, 924), (872, 640)]), [30, 26], 'madera-clara', tinta=8, sombra=(4, 12, 11, .36))
    L.forma(curva([(744, 700), (790, 628), (880, 606), (958, 652), (984, 742), (930, 690), (872, 668), (806, 676)], True, 12, picos=(0, 4)), 'plata', tinta=8, sombra=(3, 11, 10, .36))
    L.forma(gira(caja(-26, -32, 52, 64, 10), 13) + [872, 642], 'fierro', vol='placa', bisel=8, tinta=7, sombra=(1, 6, 5, .3))
    lucecitas(L, ((560, 270, 24), (386, 446, 20), (720, 470, 22)))
    return L.encuadra(crece=(.9, 1.04))


def caldera_3(px=1024):
    """Lámpara de lava: no quema, nunca se apaga y proyecta letras que nadie alcanza a leer."""
    L = Lamina(1000, 1000, px, semilla=723)
    L.halo(L.mancha(elipse(500, 470, 250, 330)), 70, '#ffb070', 1)
    signos = ([[(-24, 26), (-6, -30), (14, 6), (28, -26)], [(-10, 30), (20, 30)]], [[(-26, -20), (0, 4), (26, -20)], [(0, 4), (0, 34)], [(-22, 18), (22, 18)]], [[(-20, 24), (-26, -8), (0, -30), (26, -8), (20, 24)], [(0, -6), (0, 30)]],
              [[(-26, -26), (22, -26), (-14, 2), (24, 28)], [(-24, 28), (-12, 16)]], [[(0, -34), (-20, -4), (18, 8), (-4, 34)], [(20, -22), (28, -12)]])
    for i, (x, y, k, g) in enumerate(((176, 250, 1.15, -12), (116, 460, .9, 8), (196, 640, 1.05, -6), (824, 230, 1.1, 10), (886, 440, .95, -8), (806, 630, 1.1, 8))):
        for t in signos[i % 5]:
            L.tinta(gira(curva(np.array(t, float) * k, n=8), g) + [x, y], 13 * k, '#d8743c', punta=(.12, .12), opaco=.55 if i % 2 else .75)
    vidrio = curva([(420, 180), (580, 180), (640, 420), (668, 620), (622, 720), (378, 720), (332, 620), (360, 420)], True, 14, picos=(0, 1, 4, 5))
    z = L.forma(vidrio, 'cristal-magma', vol='infla', tinta=9, sombra=(4, 14, 13, .32))
    X, Y = z.xy
    v = paso(180, 720, Y)[..., None]
    L.pon(z, (hexa('#ffd27a') * (1 - v) + hexa('#ff6a3a') * v).astype(np.float32), .82)
    L.pon(Zona(L, z.x0, z.y0, (z.m * paso(.62, 1.05, np.abs(X - 500) / np.interp(Y, [180, 420, 620, 720], [80, 140, 168, 122]))).astype(np.float32)), '#a81c3c', .55)
    gotas_ = (curva([(360, 720), (380, 640), (450, 610), (486, 540), (530, 556), (546, 624), (616, 650), (640, 720)], True, 12, picos=(0, 7)), elipse(470, 430, 54, 66, 12), elipse(566, 356, 38, 44, -10), elipse(486, 280, 30, 34), elipse(560, 492, 26, 30))
    for i, q in enumerate(gotas_):
        g = L.forma(q, 'fuego-naranja', tinta=6, sombra=(1, 5, 5, .25), dentro=z, sube=.08)
        c = q.mean(0)
        if i:
            L.pon(L.mancha(elipse(c[0] - 13 * (1.6 if i == 1 else 1), c[1] - 17 * (1.4 if i == 1 else 1), 10, 7, -35)), '#fffbe0', .95, dentro=g)
    L.tinta(curva([(424, 220), (386, 420), (362, 600)]), 17, '#ffffff', dentro=z, opaco=.72, punta=(.2, .3))
    L.tinta(curva([(604, 560), (628, 620), (606, 680)]), 9, '#ffe0c0', dentro=z, opaco=.8, punta=(.4, .4))
    L.tinta(vidrio, 9, '#5a1424', cerrada=True, vivo=.4)
    L.forma(curva([(446, 96), (554, 96), (592, 184), (560, 200), (500, 206), (440, 200), (408, 184)], True, 12, picos=(0, 1)), 'laton-vivo', tinta=8.5, sombra=(2, 9, 8, .35))
    perla(L, 500, 78, 26, 'corazon', 7, (1, 5, 4, .3))
    L.forma(curva([(330, 706), (500, 736), (670, 706), (700, 790), (640, 820), (500, 836), (360, 820), (300, 790)], True, 12, picos=(0, 2)), 'laton-vivo', tinta=9, sombra=(4, 12, 11, .35))
    L.forma(curva([(300, 806), (500, 846), (700, 806), (752, 892), (500, 930), (248, 892)], True, 12, picos=(0, 2, 3, 5)), 'cobre-vivo', tinta=9, sombra=(4, 14, 13, .35))
    engranaje(L, 500, 872, 40, 8, 'laton-vivo', 6, tinta=6, radios=0)
    remaches(L, [(360, 758), (430, 776), (500, 782), (570, 776), (640, 758)], 11, 'cobre-vivo', 4.4)
    lucecitas(L, ((300, 330, 26), (706, 340, 24), (270, 520, 18), (738, 540, 20)))
    return L.encuadra(crece=(.9, 1.04))


# ---------- Ciudad Coralina ----------


def coralina_1(px=1024):
    """Botella con mensaje: recostada en la arena, con su papel mojado."""
    L = Lamina(1000, 1000, px, semilla=731)
    terron(L, 770, 450, 120, 'arenita', 'arenita')
    coral(L, 172, 760, 220, -8, 3, 'coral-rosa', tinta=7)
    g = -24
    f = lambda p: gira(np.asarray(p, float), g) + [500, 560]
    cuerpo = f(curva([(-330, 0), (-326, -96), (-286, -128), (60, -128), (150, -112), (206, -62), (300, -54), (300, 54), (206, 62), (150, 112), (60, 128), (-286, 128), (-326, 96)], True, 14, picos=(6, 7)))
    z = L.mancha(cuerpo)
    L.sombra(z, 6, 22, 20, .3)
    L.pon(z, '#d8f4ff', .96)
    N = L.infla(z, .8)
    L.pon(Zona(L, z.x0, z.y0, (z.m * paso(.42, .02, N[..., 2])).astype(np.float32)), '#4aa8d8', .75)
    L.pon(Zona(L, z.x0, z.y0, (z.m * paso(.15, .75, N[..., 1])).astype(np.float32)), '#7cc8ec', .6)
    rollo = f(curva([(-240, -52), (90, -60), (104, 0), (92, 62), (-238, 70), (-250, 8)], True, 10, picos=(0, 1, 3, 4)))
    p = L.forma(rollo, 'pliego', tinta=7, sombra=(3, 10, 9, .25), dentro=z)
    for i, y in enumerate((-26, 4, 34)):
        x = np.linspace(-206, 34 - i * 34, 60)
        L.tinta(f(np.stack([x, y + 5 * np.sin(x * .2 + i)], 1)), 6, '#8a5a2c', dentro=p, punta=(.05, .1), opaco=.8)
    L.forma(f(elipse(98, 1, 25, 61)), 'pliego', tinta=6, sombra=None, dentro=z)
    e = np.linspace(0, 1, 60)
    L.tinta(f(np.stack([98 + 18 * (1 - e * .85) * np.cos(e * 13), 1 + 46 * (1 - e * .85) * np.sin(e * 13)], 1)), 4.5, '#8a5a2c', dentro=z)
    L.cinta(f(curva([(-60, -66), (-52, 0), (-60, 74)])), [28, 28], 'corazon', tinta=6, sombra=(1, 5, 4, .3), dentro=z)
    L.tinta(f(np.array([(-270, -92), (40, -96)], float)), 20, '#ffffff', dentro=z, opaco=.85, punta=(.12, .2))
    L.tinta(f(np.array([(74, -92), (106, -86)], float)), 16, '#ffffff', dentro=z, opaco=.85, punta=(.3, .3))
    L.tinta(f(curva([(-240, 104), (-60, 110), (80, 102)])), 9, '#f0fcff', dentro=z, opaco=.85, punta=(.3, .3))
    L.tinta(cuerpo, 10, '#1c4a7c', cerrada=True, vivo=.4)
    tapon = f(curva([(286, -44), (384, -54), (396, 0), (384, 54), (286, 44)], True, 10, picos=(0, 4)))
    L.forma(tapon, 'corcho', tinta=8, sombra=(3, 9, 8, .32))
    L.forma(f(caja(262, -66, 50, 132, 18)), 'hielo', vol='placa', bisel=12, tinta=8, sombra=(2, 6, 5, .3))
    frente = curva([(110, 800), (190, 742), (330, 760), (440, 806), (560, 812), (640, 850), (520, 888), (330, 884), (170, 860)], True, 14)
    L.forma(frente, 'arenita', tinta=7.5, sombra=(1, 6, 6, .25), redondo=.6)
    r = np.random.default_rng(4)
    for _ in range(26):
        L.pon(L.mancha(elipse(r.uniform(150, 600), r.uniform(790, 866), r.uniform(2.4, 4.4))), '#b8803c', .8)
    concha(L, 742, 866, 100, 'almeja', 14, tinta=7)
    estrella_de_mar(L, 330, 846, 66, 12, tinta=6.5)
    for x, y, t in ((690, 226, 30), (760, 160, 20), (620, 164, 16)):
        burbuja(L, x, y, t)
    lucecitas(L, ((210, 330, 30), (330, 220, 22), (900, 520, 28)))
    return L.encuadra(crece=(.9, 1.04))


def coralina_2(px=1024):
    """La caracola que responde: le preguntas y contesta con una ola."""
    L = Lamina(1000, 1000, px, semilla=732)
    terron(L, 800, 440, 104, 'arenita', 'arenita')
    caracola(L, 394, 560, 1.72, 'caracol-crema', -14, 1, tinta=9.5, rayas='#f0a07c')
    # la ola que sale de su boca y se enrosca
    L.forma(curva([(560, 806), (640, 772), (780, 764), (900, 790), (916, 826), (800, 850), (640, 844)], True, 12), 'agua-viva', vol=(0, -.3, 1), tinta=7, sombra=None)
    ola = curva([(560, 690), (640, 640), (700, 560), (744, 450), (824, 372), (912, 396), (930, 470), (886, 520), (838, 498), (842, 456), (806, 500), (800, 590), (824, 660), (858, 760), (780, 800), (650, 800), (580, 760)], True, 14)
    z = L.forma(ola, 'mar-celeste', tinta=9, sombra=(4, 13, 12, .3), redondo=.7)
    for q in ([(640, 712), (720, 640), (764, 520), (826, 430)], [(700, 730), (764, 660), (778, 580)]):
        L.tinta(curva(q, n=14), 9, '#ffffff', dentro=z, opaco=.7, punta=(.3, .4))
    for x, y, t in ((746, 432, 30), (784, 386, 36), (838, 360, 38), (894, 374, 34), (930, 414, 28)):
        L.forma(elipse(x, y, t), 'azucar', tinta=7, sombra=(1, 5, 4, .22))
    for x, y, t in ((612, 800, 26), (874, 792, 28), (660, 818, 32), (826, 818, 30), (716, 830, 34), (774, 830, 32)):       # la espuma del pie
        L.forma(elipse(x, y, t), 'azucar', tinta=6.5, sombra=(1, 5, 4, .22))
    for x, y, t in ((784, 390, 29), (838, 364, 31), (892, 380, 26), (716, 830, 27), (774, 830, 25)):
        L.pon(L.mancha(elipse(x, y + 6, t)), '#ffffff')
    for x, y, t in ((690, 380, 15), (724, 330, 11), (656, 450, 11), (880, 300, 13)):
        L.forma(elipse(x, y, t), 'agua-viva', tinta=5, sombra=None)
    for x, y, r, g in ((596, 236, 62, -12), (720, 178, 40, 14), (500, 160, 30, -6)):                                      # dijo que sí
        L.forma(corazon(x, y, r) if g == 0 else gira(corazon(0, 0, r), g) + [x, y], 'corazon', tinta=8 if r > 50 else 6.5, sombra=(2, 7, 6, .28))
        L.pon(L.mancha(gira(elipse(-r * .42, -r * .36, r * .20, r * .12, -36), g) + [x, y]), '#ffffff', .9)
    estrella_de_mar(L, 150, 818, 70, -10, 'estrella-rosa', tinta=6.5)
    piedra(L, 262, 872, 34, tinta=6)
    lucecitas(L, ((150, 300, 30), (236, 200, 20), (110, 560, 20)))
    return L.encuadra(crece=(.9, 1.04))


def coralina_3(px=1024):
    """Perla de dos colores: mitad rosa, mitad azul, en su almeja."""
    L = Lamina(1000, 1000, px, semilla=733)
    L.halo(L.mancha(elipse(500, 540, 260)), 70, '#fff0c8', 1)
    concha(L, 500, 700, 480, 'almeja', 0, 62, 9, tinta=10, sombra=(5, 16, 16, .32))
    hueco = curva([(112, 704), (240, 640), (500, 614), (760, 640), (888, 704), (760, 772), (500, 800), (240, 772)], True, 16)
    h = L.forma(hueco, 'nacar', vol=(0, -.3, 1), tinta=8, sombra=(0, -6, 8, .2))
    L.pon(L.mancha(hueco * [.88, .80] + [60, 140]), '#ffc8d8', .5, dentro=h)
    # manto suave donde descansa
    L.forma(curva([(210, 700), (300, 664), (400, 688), (500, 660), (600, 688), (700, 664), (790, 700), (690, 748), (500, 766), (310, 748)], True, 12), 'coral-rosa', tinta=7, sombra=(1, 8, 7, .3), dentro=h)
    c, r = np.array([500., 560.]), 172
    L.sombra(L.mancha(elipse(c[0], c[1] + 40, 150, 130)), 0, 16, 14, .35)
    z = L.mancha(elipse(*c, r))
    N = L.infla(z, 1.0)
    L.pinta(z, N, 'mar-celeste', .02)
    s = curva([c + [20, -r - 10], c + [70, -90], c + [0, 0], c + [-70, 90], c + [-20, r + 10]], n=20)
    rosa = L.mancha(np.concatenate([s, elipse(c[0], c[1], r + 16, de=96, a=264, n=60)]))
    rosa.m = L.cruce(rosa, z)
    capa = L.color(z, N, 'algodon-rosa', .02)
    m = np.zeros_like(z.m)
    y0, x0 = rosa.y0 - z.y0, rosa.x0 - z.x0
    ya, xa = max(y0, 0), max(x0, 0)
    trozo = rosa.m[ya - y0:ya - y0 + m.shape[0] - ya, xa - x0:xa - x0 + m.shape[1] - xa]
    m[ya:ya + trozo.shape[0], xa:xa + trozo.shape[1]] = trozo
    L.pon(Zona(L, z.x0, z.y0, m), capa)
    L.tinta(s, 9, '#fffaf0', dentro=z, punta=None, opaco=.9)
    L.pon(L.mancha(elipse(c[0] - 62, c[1] - 78, 44, 28, -38)), '#ffffff', .96, dentro=z)
    L.pon(L.mancha(elipse(c[0] - 112, c[1] - 12, 12, 18, -14)), '#ffffff', .85, dentro=z)
    L.tinta(elipse(*c, r * .85, de=28, a=78), 14, '#ffffff', dentro=z, opaco=.8, punta=(.4, .4))
    L.tinta(elipse(*c, r), 10, '#5a3470', cerrada=True, vivo=.45)
    # la valva de enfrente
    n = 11
    t = np.linspace(0, 1, 400)
    x = 500 + 392 * np.cos(np.pi * (1 - t))
    orilla = np.stack([x, 712 + 74 * np.sin(np.pi * t) + 13 * np.abs(np.sin(np.pi * t * n))], 1)
    fondo = curva([(892, 712), (866, 800), (740, 886), (600, 926), (500, 934), (400, 926), (260, 886), (134, 800), (108, 712)], n=16)[3:-3]
    v = L.forma(np.concatenate([orilla, fondo]), 'almeja', tinta=10, sombra=(5, 16, 16, .34), redondo=.8)
    for i in range(1, n):
        a = orilla[int(i / n * 399)]
        L.tinta(curva([a, (500 + (a[0] - 500) * .82, a[1] + 74), (500 + (a[0] - 500) * .26, 922)]), 7, materia('almeja').tinta, dentro=v, opaco=.7, punta=(.05, .5))
    for x, y, b in ((186, 330, 26), (240, 252, 16), (806, 300, 22)):
        burbuja(L, x, y, b)
    lucecitas(L, ((660, 356, 34), (330, 340, 22), (500, 160, 26), (880, 440, 22)))
    return L.encuadra(crece=(.9, 1.04))


# ---------- el mapa del mundo ----------


def central_1(px=1024):
    """La brújula de nueve puntas: una aguja por tierra, y todas buscan al Gran Árbol."""
    L = Lamina(1000, 1000, px, semilla=741)
    L.forma(elipse(500, 104, 62), 'oro-vivo', tinta=9, sombra=(2, 9, 8, .3), menos=(elipse(500, 104, 32), ))
    L.forma(caja(462, 142, 76, 56, 14), 'oro-vivo', vol='placa', bisel=11, tinta=8, sombra=(2, 8, 7, .3))
    c = np.array([500., 540.])
    L.forma(elipse(*c, 372), 'oro-vivo', tinta=11, sombra=(6, 18, 18, .34))
    L.forma(elipse(*c, 318), 'madera-oscura', vol='placa', bisel=12, tinta=8, sombra=None)
    z = L.forma(elipse(*c, 292), 'papel-crema', vol='placa', bisel=10, tinta=7, sombra=None, sube=.08)
    for i in range(72):
        g = i * 5
        a = gira([(0, -284)], g)[0] + c
        b = gira([(0, -(262 if i % 8 else 246))], g)[0] + c
        L.tinta(np.array([a, b]), 5 if i % 8 == 0 else 3, '#a8743c', dentro=z, punta=None, opaco=.8)
    colores = ('olivo', 'hielo', 'cobre-vivo', 'coral-rosa', 'cempasuchil-naranja', 'mar-verde', 'algodon-rosa', 'tela-marina', 'sol')
    for i, m in enumerate(colores):
        g = i * 40
        q = gira(np.array([(0, -250), (34, -200), (0, -74), (-34, -200)], float), g) + c
        L.forma(densa(q, True), m, vol='placa', bisel=10, tinta=6, sombra=(2, 7, 6, .32))
        medio = gira(np.array([(0, -242), (0, -84)], float), g) + c
        L.tinta(medio, 4, materia(m).tinta, opaco=.55, punta=(.1, .1))
        perla(L, *(gira([(0, -345)], g)[0] + c), 17, m, 5.5, (1, 4, 3, .3))
    L.brillo(elipse(*c, 60), 20, '#fff0a0', .7)
    L.forma(elipse(*c, 58), 'oro-vivo', tinta=7, sombra=(2, 8, 7, .4))
    k = L.forma(elipse(*c, 44), 'bosque-noche', vol=(0, 0, 1), tinta=5, sombra=None)
    L.tinta(np.array([c + [0, 34], c + [0, 2]]), [15, 10], '#e0a850', dentro=k, punta=None)
    follaje(L, [(c[0], c[1] - 10, 28, 20)], ('#5ca044', '#8ccc58', '#d8f29a'), n=34, largo=15, ancho=9, semilla=2, tinta=2.4, color_tinta='#17301a')
    L.tinta(elipse(*c, 346, de=200, a=250), 14, '#ffffff', opaco=.7, punta=(.3, .3))
    lucecitas(L, ((112, 214, 34), (890, 206, 38), (96, 880, 26), (906, 878, 28)))
    return L.encuadra(crece=(.9, 1.04))


def central_2(px=1024):
    """Nube con forma de criatura: pasa sobre el mapa y saluda."""
    L = Lamina(1000, 1000, px, semilla=742)
    L.halo(L.mancha(elipse(500, 520, 330, 300)), 60, '#ffe4f0', .9)
    partes = [elipse(520, 640, 210, 176), elipse(400, 720, 120, 90), elipse(640, 730, 126, 90), elipse(510, 780, 170, 70),                    # cuerpo y patitas
              elipse(480, 390, 218, 190), elipse(330, 440, 92, 84), elipse(630, 440, 92, 84),                                          # cabeza y cachetes
              curva([(300, 330), (270, 160), (330, 150), (430, 250)], True, 12), curva([(660, 330), (690, 160), (630, 150), (530, 250)], True, 12),   # orejas
              elipse(752, 470, 60, 60), elipse(800, 392, 66, 62), elipse(700, 540, 66, 60),                                              # la patita que saluda
              elipse(286, 700, 64, 56), elipse(222, 640, 62, 58), elipse(204, 556, 54, 54)]                                             # la cola
    q = une(*partes, fino=6)
    q = q[0] if isinstance(q, list) else q
    z = L.mancha(q)
    L.sombra(z, 4, 20, 20, .22)
    X, Y = z.xy
    N = L.infla(z, .75)
    L.pinta(z, N, 'nube', filo=(9, .10, .14))
    for cx, cy, a, col, o in ((300, 420, 260, '#ffd6ec', .5), (720, 480, 240, '#cfe6ff', .55), (500, 800, 280, '#d6c8ff', .55)):
        L.pon(Zona(L, z.x0, z.y0, (z.m * np.exp(-(((X - cx) / a)**2 + ((Y - cy) / a)**2))).astype(np.float32)), col, o)
    t = materia('nube').tinta
    for s, x in ((1, 318), (-1, 642)):                                                                                   # orejitas por dentro
        L.forma(curva([(x - s * 6, 296), (x - s * 14, 206), (x + s * 40, 254)], True, 10), 'algodon-rosa', tinta=5.5, sombra=None, dentro=z)
    carita(L, 480, 410, 1.5, 'viva', '#33244f', '#ff9ab8', z)
    for e in ([(332, 560), (420, 598), (540, 600), (640, 558)], ):
        L.tinta(curva(e, n=14), 8, t, dentro=z, opaco=.45, punta=(.3, .3))
    for cx, cy, g in ((420, 716, 1), (620, 724, -1), (212, 600, 1)):
        L.tinta((espiral(0, 0, 6, 42, 20, 1.15, 40) * [g, 1] + [cx, cy])[::-1], 7.5, t, dentro=z, opaco=.65, punta=(.3, .2))
    for a, b, r in ((480, 390, 218), (520, 640, 190)):
        L.tinta(elipse(a, b, r * .82, r * .76, de=205, a=262, n=30), 13, '#ffffff', dentro=z, opaco=.85, punta=(.4, .4))
    for dx, dy, r in ((-22, -20, 11), (0, -32, 12), (23, -20, 11), (0, 6, 20)):                                             # la palma
        L.pon(L.mancha(elipse(800 + dx, 396 + dy, r, r * .9)), '#ff9ac0', .9, dentro=z)
    L.tinta(q, 11, t, cerrada=True, vivo=.45)
    ondas(L, 800, 392, (98, 130), -58, 2, '#8a9cf0', 12)
    for x0, x1, y in ((90, 240, 850), (300, 560, 902), (640, 900, 862)):                                                   # el viento que la lleva
        L.tinta(curva([(x0, y), ((x0 + x1) / 2, y - 12), (x1, y)]), 13, '#b8c8f8', punta=(.4, .4))
    lucecitas(L, ((130, 270, 32), (890, 210, 28), (110, 440, 18), (880, 660, 24), (500, 116, 22)))
    return L.encuadra(crece=(.9, 1.04))


def central_3(px=1024):
    """Semilla dorada: late suave y ya asoma su primera hojita."""
    L = Lamina(1000, 1000, px, semilla=743)
    L.halo(L.mancha(elipse(500, 520, 250, 300)), 80, '#ffe88a', 1)
    ondas(L, 500, 540, (330, 384, 432), -34, 34, '#ffc93c', 15)
    ondas(L, 500, 540, (330, 384, 432), 146, 214, '#ffc93c', 15)
    nido_ = curva([(190, 800), (330, 742), (500, 726), (670, 742), (810, 800), (720, 884), (500, 916), (280, 884)], True, 14)
    L.forma(nido_, 'loma', tinta=9, sombra=(4, 14, 14, .28), redondo=.7)
    for a, b, w in (((500, 250), (344, 108), 104), ((500, 250), (668, 92), 116)):
        hoja(L, Hoja(a, b, w, comba=.16 if b[0] > 500 else -.16, nervios=5), 'olivo', tinta=9, sombra=(2, 8, 7, .3))
    L.cinta(curva([(500, 330), (496, 280), (500, 238)]), [28, 22, 20], 'olivo', tinta=8, sombra=None)
    s = curva([(500, 268), (610, 352), (690, 500), (690, 640), (612, 768), (500, 806), (388, 768), (310, 640), (310, 500), (390, 352)], True, 16, picos=(0, ))
    z = L.forma(s, 'oro-vivo', tinta=11, sombra=(5, 18, 18, .34), redondo=1)
    for d in (-1, -.5, .5, 1):
        L.tinta(curva([(500, 290), (500 + d * 116, 400), (500 + d * 152, 560), (500 + d * 96, 720), (500, 800)], n=16), 8, '#a8660a', dentro=z, opaco=.5, punta=(.3, .3))
    L.tinta(curva([(500, 290), (506, 540), (500, 800)], n=16), 8, '#a8660a', dentro=z, opaco=.5, punta=(.3, .3))
    L.brillo(elipse(500, 580, 74), 44, '#fffbe0', .85)
    L.forma(corazon(500, 584, 72), 'sol', tinta=8, sombra=(1, 5, 5, .3))
    L.pon(L.mancha(elipse(396, 440, 30, 62, 24)), '#ffffff', .85, dentro=z)
    L.pon(L.mancha(elipse(352, 548, 12, 26, 8)), '#ffffff', .8, dentro=z)
    for x, k, y in ((250, 2, 836), (738, 3, 842), (420, 4, 884), (610, 5, 886)):
        pasto(L, x, y, 56, 6, 40, 13, tinta=5.5, semilla=k)
    lucecitas(L, ((180, 330, 34), (826, 300, 36), (240, 190, 20), (770, 176, 20), (130, 700, 20), (876, 706, 22)))
    return L.encuadra(crece=(.9, 1.04))
