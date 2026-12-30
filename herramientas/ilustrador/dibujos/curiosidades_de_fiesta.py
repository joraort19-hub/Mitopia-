"""Curiosidades de fiesta: farolito de papel, estrella de piñata, flor de papel y copo con cascabel."""
import numpy as np

import materiales  # noqa: F401 (registra papeles, telas y metales)
from adornos import monyo
from dulceria import baston
from flores import Pincel
from invierno import copo
from lamina import Lamina, Zona, caja, curva, elipse, gira, materia
from naturaleza import Hoja, de_tabla, hoja
from objetos_de_aurora import _cascabel
from orfebre import Torno, borde, cordon, estrella, gema, perla, torneado

FIESTA = ('corazon', 'sol', 'mar-verde', 'pluma-rosa', 'mar-celeste', 'zancada', 'tela-morada')


def _borla(L, x, y, k, mat, tapa='laton-vivo', hebras=11, tinta=4.6):
    """Borla de hilo: su cabeza, el amarre y las hebras que se abren."""
    r = np.random.default_rng(int(x + y))
    for i in np.argsort(-np.abs(np.linspace(-1, 1, hebras))):
        u = np.linspace(-1, 1, hebras)[i]
        fin = np.array([x + u * 74 * k, y + (262 - 34 * u * u + r.uniform(-8, 8)) * k])
        L.cinta(curva([(x + u * 20 * k, y + 60 * k), (x + u * 48 * k, y + 150 * k), fin], n=12), [13 * k, 17 * k, 14 * k], mat, tinta * .72, None, filo=(3, .2, .16), redondas=False)
    L.forma(curva([(x - 34 * k, y + 78 * k), (x - 44 * k, y + 34 * k), (x - 18 * k, y), (x + 18 * k, y), (x + 44 * k, y + 34 * k), (x + 34 * k, y + 78 * k)], True, 9), mat, tinta=tinta, sombra=(1, 6, 5, .3), filo=(5, .2, .16))
    L.forma(caja(x - 37 * k, y + 66 * k, 74 * k, 22 * k, 9 * k), tapa, tinta=tinta, sombra=(0, 6, 5, .34), filo=(5, .22, .16))


def farol(px=1024):
    """Farolito de papel plegado, prendido por dentro, con flores pintadas, sus tapas de madera y una borla."""
    L = Lamina(1240, 1560, px, semilla=541, origen=(-20, -20))
    cx = 600
    L.brillo(elipse(cx, 640, 470, 420), 90, '#ffc04a', .50)
    # de dónde cuelga
    cordon(L, curva([(cx - 4, 262), (cx - 60, 170), (cx - 40, 74), (cx + 8, 46), (cx + 52, 80), (cx + 62, 172), (cx + 6, 262)], n=18), 24, 'corazon', 4.4, cada=1.15, sombra=(2, 8, 6, .32), cerrado=False)
    # la tapa de abajo, que el papel cubre a medias, y su remate
    abajo = Torno(cx, [(236, 960), (236, 1000), (218, 1022), (150, 1034), (0, 1034)], k=.17)
    torneado(L, abajo, 'madera-clara', 6.4, (2, 11, 9, .36), (8, .2, .16))
    for g in (-58, -30, 0, 30, 58):
        perla(L, *abajo.punto(abajo.en(1003), g), 10, 'laton-vivo', 3.2)
    # cuerpo: pliegues redondos uno sobre otro
    y0, y1, n = 312, 966, 13
    y = np.linspace(0, 1, 420)
    panza = 208 + 226 * np.sin(np.pi * (.05 + .90 * y))**.72
    perfil = np.stack([panza + 13 * np.abs(np.sin(np.pi * n * y))**.8 - 10, y0 + (y1 - y0) * y], 1)
    T = Torno(cx, perfil, k=.17, n=420)
    z = torneado(L, T, 'corazon', 0, (6, 24, 20, .32), (8, .10, .12))
    X, Y = z.xy                                                                                   # la luz de adentro, que se apaga en las orillas
    d = np.hypot((X - cx) / 400, (Y - 650) / 330)
    L.pon(Zona(L, z.x0, z.y0, (z.m * np.clip(1.10 - d, 0, 1)**1.3).astype(np.float32)), '#ffd24a', .88)
    L.pon(Zona(L, z.x0, z.y0, (z.m * np.clip(.62 - d, 0, 1)**1.2).astype(np.float32)), '#fffbe0', .95)
    for i in range(1, n):
        v = T.en(y0 + (y1 - y0) * i / n)
        L.tinta(T.aro(v) + [0, 5], 4, '#ffe9a0', dentro=z, vivo=0, opaco=.55, punta=(.1, .1))
        L.tinta(T.aro(v), 4.4, '#8a1c22', dentro=z, vivo=0, opaco=.72, punta=(.05, .05))
    # flores de cerezo pintadas en el papel, que siguen la vuelta
    for g, h, r in ((-38, 520, 84), (30, 640, 100), (-22, 790, 76), (62, 470, 52), (-66, 680, 50), (56, 830, 46)):
        p, e = T.punto(T.en(h), g), np.cos(np.radians(g))
        f = lambda q: np.asarray(q, float) * [e**.8, 1] + p
        for i in range(5):
            q = gira(curva([(0, 0), (r * .36, -r * .40), (r * .34, -r * .84), (r * .10, -r * .98), (0, -r * .86), (-r * .10, -r * .98), (-r * .34, -r * .84), (-r * .36, -r * .40)], True, 6, picos=(0, 3, 5)), 72 * i + g)
            m = L.mancha(f(q))
            L.pon(m, '#fff4f0', .94, z)
            L.tinta(f(q), 3.8, '#c2364e', cerrada=True, dentro=z, vivo=.3, opaco=.9)
        for i in range(5):
            L.tinta(f(gira(np.array([(0, 0), (0, -r * .40)]), 72 * i + 36 + g)), 3, '#e85a7a', dentro=z, vivo=0, punta=None)
        L.pon(L.mancha(f(elipse(0, 0, r * .15, r * .15))), '#ffc53a', 1, z)
        L.tinta(f(elipse(0, 0, r * .15, r * .15)), 3, '#b8860c', cerrada=True, dentro=z, vivo=0)
    for g, h, a in ((4, 470, 30), (-8, 640, -40), (6, 850, 20), (-52, 600, 70), (44, 730, -20), (-46, 850, 40)):   # pétalos sueltos
        p = T.punto(T.en(h), g)
        q = gira(curva([(0, -17), (10, 0), (0, 17), (-10, 0)], True, 6, picos=(0, 2)), a) + p
        L.pon(L.mancha(q), '#fff4f0', .92, z)
        L.tinta(q, 3, '#c2364e', cerrada=True, dentro=z, vivo=0, opaco=.85)
    borde(L, z, 7, '#5a0820')
    # tapa de arriba y remate
    torneado(L, Torno(cx, [(150, 268), (214, 280), (226, 300), (222, 326), (0, 326)], k=.17), 'madera-clara', 6.4, (2, 11, 9, .36), (8, .2, .16))
    L.forma(elipse(cx, 268, 150, 26), 'madera-clara', vol=(-.1, -.5, .85), tinta=5, sombra=None)
    L.forma(elipse(cx, 262, 40, 18), 'laton-vivo', tinta=4.8, sombra=(1, 5, 4, .34), filo=(5, .22, .16))
    # borla con su cuenta
    perla(L, cx, 1096, 34, 'mar-verde', 5)
    L.tinta(np.array([(cx, 1124), (cx, 1164)], float), 9, '#5a0820', vivo=0, punta=None)
    _borla(L, cx, 1150, 1.30, 'corazon')
    for x, y_, s in ((110, 330, 28), (1080, 380, 26), (1130, 860, 18), (90, 900, 20)):
        L.destello(x, y_, s, '#ffe27a')
    return L.encuadra(crece=(.8, 1.18))


def _dulce(L, x, y, k, mat, giro=0, tinta=4.4):
    """Caramelo envuelto: la bolita, su raya y las dos orejas de papel."""
    f = lambda q: gira(np.asarray(q, float) * k, giro) + [x, y]
    for s in (-1, 1):
        z = L.forma(f(curva([(s * 24, 0), (s * 56, -28), (s * 64, -10), (s * 58, 2), (s * 66, 16), (s * 54, 28)], True, 7, picos=(1, 5))), mat, tinta=tinta, sombra=(1, 5, 4, .3), sube=-.08, filo=(4, .2, .16))
        for d in (-12, 10):
            L.tinta(f([(s * 28, d * .2), (s * 54, d)]), tinta * .6, materia(mat).tinta, dentro=z, vivo=0, opaco=.7, punta=(.1, .5))
    z = L.forma(f(elipse(0, 0, 32, 30)), mat, tinta=tinta, sombra=(2, 7, 6, .34), filo=(5, .2, .16))
    for d in (-14, 8):
        L.tinta(f(curva([(d - 6, -34), (d + 8, 0), (d - 2, 34)])), 8 * k, '#ffffff', dentro=z, vivo=0, opaco=.8, punta=None)
    L.tinta(f(elipse(0, 0, 32, 30)), tinta, materia(mat).tinta, cerrada=True)
    L.pon(L.mancha(f(elipse(-11, -13, 8, 5, -34))), '#ffffff', .95)


def _estrella(r, hondo=.50, puntas=5, giro=0):
    a = np.radians(giro) + np.arange(puntas * 2) * np.pi / puntas
    q = np.where(np.arange(puntas * 2) % 2 == 0, r, r * hondo)
    return np.stack([q * np.sin(a), -q * np.cos(a)], 1)


GOLPE = np.array([0.0, -62])                                                                        # por dónde se rompió: tapa el centro de la estrella


def pinata(px=1024):
    """Estrella de piñata de cinco picos, de papel picado en hileras, recién rota: se abre y suelta sus dulces."""
    L = Lamina(1360, 1640, px, semilla=542, origen=(-20, -180))
    c = np.array([660.0, 560.0])
    r = np.random.default_rng(8)
    # el cordel: una hebra pasa por detrás de la punta y la otra sale del ojillo; las dos se juntan en el nudo
    nudo, ojillo = np.array([660.0, 4]), np.array([660.0, 112])
    cordon(L, curva([nudo, nudo + [24, 40], ojillo + [22, -6]], n=8), 20, 'cordel', 4, cada=1.2, sombra=None, cerrado=False)
    cordon(L, curva([nudo + [-6, -8], nudo + [-52, -80], nudo + [0, -138], nudo + [52, -80], nudo + [6, -8]], n=12), 20, 'cordel', 4, cada=1.2, sombra=(2, 8, 7, .3), cerrado=False)
    # listones de cada pico, por detrás
    R, H = 500, .50
    punta = _estrella(R, H) + c
    for i in (2, 4, 6, 8):
        p = c + (punta[i] - c) * .93
        s = np.sign(p[0] - c[0]) or 1
        for j, m in enumerate(('sol', 'mar-celeste', 'corazon', 'gomita-verde')):
            d = (j - 1.5) * 22
            q = curva([p + [-s * 8, 0], p + [s * (18 + d * .5), 64], p + [s * (d * .9 - 4), 128], p + [s * (24 + d * 1.1), 200 + 12 * (j % 2)]], n=12)
            L.cinta(q, [15, 21, 20, 18], m, 4, (2, 7, 6, .28), filo=(4, .2, .14), redondas=False)
    # hileras de flecos, de la orilla al centro
    fuera = _estrella(R, H)
    E = L.capa()
    E.pon(E.mancha(fuera * .97 + c), de_tabla('pluma-rosa', .42))
    colores = ('pluma-rosa', 'sol', 'mar-verde', 'corazon', 'mar-celeste', 'sol', 'tela-morada')
    for k, m in enumerate(colores):
        a = _estrella(R * (1 - k * .128), H)
        E.pon(E.mancha(a * .96 + c), de_tabla(m, .42))
        P = Pincel(E, c[0] - R * 1.2, c[1] - R * 1.2, R * 2.4, R * 2.4)
        lados = []
        for i in range(10):
            p, q = a[i], a[(i + 1) % 10]
            largo = np.linalg.norm(q - p)
            t = (q - p) / largo
            n = np.array([t[1], -t[0]])
            if n @ (p + q) < 0:
                n = -n
            cuantos = max(int(largo / 25), 1)
            w = largo / cuantos
            for j in range(cuantos):
                b = p + t * (j + .5) * w
                alto = 44 + r.uniform(-4, 4)
                luz = np.clip(.56 - .24 * (n[0] * .5 + n[1] * .8) + r.uniform(-.07, .07), 0, 1)
                lados.append((b[1] + n[1] * 20, b, t, n, w, alto, luz))
        for _, b, t, n, w, alto, luz in sorted(lados, key=lambda q: q[0]):
            e = r.uniform(-3, 3)
            q = np.array([b - t * w * .56 - n * alto * .62, b - t * w * .56 + n * alto * .20, b - t * w * .22 + n * (alto * .40 + e), b + t * w * .22 + n * (alto * .40 - e), b + t * w * .56 + n * alto * .20, b + t * w * .56 - n * alto * .62]) + c
            P.forma(np.concatenate([q[:1], curva(q[1:5], n=6), q[5:]]), de_tabla(m, luz), 3.2, materia(m).tinta)
            P.raya([b + c - n * alto * .5, b + c + n * alto * .16], de_tabla(m, min(luz + .24, 1)), 2.6, .6)
        P.pon()
    toda = E.mancha(np.array([c - R * 1.1, c + [R * 1.1, -R * 1.1], c + R * 1.1, c + [-R * 1.1, R * 1.1]]))
    toda.m = toda.m * E.c[toda.vista][..., 3]
    for i in range(10):                                                                           # cada pico tiene dos caras: la que mira a la luz y la otra
        p, q = fuera[i], fuera[(i + 1) % 10]
        n = np.array([(p - q)[1], (q - p)[0]]) / np.linalg.norm(q - p)
        n = n if n @ (p + q) > 0 else -n
        luz = -(n[0] * .5 + n[1] * .8)
        E.pon(E.mancha(np.array([(0, 0), p * 1.08, q * 1.16 if i % 2 else q * 1.08]) + c), '#ffffff' if luz > 0 else '#3a0c4a', abs(luz) * (.22 if luz > 0 else .34), toda)
    L.pega(E, sombra=(7, 26, 22, .34))
    # el golpe: hueco de orilla rasgada por donde se ven y se salen los dulces
    hueco = np.array([(-128, 54), (-96, 6), (-54, 32), (-14, -12), (30, 24), (78, -4), (104, 44), (150, 70), (118, 116), (134, 168), (76, 176), (46, 224), (4, 190), (-44, 214), (-66, 168), (-122, 160), (-104, 104)], float) + c + GOLPE
    L.forma(hueco + (hueco - c - GOLPE - [8, 100]) * .13, 'papel-miel', vol='placa', bisel=8, tinta=5, sombra=(1, 6, 5, .34))
    z = L.forma(hueco, 'raiz', vol=(0, .3, .95), tinta=5, sombra=None, sube=-.22)
    for x, y, k, m, g in ((-60, 96, .95, 'mar-celeste', 20), (34, 66, .9, 'sol', -24), (90, 118, .9, 'corazon', 40), (10, 130, 1.0, 'gomita-verde', -8), (-30, 172, .85, 'tela-morada', 30), (64, 176, .85, 'pluma-rosa', -20)):
        capa = L.capa()
        _dulce(capa, *(c + GOLPE + [x, y]), k, m, g)
        a = capa.c * _en_todo(L, z)[..., None]
        L.c[...] = L.c * (1 - a[..., 3:]) + a
    # dulces y papelitos que caen
    baston(L, curva([(706, 1010), (680, 1090), (664, 1190), (684, 1236), (724, 1226)], n=14), 30, 'azucar', 'corazon', tinta=4.6)
    for x, y, k, m, g in ((560, 1000, 1.25, 'sol', -26), (800, 1050, 1.2, 'mar-celeste', 24), (560, 1180, 1.3, 'corazon', 14), (850, 1220, 1.15, 'gomita-verde', -30), (690, 1330, 1.2, 'tela-morada', 8), (470, 1310, 1.0, 'pluma-rosa', 34), (900, 1370, 1.0, 'zancada', -10)):
        _dulce(L, x, y, k, m, g)
    for i in range(34):
        x, y = r.uniform(330, 1010), r.uniform(900, 1400)
        q = gira(caja(-8, -5, 16, 10, 2), r.uniform(0, 180)) + [x, y]
        if L.c[int((y + 180) * L.e), int((x + 20) * L.e), 3] < .05:
            L.forma(q, FIESTA[i % 7], vol=(0, 0, 1), tinta=2.6, sombra=None)
    L.forma(elipse(*ojillo, 28, 28), 'laton-vivo', tinta=5, sombra=(1, 5, 4, .34), filo=(5, .22, .16))
    L.pon(L.mancha(elipse(*ojillo, 14, 14)), '#4a2c14')
    cordon(L, curva([ojillo + [0, 2], ojillo + [-10, -46], nudo], n=8), 20, 'cordel', 4, cada=1.2, sombra=(2, 6, 5, .34), cerrado=False)
    L.forma(elipse(*nudo, 25, 21), 'cordel', tinta=5, sombra=(1, 5, 4, .34), filo=(5, .2, .16))
    for d in (-8, 6):
        L.tinta(curva([nudo + [d - 5, -17], nudo + [d + 3, 0], nudo + [d - 3, 17]], n=6), 3, '#6b4419', vivo=0, opaco=.8)
    return L.encuadra(crece=(.8, 1.18))


def _en_todo(L, z):
    """La mancha de una zona en el tamaño de toda la lámina."""
    m = np.zeros((L.H, L.W), np.float32)
    m[z.y0:z.y0 + z.alto, z.x0:z.x0 + z.ancho] = z.m
    return m


def flor(px=1024):
    """Flor grande de papel de china: capas de pétalos rizados del rosa al amarillo, tallo forrado, hojas y listón."""
    L = Lamina(1240, 1480, px, semilla=543, origen=(-20, -20))
    c = np.array([600.0, 490.0])
    g = np.random.default_rng(21)
    tallo = curva([(600, 700), (584, 900), (616, 1120), (590, 1390)], n=22)
    for a, b, w, k in (((594, 980), (250, 840), 170, .12), ((608, 1080), (980, 930), 176, -.12)):
        hoja(L, Hoja(a, b, w, comba=k, nervios=7), 'papel-verde', tinta=5.4, sombra=(4, 13, 11, .32))
    cordon(L, tallo, 40, 'gomita-verde', 5, cada=1.3, sombra=(4, 12, 10, .34), cerrado=False)
    # capas de papel: cada pétalo es un abanico con su orilla rizada y sus pliegues
    capas = ((455, 13, .62, 'pluma-rosa', .34), (400, 12, .60, 'pluma-rosa', .52), (338, 11, .58, 'corazon', .56), (276, 10, .56, 'pluma-rosa', .74), (214, 9, .54, 'zancada', .62), (156, 8, .52, 'sol', .60), (100, 6, .50, 'sol', .82))
    for k, (R, n, ancho, m, luz) in enumerate(capas):
        base = g.uniform(0, 360)
        L.brillo(elipse(*(c + [4, 10]), R * .92, R * .88), 14, '#6a1040', .30 if k else .22)
        for i in np.argsort(np.sin(np.radians(base + np.arange(n) * 360 / n + 90))):
            a = np.radians(base + i * 360 / n + g.uniform(-5, 5))
            u, v = np.array([np.cos(a), np.sin(a) * .95]), np.array([-np.sin(a), np.cos(a) * .95])
            w = R * np.sin(np.pi / n) * 1.42
            L0, L1 = R * (1 - ancho), R * g.uniform(.95, 1.04)
            t = np.linspace(-1, 1, 46)
            rizo = 1 + .045 * np.abs(np.sin(t * np.pi * 2.5 + i)) + .02 * np.sin(t * 17 + k)
            orilla = np.stack([(L1 * np.sqrt(np.clip(1 - (t * .62)**2, 0, 1)) * rizo)] * 2, 1) * u + (w * t * (1 + .06 * np.sin(t * 9)))[:, None] * v
            pie = np.array([u * L0 * .4 + v * w * .30, u * L0 * .4 - v * w * .30])
            q = np.concatenate([orilla, pie]) + c
            brillo = float(np.clip(luz - .16 * (u[0] * .5 + u[1] * .8) + g.uniform(-.04, .04), .05, .95))
            z = L.mancha(q)
            L.sombra(z, 1, 6, 6, .30)
            X, Y = z.xy
            lejos = np.clip((((X - c[0]) * u[0] + (Y - c[1]) * u[1]) - L0 * .5) / (L1 - L0 * .5), 0, 1)
            de_lado = ((X - c[0]) * v[0] + (Y - c[1]) * v[1]) / w
            plieg = .07 * np.sin(de_lado * 15 + i)
            tono = np.clip(brillo - .30 + .42 * lejos**1.1 + plieg, 0, 1)
            L.pon(z, materia(m).tabla[(tono * 511).astype(int)])
            for d in np.linspace(-.78, .78, 7):                                                   # pliegues del papel
                p0, p1 = c + u * L0 * .62 + v * w * d * .42, c + u * L1 * (.93 - .16 * d * d) + v * w * d * .92
                L.tinta(np.array([p0, p1]), 2.8, materia(m).tinta, dentro=z, vivo=0, opaco=.42, punta=(.05, .7))
            L.tinta(orilla + c - u * 9, 5, '#ffffff', dentro=z, vivo=0, opaco=.45, punta=(.2, .2))
            L.tinta(q, 4.4, materia(m).tinta, cerrada=True, vivo=.4)
    for i in range(26):                                                                           # estambres con su bolita
        a, d = g.uniform(0, 2 * np.pi), 52 * np.sqrt(g.uniform(0, 1))
        p = c + [d * np.cos(a), d * np.sin(a) * .9 - 6]
        perla(L, *p, 9.5, 'zancada' if i % 3 else 'corazon', 2.8, (0, 3, 3, .3))
    # moño donde el tallo se junta con la flor
    monyo(L, (598, 1010), 1.7, 'mar-celeste', -4, 1.25, 5.2)
    for x, y, s in ((120, 180, 26), (1090, 220, 28), (1120, 760, 18), (130, 780, 18)):
        L.destello(x, y, s, '#ffe27a')
    return L.encuadra(crece=(.8, 1.18))


def copo_de_fiesta(px=1024):
    """Copo de cristal con gemas en las puntas, colgado de un listón rojo, con su cascabel."""
    L = Lamina(1240, 1560, px, semilla=544, origen=(-20, -20))
    c = np.array([600.0, 720.0])
    L.brillo(elipse(*c, 430, 430), 60, '#a8dcff', .55)
    # listón que lo cuelga
    L.cinta(curva([c + [-14, -520], c + [-70, -590], c + [-58, -672], c + [0, -700], c + [58, -672], c + [70, -590], c + [14, -520]], n=14), [32, 36, 36, 36, 32], 'corazon', 5, (2, 8, 7, .3), filo=(5, .2, .16))
    # el copo, en dos capas
    copo(L, *c, 330, 'mar-celeste', 5, 30, .13, 1, sombra=(4, 16, 14, .30))
    copo(L, *c, 420, 'hielo', 6.4, 0, .135, 2, sombra=(4, 16, 14, .34))
    for g in range(0, 360, 60):
        u = np.array([np.sin(np.radians(g)), -np.cos(np.radians(g))])
        p = c + u * 414
        if g: # arriba va la argolla
            L.forma(elipse(*p, 45, 45), 'plata', tinta=5, sombra=(2, 7, 6, .34), filo=(5, .24, .18))
            gema(L, elipse(*p, 32, 32, g, 8), 'zafiro' if (g // 60) % 2 else 'amatista', 4, None)
        q = c + u * 208
        perla(L, *q, 17, 'perla-celeste', 4)
        for s in (-1, 1):
            v = np.array([-u[1], u[0]]) * s
            perla(L, *(c + u * 372 + v * 86), 13, 'perla-celeste', 3.6)
    # centro: roseta de plata con su estrella
    L.forma(elipse(*c, 98, 98), 'plata', tinta=5.6, sombra=(2, 10, 9, .36), filo=(7, .24, .18))
    L.forma(elipse(*c, 74, 74), 'mar-azul', tinta=4.6, sombra=None, filo=(6, -.2, -.1))
    estrella(L, *c, 62, 'sol', 4.8, sombra=(1, 5, 5, .34))
    # argolla, moño y cascabel
    p = c + [0, -462]
    L.forma(elipse(*(p + [0, -22]), 30, 30), 'laton-vivo', tinta=5, sombra=(1, 5, 4, .34), filo=(5, .22, .16), menos=[elipse(*(p + [0, -22]), 15, 15)])
    monyo(L, p + [0, -66], 1.9, 'corazon', 0, 1.0, 5.4)
    a = c + [0, 462]
    L.cinta(np.array([a + [0, -6], a + [0, 62]]), [16, 16], 'corazon', 4.4, (1, 5, 4, .3), filo=None)
    _cascabel(L, a[0], a[1] + 116, 74, 5.4)
    for x, y, s in ((130, 330, 28), (1080, 360, 26), (1130, 1020, 18), (110, 1060, 20)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra(crece=(.8, 1.18))
