"""Accesorios del Centro de Mitopía: lentes, estetoscopio, diadema, llavero de carrusel, martillo, goggles y boina."""
import numpy as np

import materiales  # noqa: F401 (registra telas, felpas y maderas)
from adornos import cadena, corazon, monyo, vela
from lamina import TAU, Lamina, caja, curva, densa, elipse, gira, normales
from naturaleza import Hoja, corteza, de_tabla, hoja
from orfebre import Torno, cordon, estrella, perla, torneado, tubos
from vidrio import concha

NEGRO = '#2a1830'
FIESTA = ('corazon', 'sol', 'tela-celeste', 'pasto', 'pluma-rosa', 'amatista-clara')


def hojita(L, x, y, largo, giro, mat='pasto', ancho=.52, tinta=3.0, comba=.1):
    """Hojita que nace en ``(x, y)`` y crece hacia ``giro`` (0 es a la derecha)."""
    g = np.radians(giro)
    hoja(L, Hoja((x, y), (x + largo * np.cos(g), y + largo * np.sin(g)), largo * ancho, comba, nervios=5), mat, tinta, sombra=(1, 4, 3, .3))


def _carita(L, x, y, k, tinta=NEGRO, cachete='#ff8ab4', junto=1.0):
    """Ojitos con brillo, cachetes y boquita de gato."""
    for s in (-1, 1):
        L.pon(L.mancha(elipse(x + s * 15 * k * junto, y, 5.4 * k, 7.2 * k)), tinta)
        L.pon(L.mancha(elipse(x + s * 15 * k * junto - 1.8 * k, y - 2.8 * k, 2.3 * k, 2.6 * k)), '#ffffff')
        L.brillo(elipse(x + s * 25 * k * junto, y + 9 * k, 6 * k, 4 * k), 2.4 * k, cachete, .8)
        L.tinta(curva([(x, y + 7 * k), (x + s * 3.4 * k, y + 10.6 * k), (x + s * 7.4 * k, y + 8 * k)]), 2.2 * k, tinta, vivo=0, punta=(.1, .3))
    L.pon(L.mancha(elipse(x, y + 5.6 * k, 2.8 * k, 2 * k)), tinta)


def lentes(px=1024):
    """Lentes de media luna con marco de ramita y su cadenita de hojas."""
    L = Lamina(1420, 1060, px, semilla=191, origen=(-20, -20))
    c = {s: 690 + s * 262 for s in (-1, 1)}
    for s in (-1, 1):                                                                             # varillas, que se van hacia atrás
        q = curva([(c[s] + s * 196, 432), (c[s] + s * 300, 330), (c[s] + s * 340, 210), (c[s] + s * 300, 130), (c[s] + s * 236, 142), (c[s] + s * 226, 196)])
        corteza(L, q, [34, 30, 28, 28, 26, 20], 'cuero', 5, (2, 8, 7, .35), vetas=2, semilla=3)
        hojita(L, c[s] + s * 322, 292, 66, -10 if s > 0 else 190)
    # cadenita que cuelga de las dos varillas
    e = densa(curva([(c[-1] - 306, 322), (c[-1] - 300, 560), (c[-1] - 120, 790), (690, 890), (c[1] + 120, 790), (c[1] + 300, 560), (c[1] + 306, 322)], n=26), cada=2)
    n = normales(e)
    for u in np.linspace(.07, .93, 13):
        i = int(u * (len(e) - 1))
        d = n[i] * (1 if n[i][1] > 0 else -1)
        g = np.degrees(np.arctan2(d[1], d[0]))
        hojita(L, *(e[i] - d * 8), 74, g + (18 if u < .5 else -18), ('pasto', 'olivo')[int(u * 13) % 2])
    tubos(L, cadena(e, 0, largo=30, ancho=20, grueso=3.6), 'oro-vivo', 2.4, (1, 5, 4, .35))
    for s in (-1, 1):
        x, y = c[s], 430
        t = np.linspace(0, np.pi, 40)
        luna = np.concatenate([np.stack([x + 196 * np.cos(t), y + 226 * np.sin(t)**.86], 1), curva([(x - 196, y), (x, y - 22), (x + 196, y)], n=14)[1:-1]])
        z = L.mancha(luna)
        L.sombra(z, 4, 14, 12, .16)
        L.pon(z, '#c9f3ff', .80)
        L.brillo(elipse(x - 20, y + 130, 110, 40), 26, '#7fd0f0', .5)
        for d, w in ((-96, 54), (-22, 20)):                                                          # reflejo que cruza el cristal
            L.pon(L.mancha(np.array([(x + d + 110, y - 40), (x + d + 110 + w, y - 40), (x + d - 60 + w, y + 260), (x + d - 60, y + 260)])), '#ffffff', .78, z)
        L.tinta(luna, 5, '#5aa6c4', cerrada=True, dentro=z, vivo=0, opaco=.8)
        abajo = np.stack([x + 200 * np.cos(np.linspace(-.02, np.pi + .02, 40)), y + 232 * np.sin(np.linspace(-.02, np.pi + .02, 40)).clip(0)**.86], 1)
        corteza(L, abajo, [30, 34, 36, 34, 30], 'cuero', 5, (2, 9, 8, .35), vetas=3, semilla=5)
        corteza(L, curva([(x - 214, y + 6), (x - 90, y - 18), (x + 90, y - 18), (x + 214, y + 6)]), [34, 40, 40, 34], 'cuero', 5.4, (2, 9, 8, .38), vetas=3, nudos=1, semilla=6 + s)
        hojita(L, x + s * 96, y - 30, 78, -62 if s > 0 else -118)
        hojita(L, x + s * 84, y - 28, 58, -128 if s > 0 else -52, 'olivo')
    corteza(L, curva([(c[-1] + 184, 432), (640, 372), (740, 372), (c[1] - 184, 432)]), [36, 32, 32, 36], 'cuero', 5.4, (2, 9, 8, .38), vetas=3, semilla=9)
    for x in (c[-1] - 206, c[-1] + 200, c[1] - 200, c[1] + 206):
        perla(L, x, 434, 20, 'oro-vivo', 4.4, (0, 6, 5, .35))
    hojita(L, 690, 366, 84, -98)
    hojita(L, 684, 368, 60, -150, 'olivo')
    hojita(L, 700, 368, 60, -34, 'olivo')
    perla(L, 690, 376, 17, 'corazon', 4)
    for s in (-1, 1):                                                                             # argollas de donde sale la cadena
        L.forma(elipse(c[s] + s * 306, 320, 19, 19), 'oro-vivo', menos=[elipse(c[s] + s * 306, 320, 9, 9)], tinta=3.4, sombra=(0, 4, 3, .3))
    L.destello(330, 560, 26, '#ffffff')
    L.destello(1090, 520, 20, '#ffffff')
    return L.encuadra()


def estetoscopio(px=1024):
    """Estetoscopio de tubo verde menta con campana de corazón y una hojita en cada auricular."""
    L = Lamina(1180, 1300, px, semilla=192, origen=(-20, -20))
    tubo, metal = 'menta-fresca', 'plata'
    # la manguera: baja de la Y, da una vuelta y llega a la campana
    largo = curva([(590, 560), (590, 700), (500, 850), (350, 930), (220, 860), (230, 720), (370, 690), (520, 790), (640, 930), (790, 950)], n=22)
    L.cinta(largo, [44, 44], tubo, 6, (3, 14, 12, .36), filo=(6, .16, .14))
    L.cinta(largo[:int(len(largo) * .40)], [44, 44], tubo, 6, (3, 14, 12, .36), filo=(6, .16, .14), tapas=(True, False))
    # los dos brazos
    for s in (-1, 1):
        brazo = curva([(590 + s * 10, 588), (590 + s * 70, 500), (590 + s * 132, 400), (590 + s * 150, 330)])
        L.cinta(brazo, [42, 40, 38, 36], tubo, 6, (3, 10, 9, .35), filo=(6, .16, .14))
        fierro = curva([(590 + s * 150, 344), (590 + s * 164, 250), (590 + s * 150, 160), (590 + s * 104, 96), (590 + s * 62, 74)])
        L.cinta(fierro, [22, 20, 20, 20], metal, 5, (2, 8, 7, .35))
        L.cinta(np.array([(590 + s * 148, 356), (590 + s * 153, 318)], float), [48, 44], 'oro-vivo', 5, (1, 6, 5, .35))
        g = 28 * s
        oliva = gira(elipse(0, 0, 30, 24), g) + [590 + s * 44, 66]
        hojita(L, 590 + s * 92, 84, 92, -64 if s > 0 else -116, 'menta-fresca')
        hojita(L, 590 + s * 104, 92, 72, -22 if s > 0 else -158, 'menta-fresca')
        L.forma(oliva, tubo, tinta=5, sombra=(1, 7, 6, .35))
    puente = curva([(590 - 158, 236), (590, 206), (590 + 158, 236)])                                # resorte que une los fierros
    L.cinta(puente, [20, 24, 20], metal, 4.6, (0, 8, 7, .35))
    for p in densa(puente, cada=21)[2:-2]:
        L.tinta(np.array([p + [-4, -11], p + [4, 11]]), 3, '#4a5a78', vivo=0, opaco=.7, punta=None)
    L.forma(caja(548, 548, 84, 96, 26), metal, tinta=5.4, sombra=(2, 9, 8, .38), filo=(6, .2, .16))
    L.forma(corazon(590, 594, 23), 'corazon', tinta=3.4, sombra=(0, 3, 3, .3))
    # campana de corazón
    x, y = 912, 960
    L.cinta(np.array([(770, 950), (838, 954)], float), [56, 50], 'oro-vivo', 5.4, (1, 8, 7, .35))
    L.sombra(L.mancha(corazon(x, y, 176)), 6, 20, 16, .28)
    z = L.forma(corazon(x, y, 176), metal, tinta=6.4, sombra=None, filo=(10, .22, .18), bisel=26)
    L.forma(corazon(x, y - 2, 138), 'corazon', tinta=5, sombra=(0, 5, 4, .3), filo=(8, .18, .14))
    L.brillo(gira(elipse(x - 56, y - 66, 36, 20), -34, (x - 56, y - 66)), 5, '#ffffff', .85)
    L.pon(L.mancha(elipse(x - 96, y - 22, 9, 13)), '#ffffff', .8)
    q = np.array([(x - 104, y + 6), (x - 46, y + 6), (x - 28, y - 30), (x - 4, y + 48), (x + 20, y - 18), (x + 34, y + 6), (x + 104, y + 6)], float)   # latido
    L.tinta(q, 11, '#ffffff', vivo=0, punta=(.05, .05), opaco=.95, dentro=z)
    for a, b, r in ((1050, 770, 34), (1096, 700, 22), (1030, 690, 16)):
        L.forma(corazon(a, b, r), 'pluma-rosa', tinta=3.8, sombra=None)
    return L.encuadra()


def resorte(L, a, b, r, vueltas=6, mat='plata', tinta=3.0, grueso=9):
    """Resorte entre dos puntos: por atrás las medias vueltas oscuras y por delante las claras."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    u = (b - a) / np.linalg.norm(b - a)
    n = np.array([-u[1], u[0]])
    paso_ = (b - a) / vueltas
    for atras in (True, False):
        for i in range(vueltas):
            c = a + paso_ * (i + (.5 if atras else 0))
            t = np.linspace(0, np.pi, 18)
            s = -1 if atras else 1
            q = np.stack([c + n * r * np.cos(v) * s + paso_ * v / TAU + u * (-r * .30 if atras else r * .30) * np.sin(v) * -1 for v in t])
            L.cinta(q, [grueso, grueso], mat, tinta, None if atras else (0, 4, 3, .3), sube=-.14 if atras else 0)


def diadema(px=1024):
    """Diadema con dos bolitas de confeti en resortes, banderines y una velita."""
    L = Lamina(1300, 1300, px, semilla=193, origen=(-10, -10))
    cx, cy = 640, 1010
    arco_ = lambda r, de, a, n=80: np.stack([cx + r * np.cos(np.radians(np.linspace(de, a, n))), cy + r * 1.02 * np.sin(np.radians(np.linspace(de, a, n)))], 1)
    r = np.random.default_rng(4)
    for s, g, col in ((-1, -122, 1), (1, -58, 1)):
        a = arco_(430, g, g + 1, 2)[0]
        d = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        b = a + d * 176 + [s * 12, 0]
        resorte(L, a, b - d * 30, 25, 7)
        c = b + d * 58
        z = L.forma(elipse(*c, 96, 96), 'sol', tinta=5.6, sombra=(3, 12, 10, .35), filo=(8, .16, .12))
        for i in range(30):                                                                          # confeti pegado
            q = c + 88 * np.sqrt((i + .5) / 30) * np.array([np.cos(i * 2.4), np.sin(i * 2.4)])
            f = np.linalg.norm(q - c) / 96
            col = ('#ff6b8a', '#7fd3ff', '#9be36a', '#ffffff', '#c79cf8', '#ff9a3d')[i % 6]
            g2 = np.degrees(np.arctan2(*(q - c)[::-1]))
            p = gira((elipse(0, 0, 11 * (1 - .5 * f**2), 11), caja(-10 * (1 - .5 * f**2), -7, 20 * (1 - .5 * f**2), 14, 3))[i % 2], g2) + q
            L.pon(L.mancha(p), col, 1, z)
            L.tinta(p, 1.8, '#a0641a', cerrada=True, dentro=z, vivo=0, opaco=.6)
        L.brillo(elipse(*(c + [-32, -40]), 26, 18), 7, '#ffffff', .8)
        L.forma(gira(caja(-26, -13, 52, 26, 10), g + 90) + a + d * 10, 'plata', tinta=4, sombra=(0, 5, 4, .35))
    vela(L, cx, cy - 444, 150, 30, semilla=2, platito=False)
    for i, y in enumerate(np.arange(cy - 566, cy - 470, 34)):                                          # listón de color en la vela
        L.tinta(curva([(cx - 28, y), (cx, y + 18), (cx + 29, y + 26)]), 9, ('#ff8fc6', '#7fd3ff', '#9be36a')[i % 3], vivo=0, punta=None)
    banda = arco_(430, -196, 16, 120)
    L.cinta(banda, [40, 56, 64, 68, 64, 56, 40], 'pluma-rosa', 6.6, (4, 14, 12, .4), filo=(9, .20, .16))
    L.tinta(arco_(442, -184, 4, 90), 8, '#ffe4f2', vivo=0, opaco=.85, punta=(.1, .1))
    estr = arco_(430, -170, -10, 9)
    for i, p in enumerate(estr):
        if i not in (4, ):
            perla(L, *p, 12, ('sol', 'tela-celeste')[i % 2], 3.2, (0, 4, 3, .3))
    for s in (-1, 1):
        p = banda[-1] if s > 0 else banda[0]
        L.forma(elipse(*p, 30, 24), 'pluma-rosa', tinta=5.4, sombra=(2, 8, 7, .35))
    # guirnalda de banderines, colgada por dentro
    hilo = curva([(cx - 372, cy - 118), (cx - 246, cy - 214), (cx, cy - 262), (cx + 246, cy - 214), (cx + 372, cy - 118)], n=30)
    e = densa(hilo, cada=2)
    for i, u in enumerate(np.linspace(.09, .91, 8)):
        j = int(u * (len(e) - 1))
        t = e[min(j + 4, len(e) - 1)] - e[max(j - 4, 0)]
        g = np.degrees(np.arctan2(t[1], t[0])) * .6
        q = gira(np.array([(-44, -2), (44, -2), (24, 52), (0, 104), (-24, 52)], float), g) + e[j]
        z = L.forma(curva(q, True, 6, picos=(0, 1, 3)), FIESTA[(i * 2 + 1) % 6 if i % 2 else (i // 2 * 2) % 6], tinta=4.6, sombra=(2, 9, 8, .35), filo=(5, .16, .14))
        if i % 2:
            for w in (22, 46, 70):
                L.pon(L.mancha(gira(elipse(0, w, 8, 8), g) + e[j]), '#fff8ef', .95, z)
        else:
            estrella(L, *(gira(np.array([[0, 36.0]]), g)[0] + e[j]), 17, 'crema', 2.6, sombra=None)
    cordon(L, hilo, 15, 'oro-vivo', 2.8, cerrado=False)
    for s in (-1, 1):
        monyo(L, (cx + s * 388, cy - 128), .74, 'corazon', giro=s * 32, colas=.8, tinta=4)
    monyo(L, (cx, cy - 434), .92, 'tela-celeste', tinta=4.4)
    for i in range(16):                                                                            # confeti que flota
        a = np.radians(r.uniform(-170, -10))
        R = r.uniform(560, 640)
        x, y = cx + R * np.cos(a), cy + R * np.sin(a)
        if abs(x - cx) > 130 and (y < cy - 330 or abs(x - cx) > 470):
            L.forma(gira(caja(-10, -6, 20, 12, 3), r.uniform(0, 180)) + [x, y], FIESTA[i % 6], vol='placa', tinta=2.6, sombra=None)
    return L.encuadra()


def _de_carrusel(L, x, y, k, tipo):
    """Montura de feria: lobito, conejito o nube, con su silla."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    m = dict(tinta=3.8, sombra=(1, 5, 4, .3), filo=(4, .14, .12))
    if tipo == 'nube':
        L.forma(f(curva([(-78, 26), (-94, -4), (-66, -34), (-40, -36), (-16, -64), (28, -58), (44, -34), (76, -28), (90, 4), (66, 30), (0, 34)], True, 12)), 'felpa-blanca', **m)
        _carita(L, *f((26, -4)), k * 1.15)
        L.forma(f(curva([(-48, -36), (-20, -40), (-14, 14), (-32, 30), (-56, 14)], True, 9)), 'pluma-rosa', tinta=3, sombra=(0, 3, 3, .3))
        return
    mat = {'lobito': 'amatista-clara', 'conejito': 'pluma-rosa'}[tipo]
    if tipo == 'lobito':
        L.forma(f(curva([(-62, -6), (-104, -38), (-136, -34), (-138, 0), (-108, 22), (-66, 16)], True, 9)), mat, **m)
    else:
        L.forma(f(elipse(-76, -8, 20, 20)), 'felpa-blanca', **m)
    for p, q in ((-46, -14), (40, 14)):                                                                 # patas que galopan
        L.forma(f(gira(curva([(-14, 0), (14, 0), (15, 44), (10, 58), (-10, 58), (-15, 44)], True, 8), -q * 1.6) + [p, 20]), mat, **m)
    L.forma(f(curva([(-76, 4), (-62, -34), (-8, -42), (48, -34), (66, 0), (44, 34), (-10, 40), (-60, 32)], True, 11)), mat, **m)
    if tipo == 'lobito':
        for s in (0, 1):
            L.forma(f(curva([(34 + 42 * s, -92), (28 + 56 * s, -138), (64 + 34 * s, -108)], True, 8, picos=(1, ))), mat, **m)
    else:
        for s, g in ((0, -14), (1, 12)):
            L.forma(f(gira(elipse(0, -42, 15, 46), g) + [46 + 34 * s, -94]), mat, **m)
            L.forma(f(gira(elipse(0, -42, 7, 32), g) + [46 + 34 * s, -94]), 'felpa-blanca', tinta=0, sombra=None)
    L.forma(f(curva([(14, -62), (30, -104), (66, -114), (102, -98), (112, -58), (92, -26), (58, -18), (26, -30)], True, 11)), mat, **m)
    L.forma(f(elipse(74, -44, 26, 18)), 'felpa-blanca', tinta=0, sombra=None)
    _carita(L, *f((72, -62)), k * 1.1)
    L.forma(f(curva([(-34, -40), (14, -42), (20, 8), (-8, 24), (-36, 8)], True, 9)), 'corazon', tinta=3, sombra=(0, 3, 3, .3), filo=(4, .16, .14))


def llavero(px=1024):
    """Carrusel chiquito de llavero, con lobito, conejito y nube, y la placa del cuarto 7."""
    L = Lamina(1240, 1420, px, semilla=194, origen=(-20, -20))
    cx = 560
    tubos(L, cadena(curva([(cx - 6, 208), (cx - 2, 270), (cx, 336)]), 0, largo=54, ancho=36, grueso=6.5), 'oro-vivo', 3.4, (2, 8, 7, .35))
    L.forma(elipse(cx + 80, 140, 132, 124), 'plata', menos=[elipse(cx + 80, 140, 102, 95)], tinta=5.6, sombra=(3, 10, 9, .35), filo=(6, .24, .18))
    # base
    base, k = 1220, .20
    P = Torno(cx, [(330, base - 60), (346, base - 40), (346, base + 14), (374, base + 30), (374, base + 60), (360, base + 74)], k)
    torneado(L, P, 'pluma-rosa', 6, (4, 18, 15, .4), aros=(P.en(base + 22), ))
    piso = elipse(cx, base - 60, 326, 326 * k)
    zp = L.forma(piso, 'crema', vol=(0, 0, 1), tinta=4.4, sombra=None)
    for r_, c in ((250, '#ffd3e6'), (150, '#fff8ef')):
        L.pon(L.mancha(elipse(cx, base - 60, r_, r_ * k)), c, .9, zp)
    for i, g in enumerate(np.arange(-80, 81, 20)):
        x, y = P.punto(P.en(base - 14), g)
        L.forma(gira(caja(-17 * max(np.cos(np.radians(g)), .3), -17, 34 * max(np.cos(np.radians(g)), .3), 34, 6), 0) + [x, y], ('sol', 'tela-celeste')[i % 2], tinta=3, sombra=None, filo=(3, .2, .14))
    # poste central, con espejitos
    C = Torno(cx, [(64, 560), (54, 600), (50, 900), (58, 1100), (92, base - 62)], .20)
    zc = torneado(L, C, 'tela-celeste', 5, (3, 10, 9, .35))
    for y in (690, 840, 990):
        L.forma(np.array([(cx, y - 50), (cx + 34, y), (cx, y + 50), (cx - 34, y)], float), 'crema', tinta=3.4, sombra=None, dentro=zc)
        L.pon(L.mancha(np.array([(cx - 4, y - 32), (cx + 8, y - 22), (cx - 14, y + 16), (cx - 22, y)])), '#ffffff', .9, zc)
    # monturas con su poste: la de atrás primero
    for x, y, tipo, e in ((cx + 236, 850, 'nube', 1.06), (cx - 206, 940, 'lobito', 1.24), (cx + 64, 1050, 'conejito', 1.24)):
        L.cinta(np.array([(x - 12, 560), (x - 12, base - 46 + (0 if tipo != 'nube' else -44))], float), [17, 17], 'oro-vivo', 4.4, (2, 6, 5, .3))
        _de_carrusel(L, x, y, e, tipo)
        L.cinta(np.array([(x - 12, y - 116 * e if tipo == 'nube' else y - 150), (x - 12, y - 42 * e)], float), [17, 17], 'oro-vivo', 4.4, None)
        perla(L, x - 12, y - 40 * e, 13, 'corazon', 3.4)
    # techo de rayas
    T = Torno(cx, [(16, 356), (60, 392), (160, 452), (290, 512), (392, 548), (398, 566)], .20)
    zt = torneado(L, T, 'pluma-rosa', 6, (4, 18, 15, .42))
    for i, g in enumerate(np.arange(-90, 90, 20)):
        if i % 2:
            continue
        a, b = T.aro(0, g, g + 20, 6), np.array([T.punto(v, g) for v in np.linspace(0, 1, 40)])
        c = np.array([T.punto(v, g + 20) for v in np.linspace(0, 1, 40)])
        L.pon(L.mancha(np.concatenate([b, T.aro(1, g, g + 20, 10), c[::-1]])), '#fff8ef', .94, zt)
    for g in np.arange(-90, 91, 20):
        L.tinta(np.array([T.punto(v, g) for v in np.linspace(0, 1, 40)]), 3.4, '#a83c74', dentro=zt, opaco=.75, vivo=0, punta=None)
    borde_ = np.array([T.punto(1, g) for g in np.linspace(-90, 90, 91)])
    n = 10
    for i in range(n):                                                                              # faldón de ondas
        a, b = borde_[int(i * 90 / n)], borde_[int((i + 1) * 90 / n)]
        w = np.linalg.norm(b - a)
        q = curva([a + [0, -10], (a + b) / 2 + [0, -8], b + [0, -10], b + [0, 34], (a + b) / 2 + [0, 34 + min(w * .5, 44)], a + [0, 34]], True, 8, picos=(0, 2, 3, 5))
        L.forma(q, ('corazon', 'sol')[i % 2], tinta=4.6, sombra=(1, 8, 7, .38), filo=(5, .16, .14))
    L.cinta(borde_, [24, 24], 'oro-vivo', 4.6, (0, 5, 4, .35))
    for i, g in enumerate(np.linspace(-84, 84, 15)):                                                    # foquitos
        x, y = T.punto(1, g)
        L.brillo(elipse(x, y, 24, 24), 9, '#fff0a0', .8)
        perla(L, x, y, 11.5, 'crema', 3, None)
    perla(L, cx, 344, 30, 'oro-vivo', 5)
    # placa de la llave
    f = lambda p: gira(np.asarray(p, float), 9) + [cx + 492, 668]
    placa = curva([(-96, -96), (-60, -150), (0, -172), (60, -150), (96, -96), (104, 96), (70, 148), (0, 162), (-70, 148), (-104, 96)], True, 10)
    z = L.forma(f(placa), 'plata', menos=[f(elipse(0, -122, 21, 21))], tinta=5.8, sombra=(4, 16, 13, .4), filo=(8, .24, .18), bisel=16)
    L.forma(f(elipse(0, 24, 80, 92)), 'pluma-rosa', tinta=4.4, sombra=None, dentro=z)
    siete = curva([(-42, -36), (42, -36), (42, -14), (0, 86), (-30, 86), (6, -8), (-42, -8)], True, 5, picos=range(7))
    L.forma(f(siete + [0, 0]), 'crema', tinta=4.4, sombra=(0, 5, 4, .35))
    tubos(L, cadena(curva([(cx + 190, 150), (cx + 340, 196), (cx + 456, 330), (cx + 490, 470), (cx + 512, 568)]), 0, largo=54, ancho=36, grueso=6.5), 'plata', 3.4, (2, 8, 7, .35))
    for x, y, s in ((cx - 330, 430, 24), (cx + 300, 1000, 18), (cx - 40, 480, 18)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def martillo(px=1024):
    """Martillo de subasta con cabeza de bellota, anillo de oro y placa con trébol; su base espera el golpe."""
    L = Lamina(1420, 1300, px, semilla=195, origen=(-20, -20))
    # base para golpear
    B = Torno(420, [(176, 1010), (196, 1026), (196, 1052), (226, 1076), (240, 1110), (240, 1136), (226, 1150)], .24)
    torneado(L, B, 'cuero', 6, (4, 18, 15, .42), aros=(B.en(1062), ))
    zb = L.forma(elipse(420, 1010, 172, 172 * .24), 'nogal', vol=(0, 0, 1), tinta=4, sombra=None, sube=.12)
    L.tinta(elipse(420, 1010, 132, 132 * .24), 4, '#ffcf3f', cerrada=True, dentro=zb, vivo=0)
    for g, a in ((206, 1), (180, 1.2), (154, 1), (26, 1), (0, 1.2), (-26, 1)):                         # onda del golpe
        v = np.array([np.cos(np.radians(g)), -np.sin(np.radians(g)) * .5])
        c = np.array([420, 1000.0])
        L.cinta(np.array([c + v * 262, c + v * (262 + 74 * a)]), [22, 8], 'oro-vivo', 4, (0, 5, 4, .3))
    ang = 34
    c = np.array([560.0, 560.0])
    f = lambda p: gira(np.asarray(p, float), ang) + c
    # mango torneado
    mango = np.array([(60, 0), (150, 0), (300, 0), (470, 0), (560, 0), (640, 0), (700, 0)], float)
    e = curva(mango, n=20)
    w = np.interp(np.linspace(0, 1, 60), [0, .12, .16, .24, .5, .78, .86, .92, .97, 1], [62, 62, 84, 62, 50, 66, 88, 66, 92, 60])
    zm = L.cinta(f(e), w, 'cuero', 6.4, (6, 18, 15, .4), filo=(8, .16, .16))
    for d in (-13, 2, 15):
        L.tinta(f(curva([(170, d), (300, d * .7 + 3), (520, d * 1.1)])), 3.2, de_tabla('cuero', .10), dentro=zm, opaco=.55, vivo=0, punta=(.2, .4))
    for u in (190, 590):
        L.cinta(f(np.array([(u, -40), (u, 40)])), [24, 24], 'oro-vivo', 4.6, (2, 7, 6, .35), dentro=None)
    perla(L, *f((742, 0)), 34, 'oro-vivo', 5.6)
    # cabeza de bellota, atravesada: el capuchón arriba y la punta hacia la base
    nuez = curva([(-118, 40), (-112, 160), (-66, 262), (-14, 310), (0, 334), (14, 310), (66, 262), (112, 160), (118, 40)], True, 12, picos=(4, ))
    zn = L.forma(f(nuez), 'nuez', tinta=6.6, sombra=(5, 18, 15, .42), filo=(9, .18, .16))
    for x in (-72, -34, 8, 48, 84):
        L.tinta(f(curva([(x, 60), (x * .98, 170), (x * .42, 290)])), 3.4, de_tabla('nuez', .14), dentro=zn, opaco=.5, vivo=0, punta=(.1, .4))
    L.brillo(f(elipse(-62, 150, 18, 62)), 10, '#ffffff', .55)
    capa = curva([(-150, 44), (-164, -12), (-140, -96), (-78, -152), (0, -168), (78, -152), (140, -96), (164, -12), (150, 44), (76, 66), (0, 72), (-76, 66)], True, 11)
    zk = L.forma(f(capa), 'nogal', tinta=6.6, sombra=(2, 12, 10, .4), filo=(9, .18, .16))
    for i in range(6):                                                                              # escamas del capuchón
        y = 36 - i * 36
        a = 160 * np.sqrt(max(1 - ((y + 10) / 160)**2, .05))
        m = 7 - i // 2
        for j in range(m + 1):
            x = -a + 2 * a * (j + .5 * (i % 2)) / m
            q = curva([(x - a / m * 1.02, y - 26), (x - a / m * .8, y + 6), (x, y + 20), (x + a / m * .8, y + 6), (x + a / m * 1.02, y - 26)])
            L.tinta(f(q), 4, de_tabla('nogal', .04), dentro=zk, opaco=.8, vivo=0, punta=(.1, .1))
            L.tinta(f(q + [0, 5]), 2.4, de_tabla('nogal', .78), dentro=zk, opaco=.4, vivo=0, punta=(.2, .2))
    L.cinta(f(curva([(0, -160), (-6, -196), (14, -226)])), [40, 32, 38], 'nogal', 5.4, (2, 7, 6, .35))
    hojita(L, *f((4, -196)), 110, ang - 38, 'pasto', tinta=4)
    hojita(L, *f((-2, -190)), 90, ang - 150, 'olivo', tinta=4)
    aro_ = curva([(-150, 44), (-76, 68), (0, 76), (76, 68), (150, 44)])
    L.cinta(f(aro_), [32, 36, 38, 36, 32], 'oro-vivo', 5.6, (1, 9, 8, .4), filo=(5, .22, .16))
    # placa con trébol
    zp = L.forma(f(caja(-62, 108, 124, 112, 26)), 'oro-vivo', tinta=5, sombra=(1, 7, 6, .35), filo=(6, .22, .16), bisel=12)
    o = np.array([0.0, 158.0])
    L.cinta(f(curva([o, o + [6, 24], o + [18, 42]])), [8, 7], 'pasto', 2.6, None)
    for g in (0, 120, 240):
        L.forma(f(gira(corazon(0, -20, 21) , g) + o), 'pasto', tinta=3, sombra=(0, 2, 2, .3), dentro=zp)
    for x, y, s in ((300, 470, 24), (1010, 760, 18), (700, 300, 20)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def goggles(px=1024):
    """Goggles de natación con micas de arcoíris en gota, correa de escamas y conchita al centro."""
    L = Lamina(1500, 900, px, semilla=196, origen=(-20, -20))
    cx, cy = 730, 440
    media = [(500, -24), (596, -70), (652, -150), (600, -214), (470, -244), (250, -262)]                # correa de una pieza, que pasa por atrás
    q = curva([(cx + x, cy + y) for x, y in media] + [(cx, cy - 268)] + [(cx - x, cy + y) for x, y in media[::-1]])
    anchos = [104, 96, 84, 74, 66, 62, 60, 62, 66, 74, 84, 96, 104]
    z = L.cinta(q, anchos, 'menta-fresca', 6, (3, 12, 10, .38), filo=(7, .16, .14))
    e = densa(q, cada=2)
    n, t = normales(e), np.gradient(e, axis=0)
    for i, u in enumerate(np.linspace(.01, .99, 52)):                                                  # escamas
        j = int(u * (len(e) - 1))
        w = np.interp(u, np.linspace(0, 1, 13), anchos)
        for h in ((-.33, 0, .33) if i % 2 else (-.5, -.165, .165, .5)):
            g = np.degrees(np.arctan2(t[j, 1], t[j, 0])) + (180 if u > .5 else 0)
            L.tinta(gira(elipse(0, 0, 20, w * .17, de=-90, a=90), g) + e[j] + n[j] * w * h, 3.2, '#1f7a64', dentro=z, opaco=.55, vivo=0, punta=(.1, .1))
    for s in (-1, 1):
        L.forma(gira(caja(-34, -70, 68, 140, 20), s * -22) + [cx + s * 548, cy - 40], 'pluma-rosa', tinta=5.4, sombra=(2, 9, 8, .38), filo=(6, .18, .15))
        L.forma(gira(caja(-13, -42, 26, 84, 9), s * -22) + [cx + s * 548, cy - 40], 'crema', tinta=3.6, sombra=None)
    L.cinta(curva([(cx - 130, cy - 26), (cx, cy - 66), (cx + 130, cy - 26)]), [56, 48, 56], 'menta-fresca', 6, (2, 10, 9, .38), filo=(7, .18, .15))
    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [cx + s * 286, cy]
        gota = curva([(-212, 40), (-176, -56), (-64, -110), (90, -138), (238, -196), (226, -40), (180, 90), (70, 168), (-60, 174), (-168, 126)], True, 13)
        L.forma(f(gota * 1.13), 'menta-fresca', tinta=6.6, sombra=(4, 16, 13, .4), filo=(10, .20, .16))
        L.forma(f(gota * .985), 'pluma-rosa', tinta=5, sombra=None, filo=(6, .18, .15))
        q = f(gota * .86)
        z = L.mancha(q)
        x0, x1 = q[:, 0].min(), q[:, 0].max()
        u = np.clip((z.xy[0] - x0) / (x1 - x0) * .72 + (z.xy[1] - (cy - 150)) / 300 * .34, 0, 1)            # arcoíris en diagonal
        col = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in ('#ff9ec7', '#ffb48a', '#ffe27a', '#b4ee9a', '#7fdcf4', '#9ab8ff', '#cfa4fa')], float) / 255
        k = u * (len(col) - 1)
        i = np.clip(k.astype(int), 0, len(col) - 2)
        L.pon(z, col[i] + (col[i + 1] - col[i]) * (k - i)[..., None])
        L.brillo(f(elipse(30, 90, 90, 26)), 22, '#ffffff', .45)
        for d, w in ((-130, 64), (-40, 22)):
            L.pon(L.mancha(np.array([(cx + s * 286 + d + 120, cy - 190), (cx + s * 286 + d + 120 + w, cy - 190), (cx + s * 286 + d - 60 + w, cy + 190), (cx + s * 286 + d - 60, cy + 190)])), '#ffffff', .55, z)
        L.tinta(q, 6, '#6a3a8a', cerrada=True, vivo=.3)
        L.tinta(f(gota * .82), 3, '#ffffff', cerrada=True, vivo=0, opaco=.6, dentro=z)
    concha(L, cx, cy + 26, 104, 'nacar', 0, 60, 8, 5, (2, 10, 9, .4))
    perla(L, cx, cy + 22, 20, 'crema', 4)
    for x, y, a in ((cx + 60, cy + 320, 26), (cx + 120, cy + 280, 16), (cx - 90, cy + 300, 20)):
        L.forma(elipse(x, y, a, a), 'pluma-celeste', tinta=3.4, sombra=None)
        L.pon(L.mancha(elipse(x - a * .3, y - a * .35, a * .28, a * .22)), '#ffffff')
    L.destello(cx - 400, cy - 60, 28, '#ffffff')
    L.destello(cx + 180, cy + 60, 22, '#ffffff')
    return L.encuadra()


def _salpicadura(L, x, y, r, mat, semilla, dentro=None, n=6):
    """Mancha de pintura fresca: charco redondo con brazos que acaban en gota."""
    g = np.random.default_rng(semilla)
    a = np.linspace(0, TAU, 160, endpoint=False)
    R = np.full(160, .74) + .05 * np.sin(a * 2 + g.uniform(0, 6))
    for i in range(n):
        d = (a - (i + g.uniform(-.25, .25)) * TAU / n + np.pi) % TAU - np.pi
        R += g.uniform(.12, .46) * np.exp(-(d / g.uniform(.17, .25))**4)
    L.forma(np.stack([x + r * R * np.cos(a), y + r * R * .88 * np.sin(a)], 1), mat, tinta=3.8, sombra=(0, 4, 3, .3), dentro=dentro, sube=.04)
    L.pon(L.mancha(elipse(x - r * .24, y - r * .26, r * .17, r * .11, -30)), '#ffffff', .85, dentro)


def boina(px=1024):
    """Boina de pintor ladeada, con manchas frescas, un pincel atravesado y una paletita colgando."""
    L = Lamina(1360, 1160, px, semilla=197, origen=(-20, -20))
    # paletita que cuelga del costado
    f = lambda p: gira(np.asarray(p, float), -14) + [1110, 880]
    L.cinta(curva([(962, 722), (1040, 740), (1072, 780)]), [10, 10], 'oro-vivo', 3.4, (1, 6, 5, .3))
    pal = curva([(-20, -118), (84, -104), (142, -20), (120, 78), (30, 118), (-70, 102), (-128, 34), (-112, -34), (-60, -30), (-46, -70), (-60, -104)], True, 12)
    zp = L.forma(f(pal), 'madera-clara', menos=[f(elipse(66, 44, 24, 20, 20))], tinta=5.6, sombra=(3, 14, 12, .4), filo=(7, .2, .16), bisel=12)
    for x, y, m in ((6, -74, 'corazon'), (74, -54, 'sol'), (-70, 34, 'tela-celeste'), (-20, 72, 'pasto'), (102, 0, 'pluma-rosa')):
        L.forma(f(curva(np.array([(-24, 2), (-14, -18), (10, -20), (24, -2), (14, 18), (-12, 18)]) + [x, y], True, 8)), m, tinta=3.2, sombra=(0, 4, 3, .3), dentro=zp)
        L.pon(L.mancha(f(elipse(x - 7, y - 7, 6, 4))), '#ffffff', .85)
    g = lambda p: gira(np.asarray(p, float), 9, (620, 560))
    # pincel atravesado: la parte de atrás
    P = lambda p: gira(np.asarray(p, float), -31) + [640, 300]
    L.cinta(P([(-130, 0), (120, 0), (470, 0)]), [30, 38, 20], 'madera-clara', 5.4, (3, 10, 9, .35))
    perla(L, *P((474, 0)), 13, 'corazon', 4)
    # la banda asoma por debajo de la copa, que es mucho más ancha
    banda = curva([(300, 676), (420, 762), (620, 792), (820, 762), (944, 676)])
    L.cinta(g(banda), [70, 80, 84, 80, 70], 'teja-morada', 6.4, (3, 12, 10, .4), filo=(8, .16, .14))
    L.tinta(g(banda + [0, 26]), 3.4, '#e4d4ff', vivo=0, opaco=.6, punta=(.05, .05))
    copa_ = curva([(84, 590), (96, 470), (190, 350), (370, 262), (610, 226), (850, 262), (1040, 370), (1130, 510), (1120, 640), (1010, 716), (820, 726), (620, 742), (400, 726), (200, 700)], True, 14)
    z = L.forma(g(copa_), 'tela-morada', tinta=7.5, sombra=(4, 18, 14, .5), filo=(14, .18, .16))
    for q, o in (([(610, 232), (460, 330), (330, 500), (300, 700)], .40), ([(610, 232), (600, 420), (610, 600), (600, 716)], .34), ([(610, 232), (780, 330), (900, 480), (910, 690)], .40), ([(610, 232), (380, 270), (190, 400), (130, 560)], .3), ([(610, 232), (860, 270), (1020, 390), (1080, 520)], .3)):
        c = g(curva(q))
        L.tinta(c, 4.6, '#4a2a86', dentro=z, vivo=0, opaco=o + .2, punta=(.02, .4))                   # gajos
        L.tinta(c + [6, 3], 3, '#f0e2ff', dentro=z, vivo=0, opaco=o, punta=(.1, .5))
    r = np.random.default_rng(3)
    for i in range(130):                                                                            # pelusa del fieltro
        p = g(np.array([[r.uniform(120, 1070), r.uniform(240, 700)]]))[0]
        a = r.uniform(0, TAU)
        L.tinta(np.array([p, p + 13 * np.array([np.cos(a), np.sin(a)])]), 2, ('#ead8ff', '#6a48b0')[i % 2], dentro=z, vivo=0, opaco=.45, punta=(.3, .3))
    for x, y, a, m, s in ((330, 610, 50, 'corazon', 1), (520, 610, 36, 'sol', 2), (800, 360, 50, 'tela-celeste', 3), (960, 540, 64, 'sol', 4), (720, 560, 46, 'pluma-rosa', 5), (180, 470, 34, 'tela-celeste', 6), (860, 650, 28, 'corazon', 7)):
        _salpicadura(L, *g((x, y)), a, m, s, z)
        for j in range(3):
            v = r.uniform(0, TAU)
            L.pon(L.mancha(elipse(*(g((x, y)) + a * 1.6 * np.array([np.cos(v), np.sin(v)])), a * .11, a * .11)), de_tabla(m, .55), 1, z)
    L.cinta(g(curva([(610, 236), (602, 190), (626, 158)])), [34, 28, 32], 'tela-morada', 5.6, (2, 8, 7, .35))
    # el pincel sale por delante, con las cerdas cargadas de pintura
    L.cinta(P([(-150, 0), (-10, 0), (110, 0)]), [28, 36, 38], 'madera-clara', 5.4, (3, 12, 10, .38))
    L.forma(P(np.array([(-228, -26), (-146, -20), (-146, 20), (-228, 26)], float)), 'plata', tinta=5, sombra=(2, 8, 7, .35), filo=(5, .24, .18))
    for x in (-206, -168):
        L.tinta(P([(x, -24), (x, 24)]), 4, '#5a6a88', vivo=0, opaco=.7, punta=None)
    cerdas = curva([(-222, -27), (-280, -42), (-332, -32), (-382, 8), (-330, 30), (-280, 38), (-222, 27)], True, 10, picos=(0, 3, 6))
    zc = L.forma(P(cerdas), 'pelo-crema', tinta=5, sombra=(2, 9, 8, .35))
    L.forma(P(curva([(-244, -60), (-262, -20), (-240, 4), (-260, 28), (-246, 60), (-420, 60), (-420, -60)], True, 8)), 'pluma-rosa', tinta=4, sombra=None, dentro=zc, sube=.08)
    L.tinta(P(cerdas), 5, '#7a2a54', cerrada=True, vivo=.4)
    # presilla que lo sujeta
    L.cinta(P(curva([(24, -44), (34, 0), (24, 44)])), [36, 40, 36], 'teja-morada', 5, (2, 7, 6, .4), filo=(5, .16, .14))
    perla(L, *P((32, 0)), 12, 'oro-vivo', 3.4)
    L.forma(elipse(*g((980, 670)), 21, 21), 'oro-vivo', menos=[elipse(*g((980, 670)), 9, 9)], tinta=3.8, sombra=(0, 5, 4, .35))
    for x, y, a, m in ((236, 210, 17, 'corazon'), (180, 270, 11, 'sol'), (290, 160, 10, 'tela-celeste')):
        L.forma(elipse(x, y, a, a), m, tinta=3.4, sombra=None)
    return L.encuadra()
