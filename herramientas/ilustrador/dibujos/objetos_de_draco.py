"""Objetos de Isla Draco: el dragón nube que cuelga del techo y el castillo flotante en miniatura."""
import numpy as np

import materiales  # noqa: F401 (registra piedras, tejas y telas)
from lamina import TAU, Lamina, curva, densa, elipse, gira, normales
from naturaleza import de_tabla, pasto
from orfebre import Torno, estrella, perla, torneado
from personaje import bolas

NEGRO = '#2a1830'
NUBE = dict(claro='#ffffff', oscuro='#dce8f8', tinta='#6f86b4', sombra='#b4c6e6')


def _nube(L, circulos, linea=5.5, cae=(2, 12, 11, .26), **colores):
    return bolas(L, circulos, **{**NUBE, **colores}, linea=linea, cae=cae)


def _cuerpo_de_nube(eje, radios, semilla=1):
    """Bultos a los dos lados de un camino, de la cola a la cabeza, como un algodón que se enrolla."""
    e = densa(curva(eje, n=20), cada=2)
    n, r = normales(e), np.random.default_rng(semilla)
    largo = np.interp(np.linspace(0, 1, len(e)), np.linspace(0, 1, len(radios)), radios)
    sale, i = [], 0
    while i < len(e):
        w = largo[i]
        for s in (-1, 1):
            sale.append((*(e[i] + n[i] * s * w * .52 + r.uniform(-.05, .05, 2) * w), w * r.uniform(.56, .66)))
        sale.append((*(e[i] + r.uniform(-.06, .06, 2) * w), w * .74))
        i += max(int(w * .30), 6)
    return sale


def dragon_nube(px=1024):
    """Dragón largo de nube con cuernitos de oro, colgado del techo con tres hilos de seda."""
    L = Lamina(1420, 1240, px, semilla=181, origen=(-30, -30))
    # barra del techo, con sus hilos hasta el lomo
    hilos = ((372, 452), (716, 344), (1110, 540))
    L.cinta(curva([(300, 84), (520, 62), (740, 56), (960, 62), (1180, 84)]), [16, 24, 26, 24, 16], 'oro-vivo', 5, (0, 8, 7, .35))
    for x, _ in hilos:
        estrella(L, x, 74, 32, 'oro-vivo', 4.4)
    for x in (298, 1182):
        perla(L, x, 84, 17, 'oro-vivo', 4.4)
    # patitas del otro lado
    for x, y in ((690, 520), (1042, 690)):
        _nube(L, [(x, y, 40), (x + 14, y + 40, 38), (x - 4, y + 66, 36)], cae=None)
    cuerpo = _cuerpo_de_nube([(1316, 420), (1262, 540), (1150, 596), (1020, 560), (900, 430), (770, 390), (650, 470), (540, 600), (400, 620)], [34, 62, 86, 100, 108, 112, 116, 120, 118], 5)
    _nube(L, [(1330, 372, 30), (1352, 330, 26), (1318, 316, 30), (1290, 350, 34)] + cuerpo)
    hilo = lambda x, y: L.cinta(np.array([(x, 96), (x, y)], float), [6, 6], 'oro-vivo', 2.4, None)
    for x, y in hilos[1:]:                                                                          # cada hilo acaba en su argolla, hundida en la nube
        hilo(x, y)
        L.forma(elipse(x, y, 17, 17), 'oro-vivo', tinta=4, sombra=(0, 5, 4, .35))
    # lomo de estrellitas
    e = densa(curva([(1262, 470), (1160, 540), (1030, 500), (920, 384), (800, 330), (640, 398), (520, 510)], n=20), cada=2)
    for u in np.linspace(.06, .94, 9):
        p = e[int(u * (len(e) - 1))]
        estrella(L, *p, 21, 'oro-vivo', 3.4, giro=u * 50, sombra=(0, 5, 4, .3))
    for x, y, s in ((560, 700, 1), (930, 540, 1)):                                                   # patitas de este lado
        _nube(L, [(x, y, 50), (x - 16, y + 44, 46), (x - 30, y + 84, 42)])
        for d in (-26, 0, 26):
            L.forma(curva([(x - 34 + d - 9, y + 106), (x - 34 + d + 9, y + 106), (x - 34 + d - 4, y + 130)], True, 7, picos=(2,)), 'oro-vivo', tinta=3.4, sombra=None)
    # cabeza: melena de nube, cuernos, orejas y cara
    cx, cy = 344, 620
    g = np.radians(np.arange(0, 360, 24))
    _nube(L, [(cx + 176 * np.cos(a), cy + 160 * np.sin(a), 70) for a in g[np.argsort(-np.cos(g))]] + [(cx, cy, 150)])
    for s in (-1, 1):
        q = curva([(cx + s * 66, cy - 120), (cx + s * 104, cy - 208), (cx + s * 92, cy - 280), (cx + s * 128, cy - 330)])
        L.cinta(curva([(cx + s * 100, cy - 214), (cx + s * 146, cy - 236), (cx + s * 170, cy - 274)]), [32, 24, 8], 'oro-vivo', 5, (1, 6, 5, .3))
        L.cinta(q, [58, 46, 32, 8], 'oro-vivo', 5.6, (2, 8, 7, .35))
        for u in (.24, .42, .60):
            p = q[int(u * (len(q) - 1))]
            L.tinta(np.array([p + [-22 * (1 - u * .6), s * 4], p + [0, 7], p + [22 * (1 - u * .6), -s * 4]]), 4, de_tabla('oro-vivo', .1), vivo=0, opaco=.7, punta=(.2, .2))
        o = curva([(cx + s * 120, cy - 84), (cx + s * 176, cy - 150), (cx + s * 236, cy - 156), (cx + s * 216, cy - 96), (cx + s * 150, cy - 40)], True, 10)
        L.forma(o, 'felpa-blanca', tinta=5.4, sombra=(1, 7, 6, .3), color_tinta=NUBE['tinta'])
        L.forma(np.array([cx + s * 176, cy - 104]) + (o - [cx + s * 176, cy - 104]) * [.6, .52], 'pluma-rosa', tinta=3, sombra=None)
    cara = curva([(cx, cy - 136), (cx + 100, cy - 110), (cx + 146, cy - 24), (cx + 128, cy + 66), (cx + 66, cy + 122), (cx, cy + 134), (cx - 66, cy + 122), (cx - 128, cy + 66), (cx - 146, cy - 24), (cx - 100, cy - 110)], True, 12)
    L.forma(cara, 'felpa-blanca', tinta=5.4, sombra=(0, 8, 8, .22), color_tinta=NUBE['tinta'], filo=(8, .10, .08))
    _nube(L, [(cx - 34, cy - 126, 36), (cx + 38, cy - 130, 34), (cx + 4, cy - 146, 42)], linea=4.6, cae=(0, 5, 5, .2))       # copete
    for s in (-1, 1):
        ex, ey = cx + s * 68, cy - 14
        L.pon(L.mancha(elipse(ex, ey, 25, 33)), NEGRO)
        L.pon(L.mancha(elipse(ex, ey + 11, 17, 17)), '#4a78c8', .9)
        L.pon(L.mancha(elipse(ex - 8, ey - 13, 10, 12)), '#ffffff')
        L.pon(L.mancha(elipse(ex + 9, ey + 15, 5, 6)), '#ffffff', .95)
        L.tinta(curva([(ex - 24, ey - 56), (ex, ey - 64), (ex + 24, ey - 54)]), 6, NUBE['tinta'], vivo=0, punta=(.25, .3))
        L.brillo(elipse(cx + s * 100, cy + 40, 30, 19), 9, '#ff8ab4', .85)
        L.pon(L.mancha(elipse(cx + s * 17, cy + 36, 5, 4)), '#6f86b4')
        b = curva([(cx + s * 60, cy + 66), (cx + s * 156, cy + 54), (cx + s * 216, cy + 96), (cx + s * 268, cy + 70), (cx + s * 262, cy + 36)])  # bigotes
        L.cinta(b, [10, 15, 14, 11, 6], 'sol', 3.6, (1, 6, 5, .28))
    boca_ = curva([(cx - 46, cy + 60), (cx, cy + 76), (cx + 46, cy + 60), (cx + 28, cy + 96), (cx, cy + 106), (cx - 28, cy + 96)], True, 10, picos=(0, 2))
    zb = L.forma(boca_, 'corazon', tinta=5, sombra=None, sube=-.2, color_tinta=NEGRO)
    L.pon(L.mancha(elipse(cx, cy + 102, 24, 13)), '#ff9ec7', 1, zb)
    L.pon(L.mancha(np.array([(cx - 30, cy + 64), (cx - 16, cy + 70), (cx - 22, cy + 82)])), '#ffffff', 1, zb)
    L.pon(L.mancha(np.array([(cx + 30, cy + 64), (cx + 16, cy + 70), (cx + 22, cy + 82)])), '#ffffff', 1, zb)
    hilo(*hilos[0])                                                                                 # y el de adelante, en el copete
    for x, y, s in ((880, 250, 24), (1220, 700, 22), (170, 330, 20), (640, 820, 16)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def _torre(L, x, y, r, alto, techo, ventanas=((.35, 0), ), bandera=None, k=.20, almenas=False):
    """Torre redonda parada en ``(x, y)``: hiladas de piedra, ventanitas con luz y techo de teja o almenas."""
    T = Torno(x, [(r * 1.10, y - alto), (r * 1.10, y - alto + r * .22), (r * .94, y - alto + r * .34), (r * .96, y - 8), (r * 1.06, y)], k)
    z = torneado(L, T, 'piedra-lila', 4.6, (2, 9, 8, .36))
    p = np.random.default_rng(int(x) + int(y))
    for i, h in enumerate(np.arange(y - alto + r * .62, y - 10, r * .36)):                            # hiladas
        q = elipse(x, h, r * .98, r * k, de=2, a=178)
        L.tinta(q, 2.4, '#6a5f80', dentro=z, opaco=.55, vivo=0, punta=(.02, .02))
        for g in np.arange(20 + 18 * (i % 2), 170, 38) + p.uniform(-4, 4):
            a = np.array([x + r * .98 * np.cos(np.radians(g)), h + r * k * np.sin(np.radians(g))])
            L.tinta(np.array([a, a + [0, r * .34]]), 2.2, '#6a5f80', dentro=z, opaco=.5, vivo=0, punta=None)
    for u, d in ventanas:
        vx, vy, w = x + d * r, y - alto * (1 - u), r * .20
        v = np.concatenate([elipse(vx, vy, w, w * 1.1, de=180, a=360), [(vx + w, vy + w * 2.0), (vx - w, vy + w * 2.0)]])
        L.brillo(elipse(vx, vy + w * .5, w * 2, w * 2.4), w * .8, '#ffe9a0', .6)
        L.forma(np.array([vx, vy + w * .6]) + (v - [vx, vy + w * .6]) * [1.4, 1.26], 'marmol', vol='placa', tinta=3, sombra=(0, 3, 3, .3))
        zv = L.forma(v, 'sol', tinta=2.8, sombra=None, vol=(0, 0, 1), sube=.24)
        L.tinta(np.array([(vx, vy - w * 1.2), (vx, vy + w * 2)]), 2.4, '#8a5a1a', dentro=zv, vivo=0, punta=None)
    arriba = y - alto
    if almenas:
        for g in np.arange(8, 180, 27.5):
            a = np.array([x + r * 1.08 * np.cos(np.radians(g)), arriba + r * 1.08 * k * np.sin(np.radians(g))])
            w = r * .17 * max(np.sin(np.radians(g)), .35)
            L.forma(np.array([a + [-w, 4], a + [-w, -r * .34], a + [w, -r * .34], a + [w, 4]]), 'piedra-lila', vol='placa', tinta=3.4, sombra=None)
        return
    ct = Torno(x, [tuple(v) for v in curva([(5, arriba - techo), (r * .30, arriba - techo * .62), (r * .74, arriba - techo * .26), (r * 1.34, arriba + r * .06)], n=9)] + [(r * 1.30, arriba + r * .16)], k)
    zt = torneado(L, ct, 'teja-morada', 4.8, (2, 10, 8, .4))
    for i, u in enumerate(np.linspace(.20, .92, 6)):                                                   # tejas en abanico
        rr, h = np.interp(u, [0, .38, .74, 1], [5, r * .30, r * .74, r * 1.34]), arriba - techo * (1 - u)
        m = max(int(5 + 7 * u), 4)
        for j in range(m):
            a0, a1 = (j + .5 * (i % 2)) * 180 / m, (j + 1 + .5 * (i % 2)) * 180 / m
            q = np.array([(x + rr * np.cos(np.radians(g)), h + rr * k * np.sin(np.radians(g)) + d) for g, d in ((a0, 0), ((a0 + a1) / 2, techo * .055), (a1, 0))])
            L.tinta(curva(q), 2.6, '#3c2470', dentro=zt, opaco=.6, vivo=0, punta=(.1, .1))
    punta = (x, arriba - techo)
    if bandera:
        L.cinta(np.array([punta, (x, punta[1] - r * 1.1)], float), [6, 5], 'oro-vivo', 2.6, None)
        b = np.array([x + 2, punta[1] - r * 1.06])
        L.forma(curva([b, b + [r * .5, -r * .08], b + [r * 1.1, r * .06], b + [r * .86, r * .28], b + [r * 1.04, r * .52], b + [r * .45, r * .44], b + [0, r * .52]], True, 7, picos=(0, 2, 3, 4, 6)), bandera, tinta=3.4, sombra=(1, 4, 4, .3))
    perla(L, *(punta if not bandera else (x, punta[1] - r * 1.12)), max(r * .11, 6), 'oro-vivo', 2.8)


def _dirigible(L, x, y, k, espejo=1):
    """Dirigible rosa a rayas con su góndola y su hélice."""
    f = lambda p: np.asarray(p, float) * [espejo * k, k] + [x, y]
    for s in (-46, 46):
        L.tinta(f(np.array([(s, 40), (s * .7, 84)])), 3.4 * k, '#6a3a1a', vivo=0, punta=None)
    L.forma(f(curva([(-112, -8), (-160, -56), (-176, -52), (-164, 0), (-176, 52), (-160, 56), (-112, 14)], True, 8, picos=(2, 4))), 'tela-celeste', tinta=4, sombra=(1, 5, 4, .3))
    globo = f(curva([(-140, 0), (-96, -48), (0, -70), (92, -52), (140, 0), (92, 52), (0, 68), (-96, 48)], True, 12))
    z = L.forma(globo, 'pluma-rosa', tinta=4.6, sombra=(1, 8, 7, .32), filo=(7 * k, .14, .12))
    for a in (-84, -28, 28, 84):
        q = np.array([(a - 13, -80), (a + 13, -80), (a * 1.12 + 15, 0), (a + 13, 80), (a - 13, 80), (a * 1.12 - 15, 0)])
        L.pon(L.mancha(f(curva(q, True, 6, picos=(0, 1, 3, 4)))), '#fff8ef', .85, z)
    L.tinta(globo, 4.6, de_tabla('pluma-rosa', .02), cerrada=True, vivo=.45)
    L.forma(f(curva([(-62, 78), (62, 78), (50, 118), (30, 128), (-30, 128), (-50, 118)], True, 8, picos=(0, 1))), 'cuero', tinta=4, sombra=(0, 6, 5, .3))
    for s in (-28, 0, 28):
        L.pon(L.mancha(f(elipse(s, 98, 9, 9))), '#fff3b0')
        L.tinta(f(elipse(s, 98, 9, 9)), 2.4, '#5a3010', cerrada=True, vivo=0)
    for g in (90, -90):
        L.forma(f(gira(elipse(-72, 100 - 20, 7, 20), 0) if g > 0 else elipse(-72, 122, 7, 20)), 'oro-vivo', tinta=2.8, sombra=None)
    perla(L, *f((-72, 101)), 7 * k, 'oro-vivo', 2.4)


def castillo(px=1024):
    """Isla flotante con su castillo, la cascada que cae al vacío y dos dirigibles que la rodean en su aro de oro."""
    L = Lamina(1500, 1620, px, semilla=182, origen=(-20, -40))
    cx, cy = 730, 900                                                                             # centro del pasto
    L.brillo(elipse(cx, 700, 560, 560), 90, '#e8d4ff', .5)
    aro = lambda de, a: elipse(cx, cy + 30, 660, 172, -7, de=de, a=a)
    L.cinta(aro(180, 360), [12, 14, 12], 'oro-vivo', 4, None)                                       # el aro, por atrás
    p = aro(306, 308)[0]
    L.cinta(np.array([p, p + [0, -40]], float), [9, 8], 'oro-vivo', 3, None)
    _dirigible(L, *(p - [0, 130]), .82, -1)
    # nubes donde descansa la punta de la isla
    _nube(L, [(cx + x, 1470 + y, r) for x, y, r in ((-250, 30, 70), (240, 34, 72), (-150, -4, 88), (160, -2, 86), (0, -20, 96))])
    # la roca, de arriba ancho a abajo en punta
    r = np.random.default_rng(8)
    izq = [(cx - 480, cy + 10), (cx - 452, cy + 90), (cx - 380, cy + 150), (cx - 350, cy + 250), (cx - 256, cy + 300), (cx - 226, cy + 420), (cx - 120, cy + 470), (cx - 84, cy + 560), (cx, cy + 604)]
    der = [(cx + 70, cy + 540), (cx + 150, cy + 470), (cx + 196, cy + 370), (cx + 288, cy + 310), (cx + 330, cy + 210), (cx + 420, cy + 150), (cx + 470, cy + 80), (cx + 486, cy + 10)]
    roca = curva(izq + der, True, 7, picos=(2, 4, 6, 10, 12, 14))
    zr = L.forma(roca, 'piedra-lila', tinta=6.5, sombra=(0, 14, 12, .35), sube=-.06, filo=(10, .16, .16))
    cantos = []                                                                                    # aristas que bajan quebradas hasta la punta
    for x in (-520, -340, -190, -40, 120, 280, 420, 540):
        v = np.linspace(0, 1, 7)
        cantos.append(np.stack([cx + x * (1 - v)**.8 * .98 + np.concatenate([[0], r.uniform(-20, 20, 5), [0]]), cy + 20 + 590 * v], 1))
    for i, (q, w) in enumerate(zip(cantos[:-1], cantos[1:])):
        n = np.linspace(-.72, .72, len(cantos) - 1)[i] + (-.16, .16)[i % 2]
        L.forma(np.concatenate([q, w[::-1]]), 'piedra-lila', vol=(n, .34, .72), tinta=0, sombra=None, dentro=zr, filo=None)
        L.tinta(w, 4.6, '#5a4c74', dentro=zr, opaco=.75, vivo=0, punta=(.1, .3))
        for j in (2, 4):                                                                             # escalones entre arista y arista
            L.tinta(np.array([q[j] + [4, 6 * (i % 3)], (q[j] + w[j]) / 2 + [0, 22], w[j] - [6, 4]]), 3.4, '#5a4c74', dentro=zr, opaco=.5, vivo=0, punta=(.3, .4))
    L.tinta(roca, 6.5, de_tabla('piedra-lila', 0), cerrada=True, vivo=.45)
    for x, y, a in ((-300, 200, 34), (120, 300, 30), (260, 170, 26), (-120, 380, 24)):                 # cristales que asoman
        for g in (-24, 12):
            L.forma(gira(np.array([(-.3, 0), (-.36, -.9), (0, -1.4), (.36, -.9), (.3, 0)]) * a * 1.5, 180 + g) + [cx + x + g, cy + y], 'amatista-clara', vol='placa', tinta=3.4, sombra=(0, 4, 3, .3), dentro=None)
    # pasto con su orilla que cuelga
    t = np.linspace(0, TAU, 40, endpoint=False)
    cuelga = np.stack([cx + 500 * np.cos(t), cy + 150 * np.sin(t) + np.where(np.sin(t) > 0, 26 + 20 * np.sin(t * 13), 0)], 1)
    L.forma(curva(cuelga, True, 6), 'pasto', tinta=6, sombra=(0, 12, 10, .38), filo=(8, .16, .14))
    zp = L.mancha(elipse(cx, cy - 8, 478, 134))
    L.brillo(elipse(cx - 160, cy - 40, 220, 60), 40, '#e4ffb0', .55)
    # laguna y cascada
    lago = curva([(cx + 60, cy + 40), (cx + 170, cy + 14), (cx + 300, cy + 26), (cx + 360, cy + 70), (cx + 330, cy + 118), (cx + 210, cy + 132), (cx + 100, cy + 100)], True, 11)
    zl = L.forma(lago, 'tela-celeste', tinta=4.6, sombra=None, vol=(0, 0, 1), dentro=None)
    for q in ([(cx + 130, cy + 50), (cx + 200, cy + 42), (cx + 260, cy + 52)], [(cx + 180, cy + 82), (cx + 250, cy + 76), (cx + 310, cy + 84)]):
        L.tinta(curva(q), 5, '#ffffff', dentro=zl, vivo=0, opaco=.9, punta=(.3, .3))
    agua = curva([(cx + 196, cy + 112), (cx + 330, cy + 104), (cx + 356, cy + 150), (cx + 360, cy + 300), (cx + 348, cy + 440), (cx + 300, cy + 470), (cx + 240, cy + 460), (cx + 214, cy + 300), (cx + 206, cy + 160)], True, 11)
    za = L.forma(agua, 'pluma-celeste', tinta=5, sombra=(-4, 10, 9, .35), filo=(6, .14, .12))
    for i, x in enumerate(np.linspace(cx + 222, cx + 342, 7)):
        L.tinta(curva([(x, cy + 120), (x + 4, cy + 260), (x - 4, cy + 440)]), (7, 4, 9)[i % 3], '#ffffff', dentro=za, vivo=0, opaco=.85, punta=(.1, .4))
    _nube(L, [(cx + 226, cy + 470, 34), (cx + 350, cy + 466, 32), (cx + 268, cy + 486, 40), (cx + 312, cy + 484, 40)], linea=4.6, cae=None)
    # castillo: torres de atrás, muralla, torres de adelante
    _torre(L, cx - 120, cy - 40, 74, 470, 210, ((.16, .1), (.42, -.2)), 'corazon')
    _torre(L, cx + 86, cy - 36, 62, 380, 180, ((.20, -.1), (.52, .2)), 'sol')
    _torre(L, cx - 24, cy - 10, 104, 300, 190, ((.18, -.36), (.18, .36)), 'corazon')
    muro = np.array([(cx - 310, cy - 20), (cx - 310, cy - 170), (cx + 200, cy - 170), (cx + 200, cy - 20), (cx - 50, cy + 28)], float)
    for x in np.arange(cx - 300, cx + 190, 46):
        L.forma(np.array([(x, cy - 160), (x, cy - 200), (x + 28, cy - 200), (x + 28, cy - 160)]), 'piedra-lila', vol='placa', tinta=3.8, sombra=None)
    zm = L.forma(muro, 'piedra-lila', vol='placa', tinta=5, sombra=(0, 10, 9, .36))
    for i, y in enumerate(np.arange(cy - 142, cy + 20, 30)):
        L.tinta(np.array([(cx - 306, y), (cx + 196, y)]), 2.6, '#6a5f80', dentro=zm, opaco=.55, vivo=0, punta=None)
        for x in np.arange(cx - 290 + 26 * (i % 2), cx + 190, 54):
            L.tinta(np.array([(x, y), (x, y + 30)]), 2.4, '#6a5f80', dentro=zm, opaco=.5, vivo=0, punta=None)
    puerta = np.concatenate([elipse(cx - 56, cy - 62, 52, 56, de=180, a=360), [(cx - 4, cy + 22), (cx - 108, cy + 22)]])
    L.forma(np.array([cx - 56, cy - 20]) + (puerta - [cx - 56, cy - 20]) * [1.28, 1.14] - [0, 4], 'marmol', vol='placa', tinta=4.4, sombra=(0, 5, 4, .35), dentro=None)
    zd = L.forma(puerta, 'cuero', vol='placa', tinta=4.4, sombra=None)
    for x in (-82, -56, -30):
        L.tinta(np.array([(cx + x, cy - 120), (cx + x, cy + 24)]), 3.4, de_tabla('cuero', .08), dentro=zd, vivo=0, opaco=.8, punta=None)
    for y in (-44, -4):
        L.tinta(np.array([(cx - 108, cy + y), (cx - 4, cy + y)]), 7, '#ffcf3f', dentro=zd, vivo=0, punta=None)
    estrella(L, cx - 56, cy - 146, 24, 'oro-vivo', 3.6)
    for s in (-1, 1):                                                                              # estandartes a los lados
        x = cx - 56 + s * 116
        L.forma(curva([(x - 22, cy - 140), (x + 22, cy - 140), (x + 22, cy - 56), (x, cy - 38), (x - 22, cy - 56)], True, 6, picos=(0, 1, 2, 3, 4)), 'corazon', tinta=3.8, sombra=(0, 5, 4, .35), filo=(4, .14, .12))
        estrella(L, x, cy - 98, 15, 'oro-vivo', 2.6, sombra=None)
    _torre(L, cx - 326, cy + 6, 66, 280, 170, ((.26, .15), (.62, -.15)), 'tela-celeste')
    _torre(L, cx + 212, cy + 2, 62, 250, 160, ((.28, -.15), ), 'tela-celeste')
    # camino, arbolitos y pasto
    camino = curva([(cx - 104, cy + 26), (cx - 8, cy + 26), (cx + 6, cy + 70), (cx - 40, cy + 120), (cx - 60, cy + 150), (cx - 190, cy + 146), (cx - 150, cy + 90)], True, 9, picos=(0, 1))
    L.forma(camino, 'tela-crema', tinta=3.8, sombra=None, vol=(0, 0, 1), dentro=zp)
    for x, y, k in ((-404, 30, 1.0), (-250, 74, .8), (404, 10, .9), (12, 92, .62)):
        L.cinta(np.array([(cx + x, cy + y), (cx + x, cy + y - 46 * k)], float), [16 * k, 12 * k], 'cuero', 3.4, (0, 4, 3, .3))
        for d, w in ((0, 1.0), (30, .78), (56, .54)):
            b = cy + y - 34 * k - d * k
            L.forma(curva([(cx + x - 44 * w * k, b), (cx + x, b - 62 * k), (cx + x + 44 * w * k, b), (cx + x, b + 12 * k)], True, 7, picos=(0, 1, 2)), 'olivo', tinta=3.6, sombra=(0, 4, 3, .3))
    for i in range(26):
        g = r.uniform(.1, np.pi - .1)
        if not .75 < g < 1.30:                                                                       # ahí cae el agua
            pasto(L, cx + 470 * np.cos(g), cy + 128 * np.sin(g) + 8, 24, 5, 40, 5, semilla=i)
    # el aro por delante, con su otro dirigible
    q = aro(0, 180)
    L.cinta(q, [14, 20, 22, 20, 14], 'oro-vivo', 5, (0, 14, 12, .36))
    p = q[int(.66 * (len(q) - 1))]
    L.cinta(np.array([p, p + [0, -34]], float), [12, 10], 'oro-vivo', 3.6, None)
    _dirigible(L, *(p - [0, 158]), 1.0, 1)
    perla(L, *p, 13, 'oro-vivo', 4)
    for x, y, s in ((300, 500, 26), (1180, 520, 24), (cx + 40, 320, 18), (420, 1240, 18)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()
