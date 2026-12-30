"""Curiosidades de fiesta: farolito de papel, estrella de piñata, flor de papel y copo con cascabel."""
import numpy as np

import materiales  # noqa: F401 (registra papeles, telas y metales)
from dulceria import baston
from flores import Pincel
from lamina import Lamina, caja, curva, elipse, gira, materia
from naturaleza import de_tabla
from orfebre import cordon

FIESTA = ('corazon', 'sol', 'mar-verde', 'pluma-rosa', 'mar-celeste', 'zancada', 'tela-morada')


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


