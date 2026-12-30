"""Las sorpresas de cuatro tierras: el huevito de Isla del Gran Árbol, el globo de Aurora, la geoda de la Caldera y la concha de Coralina.

Van como las de JROV: el objeto solo, de línea oscura, delante de un resplandor redondo y con destellos de cuatro puntas."""
import cv2
import numpy as np

from adornos import monyo
from frascos_de_tesoro import huevo
from lamina import MATERIAS, Lamina, Materia, TAU, Zona, caja, curva, densa, elipse, gira, hexa, paso, rampa, ruido
from naturaleza import Hoja, corteza, de_tabla, hoja, musgo
from orfebre import GEMAS, Torno, borde, estrella, filigrana, gallones, gema, grabado, perla, torneado, voluta
from vidrio import abanico, engrane, esfera, perla_viva, remache

MATERIAS.update({
    'nieve': Materia(['#7c9fd0', '#a3c3e6', '#cbe1f5', '#e8f4fd', '#fbfeff', '#ffffff'], tinta='#3d5f96', escalones=.35, agua=.02),
    'pino': Materia(['#0c3532', '#14514a', '#1f7260', '#349374', '#62b48c', '#a6dcb4'], tinta='#0a2a2c', escalones=.4, agua=.05),
    'trineo': Materia(['#5a0a16', '#8e1322', '#c02530', '#e0433f', '#f47d68', '#ffc7b0'], brillo=.5, fino=26, rebote='#ff9aa0', tinta='#43070f', escalones=.3, agua=.02),
    'moño': Materia(['#8a4a10', '#c47c1c', '#eeb03a', '#fbd368', '#fff0b0', '#fffbe2'], brillo=.4, fino=24, tinta='#5a2f0c', escalones=.3, agua=0),
    'basalto': Materia(['#231c26', '#3b3038', '#5a4a4e', '#7f6a66', '#a99088', '#d8c3b4'], brillo=.08, fino=10, rebote='#8a62d8', fuerza_rebote=.25, tinta='#1c141c', escalones=.45, agua=.05),
    'coral': Materia(['#8c2f3c', '#c04c52', '#e67468', '#f79c86', '#ffc6ad', '#fff0e2'], brillo=.35, fino=20, rebote='#ff9ec4', tinta='#5c1c2a', escalones=.35, agua=.03),
    'concha': Materia(['#a85a72', '#d3829a', '#efadb8', '#fbd0cd', '#ffe9e0', '#fffaf4'], brillo=.30, fino=18, rebote='#ffb9dc', tinta='#6b2c48', escalones=.35, agua=.03),
    'arena': Materia(['#a9713c', '#cf9a5c', '#ebc384', '#f9dfac', '#fff2d2', '#fffdf4'], tinta='#7a4a22', escalones=.35, agua=.05),
    'manto': Materia(['#9a4a82', '#c974a6', '#e99cc2', '#f8c2d8', '#ffdfe8', '#fff6f6'], brillo=.35, fino=20, rebote='#ffd0ea', tinta='#5e2450', escalones=.3, agua=.02),
    'perla-rosa': Materia(['#a5507e', '#d57fa6', '#f1a9c4', '#fbcbd9', '#ffe6ea', '#fffafa'], brillo=1.0, fino=34, rebote='#ffd9f0', fuerza_rebote=.6, tinta='#5e2450', escalones=.15, agua=0),
    'caja-azul': Materia(['#1b2f7a', '#2b4bab', '#4a74d6', '#7ba2f0', '#b8d2ff', '#eaf3ff'], brillo=.2, fino=18, tinta='#152258', escalones=.35, agua=.02),
    'caja-verde': Materia(['#0f4a35', '#1d7050', '#37986b', '#69bd8d', '#abe0bb', '#e8faec'], brillo=.2, fino=18, tinta='#0c3526', escalones=.35, agua=.02),
})

LADO = 1200


def resplandor(L, color='#ffd76a', fuerza=.62, r=548):
    """El disco de luz de JROV: parejo al centro, se apaga hacia la orilla y termina en un borde redondo apenas visible."""
    z = L.mancha(elipse(LADO / 2, LADO / 2, r))
    X, Y = z.xy
    d = np.hypot(X - LADO / 2, Y - LADO / 2) / r
    z.m = z.m * (fuerza * (1 - paso(.30, 1.0, d)) + .10)
    L.pon(z, color)


def chispas(L, lista, tinta='#c98a1e', claro='#fff3b8'):
    """Destellos de cuatro puntas con su línea dorada, y polvito alrededor."""
    for x, y, r in lista:
        if r < 7:
            L.pon(L.mancha(elipse(x, y, r)), '#f8cf5c', .85)
            continue
        a = np.arange(8) * np.pi / 4
        q = np.where(np.arange(8) % 2 == 0, r, r * .24)
        L.tinta(np.stack([x + q * np.sin(a), y - q * np.cos(a)], 1), r * .16, tinta, cerrada=True, vivo=0, opaco=.9)
        L.destello(x, y, r, claro)


def florecita(L, x, y, r, giro=0, petalo='crema', centro='oro-claro', petalos=5, tinta=2.6, aplasta=.86):
    """Flor sencilla: pétalos redondos encimados y su botón."""
    for i in range(petalos):
        a = np.radians(giro + i * 360 / petalos)
        u = np.array([np.sin(a), -np.cos(a) * aplasta])
        c = np.array([x, y]) + u * r * .56
        g = np.degrees(np.arctan2(u[1], u[0]))
        z = L.forma(elipse(*c, r * .50, r * .40, g), petalo, tinta=tinta, sombra=(1, 3, 3, .35), filo=(3, .12, .10))
        L.tinta(np.array([np.array([x, y]) + u * r * .30, np.array([x, y]) + u * r * .72]), tinta * .6, de_tabla(petalo, .25), dentro=z, opaco=.6, punta=(.1, .6))
    perla(L, x, y, r * .25, centro, tinta)


# --- el huevito dorado de Isla del Gran Árbol ---


class Nido:
    """Nido de varitas: una panza honda y, en la orilla, una corona gorda de varas torcidas."""

    def __init__(self, cx, y, r, hondo, gordo=44, k=.27):
        self.cx, self.y, self.r, self.gordo, self.k = cx, y, r, gordo, k
        self.panza = Torno(cx, curva([(r + 14, y + 6), (r + 20, y + hondo * .24), (r - 10, y + hondo * .52), (r * .70, y + hondo * .84), (r * .40, y + hondo)], n=20), k)

    def orilla(self, vuelta, giro, talla=1.0):
        """Un punto de la corona: `vuelta` alrededor del nido y `giro` alrededor de la propia corona (0 afuera, 90 arriba)."""
        g, f = np.radians(vuelta), np.radians(giro)
        r = self.r + self.gordo * talla * np.cos(f)
        return np.stack([self.cx + r * np.sin(g), self.y + self.k * r * np.cos(g) - self.gordo * talla * .92 * np.sin(f)], -1)

    def _vara(self, L, q, ancho, r, mats, sube=0.0, sombra=(3, 7, 6, .5)):
        corteza(L, curva(q, n=6), [ancho * .42, ancho * .95, ancho, ancho * .9, ancho * .34], mats[r.integers(len(mats))], 3.0, sombra, vetas=2, semilla=int(r.integers(1e6)),
                sube=sube)

    def corona(self, L, de, a, n, semilla, sube=0.0):
        """Varas que se enroscan en la orilla, de la de más atrás a la de más arriba."""
        r = np.random.default_rng(semilla)
        t = np.linspace(-1, 1, 9)
        varas = [(r.uniform(de, a), r.uniform(-20, 118), r.uniform(24, 46), r.uniform(-34, 34), r.uniform(19, 29)) for _ in range(n)]
        for g, f, largo, tuerce, w in sorted(varas, key=lambda v: v[1] if v[1] < 60 else 40 + r.uniform(0, 80)):
            self._vara(L, self.orilla(g + largo * t, f + tuerce * t, 1 + .10 * t**2 * r.choice([-1, 1])), w, r, ('raiz', 'nogal', 'rama', 'raiz', 'miel'), sube)

    def atras(self, L):
        """La pared de adentro, en sombra, y la corona que queda detrás."""
        L.pon(L.mancha(elipse(self.cx, self.y, self.r + 8, (self.r + 8) * self.k)), '#2e1a10')
        r = np.random.default_rng(31)
        t = np.linspace(-1, 1, 9)
        for i in range(30):
            b = r.uniform(.02, .36)
            q = np.radians(180 + r.uniform(-86, 86) + r.uniform(16, 34) * t)
            R = (self.r - 10) * (1 - b * .55)
            y = self.y + self.k * R * np.cos(q) + b * 92 + r.uniform(-7, 7) * t
            self._vara(L, np.stack([self.cx + R * np.sin(q), y], -1), r.uniform(15, 22), r, ('raiz', 'nogal'), -.16, (2, 5, 5, .4))
        self.corona(L, 98, 262, 40, 32, -.05)

    def adelante(self, L):
        T, r, t = self.panza, np.random.default_rng(33), np.linspace(-1, 1, 9)
        fuera = np.concatenate([T.aro(0, -90, 90), [T.punto(v, 90) for v in np.linspace(0, 1, 24)], T.aro(1, 90, -90), [T.punto(v, -90) for v in np.linspace(1, 0, 24)]])
        L.pon(L.mancha(fuera), '#3a2114')
        varas = [(v + r.uniform(-.04, .04), r.uniform(-84, 84), r.uniform(24, 50), r.uniform(-.10, .10), r.uniform(20, 31)) for v in np.linspace(1, .02, 74)]
        for v, g, largo, sube, w in varas:
            q = g + largo * t
            self._vara(L, T.punto(np.clip(v + sube * t, 0, 1), np.clip(q, -97, 97)), w, r, ('raiz', 'nogal', 'rama', 'raiz', 'miel'), -.10 * v)
        self.corona(L, -92, 92, 54, 35)


def _huevo_de_oro(L, cx, y0, y1, ancho):
    """Huevo labrado: el Gran Árbol repujado entre dos cenefas de esmeraldas, volutas arriba y abajo, y un brote en la punta."""
    f = huevo(cx, y0, y1, ancho)
    mitad = len(f) // 2 + 1
    T = Torno(cx, np.stack([np.maximum(f[:mitad, 0] - cx, .6), f[:mitad, 1]], 1), .12, n=320)
    z = torneado(L, T, 'oro-claro', 5.2, (6, 12, 12, .5))
    v, alto = T.en, y1 - y0

    def p(q):
        """De un plano con el centro en el eje del huevo a su piel."""
        q = np.atleast_2d(np.asarray(q, float))
        return T.punto(np.interp(q[:, 1], T.A, np.linspace(0, 1, len(T.A))), np.degrees(np.arcsin(np.clip(q[:, 0] / np.interp(q[:, 1], T.A, T.R), -.985, .985))))

    alza = lambda q, w, bola=0: filigrana(L, p(curva(q, n=10)), w, 'oro', 2.0, (2, 4, 3, .5), dentro=z, bola=bola)
    talla = lambda q, w=3.2: grabado(L, p(q), w, 'oro-claro', dentro=z)
    par = lambda q: (np.asarray(q, float), np.asarray(q, float) * [-1, 1])

    ramas = []

    def hojita(x, y, a, t=1.0):
        '''Una hoja de cada lado, con su rabito hasta la rama más cercana.'''
        rabo = np.array([x - 16 * t * np.sin(np.radians(a)), y + 16 * t * np.cos(np.radians(a))])
        cerca = np.concatenate(ramas)
        nace = cerca[np.argmin(np.linalg.norm(cerca - rabo, axis=1))]
        for q in par(curva([nace, (nace + rabo) / 2 + [0, -2], rabo], n=8)):
            filigrana(L, p(q), 3.6, 'oro', 1.4, (1, 2, 2, .4), dentro=z)
        for lado in (-1, 1):
            o, u = np.array([lado * x, y], float), np.array([lado * np.sin(np.radians(a)), -np.cos(np.radians(a))])
            m, s = np.array([-u[1], u[0]]), np.linspace(0, TAU, 28, endpoint=False)
            q = o + u * (np.cos(s) * 16 * t)[:, None] + m * (np.sin(s) * 8.4 * t * (1 - .35 * np.cos(s)))[:, None]
            h = L.forma(p(q), 'oro-claro', tinta=1.9, sombra=(1.5, 3, 2.5, .5), filo=(2, .2, .15), dentro=z)
            L.tinta(p([o - u * 11 * t, o + u * 11 * t]), 1.4, '#6b4214', dentro=h, opaco=.7)

    a0, a1, b0, b1 = y0 + alto * .255, y0 + alto * .325, y0 + alto * .690, y0 + alto * .760
    for c0, c1 in ((a0, a1), (b0, b1)):
        franja = L.mancha(np.concatenate([T.aro(v(c0)), T.aro(v(c1))[::-1]]))
        L.pinta(franja, L.recorta(z, z.N, franja), 'oro', -.10, dentro=z)
        for y in (c0, c1):
            filigrana(L, T.aro(v(y), -89, 89), 9.5, 'oro-claro', 2.0, (1, 5, 4, .5), dentro=z)
        for i, g in enumerate(np.linspace(-80, 80, 11)):
            c, w = T.punto(v((c0 + c1) / 2), g), max(np.cos(np.radians(g)), .16)
            if i % 2:
                perla(L, *c, 8 * w**.5, 'oro-claro', 1.7, dentro=z)
            else:
                gema(L, elipse(*c, 20 * w, 14, n=8), 'esmeralda', 2.3, linea=.7)
    # el árbol: raíces, tronco, ramas y hojas
    y = lambda t: a1 + (b0 - a1) * t
    for rama, w, bola in ((((5, .93), (34, .985), (72, .985), (108, .93)), (14, 10, 7, 3), 0), (((4, .94), (18, 1.0), (40, 1.02)), (11, 8, 4), 0),
                          (((4, .66), (36, .52), (88, .47), (132, .55)), (12, 10, 8, 5), 6), (((3, .58), (28, .41), (70, .30), (118, .31)), (11, 9, 7, 4), 6),
                          (((1, .50), (13, .33), (36, .20), (66, .16)), (10, 8, 6, 4), 5)):
        ramas.append(curva([(x, y(t)) for x, t in rama], n=20))
        for q in par([(x, y(t)) for x, t in rama]):
            alza(q, list(w), bola)
    ramas = ramas[2:]                                                                   # las dos primeras son raíces
    alza([(0, y(.99)), (0, y(.80)), (0, y(.58)), (0, y(.38)), (0, y(.18))], [31, 23, 18, 12, 5], 6)
    for q in ([(-5, y(.92)), (-3, y(.72)), (-2, y(.56))], [(5, y(.90)), (3, y(.76))]):
        L.tinta(p(curva(q)), 1.8, '#6b4214', dentro=z, opaco=.7)
    for x, t, a in ((62, .43, 20), (104, .40, 58), (146, .52, 100), (134, .66, 156), (98, .59, 178), (62, .61, 170), (48, .31, 14), (90, .235, 26), (130, .26, 82), (112, .40, 150),
                    (28, .22, 0), (56, .115, 30), (80, .13, 88), (20, .11, 8), (44, .28, 110)):
        hojita(x, y(t), a)
    # a los lados del árbol, una rama grabada que sube
    guia = curva([(190, y(.95)), (206, y(.74)), (196, y(.52)), (208, y(.30)), (196, y(.10))])
    for q in par(guia):
        talla(q)
    for t, k in ((.80, 1), (.66, -1), (.50, 1), (.36, -1), (.20, 1)):
        nace = guia[np.argmin(np.abs(guia[:, 1] - y(t)))]
        for q in par(elipse(nace[0] + k * 11, nace[1] - 8, 13, 6, -36 * k, n=40)):
            grabado(L, p(q), 2.2, 'oro-claro', dentro=z, cerrada=True)
    # volutas de la punta y de la base
    for x, h, r, k in ((62, .185, 25, 1), (142, .20, 19, 1), (70, .835, 24, -1), (152, .81, 19, -1)):
        for q in par(voluta((x - r * 1.9, y0 + alto * h + k * r * 1.15), (1, -k * .2), x, y0 + alto * h, r, k * 100, k * 1.2, r1=5)):
            talla(q)
    for h, r in ((.90, 7), (.865, 5)):
        perla(L, *p((0, y0 + alto * h))[0], r, 'oro-claro', 1.8, dentro=z)
    gema(L, p(elipse(0, y0 + alto * .165, 22, 29, n=10)), 'esmeralda', 2.8)
    # el brote
    K = Torno(cx, curva([(20, y0 - 18), (29, y0 - 8), (21, y0 + 3), (36, y0 + 13), (58, y0 + 30)], n=8), .2)
    torneado(L, K, 'oro', 3.4, (1, 5, 4, .5), aros=[K.en(y0 + 1)])
    filigrana(L, curva([(cx, y0 - 12), (cx - 3, y0 - 42), (cx + 4, y0 - 74)]), [14, 11, 8], 'brote', 3.0)
    hoja(L, Hoja((cx + 2, y0 - 64), (cx - 100, y0 - 136), 64, comba=-.14, nervios=5), 'brote', 3.6)
    hoja(L, Hoja((cx + 4, y0 - 68), (cx + 112, y0 - 128), 68, comba=.14, nervios=5), 'verde', 3.6)


def isla(px=1024):
    """Huevo de oro sentado en su nido de varitas, con musgo, hojas y flores del bosque."""
    L = Lamina(LADO, LADO, px, semilla=23)
    resplandor(L)
    cx, N = 600, Nido(600, 792, 352, 288)
    N.atras(L)
    _huevo_de_oro(L, cx, 218, 948, 282)
    for x, g in ((-1, 0), (1, 0)):                                                                                                      # el musgo donde se sienta el huevo
        musgo(L, curva([(cx + x * 262, 800), (cx + x * 230, 838), (cx + x * 170, 866)]), 2.6, .2, 6 + x)
    N.adelante(L)
    o = lambda vuelta, giro=70: N.orilla(vuelta, giro)
    for g, f, dx, dy, w in ((-88, 20, -74, -40, 17), (-72, 88, -58, -58, 15), (86, 24, 78, -34, 17), (70, 92, 52, -62, 15)):                # puntas sueltas
        a = o(g, f)
        d = np.array([dx, dy], float)
        corteza(L, curva([a - d * .7, a - d * .1, a + d * .5 + [4, -5], a + d], n=8), [w * .5, w, w * .8, w * .3], 'rama', 3.0, vetas=2)
    for de, a, f, s in ((-70, -30, 74, 5), (26, 66, 74, 8), (-12, 6, 40, 9)):
        musgo(L, o(np.linspace(de, a, 14), f), 2.6, .6, s)
    for g, f, rumbo, talla, m in ((-66, 60, -160, 1.15, 'verde'), (-62, 40, 168, 1.0, 'brote'), (-48, 78, -78, .95, 'verde'), (-38, 40, 100, .9, 'pasto'), (62, 56, -14, 1.1, 'verde'),
                                  (56, 40, 30, .95, 'brote'), (50, 78, -96, 1.0, 'verde')):
        a, u = o(g, f), np.array([np.cos(np.radians(rumbo)), np.sin(np.radians(rumbo))])
        hoja(L, Hoja(a, a + u * 104 * talla, 54 * talla, comba=.10, nervios=5), m, 3.2)
    for g, f, q, giro, pet in ((-58, 54, 52, 10, 'crema'), (-41, 58, 37, 40, 'rosa'), (-28, 46, 24, 12, 'crema'), (56, 58, 46, -14, 'rosa')):
        florecita(L, *o(g, f), q, giro, pet)
    chispas(L, [(196, 356, 36), (1010, 330, 32), (1082, 540, 22), (118, 580, 22), (258, 190, 18), (930, 180, 16), (330, 120, 5), (912, 420, 6), (164, 470, 5), (1040, 440, 5),
                (280, 470, 6), (1000, 640, 5), (190, 670, 5)])
    return L


# --- el globo de nieve de Aurora ---


def pino(L, x, y, alto, semilla=1, pisos=5):
    """Pino nevado: faldas de rama de abajo hacia arriba, cada una con su nieve encima."""
    r = np.random.default_rng(semilla)
    ancho = alto * .30
    corteza(L, [(x, y + alto * .02), (x, y - alto * .20)], [alto * .085, alto * .07], 'nogal', max(alto * .009, 1.4), None, vetas=1)
    for i in range(pisos):
        a, b = i / pisos, (i + 1) / pisos
        w, y1, y0 = ancho * (1 - a * .80), y - alto * (.10 + .84 * a), y - alto * (.10 + .84 * b) - alto * .07
        n = 7 - i // 2
        t = np.linspace(-1, 1, 2 * n + 1)
        fleco = np.stack([x + w * t, y1 - w * .26 * t**2 + np.where(np.arange(2 * n + 1) % 2 == 0, w * .10, -w * .08) + r.uniform(-1, 1, 2 * n + 1) * w * .03], 1)
        falda = np.concatenate([curva([(x, y0), (x - w * .30, y0 + (y1 - y0) * .52), fleco[0]], n=10), fleco[1:-1], curva([fleco[-1], (x + w * .30, y0 + (y1 - y0) * .52), (x, y0)], n=10)[:-1]])
        z = L.forma(falda, 'pino', tinta=max(alto * .011, 1.6), sombra=(1, alto * .02, alto * .015, .5), filo=(3, .10, .12))
        for k in range(1, 2 * n, 2):
            q = fleco[k]
            L.tinta(np.array([q + (np.array([x, y0]) - q) * .06, q + (np.array([x, y0]) - q) * .34]), max(alto * .007, 1.1), '#0a2a2c', dentro=z, opaco=.6, punta=(.1, .7))
        m = 6
        t = np.linspace(-.80, .80, m)
        gotas = [(x + w * .80 * v * (.72 + .12 * (j % 2)), y0 + (y1 - y0) * ((.60 if j % 2 else .42) + .05 * r.uniform(-1, 1))) for j, v in enumerate(t)]
        nieve = np.concatenate([curva([(x, y0 - 1), (x - w * .24, y0 + (y1 - y0) * .36), gotas[0]], n=8)[:-1], curva(gotas, n=8), curva([gotas[-1], (x + w * .24, y0 + (y1 - y0) * .36), (x, y0 - 1)], n=8)[1:]])
        L.forma(nieve, 'nieve', tinta=max(alto * .007, 1.2), sombra=None, filo=(2, .08, .10), dentro=z)


def _regalo(L, x, y, w, h, mat, giro=0, fondo=.34):
    """Caja de regalo vista un poco de arriba, con su listón cruzado y su moño."""
    g = lambda p: gira(np.asarray(p, float) + [x, y], giro, (x, y))
    d = w * fondo
    L.forma(g([(-w / 2, -h), (w / 2, -h), (w / 2, 0), (-w / 2, 0)]), mat, vol=(-.15, .1, 1), tinta=2.6, filo=(4, .12, .12), sombra=(2, 5, 4, .45))
    L.forma(g([(-w / 2, -h), (-w / 2 + d * .5, -h - d * .62), (w / 2 + d * .5, -h - d * .62), (w / 2, -h)]), mat, vol=(-.1, -.8, .7), tinta=2.6, filo=None, sombra=None)
    L.forma(g([(w / 2, -h), (w / 2 + d * .5, -h - d * .62), (w / 2 + d * .5, -d * .62), (w / 2, 0)]), mat, vol=(.8, .2, .5), tinta=2.6, filo=None, sombra=None)
    v = w * .10
    L.forma(g([(-v, -h), (v, -h), (v, 0), (-v, 0)]), 'moño', vol=(-.2, -.1, 1), tinta=2.0, filo=None, sombra=None)
    L.forma(g([(-v, -h), (-v + d * .5, -h - d * .62), (v + d * .5, -h - d * .62), (v, -h)]), 'moño', vol=(-.1, -.8, .7), tinta=2.0, filo=None, sombra=None)
    c = g([(d * .25, -h - d * .31)])[0]
    for s in (-1, 1):
        L.forma(gira(curva([c, c + [s * w * .16, -w * .22], c + [s * w * .34, -w * .20], c + [s * w * .30, -w * .02]], True, 10), giro, c), 'moño', tinta=2.2, sombra=(1, 2, 2, .4), filo=(2, .1, .1))
    perla(L, *(c + [0, -w * .04]), w * .075, 'moño', 2.0)


def _trineo(L, x, y, k=1.0):
    """Trineo rojo de costado, un poco de tres cuartos: patines de latón, costados labrados, asiento y carga."""
    p = lambda q, dx=0, dy=0: np.asarray(q, float) * k + [x + dx * k, y + dy * k]
    lejos = (34, -24)                                                                   # cuánto se corre el costado de atrás
    patin = curva([(196, 62), (150, 70), (40, 72), (-110, 72), (-190, 58), (-232, 14), (-222, -34), (-186, -42), (-172, -16), (-192, -2)], n=14)
    costado = [(-196, -78), (-170, -92), (-150, -70), (-166, -52), (-176, -60)]
    arriba = [(-168, -46), (-140, -14), (-76, -4), (0, -8), (66, -30), (110, -84), (138, -150), (166, -176), (196, -160), (190, -132), (172, -138)]
    abajo = [(184, -104), (182, -40), (150, 18), (70, 36), (-50, 38), (-134, 22), (-188, -20), (-206, -56)]
    cuerpo = np.concatenate([curva(costado[:3], n=10)[:-1], curva([(-150, -70), (-158, -46)] + arriba[1:9], n=12), curva([(196, -160), (190, -118)] + abajo[1:] + [(-196, -78)], n=12)[1:-1]])
    # lo de atrás: patín y costado
    filigrana(L, p(patin, *lejos), 12 * k, 'laton', 2.4, None)
    for a in (-120, 10, 130):
        filigrana(L, p([(a, 70), (a + 4, 30)], *lejos), 9 * k, 'laton', 2.2, None)
    z = L.forma(p(cuerpo, *lejos), 'trineo', tinta=3.0, sombra=None, filo=(4, .1, .1), sube=-.16)
    filigrana(L, p(curva([(-158, -46)] + arriba[1:9], n=12), *lejos), 9 * k, 'laton', 2.0, (1, 3, 2, .4))
    # el piso y el respaldo acolchado
    L.forma(p(curva([(-150, -26), (-60, -22), (60, -44), (120, -110), (160, -170), (196, -184), (212, -150), (200, -60), (150, 10), (-60, 20), (-140, 0)], True, 10)), 'granate', tinta=2.6, sombra=None, sube=-.06)
    cojin = curva([(96, -86), (128, -150), (160, -182), (196, -188), (206, -150), (196, -90), (170, -52), (120, -46)], True, 10)
    zc = L.forma(p(cojin), 'crema', tinta=2.8, sombra=(2, 4, 4, .4))
    for a, b in ((136, -128), (172, -150), (150, -90), (184, -110)):
        for u in range(4):
            q = np.array([(0, 0), (15 * np.cos(u * np.pi / 2 + .7), 15 * np.sin(u * np.pi / 2 + .7))]) + [a, b]
            L.tinta(p(q), 1.6, '#8a6a45', dentro=zc, opaco=.7, punta=(.05, .7))
        perla(L, *p((a, b)), 4.4 * k, 'moño', 1.4, sombra=(1, 2, 1, .4))
    # la carga
    saco = curva([(-10, 0), (-52, -30), (-62, -84), (-36, -126), (-6, -142), (28, -130), (62, -92), (64, -36), (36, 0)], True, 12)
    zs = L.forma(p(saco, 28, -8), 'corcho', tinta=3.0, sombra=(3, 5, 5, .45))
    for q in ([(-34, -30), (-42, -76), (-20, -118)], [(-4, -20), (-8, -74), (-4, -124)], [(38, -28), (44, -76), (16, -122)]):
        L.tinta(p(curva(q), 28, -8), 1.9, '#331b0e', dentro=zs, opaco=.6, punta=(.4, .1))
    L.forma(p(curva([(-20, -136), (-36, -176), (-14, -168), (0, -184), (14, -168), (36, -172), (18, -136)], True, 9), 28, -8), 'corcho', tinta=2.8, sombra=(1, 3, 3, .4))
    filigrana(L, p(curva([(-22, -136), (0, -130), (21, -136)], n=8), 28, -8), 11 * k, 'trineo', 2.2)
    estrella(L, *p((30, -72)), 25 * k, 'oro-claro', 2.4, sombra=(1, 3, 2, .4))
    _regalo(L, *p((-84, 2)), 74 * k, 58 * k, 'caja-azul', -4)
    _regalo(L, *p((-122, 0)), 46 * k, 40 * k, 'caja-verde', 5)
    # el costado de enfrente
    z = L.forma(p(cuerpo), 'trineo', tinta=3.8, sombra=(2, 6, 6, .5), filo=(6, .16, .14))
    filigrana(L, p(curva([(-176, -60), (-166, -52), (-150, -66), (-156, -86), (-178, -90), (-200, -74), (-206, -52), (-186, -20), (-134, 22), (-50, 38), (70, 36), (150, 18), (182, -40), (184, -104)], n=12)), 7 * k,
              'laton', 2.0, (1, 3, 2, .4))
    filigrana(L, p(curva([(-158, -48), (-138, -14), (-76, -4), (0, -8), (66, -30), (110, -84), (138, -150), (166, -176), (194, -164), (192, -140), (174, -138), (172, -152)], n=12)), 11 * k, 'laton', 2.4, (1, 4, 3, .45))
    for q, w in (((voluta((-120, 8), (1, .1), -72, 14, 13, 210, 1.2, 4)), 4.6), ((voluta((40, 14), (1, -.4), 104, -20, 20, 200, 1.25, 5)), 5.4), ((voluta((86, 8), (1, -.1), 140, -4, 11, 200, 1.1, 4)), 4.2),
                 ((voluta((132, -60), (.3, -1), 156, -108, 14, 260, 1.2, 4)), 4.8)):
        filigrana(L, p(q), w * k, 'laton', 1.5, (1, 2, 2, .4), dentro=z)
    copito(L, *p((0, 14)), 17 * k, '#ffe9a6', '#6a3a10')
    # patín y patas de enfrente
    for a in (-128, 4, 124):
        filigrana(L, p(curva([(a - 5, 74), (a - 9, 52), (a, 34), (a + 2, 24)], n=8)), 11 * k, 'laton', 2.4)
        perla(L, *p((a + 2, 26)), 8 * k, 'laton', 2.0)
    filigrana(L, p(patin), 15 * k, 'laton', 3.0, (2, 5, 4, .45))


def copito(L, x, y, r, color='#ffffff', tinta=None, dentro=None, giro=0, opaco=1.0):
    """Copo de seis brazos hecho de trazos; con `tinta`, va labrado sobre lo que haya."""
    trazos = []
    for i in range(6):
        a = np.radians(giro + 60 * i)
        u, v, o = np.array([np.sin(a), -np.cos(a)]), np.array([np.cos(a), np.sin(a)]), np.array([x, y])
        trazos.append([o, o + u * r])
        trazos += [[o + u * r * t, o + u * r * (t + .26) + v * s * r * .28] for t in (.34, .62) for s in (-1, 1)]
    for grueso, c in ([(.30, tinta)] if tinta else []) + [(.13, color)]:
        for q in trazos:
            L.tinta(np.array(q), r * grueso, c, punta=None, dentro=dentro, opaco=opaco)


def cielo_de_aurora(L, cx, cy, R):
    """Noche clara con estrellas y tres cortinas de aurora: orilla de abajo viva, y se apagan en rayos hacia arriba."""
    z = L.mancha(elipse(cx, cy, R))
    X, Y = z.xy
    t = np.clip((Y - cy + R) / (1.45 * R), 0, 1)
    L.pon(z, rampa(['#1f2566', '#2f479c', '#4b7fca', '#8fc4ea', '#d7effb'], [0, .30, .58, .82, 1])[(t * 511).astype(int)])
    r = np.random.default_rng(5)
    for _ in range(60):
        a, b = r.uniform(-.95, .95) * R, r.uniform(-.95, -.05) * R
        L.pon(L.mancha(elipse(cx + a, cy + b, r.uniform(1.2, 3.4))), '#ffffff', r.uniform(.4, .95), dentro=z)
    for a, b, q in ((-.52, -.52, 13), (.40, -.70, 15), (.66, -.30, 10), (-.16, -.80, 9)):
        L.destello(cx + a * R, cy + b * R, q, '#ffffff')
    for y0, onda, fase, alto, f, abajo, encima in ((-.34, .10, .4, .46, .80, '#8dffc8', '#b58cff'), (-.16, .085, 2.2, .38, .85, '#6ff5d6', '#7fa4ff'), (-.02, .06, 4.0, .26, .60, '#c4ffb0', '#ff9fd8')):
        u = (X - cx) / R
        orilla = cy + R * (y0 + onda * np.sin(u * 3.6 + fase) + onda * .45 * np.sin(u * 8.2 + fase * 2))
        d = (orilla - Y) / (alto * R)
        rayo = .72 + .28 * np.sin(u * 46 + 5 * np.sin(u * 7 + fase)) * np.sin(u * 17 + fase)
        m = z.m * f * np.exp(-np.maximum(d, 0) * 2.4) * paso(-.05, .03, d) * rayo * paso(1.0, .72, np.abs(u))
        color = hexa(abajo) + (hexa(encima) - hexa(abajo)) * paso(.10, .85, d)[..., None]
        L.pon(Zona(L, z.x0, z.y0, m.astype(np.float32)), color)
    return z


def aurora(px=1024):
    """Globo de nieve: un trineo cargado entre pinos, bajo la aurora, sobre una base de madera con guirnalda."""
    L = Lamina(LADO, LADO, px, semilla=29)
    resplandor(L, '#ffdf8a', .50)
    cx, cy, R = 600, 470, 356
    # la base: pie de madera torneada y anillo de latón
    B = Torno(cx, curva([(250, 786), (262, 812), (300, 850), (328, 906), (338, 960), (352, 984), (356, 1018), (350, 1050)], n=16), .16)
    zb = torneado(L, B, 'nuez', 5.2, (6, 14, 14, .45), aros=[B.en(984), B.en(1022)])
    gallones(L, B, zb, 'nuez', B.en(838), B.en(966), 11, .05, 3.0)
    zfr = L.mancha(np.concatenate([B.aro(B.en(990)), B.aro(B.en(1016))[::-1]]))
    L.pinta(zfr, L.recorta(zb, zb.N, zfr), 'laton', dentro=zb)
    for y in (988, 1018):
        filigrana(L, B.aro(B.en(y), -89, 89), 8, 'laton', 2.0, (1, 4, 3, .4), dentro=zb)
    for g in np.linspace(-78, 78, 13):
        perla(L, *B.punto(B.en(1003), g), 6.4 * max(np.cos(np.radians(g)), .2)**.5, 'oro-claro', 1.6, dentro=zb)
    for i in range(1, 10):
        g = -84 + 168 * (i + .5) / 11
        copito(L, *B.punto(B.en(908), g), 21 * np.cos(np.radians(g))**.6, '#ffe9b0', '#4a200d', dentro=zb)
    # el mundo de adentro
    S = L.capa()
    zg = cielo_de_aurora(S, cx, cy, R)
    for pts, c, d in (([(230, 560), (300, 470), (352, 520), (420, 430), (490, 520), (560, 470), (620, 540)], '#8fb4e4', '#c9e2f7'), ([(560, 560), (650, 470), (706, 520), (790, 440), (862, 520), (980, 470), (1000, 580)], '#83a9de', '#c2ddf6')):
        f = np.concatenate([pts, [(pts[-1][0], 700), (pts[0][0], 700)]])
        z = S.mancha(f)
        S.pon(z, rampa(['#eaf6ff', d, c])[(np.clip((z.xy[1] - 440) / 170, 0, 1) * 511).astype(int)], dentro=zg)
        for (a, b), (e, g) in zip(pts[1::2], pts[2::2]):
            S.pon(S.mancha(np.array([(a, b), (e, g), (a + 6, g + 26), (a - 8, b + 36)], float)), c, .55, dentro=zg)
    loma = lambda q, sube=0.0: S.forma(np.concatenate([curva(q, n=14), [(q[-1][0], 900), (q[0][0], 900)]]), 'nieve', vol='infla', tinta=2.4, sombra=(0, -4, 6, .20), filo=(6, .10, .02), sube=sube, dentro=zg)
    loma([(200, 610), (340, 566), (480, 590), (640, 556), (800, 580), (1000, 560)], -.10)
    for x, y, h, k in ((432, 590, 150, 2), (770, 586, 165, 3), (690, 572, 112, 4), (508, 584, 104, 5)):
        pino(S, x, y, h, k, 4)
    loma([(200, 650), (330, 628), (470, 640), (640, 622), (820, 640), (1000, 612)], -.04)
    for x, y, h, k in ((338, 668, 250, 6), (868, 664, 272, 7)):
        pino(S, x, y, h, k)
    loma([(200, 700), (340, 690), (500, 706), (700, 704), (860, 690), (1000, 696)])
    S.brillo(elipse(610, 742, 190, 14), 10, '#5c84bd', .55)
    _trineo(S, 612, 668, .92)
    # la nieve que tapa un poco los patines, y sus huellas
    frente = S.forma(np.concatenate([curva([(200, 752), (330, 738), (430, 744), (560, 736), (700, 742), (800, 734), (1000, 742)], n=14), [(1000, 900), (200, 900)]]), 'nieve', tinta=2.2, sombra=(0, -3, 4, .18),
                     filo=(6, .10, .02), dentro=zg)
    for q in ([(440, 768), (520, 776), (610, 770)], [(700, 764), (770, 772), (850, 762)], [(520, 796), (600, 802), (690, 794)]):
        S.tinta(curva(q), 3, '#8fb2de', dentro=frente, opaco=.8, punta=(.5, .5))
    r = np.random.default_rng(12)
    for _ in range(70):
        a, q = r.uniform(0, TAU), R * r.uniform(0, .93)**.6
        x, y, t = cx + q * np.cos(a), cy + q * np.sin(a) * .98, r.uniform(2.2, 6.5)
        S.pon(S.mancha(elipse(x, y, t)), '#ffffff', r.uniform(.65, 1), dentro=zg)
    for x, y, q in ((470, 300, 17), (742, 330, 15), (596, 214, 14), (870, 400, 13), (334, 392, 13)):
        copito(S, x, y, q, dentro=zg, giro=x)
    L.pega(S, parte=zg)
    # el vidrio
    esfera(L, zg, cx, cy, R)
    # el anillo donde encaja el vidrio y la guirnalda
    A = Torno(cx, curva([(236, 742), (264, 750), (280, 770), (270, 792), (284, 806), (286, 824), (270, 836)], n=12), .16)
    abierto = L.capa()
    za = torneado(abierto, A, 'laton', 5, None, aros=[A.en(792)])
    tapa = abierto.mancha(elipse(cx, 742, 235, 235 * .16))
    za.m = za.m * (1 - L.cruce(za, tapa))
    abierto.tinta(elipse(cx, 742, 235, 235 * .16, de=0, a=180), 4.6, '#3b240c', punta=None)
    q = np.concatenate([elipse(cx, 742, 236, 236 * .16, de=180, a=0), [A.punto(v, 90) for v in np.linspace(0, 1, 30)], A.aro(1, 90, -90), [A.punto(v, -90) for v in np.linspace(1, 0, 30)]])
    parte = L.mancha(q, margen=8)
    L.sombra(parte, 0, 10, 8, .5)
    L.pega(abierto, parte=L.mancha(q))
    L.tinta(q, 5, '#3b240c', cerrada=True, vivo=.45)
    _guirnalda(L, A)
    chispas(L, [(168, 300, 32), (1036, 268, 34), (1092, 520, 22), (112, 560, 22), (250, 150, 18), (930, 130, 18), (204, 700, 15), (1010, 742, 15), (340, 100, 5), (1020, 420, 6), (176, 440, 5), (1070, 640, 5), (150, 800, 5)])
    return L


def _guirnalda(L, A):
    """Ramitas de pino que rodean el anillo, con bayas rojas y un moño al centro."""
    r = np.random.default_rng(8)
    v = A.en(806)
    for g in sorted(np.linspace(-86, 86, 34), key=lambda g: -abs(g)):
        c = A.punto(v, g)
        rumbo = np.radians(-90 + g * .55 + r.uniform(-20, 20) + (180 if r.random() < .5 else 0) * .8)
        for a in np.linspace(-.8, .8, 6):
            u = np.array([np.cos(rumbo + a), np.sin(rumbo + a)])
            t = r.uniform(24, 36)
            L.forma(curva([c, c + u * t * .55 + [-u[1] * 4.6, u[0] * 4.6], c + u * t, c + u * t * .55 - [-u[1] * 4.6, u[0] * 4.6]], True, 6), 'pino', tinta=1.8, sombra=(1, 2, 2, .35), filo=None,
                    sube=r.uniform(-.05, .20))
    for g in (-72, -50, -30, 30, 50, 72):
        c = A.punto(v, g)
        for dx, dy in ((-9, 3), (9, 4), (0, -9)):
            perla(L, c[0] + dx, c[1] + dy, 9.5, 'rojo', 2.0)
    c = A.punto(v, 0) + [0, 2]
    monyo(L, c, mat='trineo')
    copito(L, *c, 12, '#fff1c8')


# --- la geoda de la Caldera de Engranes ---


def _cuarzo(L, base, punta, ancho, sube, tinta, semilla, dentro, sombra=(3, 5, 5, .45)):
    """Cristal de seis lados: tres caras a la vista, cada una con su luz, y la punta tallada."""
    tabla = rampa(GEMAS['amatista'])
    a, b = np.asarray(base, float), np.asarray(punta, float)
    u = (b - a) / np.linalg.norm(b - a)
    n = np.array([-u[1], u[0]])
    n = n if n[0] >= 0 else -n                                                          # siempre hacia la derecha del dibujo
    largo, w, r = np.linalg.norm(b - a), ancho / 2, np.random.default_rng(semilla)
    c = b - u * min(ancho * r.uniform(.72, .95), largo * .5)
    x1, x2 = -w * r.uniform(.34, .50), w * r.uniform(.24, .44)
    quiebre = [c + n * -w - u * ancho * .10, c + n * x1 + u * ancho * .10, c + n * x2 + u * ancho * .06, c + n * w - u * ancho * .14]
    pies = [a + n * -w * .86, a + n * x1 * .86, a + n * x2 * .86, a + n * w * .86]
    todo = np.array([pies[0], quiebre[0], b, quiebre[3], pies[3]])
    z = L.mancha(todo)
    if sombra:
        L.sombra(z, *sombra, dentro=dentro)
    luz = [.70, .52, .24] if abs(n[0]) > .35 else [.62, .50, .30]
    for i in range(3):
        for q, extra in ((np.array([pies[i], quiebre[i], quiebre[i + 1], pies[i + 1]]), 0), (np.array([quiebre[i], b, quiebre[i + 1]]), .20)):
            f = L.mancha(q, margen=2)
            avance = ((f.xy[0] - a[0]) * u[0] + (f.xy[1] - a[1]) * u[1]) / largo
            t = luz[i] + extra + sube - .24 * paso(.55, 0, avance) + .16 * paso(.45, .85, avance) * (extra == 0)
            L.pon(f, tabla[(np.clip(t, .03, .98) * 511).astype(int)], dentro=dentro)
    claro = lambda q, g, o: L.tinta(np.array(q), g, '#f7eaff', punta=(.05, .25), dentro=dentro, opaco=o)
    for i in (1, 2):
        claro([quiebre[i], pies[i]], tinta * .55, .75)
        claro([b, quiebre[i]], tinta * .55, .85)
    for i in range(3):
        claro([quiebre[i], quiebre[i + 1]], tinta * .5, .65)
    L.pon(L.mancha(np.array([quiebre[0] + n * w * .16 - u * ancho * .10, quiebre[1] - n * w * .12 - u * ancho * .16, quiebre[1] - n * w * .16 - u * largo * .30, quiebre[0] + n * w * .18 - u * largo * .24])), '#ffffff', .55, dentro=dentro)
    L.tinta(densa(todo[:], True), tinta, '#2a1050', cerrada=True, vivo=.4, dentro=dentro)
    return z


def caldera(px=1024):
    """Geoda abierta de cristales morados, en su soporte de latón con engrane."""
    L = Lamina(LADO, LADO, px, semilla=37)
    resplandor(L)
    r = np.random.default_rng(6)
    cx, cy, rx, ry = 600, 452, 372, 300
    # el soporte: engrane acostado, columna y copa
    B = Torno(cx, curva([(196, 1052), (208, 1064), (204, 1086)], n=8), .18)
    torneado(L, B, 'nuez', 4.4, (4, 10, 10, .45))
    engrane(L, cx, 1012, 262, 18, 34, .18, 'laton', 4.6)
    for g in np.linspace(-150, 180, 12):
        a = np.radians(g)
        remache(L, cx + 186 * np.sin(a), 1012 + .18 * 186 * np.cos(a), 9, 'cobre', 1)
    K = Torno(cx, curva([(66, 770), (74, 812), (58, 842), (44, 868), (62, 886), (50, 906), (58, 944), (96, 984), (122, 1006)], n=12), .18)
    torneado(L, K, 'laton', 4.6, (4, 10, 8, .5), aros=[K.en(868), K.en(906), K.en(984)])
    for s in (-1, 1):                                                                   # brazos de atrás
        filigrana(L, curva([(cx + s * 40, 848), (cx + s * 150, 868), (cx + s * 236, 800), (cx + s * 262, 720)], n=14), [30, 26, 22, 16], 'laton', 3.6)
    # la piedra por fuera
    ang = np.linspace(0, TAU, 26, endpoint=False)
    cara = curva(np.stack([cx + rx * np.cos(ang) * r.uniform(.965, 1.035, 26), cy + ry * np.sin(ang) * r.uniform(.965, 1.035, 26)], 1), True, 9)
    fondo = curva(np.stack([cx + 8 + rx * 1.02 * np.cos(ang) * r.uniform(.95, 1.03, 26), cy + 54 + (ry + 74) * np.sin(ang) * np.where(np.sin(ang) > 0, 1, .70) * r.uniform(.96, 1.03, 26)], 1), True, 7)
    zr = L.mancha(fondo, cara)
    L.sombra(zr, 4, 14, 14, .5)
    N = L.infla(zr, .8)
    lascas = cv2.GaussianBlur((np.abs(ruido(*zr.m.shape, 74 * L.e, 11)) + .35 * np.abs(ruido(*zr.m.shape, 34 * L.e, 12))).astype(np.float32), (0, 0), 1.4 * L.e)
    N = N + L.normal(lascas * 40 * L.e) * [1.3, 1.3, 0]
    N = (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32)
    L.pinta(zr, N, 'basalto', filo=(7, .12, .14))
    for a, k, w in ((.30, 1.10, 13), (.44, 1.17, 8), (.66, 1.10, 10), (.92, 1.18, 14), (1.02, 1.10, 7), (1.22, 1.19, 9), (1.92, 1.18, 13), (2.06, 1.10, 8), (2.30, 1.17, 10), (2.52, 1.11, 13), (2.74, 1.12, 8)):
        x, y = cx + rx * np.cos(a) * .98, cy + (ry + 6) * np.sin(a) * k + 6                 # poros de la corteza, con su luz abajo
        z = L.mancha(elipse(x, y, w, w * .62, -20 * np.cos(a)))
        L.pon(z, '#1c141c', .70, dentro=zr)
        L.tinta(elipse(x, y + 1.5, w, w * .62, -20 * np.cos(a), de=15, a=165), 2.4, '#d8c3b4', dentro=zr, opaco=.8)
    borde(L, zr, 5.6, '#1c141c')
    # la cara cortada: vetas de ágata que siguen la orilla
    zc = L.mancha(cara)
    d = cv2.distanceTransform((zc.m > .5).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE) / L.e
    d = cv2.GaussianBlur(d, (0, 0), 2) + 9 * (ruido(*zc.m.shape, 46 * L.e, 21) - 0) * paso(4, 30, d)
    bandas = [(0, '#4a3a42'), (9, '#6d5550'), (13, '#d9b98e'), (20, '#fff0d2'), (26, '#e7c08c'), (31, '#b98262'), (36, '#f2ddc8'), (44, '#ffffff'), (50, '#c8b4e4'), (56, '#8f74c8'), (61, '#e3d4f8'), (70, '#fbf5ff'), (77, '#a98adc'), (84, '#5b3a9c')]
    x, c = [b[0] for b in bandas], np.array([hexa(b[1]) for b in bandas])
    luz = 1 + .10 * np.clip(-((zc.xy[0] - cx) / rx * .6 + (zc.xy[1] - cy) / ry * .8), -1, 1)
    L.pon(zc, np.clip(np.dstack([np.interp(d, x, c[:, i]) for i in range(3)]) * luz[..., None], 0, 1).astype(np.float32))
    L.tinta(cara, 4.6, '#1c141c', cerrada=True, vivo=.2)
    L.tinta(cara + [2, 4], 3, '#c9a78c', cerrada=True, vivo=0, dentro=zc, opaco=.6)
    # el hueco y sus cristales, de lo más hondo a la orilla
    hueco = Zona(L, zc.x0, zc.y0, np.clip((d - 80) * L.e * .5, 0, 1).astype(np.float32))
    X, Y = hueco.xy
    e = np.hypot((X - cx) / rx, (Y - cy) / ry)
    L.pon(hueco, rampa(['#c99cf6', '#8a55d8', '#4b2496', '#260f56'], [0, .30, .62, 1])[(np.clip(e / .82, 0, 1) * 511).astype(int)])
    orilla = lambda g, k: np.array([cx + rx * k * np.cos(g), cy + ry * k * np.sin(g)])
    for k, n, largo, ancho, sube in ((.30, 11, .30, 58, .10), (.50, 19, .32, 54, .04), (.68, 26, .31, 50, -.02), (.88, 36, .29, 44, -.06)):
        giros = np.linspace(0, TAU, n, endpoint=False) + r.uniform(-.06, .06, n)
        for g in giros[np.argsort(np.sin(giros) + r.uniform(-.3, .3, n))]:
            q = largo * r.uniform(.74, 1.20)
            a, b = orilla(g, k), orilla(g + r.uniform(-.22, .22), k - q)
            _cuarzo(L, a, b, ancho * r.uniform(.74, 1.12), sube + .10 * np.sin(g) * .6 - .03, 2.4, int(r.integers(1e6)), hueco)
    L.brillo(elipse(cx, cy - 20, 120, 80), 46, '#f3d2ff', .40)
    # el racimo grande, que nace de la pared de abajo
    for a, b, w, s in (((470, 640), (404, 420), 66, .02), ((744, 636), (812, 396), 70, -.03), ((540, 668), (494, 318), 88, .06), ((676, 664), (716, 352), 84, .0), ((606, 690), (606, 232), 108, .10),
                       ((430, 628), (344, 520), 46, .0), ((790, 620), (868, 520), 48, -.05), ((560, 700), (540, 520), 62, .10), ((660, 698), (680, 540), 58, .04), ((500, 690), (452, 566), 50, .06), ((726, 684), (766, 572), 48, .0)):
        _cuarzo(L, a, b, w, s, 3.6, int(sum(a) + w), hueco)
    for i, g in enumerate(np.linspace(28, 152, 15)):                                    # cristalitos que tapan los pies del racimo
        a = orilla(np.radians(g), .86)
        _cuarzo(L, a, a + [r.uniform(-16, 16) - (a[0] - cx) * .10, -r.uniform(60, 96)], r.uniform(30, 44), .02, 2.6, i + 40, hueco)
    for q in L.orilla(hueco):                                                           # el filo del hueco, que tapa de dónde nacen
        L.tinta(q, 7, '#d9c4f4', cerrada=True, vivo=0)
        L.tinta(q, 2.6, '#3a1a6e', cerrada=True, vivo=0)
    # las garras que la sostienen por delante
    for s in (-1, 1):
        eje = curva([(cx + s * 34, 872), (cx + s * 124, 902), (cx + s * 230, 846), (cx + s * 292, 736), (cx + s * 300, 652)], n=14)
        filigrana(L, eje, [34, 32, 28, 24, 18], 'laton', 4.2, (5, 9, 7, .5))
        perla(L, *eje[-1], 19, 'cobre', 3.6, (3, 6, 5, .5))
        perla(L, *eje[len(eje) // 2], 11, 'cobre', 2.6)
    eje = curva([(cx, 880), (cx, 842), (cx + 2, 792), (cx, 744)], n=12)
    filigrana(L, eje, [40, 34, 28, 20], 'laton', 4.2, (5, 9, 7, .5))
    perla(L, *eje[-1], 20, 'cobre', 3.6, (3, 6, 5, .5))
    H = Torno(cx, curva([(70, 858), (82, 868), (82, 886), (68, 896)], n=8), .18)
    torneado(L, H, 'cobre', 4.2, (2, 6, 5, .5), aros=[H.en(877)])
    for x, y, q in ((494, 330, 24), (716, 362, 18), (612, 246, 30), (404, 430, 15), (846, 470, 15)):
        L.destello(x, y, q, '#ffffff')
    chispas(L, [(150, 300, 34), (1052, 268, 34), (1100, 560, 20), (100, 580, 20), (262, 128, 18), (930, 116, 18), (196, 838, 18), (1006, 850, 18), (420, 80, 5), (800, 84, 6), (120, 440, 5), (1086, 420, 5), (240, 960, 5), (960, 980, 5)])
    return L


# --- la concha de Coralina ---


def _rama_de_coral(L, x, y, alto, giro, semilla, mat='coral'):
    """Coral de ramas gorditas y puntas redondas."""
    r = np.random.default_rng(semilla)

    def rama(a, rumbo, largo, ancho, nivel):
        u = np.array([np.sin(np.radians(rumbo)), -np.cos(np.radians(rumbo))])
        n = np.array([-u[1], u[0]]) * r.uniform(-.10, .10) * largo
        b = a + u * largo
        if nivel:
            for s in (-1, 1):
                rama(a + u * largo * (.62 if s < 0 else .44) + n * .7, rumbo + s * r.uniform(28, 46), largo * r.uniform(.56, .70), ancho * .74, nivel - 1)
        z = L.cinta(curva([a - u * 4, a + u * largo * .5 + n, b], n=12), [ancho, ancho * .86, ancho * .82], mat, 3.4, (3, 5, 5, .4), sube=.03 * (2 - nivel))
        for t in np.linspace(.2, .92, 4):
            q = a + u * largo * t + np.array([-u[1], u[0]]) * r.uniform(-.2, .2) * ancho
            L.pon(L.mancha(elipse(*q, ancho * .09)), '#fff0e2', .8, dentro=z)

    rama(np.array([x, y], float), giro, alto * .52, alto * .125, 2)


def _estrella_de_mar(L, x, y, r, giro):
    """Estrella de mar regordeta, con su hilera de granitos en cada brazo."""
    p = []
    for i in range(10):
        a = np.radians(giro + i * 36)
        q = r if i % 2 == 0 else r * .46
        p.append((x + q * np.sin(a), y - q * np.cos(a) * .82))
    z = L.forma(curva(p, True, 12), 'moño', tinta=3.6, sombra=(3, 7, 6, .5))
    for i in range(5):
        a = np.radians(giro + i * 72)
        u = np.array([np.sin(a), -np.cos(a) * .82])
        for t in (.22, .40, .57, .72, .84):
            L.pon(L.mancha(elipse(*(np.array([x, y]) + u * r * t), r * .055 * (1.2 - .6 * t))), '#fff6d2', dentro=z)
            L.tinta(elipse(*(np.array([x, y]) + u * r * t), r * .055 * (1.2 - .6 * t)), 1.4, '#8a4a10', cerrada=True, dentro=z, opaco=.7)


def _valva(L, orilla, surcos, claro):
    """El nácar de adentro: rosa en la orilla, aguamarina y lila hacia el fondo, con los surcos apenas marcados."""
    z = L.mancha(orilla)
    X, Y = z.xy
    d = cv2.distanceTransform((z.m > .5).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE) / L.e
    a, b = np.min(orilla, 0), np.max(orilla, 0)
    u, v = (X - a[0]) / (b[0] - a[0]), (Y - a[1]) / (b[1] - a[1])
    t = np.clip(claro(u, v) + .05 * np.sin(u * 9 + v * 6), 0, 1)
    color = rampa(['#c985ad', '#e9aecb', '#fbd6df', '#fff1ea', '#dff6f2', '#bfe6ee', '#cdc6f2'], [0, .18, .36, .54, .70, .85, 1])[(t * 511).astype(int)]
    L.pon(z, color)
    L.pon(Zona(L, z.x0, z.y0, (z.m * .45 * np.exp(-d / 16)).astype(np.float32)), '#a8557f')
    for q in surcos:
        L.tinta(q + [2.5, 3], 6, '#ffffff', dentro=z, opaco=.55, punta=(.5, .1))
        L.tinta(q, 3.2, '#b0709c', dentro=z, opaco=.55, punta=(.5, .05))
    return z


def coralina(px=1024):
    """Concha abierta con una perla rosa en su cojín, entre corales y una estrella de mar."""
    L = Lamina(LADO, LADO, px, semilla=43)
    resplandor(L)
    cx, by = 600, 742                                                                   # la bisagra
    for x, y, h, g, k in ((258, 800, 330, -24, 3), (946, 800, 350, 22, 8), (330, 850, 230, -44, 5), (880, 850, 220, 46, 6)):
        _rama_de_coral(L, x, y, h, g, k)
    # la tapa: el labio de afuera y el nácar de adentro
    fuera, _ = abanico(cx, by + 26, 640, 0, 57, 9, .05)
    z = L.forma(fuera, 'concha', tinta=6, sombra=(4, 10, 12, .45), filo=(8, .16, .16))
    for i in range(10):
        g = np.radians(-57 + i * 114 / 9)
        q = np.array([cx + 640 * np.sin(g) * np.array([.93, 1.0]) * (1 - .10 * (i / 4.5 - 1)**2), by + 26 - 640 * np.cos(g) * np.array([.93, 1.0]) * (1 - .10 * (i / 4.5 - 1)**2)]).T
        L.tinta(q, 4, '#6b2c48', dentro=z, opaco=.75, punta=(.1, .1))
    dentro, surcos = abanico(cx, by + 6, 578, 0, 55, 9, .045)
    zt = _valva(L, dentro, surcos, lambda u, v: .16 + .86 * v + .10 * (u - .5))
    L.tinta(dentro, 4.4, '#6b2c48', cerrada=True, vivo=-.3)
    for g, a, b, w in ((-34, .60, .90, 26), (-27, .72, .90, 12)):
        q = np.array([(cx + 578 * t * np.sin(np.radians(g)), by - 578 * t * np.cos(np.radians(g))) for t in np.linspace(a, b, 12)])
        L.tinta(q, w, '#ffffff', dentro=zt, opaco=.75, punta=(.4, .4))
    # la arena donde se posa
    r = np.random.default_rng(9)
    g = np.linspace(0, TAU, 14, endpoint=False)
    playa = curva(np.stack([cx + 446 * np.cos(g) * r.uniform(.97, 1.03, 14), 1044 + 56 * np.sin(g) * r.uniform(.92, 1.06, 14)], 1), True, 12)
    z = L.forma(playa, 'arena', vol=(-.1, -.45, 1), tinta=4.6, sombra=(2, 8, 10, .3), filo=(8, .12, .22))
    for _ in range(90):
        a, q = r.uniform(0, TAU), r.uniform(.2, 1)**.5
        L.pon(L.mancha(elipse(cx + 430 * q * np.cos(a), 1046 + 50 * q * np.sin(a), r.uniform(1.6, 3.4))), ('#a9713c', '#fffdf4')[int(r.integers(2))], .7, dentro=z)
    # la valva de abajo por fuera: sus costillas nacen de cada onda del labio y se juntan al pie
    n = 11

    def punto(a, w):
        '''De la vuelta (0 a pi) y lo que se baja (0 a 1) al dibujo.'''
        return np.stack([cx - (432 - 214 * w**1.7) * np.cos(a), by + 34 + 150 * np.sin(a) + (236 - 112 * np.sin(a)) * w], -1)

    k = np.linspace(0, n, 260)
    onda = np.abs(np.sin(np.pi * k))**.7
    labio = punto(np.pi * k / n, 0) + np.stack([-10 * onda * np.cos(np.pi * k / n), 15 * onda * np.sin(np.pi * k / n)**.4], 1)
    cuerpo = np.concatenate([labio, punto(np.pi, np.linspace(0, 1, 40))[1:], punto(np.linspace(np.pi, 0, 80), 1.0)[1:], punto(0, np.linspace(1, 0, 40))[1:-1]])
    zb = L.mancha(cuerpo)
    L.sombra(zb, 4, 12, 14, .5)
    X, Y = zb.xy
    w = np.full_like(X, .4)
    for _ in range(12):
        a = np.arccos(np.clip(-(X - cx) / (432 - 214 * w**1.7), -1, 1))
        w = np.clip(.5 * w + .5 * (Y - by - 34 - 150 * np.sin(a)) / (236 - 112 * np.sin(a)), 0, 1)
    f = -.80 * np.cos(np.pi * (a / np.pi * n % 1))
    N = L.infla(zb, .9) + np.dstack([f, np.zeros_like(f), np.zeros_like(f)])
    N = (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32)
    L.pinta(zb, N, 'concha', filo=(7, .12, .16))
    for h in (.34, .66):                                                                # anillos de crecimiento
        q = punto(np.pi * k / n, h) + np.stack([0 * k, 9 * onda], 1)
        L.tinta(q + [0, 5], 4, '#fff3ec', dentro=zb, opaco=.6, punta=(.1, .1))
        L.tinta(q, 2.6, '#8a3f60', dentro=zb, opaco=.55, punta=(.1, .1))
    for i in range(1, n):
        L.tinta(punto(np.pi * i / n, np.linspace(0, 1, 30)), 4, '#6b2c48', dentro=zb, opaco=.85, punta=(.05, .2))
    borde(L, zb, 5.6, '#6b2c48')
    # su orilla y el cojín de nácar
    arriba = np.stack([cx + 432 * np.cos(np.linspace(0, np.pi, 100)), by + 34 - 74 * np.sin(np.linspace(0, np.pi, 100))], 1)
    boca_ = np.concatenate([labio, arriba])
    L.forma(boca_, 'concha', vol=(-.1, -.5, 1), tinta=5, sombra=None, filo=(6, .2, .1), sube=.10)
    m = lambda e: np.array([cx, by + 58]) + (boca_ - [cx, by + 58]) * e
    _valva(L, m([.93, .84]), [], lambda u, v: .95 - .75 * v + .1 * (u - .5))
    L.tinta(m([.93, .84]), 3.6, '#6b2c48', cerrada=True, vivo=-.3)
    # el manto: dos holanes que abrazan la perla
    def holan(r, ry, y, ondas, alto, mat, sube, de, a):
        g = np.linspace(np.radians(de), np.radians(a), 260)
        o = np.abs(np.sin(g * ondas / 2 + .4))**.8
        fuera_ = np.stack([cx + (r + alto * .5 * o) * np.cos(g), y + (ry + alto * .5 * o) * np.sin(g)], 1)
        z = L.forma(fuera_, mat, tinta=3.8, sombra=(2, 6, 6, .4), sube=sube, filo=(5, .16, .12))
        for i in range(ondas * 2):
            c = (i * np.pi - .8) / ondas + 0
            if np.radians(de) <= c <= np.radians(a):
                e = np.array([np.cos(c), np.sin(c)])
                L.tinta(np.array([[cx, y], ]) + e * np.array([r, ry]) * np.linspace(.62, .97, 10)[:, None], 2.8, '#5e2450', dentro=z, opaco=.65, punta=(.7, .05))
        return z

    holan(330, 92, by + 40, 13, 34, 'manto', -.06, 0, 360)
    holan(246, 70, by + 28, 11, 28, 'manto', .06, 0, 360)
    L.pon(L.mancha(elipse(cx, by + 24, 150, 44)), '#9a4a82', .55)
    perla_viva(L, cx, by - 84, 138, 5.2, (4, 14, 12, .5), mat='perla-rosa')
    L.brillo(elipse(cx - 6, by - 30, 80, 40), 26, '#ffe9a8', .16)
    holan(196, 40, by + 62, 9, 24, 'manto', .12, 8, 172)
    for g, q in ((-150, 15), (-128, 11), (118, 13), (142, 16), (-20, 0)):
        if q:
            c = np.array([cx + 372 * np.sin(np.radians(g)), by + 44 - 96 * np.cos(np.radians(g))])
            perla_viva(L, *c, q, 2.6, (2, 4, 3, .4))
    # lo que dejó la marea
    _estrella_de_mar(L, 316, 1014, 88, -14)
    for x, y, r, k, mat in ((880, 1062, 58, -8, 'coral'), (966, 1068, 40, 16, 'nacar')):
        o, su = abanico(x, y, r * 1.5, k, 58, 6)
        z = L.forma(o, mat, tinta=3.4, sombra=(3, 6, 5, .45))
        for q in su:
            L.tinta(q, 2.2, '#5c1c2a' if mat == 'coral' else '#4a3f5c', dentro=z, opaco=.7, punta=(.5, .05))
    for x, y, r in ((196, 560, 17), (230, 520, 10), (172, 520, 8), (1012, 540, 18), (986, 500, 10)):
        z = L.mancha(elipse(x, y, r))
        L.pon(z, '#bff0f2', .45)
        L.tinta(elipse(x, y, r), 2.8, '#3f8fa8', cerrada=True, vivo=.3)
        L.tinta(elipse(x, y, r * .68, de=190, a=262), 3, '#ffffff', punta=(.3, .3))
    chispas(L, [(150, 270, 30), (1056, 226, 32), (1112, 560, 20), (92, 560, 20), (300, 124, 16), (930, 116, 18), (420, 82, 5), (800, 84, 6), (96, 440, 5), (1112, 440, 5)])
    for x, y, q in ((742, 268, 26), (432, 380, 20), (846, 420, 16)):
        L.destello(x, y, q, '#ffffff')
    return L
