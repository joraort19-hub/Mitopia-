"""Accesorios de Caldera de Engranes: gafas, lonchera, broche, palanca, chistera, cinturón, casco, brazo, colgante y botas."""
import numpy as np

from adornos import cadena, monyo
from lamina import Lamina, caja, curva, densa, elipse, gira, normales
from mecanica import COBRE, LATON, NEGRO, cano, chispas, cuarzo, engranaje, farol, manometro, nubecita, remaches, tuerca, valvula
from naturaleza import de_tabla
from objetos_del_centro import _carita
from orfebre import Torno, perla, torneado, tubos
from plumas import pluma


def gafas(px=1024):
    """Gafas de soldar de cobre con remaches, un lente que se levanta y correa de cuero con engrane."""
    L = Lamina(1440, 1120, px, semilla=281, origen=(-20, -20))
    cx, cy = 700, 640
    # correa: pasa por detrás de la cabeza
    z = L.cinta(curva([(cx - 520, cy - 10), (cx - 640, cy - 130), (cx - 520, cy - 280), (cx - 200, cy - 360), (cx + 200, cy - 360), (cx + 520, cy - 280), (cx + 640, cy - 130), (cx + 520, cy - 10)]), [104, 92, 80, 74, 74, 80, 92, 104], 'cuero', 6.4, (3, 13, 11, .34), filo=(7, .2, .16))
    e = curva([(cx - 640, cy - 130), (cx - 520, cy - 280), (cx - 200, cy - 360), (cx + 200, cy - 360), (cx + 520, cy - 280), (cx + 640, cy - 130)])
    for d in (-25, 25):
        n = normales(e)
        L.tinta(e + n * d, 4, '#f0c890', dentro=z, vivo=0, opaco=.7, punta=None)
    engranaje(L, cx - 300, cy - 344, 96, 10, LATON, 9, tinta=5.4)
    # puente
    cano(L, curva([(cx - 90, cy - 20), (cx, cy - 74), (cx + 90, cy - 20)]), 54, COBRE, (.5, ), tinta=5.6, largo=.7)
    for s in (-1, 1):
        x = cx + s * 290
        # soporte de la correa
        L.forma(curva([(x + s * 200, cy - 76), (x + s * 290, cy - 62), (x + s * 296, cy + 30), (x + s * 200, cy + 60)], True, 7, picos=(0, 1, 2, 3)), COBRE, tinta=6, sombra=(3, 12, 10, .34), filo=(8, .26, .16))
        remaches(L, [(x + s * 262, cy - 40), (x + s * 262, cy + 10)], 13)
        L.forma(elipse(x, cy, 250, 250), COBRE, tinta=7.4, sombra=(5, 20, 17, .4), filo=(13, .26, .16))
        L.forma(elipse(x, cy, 196, 196), LATON, tinta=5.4, sombra=(1, 7, 6, .3), filo=(7, .26, .16))
        z = L.forma(elipse(x, cy, 166, 166), 'mar-verde', vol=(-.1, -.2, .97), tinta=5.4, sombra=None, sube=-.08)
        L.brillo(elipse(x + 30, cy + 60, 90, 70), 30, '#d8fff0', .8)
        L.tinta(elipse(x, cy, 158, 158, de=170, a=300), 18, '#1c6a58', dentro=z, vivo=0, opaco=.4, punta=(.3, .3))
        L.pon(L.mancha(np.concatenate([elipse(x, cy, 134, 134, de=196, a=254), elipse(x + 18, cy + 22, 112, 112, de=254, a=196)])), '#ffffff', .85, z)
        L.pon(L.mancha(elipse(x + 78, cy + 84, 17, 11, -40)), '#ffffff', .8, z)
        L.tinta(elipse(x, cy, 166, 166), 5.4, '#0c4c3a', cerrada=True, vivo=.4)
        remaches(L, [(x + 223 * np.cos(np.radians(g)), cy + 223 * np.sin(np.radians(g))) for g in range(0, 360, 36)], 14)
    # lente extra, abatido hacia arriba del lado derecho
    x, y = cx + 290, cy - 262
    L.forma(caja(x - 64, y - 14, 128, 56, 14), COBRE, tinta=5.4, sombra=(2, 9, 8, .34), filo=(6, .26, .16))
    ly = y - 122
    L.forma(elipse(x + 14, ly, 146, 116), COBRE, tinta=6, sombra=(3, 13, 11, .36), filo=(8, .26, .16))
    z = L.forma(elipse(x + 14, ly, 112, 86), 'fuego-naranja', vol=(0, -.2, .97), tinta=4.8, sombra=None, sube=.02)
    L.pon(L.mancha(np.concatenate([elipse(x + 14, ly, 90, 66, de=196, a=256), elipse(x + 26, ly + 14, 74, 52, de=256, a=196)])), '#ffffff', .85, z)
    perla(L, x - 48, y + 14, 15, LATON, 4)
    perla(L, x + 48, y + 14, 15, LATON, 4)
    chispas(L, ((cx - 330, cy - 60, 40), (cx + 240, cy - 50, 34), (180, 180, 30), (1280, 200, 28)))
    return L.encuadra()


def _cuadros(L, z, x0, y0, w, h, lado, color='#ff8fc6', giro=0):
    """Mantel de cuadritos sobre una zona ya pintada."""
    c = (x0 + w / 2, y0 + h / 2)
    for i in range(int(w / lado) + 1):
        if i % 2 == 0:
            L.pon(L.mancha(gira(caja(x0 + i * lado, y0, lado, h, 1), giro, c)), color, .55, z)
    for j in range(int(h / lado) + 1):
        if j % 2 == 0:
            L.pon(L.mancha(gira(caja(x0, y0 + j * lado, w, lado, 1), giro, c)), color, .55, z)


def lonchera(px=1024):
    """Lonchera redonda de lata con asa, termómetro en la tapa y la servilleta de cuadros asomada."""
    L = Lamina(1200, 1400, px, semilla=282, origen=(-20, -20))
    cx = 580
    for x, y, k, s in ((cx - 330, 520, .8, 3), (cx - 390, 420, .56, 5)):
        nubecita(L, x, y, k, s)
    # asa por detrás
    asa = curva([(cx - 372, 720), (cx - 392, 420), (cx - 250, 200), (cx, 130), (cx + 250, 200), (cx + 392, 420), (cx + 372, 720)], n=22)
    L.cinta(asa, [26] * 7, 'plata', 5.6, (4, 14, 12, .34), filo=(4, .26, .16))
    m = densa(asa, cada=3)
    a, b = int(len(m) * .40), int(len(m) * .60)
    zm = L.cinta(m[a:b], [58] * 5, 'cuero', 6, (3, 10, 9, .34), filo=(6, .2, .16))
    n = normales(m)
    for i in range(a + 12, b - 6, 13):
        L.tinta(np.array([m[i] + n[i] * 26, m[i] - n[i] * 26]), 4, de_tabla('cuero', .06), dentro=zm, vivo=0, opaco=.6, punta=(.1, .1))
    # cuerpo de lata
    T = Torno(cx, [(350, 700), (356, 760), (356, 1130), (344, 1190), (324, 1220)], .17)
    torneado(L, T, 'plata', 7.4, (6, 22, 18, .4), aros=(T.en(800), T.en(1110)), sube=.14)
    L.brillo(caja(cx - 262, 850, 60, 250, 28), 15, '#ffffff', .75)
    remaches(L, [T.punto(T.en(770), g) for g in np.linspace(-78, 78, 11)] + [T.punto(T.en(1150), g) for g in np.linspace(-78, 78, 11)], 13)
    # servilleta que asoma entre la tapa y la lata
    q = curva([(cx - 300, 700), (cx - 60, 740), (cx - 70, 860), (cx - 110, 900), (cx - 160, 1010), (cx - 226, 920), (cx - 290, 896), (cx - 318, 800)], True, 9, picos=(0, 1, 4))
    zs = L.forma(q, 'crema', tinta=5.6, sombra=(3, 13, 11, .36), filo=(6, .16, .14))
    _cuadros(L, zs, cx - 340, 690, 300, 340, 31, giro=14)
    L.tinta(curva([(cx - 176, 740), (cx - 190, 860), (cx - 162, 980)]), 4.4, '#c8a878', dentro=zs, vivo=0, opaco=.8, punta=(.2, .4))
    L.tinta(q, 5.6, '#8a5a68', cerrada=True, vivo=.4)
    # tapa
    T2 = Torno(cx, curva([(60, 470), (190, 486), (300, 530), (364, 610), (378, 650), (378, 716)], n=12), .17)
    z = torneado(L, T2, 'plata', 7.2, (2, 16, 14, .38), aros=(T2.en(652), ), sube=.08)
    L.pon(L.mancha(gira(elipse(cx - 200, 560, 96, 26), -24, (cx - 200, 560))), '#ffffff', .8, z)
    remaches(L, [T2.punto(T2.en(686), g) for g in np.linspace(-80, 80, 11)], 13)
    # broches de los lados y del frente
    for s in (-1, 1):
        L.forma(caja(cx + s * 372 - 34, 640, 68, 118, 18), COBRE, tinta=5.6, sombra=(2, 10, 9, .34), filo=(6, .26, .16))
        perla(L, cx + s * 372, 710, 22, LATON, 4.6)
    L.forma(caja(cx + 96, 690, 96, 150, 18), COBRE, tinta=5.6, sombra=(2, 10, 9, .34), filo=(6, .26, .16))
    L.forma(elipse(cx + 144, 792, 26, 26), LATON, menos=[elipse(cx + 144, 792, 11, 11)], tinta=4.6, sombra=(1, 5, 4, .3))
    # termómetro parado en la tapa
    L.forma(curva([(cx - 60, 520), (cx + 60, 520), (cx + 44, 440), (cx - 44, 440)], True, 6, picos=(0, 1, 2, 3)), COBRE, tinta=5.4, sombra=(2, 9, 8, .34), filo=(6, .26, .16))
    manometro(L, cx, 368, 108, -52, LATON, 6, '#ff6b6b')
    chispas(L, ((cx + 330, 330, 28), (cx - 150, 900 - 330, 24)))
    return L.encuadra()


def broche(px=1024):
    """Moño de satín con una tuerca al centro de la que brotan pétalos de latón."""
    L = Lamina(1360, 1160, px, semilla=283, origen=(-20, -20))
    cx, cy = 660, 470
    monyo(L, (cx, cy + 6), 5.0, 'esmalte-morado', tinta=7)
    for i in range(8):                                                                                         # pétalos en dos vueltas
        for r, w, g0, m in ((248, 88, 22.5, COBRE), ):
            g = i * 45 + g0
            q = gira(curva([(60, 0), (r * .55, -w * .62), (r * .92, -w * .34), (r, 0), (r * .92, w * .34), (r * .55, w * .62)], True, 9), g) + [cx, cy]
            L.forma(q, m, tinta=5.4, sombra=(3, 10, 9, .34), filo=(7, .26, .16))
    for i in range(8):
        g = i * 45
        f = lambda q: gira(np.asarray(q, float), g) + [cx, cy]
        z = L.forma(f(curva([(50, 0), (130, -58), (214, -36), (240, 0), (214, 36), (130, 58)], True, 9)), LATON, tinta=5.6, sombra=(3, 11, 10, .36), filo=(8, .26, .16))
        L.tinta(f([(90, 0), (206, 0)]), 5, '#a8640c', dentro=z, vivo=0, opaco=.7, punta=(.1, .5))
        for d in (-1, 1):
            L.tinta(f(curva([(104, d * 6), (150, d * 24), (188, d * 26)])), 3.6, '#a8640c', dentro=z, vivo=0, opaco=.5, punta=(.1, .5))
    tuerca(L, cx, cy, 122, 'plata', 0, .46, 6.4, (3, 13, 11, .4), relleno=COBRE)
    L.tinta(elipse(cx, cy, 30, 30), 5, de_tabla(COBRE, .1), cerrada=True, vivo=.3, opaco=.6)
    L.pon(L.mancha(elipse(cx - 18, cy - 24, 14, 9, -30)), '#ffffff', .9)
    chispas(L, ((cx - 170, cy - 210, 34), (cx + 190, cy + 170, 30), (cx + 210, cy - 180, 26)))
    return L.encuadra()


def palanca(px=1024):
    """Palanca de mando de vagoneta: brazo de latón con pomo de rubí, velocímetro y botón rojo."""
    L = Lamina(1240, 1480, px, semilla=284, origen=(-20, -20))
    cx = 590
    # base de cobre con esquinas atornilladas
    L.forma(curva([(cx - 420, 1290), (cx + 420, 1290), (cx + 440, 1350), (cx + 420, 1400), (cx - 420, 1400), (cx - 440, 1350)], True, 6, picos=(0, 1, 3, 4)), 'cuero', tinta=6.4, sombra=(5, 18, 15, .4), filo=(8, .2, .16))
    caja_ = curva([(cx - 350, 900), (cx + 350, 900), (cx + 396, 960), (cx + 396, 1290), (cx - 396, 1290), (cx - 396, 960)], True, 5, picos=(0, 1, 2, 3, 4, 5))
    L.forma(caja_, COBRE, vol='placa', tinta=7.4, sombra=(5, 20, 17, .4), filo=(12, .26, .16), bisel=26)
    remaches(L, [(cx + s * 360, y) for s in (-1, 1) for y in (976, 1130, 1258)] + [(cx + x, 1262) for x in (-180, 0, 180)], 15)
    # techo de la base con su ranura
    L.forma(np.concatenate([elipse(cx, 902, 352, 66, 0, 60)]), LATON, vol=(0, -.6, .8), tinta=6, sombra=(1, 8, 7, .3), filo=(7, .26, .16))
    L.forma(gira(caja(cx - 190, 884, 380, 38, 19), 0), 'noche', vol=(0, .4, .9), tinta=4.8, sombra=None)
    # palanca inclinada
    a, b = np.array([cx - 20, 906.0]), np.array([cx + 190, 330.0])
    L.cinta(np.array([a, b]), [66, 50], LATON, 6.6, (6, 18, 15, .36), filo=(8, .28, .16))
    u = (b - a) / np.hypot(*(b - a))
    n = np.array([-u[1], u[0]])
    L.tinta(np.array([a + n * -15 + u * 40, b + n * -11]), 9, '#ffffff', vivo=0, opaco=.7, punta=(.1, .1))
    for t in (.10, .80):
        p = a + (b - a) * t
        q = np.array([p - u * 24 - n * 48, p - u * 24 + n * 48, p + u * 24 + n * 48, p + u * 24 - n * 48])
        L.forma(curva(np.concatenate([[v * .86 + w * .14, v * .14 + w * .86] for v, w in zip(q, np.roll(q, -1, 0))]), True, 4), COBRE, tinta=5.4, sombra=(2, 8, 7, .32), filo=(6, .26, .16))
    # gatillo del freno
    L.cinta(curva([a + u * 430 + n * 4, a + u * 446 + n * 40, a + u * 470 + n * 96, a + u * 330 + n * 122, a + u * 220 + n * 104]), [26, 28, 28, 26, 18], 'plata', 5, (3, 10, 9, .32), filo=(4, .26, .16))
    # pomo de rubí con montura
    p = b + u * 96
    L.forma(gira(curva([(-70, 60), (70, 60), (56, 110), (-56, 110)], True, 6, picos=(0, 1, 2, 3)), 20) + p, LATON, tinta=5.6, sombra=(2, 9, 8, .34), filo=(6, .26, .16))
    z = L.forma(elipse(*p, 124, 124), 'corazon', tinta=7, sombra=(5, 18, 15, .38), filo=(11, .24, .16))
    for g in range(0, 360, 60):                                                                                # facetas
        v, w = [np.array([np.cos(np.radians(g + d)), np.sin(np.radians(g + d))]) for d in (0, 60)]
        L.forma(np.array([p + v * 62, p + w * 62, p + w * 122, p + v * 122]), 'corazon', vol=(0, 0, 1), tinta=0, sombra=None, dentro=z, sube=.20 * np.cos(np.radians(g + 30 - 230)))
        L.tinta(np.array([p + v * 62, p + v * 122]), 3.6, '#ffc0c8', dentro=z, vivo=0, opaco=.7, punta=None)
        L.tinta(np.array([p + v * 62, p + w * 62]), 3.6, '#ffc0c8', dentro=z, vivo=0, opaco=.8, punta=None)
    L.pon(L.mancha(gira(elipse(p[0] - 52, p[1] - 58, 34, 18), -40, (p[0] - 52, p[1] - 58))), '#ffffff', .95, z)
    L.tinta(elipse(*p, 124, 124), 7, '#5a0c1e', cerrada=True, vivo=.45)
    # velocímetro, botón y foquitos
    manometro(L, cx - 130, 1100, 140, -36, LATON, 6.4)
    L.forma(elipse(cx + 190, 1074, 84, 84), 'plata', tinta=5.6, sombra=(2, 10, 9, .34), filo=(7, .26, .16))
    L.forma(elipse(cx + 190, 1080, 58, 58), 'granate', tinta=5, sombra=None)
    z = L.forma(elipse(cx + 190, 1066, 56, 54), 'corazon', tinta=5, sombra=None, filo=(6, .24, .14))
    L.pon(L.mancha(elipse(cx + 170, 1046, 17, 10, -26)), '#ffffff', .95, z)
    for i, c in enumerate(('sol', 'fieltro-verde', 'tela-celeste')):
        perla(L, cx + 116 + i * 74, 1204, 21, c, 4.6)
    chispas(L, ((200, 1220 - 420, 34), (1050, 700, 36), (990, 800, 24), (150, 700, 22)))
    return L.encuadra()


def chistera(px=1024):
    """Chistera baja de terciopelo con banda de engranes, dos chimeneas que echan vapor y pluma de cobre."""
    L = Lamina(1500, 1300, px, semilla=285, origen=(-20, -20))
    cx = 720
    # ala
    ala = Torno(cx, [(520, 1040), (560, 1070), (550, 1100)], .24)
    torneado(L, ala, 'terciopelo', 7.4, (4, 18, 15, .4))
    L.tinta(elipse(cx, 1076, 548, 130, de=8, a=172), 9, '#ffcf98', vivo=0, opaco=.7, punta=(.05, .05))
    # copa
    T = Torno(cx, curva([(380, 560), (404, 600), (380, 780), (356, 950), (362, 1066)], n=14), .22)
    z = torneado(L, T, 'terciopelo', 7.6, (5, 20, 17, .4))
    g = np.random.default_rng(4)
    for _ in range(130):                                                                                       # pelito del terciopelo
        p = T.punto(g.uniform(.1, .95), g.uniform(-84, 84))
        L.tinta(np.array([p, p + [g.uniform(-3, 3), 13]]), 3, ('#c89ad8', '#2c1638')[int(g.integers(2))], dentro=z, vivo=0, opaco=.35, punta=(.3, .5))
    # chimeneas paradas en la tapa de la copa
    for x, h, y, s, k in ((cx + 60, 330, 548, 6, 1.25), (cx - 120, 250, 580, 3, 1.05)):
        nubecita(L, x + 8, y - h - 96, k, s)
        nubecita(L, x + 58, y - h - 190, k * .62, s + 1)
        C = Torno(x, [(58, y - h), (58, y - h + 40), (46, y - h + 52), (50, y)], .26)
        torneado(L, C, 'plata', 5.8, (3, 12, 10, .34), aros=(C.en(y - h + 46), ), sube=.08)
        L.forma(elipse(x, y - h, 40, 10), 'noche', vol=(0, 0, 1), tinta=3.6, sombra=None)
        L.tinta(np.array([(x - 26, y - h + 74), (x - 28, y - 30)]), 11, '#ffffff', vivo=0, opaco=.6, punta=(.2, .2))
        q = np.concatenate([elipse(x, y - 4, 53, 14, de=180, a=0, n=30), elipse(x, y + 8, 74, 22, de=0, a=180, n=30)])       # collarín
        L.forma(q, COBRE, tinta=5, sombra=(1, 7, 6, .34), filo=(5, .26, .16))
    # banda de cobre, pegada a la copa
    B = Torno(cx, [(374, 880), (366, 1010)], .22)
    zb = L.cinta(T.aro(T.en(946), -92, 92), [124, 124, 124], COBRE, 6, (0, 9, 8, .34), filo=(8, .26, .16), dentro=z, tapas=(False, False))
    for h in (900, 992):
        L.tinta(T.aro(T.en(h), -92, 92), 5, de_tabla(COBRE, .06), dentro=zb, vivo=0, opaco=.8, punta=None)
        L.tinta(T.aro(T.en(h), -92, 92) + [0, 6], 4, '#fff2de', dentro=zb, vivo=0, opaco=.7, punta=None)
    # pluma de cobre metida en la banda
    pluma(L, cx + 250, 1000, 620, 170, -64, 'cobre-vivo', 5.4)
    for g_, r, d, m, a in ((-62, 60, 9, LATON, 4), (-36, 78, 10, LATON, 12), (-4, 104, 12, LATON, 0), (30, 82, 10, 'plata', 8), (58, 58, 9, LATON, 14)):
        x, y = B.punto(.5, g_)
        engranaje(L, x, y, r, d, m, a, tinta=5, radios=4 if r > 70 else 3)
    chispas(L, ((cx - 350, 700, 28), (cx + 480, 820, 26)))
    return L.encuadra()


def _herramienta(L, x, y, tipo, k=1.0, giro=0):
    """Herramienta con carita que se asoma de su bolsa: llave, martillo o destornillador."""
    f = lambda q: gira(np.asarray(q, float) * k, giro) + [x, y]
    m = dict(sombra=(3, 11, 10, .34), filo=(7 * k, .26, .16))
    if tipo == 'llave':
        L.forma(f(curva([(-34, 0), (-38, -190), (-86, -240), (-96, -330), (-54, -380), (-46, -300), (0, -270), (46, -300), (54, -380), (96, -330), (86, -240), (38, -190), (34, 0)], True, 8, picos=(4, 5, 7, 8))), 'plata', tinta=5.6, **m)
        c = f([(0, -226)])[0]
    elif tipo == 'martillo':
        L.forma(f(caja(-26, -260, 52, 270, 14)), 'cuero', tinta=5.4, **m)
        L.forma(f(curva([(-128, -350), (-40, -366), (60, -366), (128, -350), (128, -250), (60, -236), (-60, -236), (-128, -262)], True, 7, picos=(0, 3, 4, 7))), 'plata', tinta=5.8, **m)
        for s in (-1, 1):
            L.forma(f(caja(s * 134 - 18, -362, 36, 120, 12)), COBRE, tinta=5, sombra=(1, 5, 4, .3))
        c = f([(0, -304)])[0]
    else:
        L.cinta(f([(0, 0), (0, -110)]), [30 * k, 30 * k], 'plata', 5, (2, 9, 8, .32))
        L.forma(f(curva([(-40, -120), (-62, -200), (-50, -270), (-60, -330), (-30, -376), (30, -376), (60, -330), (50, -270), (62, -200), (40, -120)], True, 9)), 'mar-celeste', tinta=5.6, **m)
        for s in (-1, 0, 1):
            L.tinta(f([(s * 28, -318), (s * 28, -352)]), 9 * k, '#2470a8', vivo=0, opaco=.6, punta=(.3, .3))
        L.forma(f(caja(-44, -132, 88, 34, 10)), LATON, tinta=5, sombra=(1, 6, 5, .3), filo=(4, .26, .16))
        c = f([(0, -230)])[0]
    _carita(L, c[0], c[1], 1.7 * k, NEGRO)


def cinturon(px=1024):
    """Cinturón ancho de cuero con bolsitas, herramientas con carita y hebilla de engrane."""
    L = Lamina(1660, 1280, px, semilla=286, origen=(-20, -100))
    cx, cy = 800, 520
    f = lambda g, dy=0, k=1.0: np.array([cx + 700 * k * np.sin(np.radians(g)), cy + 210 * k * np.cos(np.radians(g)) + dy])
    # la parte de atrás, vista por dentro
    L.cinta(np.array([f(g, 40) for g in np.linspace(100, 260, 60)]), [118, 96, 90, 96, 118], 'cuero', 6.4, (2, 10, 9, .3), filo=(6, .16, .14), sube=-.20)
    # herramientas, metidas en sus bolsas
    for g, t, a, k in ((-62, 'llave', -9, 1.12), (-34, 'destornillador', 4, 1.10), (34, 'martillo', -3, 1.04), (62, 'llave', 9, 1.12)):
        x, y = f(g, 76)
        _herramienta(L, x, y, t, k, a)
    # banda del frente
    q = np.array([f(g, 60) for g in np.linspace(-97, 97, 90)])
    z = L.cinta(q, [130, 150, 156, 150, 130], 'cuero', 7.4, (4, 18, 15, .4), filo=(10, .2, .16), tapas=(True, True))
    n = normales(q)
    for d in (-52, 52):
        L.tinta(q + n * d, 5, '#f4d09a', dentro=z, vivo=0, opaco=.85, punta=None)
    for g in (-84, -48, -20, 20, 48, 84):
        remaches(L, [f(g, 60 - 34), f(g, 60 + 34)], 12)
    # bolsitas
    for g, w, h, m in ((-62, 190, 230, COBRE), (-34, 190, 240, 'cuero'), (34, 200, 240, 'cuero'), (62, 190, 230, COBRE)):
        x, y = f(g, 50)
        m = 'madera-clara' if m == COBRE else 'nuez'
        a = -g * .10
        F = lambda p: gira(np.asarray(p, float), a) + [x, y]
        L.forma(F(curva([(-w / 2, -20), (w / 2, -20), (w * .54, h * .6), (w * .40, h), (-w * .40, h), (-w * .54, h * .6)], True, 9, picos=(0, 1))), m, tinta=6.2, sombra=(4, 16, 14, .38), filo=(8, .2, .16))
        z = L.forma(F(curva([(-w * .55, -30), (w * .55, -30), (w * .52, h * .28), (0, h * .50), (-w * .52, h * .28)], True, 8, picos=(0, 1))), m, tinta=5.8, sombra=(1, 9, 8, .34), filo=(7, .2, .16), sube=.05)
        L.tinta(F(curva([(-w * .46, -20), (-w * .44, h * .23), (0, h * .42), (w * .44, h * .23), (w * .46, -20)], picos=(1, 3))), 4, '#fff0c8', dentro=z, vivo=0, opaco=.8, punta=None)
        perla(L, *F([(0, h * .36)])[0], 19, LATON, 4.8)
    # hebilla
    x, y = f(0, 60)
    engranaje(L, x, y, 170, 12, LATON, 15, tinta=7, radios=0, sombra=(4, 16, 14, .4))
    L.forma(elipse(x, y, 108, 108), COBRE, tinta=5.6, sombra=(1, 8, 7, .32), filo=(7, .26, .16))
    engranaje(L, x, y, 78, 8, 'plata', 0, tinta=4.8, radios=0, sombra=(1, 7, 6, .32))
    remaches(L, [(x + 124 * np.cos(np.radians(a)), y + 124 * np.sin(np.radians(a))) for a in range(0, 360, 60)], 10)
    chispas(L, ((cx - 560, 250, 28), (cx + 590, 260, 30), (cx + 130, 440, 24)))
    return L.encuadra()


def casco(px=1024):
    """Casco minero amarillo con lámpara de cuarzo, correa y orejitas de topo."""
    L = Lamina(1520, 1340, px, semilla=287, origen=(-20, -20))
    cx = 720
    # correa
    L.cinta(curva([(cx - 440, 860), (cx - 420, 1060), (cx - 220, 1220), (cx, 1260), (cx + 220, 1220), (cx + 420, 1060), (cx + 440, 860)]), [48] * 7, 'cuero', 5.8, (3, 12, 10, .34), filo=(5, .2, .16))
    L.forma(caja(cx - 60, 1212, 120, 90, 20), COBRE, menos=[caja(cx - 34, 1234, 68, 46, 10)], tinta=5.4, sombra=(2, 9, 8, .34), filo=(6, .26, .16))
    # orejitas de topo, por detrás del casco
    for s in (-1, 1):
        L.forma(elipse(cx + s * 380, 420, 132, 138, s * 20), 'mar-lila', tinta=6.6, sombra=(3, 14, 12, .36), filo=(9, .2, .14))
        L.forma(elipse(cx + s * 384, 430, 82, 88, s * 20), 'pluma-rosa', vol=(0, .4, .9), tinta=4.6, sombra=None)
    # ala y domo
    ala = Torno(cx, [(500, 850), (548, 880), (556, 912), (530, 934)], .22)
    torneado(L, ala, 'pez-sol', 7.2, (4, 18, 15, .4))
    domo = Torno(cx, [(r, 330 + 540 * (1 - np.sqrt(1 - (r / 452)**2)) * 1.0) for r in np.linspace(4, 450, 40)] + [(452, 880)], .22)
    z = torneado(L, domo, 'pez-sol', 7.6, (3, 14, 12, .3))
    for g in (-46, 46):                                                                                         # nervaduras
        q = np.array([domo.punto(t, g) for t in np.linspace(.06, .97, 40)])
        L.cinta(q, [20, 40, 46], 'pez-sol', 4.8, (2, 8, 7, .28), filo=(5, .22, .14), dentro=z)
    q = np.array([(cx, y) for y in np.linspace(330, 960, 40)])
    L.cinta(q, [40, 66, 74], 'pez-sol', 5.4, (2, 9, 8, .3), filo=(7, .22, .14), dentro=z)
    L.pon(L.mancha(gira(elipse(cx - 230, 520, 106, 38), -48, (cx - 230, 520))), '#ffffff', .8, z)
    L.tinta(domo.aro(.97), 6, '#c0820c', dentro=z, vivo=0, opaco=.6, punta=(.05, .05))
    for s in (-1, 1):
        remaches(L, [domo.punto(.90, s * 70), domo.punto(.90, s * 30)], 15, 'plata')
    # lámpara
    L.brillo(elipse(cx, 676, 200, 200), 50, '#c8f4ff', .9)
    L.forma(elipse(cx, 680, 164, 164), COBRE, tinta=6.8, sombra=(3, 14, 12, .38), filo=(10, .26, .16))
    L.forma(elipse(cx, 680, 130, 130), LATON, tinta=5, sombra=None, filo=(6, .26, .16))
    z = L.forma(elipse(cx, 680, 108, 108), 'hielo', vol=(0, 0, 1), tinta=4.8, sombra=None, sube=.08)
    for a, h, w, g, m in ((-46, 118, 44, -24, 'mar-celeste'), (48, 120, 44, 24, 'mar-celeste'), (0, 176, 66, 0, 'hielo')):
        cuarzo(L, cx + a, 768, h, w, g, m, 4.2, None, dentro=z, luz=.12)
    L.brillo(elipse(cx, 660, 50, 60), 20, '#ffffff', .75)
    L.tinta(elipse(cx, 680, 108, 108), 4.8, '#2a4a80', cerrada=True, vivo=.3)
    remaches(L, [(cx + 147 * np.cos(np.radians(g)), 680 + 147 * np.sin(np.radians(g))) for g in range(22, 360, 45)], 11)
    chispas(L, ((cx - 180, 270, 34), (cx + 220, 250, 38), (cx + 60, 200, 26)), '#8adcff')
    return L.encuadra()


def _guante(L, x, y, k=1.0, giro=0):
    """Guante blanco con el pulgar arriba; ``(x, y)`` es la muñeca y la mano crece hacia arriba."""
    f = lambda q: gira(np.asarray(q, float) * k, giro) + [x, y]
    m = dict(sombra=(4, 14, 12, .36), filo=(10 * k, .16, .14))
    # pulgar detrás de los dedos doblados
    L.forma(f(curva([(-70, -150), (-84, -240), (-70, -340), (-50, -400), (4, -416), (34, -376), (28, -310), (40, -240), (30, -150)], True, 11)), 'felpa-blanca', tinta=6.4 * k**.5, **m)
    L.forma(f(curva([(-96, -40), (-128, -120), (-118, -220), (-60, -262), (60, -262), (120, -220), (126, -100), (96, -30)], True, 11)), 'felpa-blanca', tinta=6.6 * k**.5, **m)
    for i, (dy, w) in enumerate(((-226, 118), (-164, 128), (-104, 122))):                                      # tres dedos doblados
        L.forma(f(caja(-20 + (i == 1) * 8, dy - 32, w, 66, 32)), 'felpa-blanca', tinta=5.4 * k**.5, sombra=(1, 7, 6, .28), filo=(7 * k, .16, .14))
    for d in (-70, -46, -22):                                                                                 # costuras del dorso
        L.tinta(f([(d, -196), (d + 2, -120)]), 6 * k, '#b8b0cc', vivo=0, punta=(.25, .25))
    L.forma(f(caja(-112, -62, 224, 74, 34)), 'felpa-blanca', tinta=6 * k**.5, sombra=(1, 9, 8, .34), filo=(8 * k, .16, .14))
    perla(L, *f([(0, -26)])[0], 17 * k, LATON, 4.4 * k**.5)


def brazo(px=1024):
    """Arnés de cuero con un brazo articulado de cobre que termina en un guante con el pulgar arriba."""
    L = Lamina(1520, 1560, px, semilla=288, origen=(-20, -20))
    cx, cy = 480, 1060
    # tirantes del arnés
    for s in (-1, 1):
        z = L.cinta(curva([(cx + s * 60, cy - 110), (cx + s * 190, cy - 330), (cx + s * 330, cy - 370), (cx + s * 400, cy - 200), (cx + s * 390, cy + 60), (cx + s * 290, cy + 250), (cx + s * 90, cy + 150)]), [74, 78, 74, 70, 70, 74, 74], 'cuero', 6.4, (4, 14, 12, .36), filo=(7, .2, .16))
        e = curva([(cx + s * 60, cy - 110), (cx + s * 190, cy - 330), (cx + s * 330, cy - 370), (cx + s * 400, cy - 200), (cx + s * 390, cy + 60), (cx + s * 290, cy + 250), (cx + s * 90, cy + 150)])
        n = normales(e)
        for d in (-24, 24):
            L.tinta(e + n * d, 4, '#f4d09a', dentro=z, vivo=0, opaco=.75, punta=None)
        L.forma(caja(cx + s * 396 - 58, cy - 66, 116, 88, 18), LATON, menos=[caja(cx + s * 396 - 34, cy - 44, 68, 44, 8)], tinta=5.4, sombra=(2, 9, 8, .34), filo=(6, .26, .16))
    L.cinta(curva([(cx - 340, cy + 230), (cx, cy + 300), (cx + 340, cy + 230)]), [70, 78, 70], 'cuero', 6.2, (3, 12, 10, .34), filo=(7, .2, .16))
    engranaje(L, cx, cy + 298, 66, 9, LATON, 8, tinta=5)
    # brazo: hombro, codo y muñeca con su pistón
    A, B, C = np.array([cx + 60, cy - 130.0]), np.array([cx + 560, 760.0]), np.array([cx + 660, 470.0])
    def tramo(a, b, w):
        u = (b - a) / np.hypot(*(b - a))
        n = np.array([-u[1], u[0]])
        L.cinta(np.array([a, b]), [w, w * .84], COBRE, 6.6, (6, 20, 17, .38), filo=(9, .26, .16))
        L.tinta(np.array([a - n * w * .24 + u * 50, b - n * w * .2 - u * 50]), w * .12, '#ffffff', vivo=0, opaco=.65, punta=(.2, .2))
        remaches(L, [a + (b - a) * t for t in (.32, .5, .68)], w * .12)
        return u, n
    u, n = tramo(A, B, 104)
    p, q = A + u * 130 - n * 96, B - u * 110 - n * 96                                                         # pistón que acompaña
    L.cinta(np.array([p, q]), [22, 22], 'plata', 4.6, (3, 10, 9, .32))
    L.cinta(np.array([p, p + (q - p) * .55]), [40, 40], LATON, 5, (3, 10, 9, .32), filo=(5, .26, .16))
    for v in (p, q):
        L.cinta(np.array([v, v + n * 60]), [24, 24], COBRE, 4.6, None)
        perla(L, *v, 20, LATON, 4.6)
    tramo(B, C, 90)
    # placa del hombro
    L.forma(elipse(cx, cy, 206, 206), COBRE, tinta=7.4, sombra=(5, 20, 17, .4), filo=(12, .26, .16))
    engranaje(L, cx, cy, 150, 12, LATON, 6, tinta=6, radios=5)
    remaches(L, [(cx + 180 * np.cos(np.radians(g)), cy + 180 * np.sin(np.radians(g))) for g in range(15, 360, 30)], 12)
    for v, r in ((A, 66), (B, 84), (C, 62)):
        L.forma(elipse(*v, r, r), LATON, tinta=6, sombra=(3, 12, 10, .36), filo=(8, .26, .16))
        tuerca(L, *v, r * .56, 'plata', 12, .40, 4.6, (1, 5, 4, .3), relleno=COBRE)
    # muñeca y guante
    L.forma(gira(caja(-84, -56, 168, 78, 18), 6) + C + [14, -62], COBRE, tinta=5.8, sombra=(2, 10, 9, .34), filo=(7, .26, .16))
    _guante(L, C[0] + 22, C[1] - 84, .98, 5)
    chispas(L, ((B[0] + 130, B[1] - 50, 36), (B[0] + 110, B[1] + 100, 26), (C[0] - 150, C[1] - 20, 28), (cx - 300, 620, 26)))
    return L.encuadra()


def colgante(px=1024):
    """Linterna de minero en miniatura con un cuarzo encendido, colgada de cadena gruesa con dos engranes."""
    L = Lamina(1200, 1660, px, semilla=289, origen=(-20, -20))
    cx = 580
    for s in (-1, 1):
        eje = curva([(cx + s * 330, 30), (cx + s * 400, 260), (cx + s * 320, 500), (cx + s * 180, 660)], n=22)
        tubos(L, cadena(eje, 0, largo=62, ancho=44, grueso=8), 'plata', 3.6, (3, 10, 9, .34))
        eje = curva([(cx + s * 150, 700), (cx + s * 80, 770), (cx + s * 20, 800)], n=16)
        tubos(L, cadena(eje, 0, largo=52, ancho=37, grueso=7), 'plata', 3.4, (3, 9, 8, .32))
    for s in (-1, 1):
        engranaje(L, cx + s * 176, 676, 98, 10, LATON if s < 0 else COBRE, 9 * s, LATON if s > 0 else COBRE, tinta=5.6)
    L.forma(elipse(cx, 812, 44, 44), LATON, menos=[elipse(cx, 812, 24, 24)], tinta=5.4, sombra=(2, 8, 7, .32), filo=(5, .26, .16))
    farol(L, cx, 822, 2.15, COBRE, 'cuarzo', 7)
    chispas(L, ((cx - 330, 1090, 34), (cx + 330, 1010, 38), (cx + 300, 1330, 26), (cx - 290, 1360, 24)), '#8adcff')
    return L.encuadra()


def _bota(L, x, y, k=1.0, atras=False):
    """Bota de cobre vista de lado, con la punta a la derecha; ``(x, y)`` es el talón en el piso."""
    f = lambda q: np.asarray(q, float) * k + [x, y]
    s = -.10 if atras else 0
    m = dict(filo=(11 * k, .26, .16), sube=s)
    # suela de cristal
    q = f(curva([(-30, -120), (150, -132), (420, -124), (560, -104), (590, -50), (560, 0), (300, 4), (210, 4), (196, -26), (150, -28), (136, 4), (-20, 4), (-46, -50)], True, 9, picos=(6, 7, 8, 9, 10, 11)))
    L.brillo(f(elipse(270, 4, 280, 40)), 20 * k, '#ffb36b', .7)
    z = L.forma(q, 'cristal-magma', tinta=6.6, sombra=(4, 14, 12, .34), **m)
    for a in (40, 260, 360, 460):
        L.pon(L.mancha(f([(a, -108), (a + 34, -108), (a + 10, -16), (a - 24, -16)])), '#fff0b0', .55, z)
    for a, b, r in ((90, -60, 9), (330, -40, 8), (430, -70, 10), (520, -46, 7), (20, -40, 7)):
        L.pon(L.mancha(f(elipse(a, b, r, r))), '#ffffff', .8, z)
    # caña y empeine
    z = L.forma(f(curva([(-26, -560), (180, -570), (196, -400), (226, -330), (380, -290), (530, -230), (578, -160), (566, -110), (260, -104), (-30, -110), (-50, -240), (-34, -400)], True, 11, picos=(0, 1))), COBRE, tinta=7.4, sombra=(5, 18, 15, .38), **m)
    L.tinta(f(curva([(6, -520), (2, -380), (-10, -240)])), 22 * k, '#ffffff', dentro=z, vivo=0, opaco=.45, punta=(.3, .4))
    zp = L.forma(f(curva([(400, -300), (530, -236), (590, -160), (570, -104), (420, -104), (390, -190)], True, 10, picos=(3, 4))), LATON, tinta=5.6, sombra=None, dentro=z, filo=(8, .26, .16), sube=s)
    L.pon(L.mancha(f(gira(elipse(500, -200, 34, 13), 34, (500, -200)))), '#ffffff', .85, zp)
    L.cinta(f(curva([(-46, -190), (80, -170), (250, -164), (396, -170)])), np.array([26, 26, 26, 26]) * k, LATON, 4.8, (1, 6, 5, .28), dentro=z, filo=(4, .26, .16), sube=s)
    remaches(L, f([(-14, -188), (76, -170), (166, -166), (256, -164), (346, -168)]), 9 * k)
    # vuelta de arriba
    L.forma(f(curva([(-46, -590), (60, -606), (200, -598), (214, -540), (70, -526), (-44, -534)], True, 9)), 'cuero', tinta=6, sombra=(2, 9, 8, .34), filo=(7 * k, .2, .16))
    # cordones de cadena
    for i in range(4):
        a, b = f([((96, 98, 104, 128)[i], -486 + i * 62)])[0], f([((166, 172, 196, 262)[i], -470 + i * 62)])[0]
        tubos(L, cadena(np.array([a, b]), 0, largo=30 * k, ancho=22 * k, grueso=4.4 * k), 'plata', 2.6, (1, 5, 4, .3))
        for p in (a, b):
            perla(L, *p, 12 * k, LATON, 3.4)
    # válvula del tobillo con su cañito
    if not atras:
        cano(L, f(curva([(60, -300), (-60, -330), (-104, -420), (-80, -500), (-16, -510)])), 30 * k, COBRE, (0, 1), tinta=4.8)
        valvula(L, *f([(64, -300)])[0], 62 * k, 'corazon', 10, tinta=5)


def botas(px=1024):
    """Botas de cobre con suela gruesa de cristal naranja, válvulas en el tobillo y cordones de cadena."""
    L = Lamina(1400, 1200, px, semilla=290, origen=(-20, -20))
    _bota(L, 560, 880, 1.10, True)
    _bota(L, 220, 1000, 1.22)
    for x, y, r in ((1180, 1010, 17), (1246, 960, 12), (1130, 1056, 11), (100, 1050, 13), (60, 990, 9), (1290, 1040, 9)):    # brasitas
        L.brillo(elipse(x, y, r * 2, r * 2), 8, '#ffb36b', .9)
        L.forma(elipse(x, y, r, r * .86), 'cristal-magma', tinta=3.4, sombra=None, sube=.08)
    return L.encuadra()
