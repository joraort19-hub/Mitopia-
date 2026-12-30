"""Cuatro libros abiertos de donde sale lo que cuentan: las raíces, el faro, el riachuelo y las estrellas."""
import cv2
import numpy as np

import materiales  # noqa: F401
from lamina import Lamina, caja, curva, densa, elipse, gira, materia, normales
from naturaleza import Hoja, corteza, de_tabla, hoja, pasto
from orfebre import estrella, perla
from plumas import follaje

VERDES = ('#2f6b2a', '#3f8230', '#5a9c3c', '#7ab84a', '#9dd060', '#c4e684')


class Libro:
    """Libro abierto de JROV: ladeado, de lomo grueso, con esquinas de latón. Sus hojas se arquean y todo se dibuja sobre ellas."""

    def __init__(self, L, cx, cy, ancho=530, giro=-9, tapa='cuero', papel='papel-crema', canto='#c9a878', separador='pluma-rosa'):
        self.L, self.c = L, np.array([cx, cy], float)
        g = np.radians(giro)
        self.x = np.array([np.cos(g), np.sin(g)]) * ancho
        self.y = np.array([.13, .78]) * ancho
        self.papel, self.tapa, self.canto = papel, tapa, canto
        self._tapas()
        self._hojas()
        self._separador(separador)

    def __call__(self, u, v, sube=0.0):
        """`u` va de −1 (orilla izquierda) a 1 (derecha), con el lomo en 0; `v`, de 0 arriba a 1 abajo."""
        u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float))
        a = np.abs(u)
        alza = 74 * np.sin(np.pi * np.clip(.06 + .82 * a, 0, 1))**.9 - 20 + sube
        return self.c + u[..., None] * self.x + (v[..., None] - .5) * self.y - np.stack([np.zeros_like(alza), alza], -1)

    def cuadro(self, u0, u1, v0, v1, n=26, sube=0.0):
        """Contorno de un pedazo de hoja."""
        u, v = np.linspace(u0, u1, n), np.linspace(v0, v1, 8)
        return np.concatenate([self(u, v0, sube), self(u1, v, sube)[1:], self(u[::-1], v1, sube)[1:], self(u0, v[::-1], sube)[1:-1]])

    def _tapas(self):
        L, hueso = self.L, np.array([0, 66.0])
        for s in (-1, 1):
            esq = [self.c + s * 1.07 * self.x + (v - .5) * self.y + hueso for v in (-.05, 1.05)]
            lomo = [self.c + (v - .5) * self.y + hueso + [0, 14] for v in (-.05, 1.05)]
            q = np.array([lomo[0], esq[0], esq[1], lomo[1]])
            abajo = np.concatenate([q[2:], q[2:][::-1] + [0, 22]])
            L.forma(np.array([q[0], q[1], q[2] + [0, 22], q[3] + [0, 22]]), self.tapa, vol='placa', tinta=7, sombra=(6, 26, 24, .32), sube=-.12)
            L.forma(q, self.tapa, vol=(0, -.3, .95), tinta=6, sombra=None, filo=(6, .2, .14))
            L.tinta(abajo[:2] + [0, 10], 4, de_tabla(self.tapa, .85), vivo=0, opaco=.6, punta=(.1, .1))
            for i, (p, v) in enumerate(zip(esq, (1, -1))):                                          # esquineros de latón
                a, b = -s * self.x / np.linalg.norm(self.x), v * self.y / np.linalg.norm(self.y)
                t = curva(np.array([p - a * 5 - b * 5, p + a * 92 - b * 4, p + a * 62 + b * 24, p + a * 34 + b * 32, p + a * 25 + b * 60, p - a * 4 + b * 90]), True, 7, picos=(0, 1, 5))
                L.forma(t + [0, 20 if i else 0], 'laton-vivo', tinta=5, sombra=(1, 5, 4, .34), filo=(5, .22, .16))
        lomo = np.array([self.c + d * self.x * .055 + (v - .5) * self.y + hueso + [0, 16] for d, v in ((-1, 1.05), (1, 1.05))])
        L.forma(np.concatenate([lomo, curva([lomo[1] + [0, 26], lomo.mean(0) + [0, 40], lomo[0] + [0, 26]], n=8)]), self.tapa, tinta=5.4, sombra=None, filo=(5, .2, .14))

    def _hojas(self):
        """El bloque de hojas: la de abajo va acostada en la tapa y cada una se arquea más, hasta la hoja abierta."""
        L = self.L
        for s in (-1, 1):
            u = np.linspace(0, s, 30)
            acostada = lambda v: self.c + u[:, None] * self.x + (v - .5) * self.y + [s * 26, 58]
            for t in np.linspace(1, 0, 13):
                q = np.concatenate([self(u, 0) * (1 - t) + acostada(0) * t, (self(u, 1) * (1 - t) + acostada(1) * t)[::-1]])
                L.forma(q, self.papel, vol='placa', bisel=4, tinta=2.6 if t else 5, color_tinta=self.canto if t else None, sombra=(1, 8, 6, .30) if t == 1 else None, filo=None, sube=-.10 - .12 * t if t else 0)
            orilla = np.concatenate([self(u, 1), acostada(1)[::-1]])
            L.tinta(orilla, 4.6, materia(self.papel).tinta, cerrada=True, vivo=.3)
            z = L.mancha(self.cuadro(0, s, 0, 1))
            lejos = np.abs((z.xy[0] - self.c[0]) - (z.xy[1] - self.c[1]) * self.y[0] / self.y[1]) / 530
            z.m = z.m * np.clip(1 - lejos / .19, 0, 1)**1.6                                       # la sombra del lomo
            L.pon(z, '#7a4a3a', .55)
            if s < 0:
                self.izquierda = L.mancha(self.cuadro(-1, 0, 0, 1))
            else:
                self.derecha = L.mancha(self.cuadro(0, 1, 0, 1))

    def tine(self, colores, dentro=.0):
        """Pinta las dos hojas de otro color, de arriba abajo, sin tapar la sombra del lomo."""
        L = self.L
        for z, s in ((self.izquierda, -1), (self.derecha, 1)):
            q = L.mancha(self.cuadro(s * .005, s * (1 - dentro), dentro, 1 - dentro))
            X, Y = q.xy
            v = np.clip((Y - (self.c[1] - self.y[1] * .5) + s * (X - self.c[0]) * .1 + 60) / (self.y[1] + 60), 0, 1)
            tabla = np.array([[int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)] for c in colores])
            L.pon(q, np.stack([np.interp(v, np.linspace(0, 1, len(colores)), tabla[:, k]) for k in range(3)], -1).astype(np.float32), .94)
            lejos = np.abs((X - self.c[0]) - (Y - self.c[1]) * self.y[0] / self.y[1]) / 530
            q.m = q.m * np.clip(1 - lejos / .20, 0, 1)**1.5
            L.pon(q, '#1a1040', .5)
            L.tinta(self.cuadro(0, s, 0, 1), 5, materia(self.papel).tinta, cerrada=True, vivo=.4)

    def orla(self, color='#b98a3a', grueso=4.4, d=.055):
        """Marco de tinta con rizos en las esquinas de cada hoja."""
        for s in (-1, 1):
            z = self.izquierda if s < 0 else self.derecha
            a, b = s * .14, s * (1 - d)
            for (u0, v0), (u1, v1) in (((a, d * 1.3), (b - s * .09, d * 1.3)), ((b, d * 1.3 + .10), (b, 1 - d * 1.3 - .10)), ((b - s * .09, 1 - d * 1.3), (a, 1 - d * 1.3))):
                self.L.tinta(self(np.linspace(u0, u1, 24), np.linspace(v0, v1, 24)), grueso, color, dentro=z, vivo=0, opaco=.85, punta=(.05, .05))
            for v, w in ((d * 1.3, 1), (1 - d * 1.3, -1)):
                t = np.linspace(0, 1, 40)
                r, g = .055 * (1 - .72 * t), 4.2 * np.pi * t
                self.L.tinta(self(b - s * (.055 + r * np.cos(g)), v + w * (.07 + r * 1.3 * np.sin(g))), grueso * .9, color, dentro=z, vivo=0, opaco=.85, punta=(.05, .3))

    def renglones(self, s, u0, u1, vs, color='#7a5a4a', grueso=4.6, semilla=1):
        """Renglones escritos a mano, sin palabras."""
        r = np.random.default_rng(semilla)
        for v in vs:
            u = u0
            fin = u1 - r.uniform(0, .22) * (u1 - u0)
            while u < fin - .03:
                w = min(r.uniform(.07, .17), fin - u)
                t = np.linspace(u, u + w, 26)
                self.L.tinta(self(s * t if s > 0 else -(u0 + u1 - t), v + .010 * np.sin(t * 190 + v * 40)), grueso, color, dentro=self.izquierda if s < 0 else self.derecha, vivo=0, opaco=.8, punta=(.1, .1))
                u += w + .032

    def _separador(self, mat):
        a = self(.03, 1)
        q = curva([a + [0, -6], a + [6, 70], a + [36, 118], a + [18, 168]], n=14)
        self.L.cinta(q, [30, 32, 32, 28], mat, 4.8, (3, 9, 8, .34), filo=(5, .2, .14), redondas=False)
        self.cola = q[-1]


def _chispas(L, lista, color='#ffe27a'):
    for x, y, s in lista:
        L.destello(x, y, s, color)


def raices(px=1024):
    """Las raíces que sostienen: del lomo del libro crece un árbol y sus raíces se agarran de las dos hojas."""
    L = Lamina(1360, 1320, px, semilla=521, origen=(-20, -20))
    B = Libro(L, 660, 790, tapa='tela-verde', separador='pluma-rosa')
    B.orla('#7aa04a')
    B.renglones(-1, .58, .90, (.22, .30, .38, .46), semilla=2)
    B.renglones(1, .56, .90, (.20, .28, .36), semilla=5)
    for u, v, g in ((-.80, .74, -30), (.80, .66, 24)):                                            # hojita y semilla dibujadas en la página
        p = B(u, v)
        hoja(L, Hoja(p - gira(np.array([[0, -44]]), g)[0], p + gira(np.array([[0, -48]]), g)[0], 50, nervios=4), 'brote', tinta=3.4, sombra=None)
    # raíces de atrás, tronco y raíces de enfrente: estas se funden con él, siguen la hoja y dos se salen por la orilla
    base = B(0, .52) + [0, 8]

    def raiz(puntos, ancho, nace=0.0):
        q = curva(np.array([p if len(p) == 2 and abs(p[0]) > 2 else B(*p) for p in puntos]), n=16)
        corteza(L, q, list(ancho), 'madera-clara', 5, (3, 11, 9, .36), vetas=2, semilla=int(q[-1][0]) % 90 + 3, nace=nace)

    pie = lambda x, y: tuple(base + [x, y])
    for s in (-1, 1):
        raiz((pie(s * 10, -46), (s * .12, .43), (s * .20, .36), (s * .33, .37)), (46, 32, 20, 6))
        raiz((pie(s * 10, -20), (s * .17, .49), (s * .34, .56), (s * .52, .53), (s * .73, .58)), (58, 42, 27, 18, 7))
        raiz(((s * .34, .56), (s * .45, .65), (s * .58, .69)), (21, 14, 5))
    for a, b, w in (((-4, -200), (-150, -330), 40), ((4, -190), (160, -320), 42), ((0, -250), (-40, -400), 34), ((0, -250), (66, -400), 32)):
        corteza(L, curva([base + a, base + [(a[0] + b[0]) / 2 + (8 if b[0] < 0 else -8), (a[1] + b[1]) / 2 + 14], base + b], n=14), [w, w * .7, w * .4], 'madera-clara', 5, (2, 8, 7, .32), vetas=2)
    corteza(L, curva([base + [0, -6], base + [-8, -90], base + [6, -190], base + [-4, -270]], n=18), [140, 94, 76, 56], 'madera-clara', 6, (5, 16, 13, .36), vetas=5, nudos=1)
    raiz((pie(-34, -58), pie(-62, 14), (-.30, .74), (-.42, .88), (-.61, .93)), (56, 48, 30, 19, 7), .34)
    raiz((pie(34, -58), pie(64, 14), (.28, .73), (.40, .86), (.62, .88)), (56, 48, 30, 19, 7), .34)
    p = B(0, 1.0)
    raiz((pie(0, -64), pie(-6, 20), (.02, .82), tuple(p + [2, 0]), tuple(p + [-16, 56]), tuple(p + [-34, 104]), tuple(p + [-26, 160])), (58, 50, 34, 25, 20, 14, 5), .30)
    t = base + [0, -420]
    for g in ((t[0] - 170, t[1] + 60, 130, 84), (t[0] + 176, t[1] + 56, 132, 86), (t[0], t[1] - 30, 130, 84), (t[0] - 8, t[1] + 50, 160, 90)):
        L.brillo(elipse(*g), 16, '#23431c', .5)
    follaje(L, [(t[0] - 172, t[1] + 50, 132, 90), (t[0] + 178, t[1] + 46, 136, 92), (t[0] - 84, t[1] - 50, 140, 104), (t[0] + 92, t[1] - 56, 142, 106), (t[0] + 4, t[1] + 34, 160, 90), (t[0], t[1] - 74, 104, 92)], VERDES, 720, 46, 23, 5, 3)
    for x, y in ((-206, 40), (-96, -76), (40, -118), (150, -26), (226, 60), (4, 24), (-60, 66)):
        L.forma(elipse(t[0] + x, t[1] + y, 19, 21), 'corazon', tinta=4, sombra=(1, 6, 5, .34), filo=(4, .2, .14))
        L.pon(L.mancha(elipse(t[0] + x - 6, t[1] + y - 8, 6, 4.4, -30)), '#ffffff', .9)
    hoja(L, Hoja(B.cola + [0, -6], B.cola + [-10, 78], 52, nervios=4), 'brote', tinta=4.2)
    _chispas(L, ((240, 300, 24), (1120, 330, 26), (1200, 520, 16), (130, 470, 18), (930, 130, 18)))
    return L.encuadra(crece=(.8, 1.18))


def _ola_de_papel(L, B, v, u0, u1, alto, mat, n, fase, sube=0):
    """Tira de papel recortada en olas, parada sobre las hojas."""
    u = np.linspace(u0, u1, 160)
    p = B(u, v, sube)
    cresta = (1 - np.abs(np.sin((u - u0) / (u1 - u0) * np.pi * n + fase)))**1.15
    arriba = p - np.stack([np.zeros_like(u), 16 + alto * cresta], 1)
    L.forma(np.concatenate([arriba, p[::-1] + [0, 6]]), mat, vol='placa', bisel=9, tinta=5, sombra=(3, 13, 11, .34), filo=(6, .2, .14))


def faro(px=1024):
    """El faro que no dormía: un faro de papel que se levanta al abrir el libro, con su luz encendida sobre las olas."""
    L = Lamina(1360, 1300, px, semilla=522, origen=(-20, -20))
    B = Libro(L, 660, 860, tapa='tela-marina', separador='corazon')
    B.tine(('#24407e', '#3a66ac', '#6fa4d8'), .0)
    for s in (-1, 1):
        B.L.tinta(B.cuadro(s * .06, s * .955, .06, .94), 4, '#ffd766', cerrada=True, vivo=0, opaco=.85)
    r = np.random.default_rng(4)
    for i in range(26):
        u, v = r.uniform(.14, .9) * (1 if i % 2 else -1), r.uniform(.12, .44)
        L.pon(L.mancha(elipse(*B(u, v), *[r.uniform(2.6, 5)] * 2)), '#fff6c8', .9)
    # luna de papel en la hoja derecha
    p = B(.74, .24)
    estrella(L, *B(-.76, .22), 32, 'sol', 4, sombra=(2, 6, 5, .34))
    estrella(L, *B(.44, .20), 20, 'sol', 3.4, sombra=(1, 5, 4, .34))
    q = np.concatenate([elipse(*p, 50, 50, de=50, a=310, n=60), curva([p + [32, -38], p + [-14, 0], p + [32, 38]], n=16)[1:-1]])
    L.forma(q, 'sol', tinta=4.6, sombra=(2, 7, 6, .34), filo=(5, .2, .14))
    # haz de luz, detrás del faro
    b = B(0, .60)
    foco = b + [0, -540]
    for lado, giro, abre in ((-1, 14, 13), (1, -7, 13)): # se desvanece hacia la punta y hacia sus dos orillas
        g = np.radians(giro + np.array([-abre, abre]))
        z = L.mancha(foco + np.concatenate([[[lado * 20, -22]], np.stack([lado * 660 * np.cos(g), 660 * np.sin(g)], 1), [[lado * 20, 22]]]))
        x, y = lado * (z.xy[0] - foco[0]), z.xy[1] - foco[1]
        lejos, desvio = np.hypot(x, y) / 660, np.abs(np.degrees(np.arctan2(y, np.maximum(x, 1))) - giro) / abre
        z.m = z.m * np.clip(1 - lejos, 0, 1)**1.15 * (1 - .72 * np.clip(desvio, 0, 1)**1.6)
        L.pon(z, '#fff0a0', .95)
    _ola_de_papel(L, B, .46, -.62, .62, 62, 'tela-marina', 7, .4)
    # roca y faro
    roca = curva([b + [-196, 26], b + [-168, -40], b + [-96, -74], b + [-40, -96], b + [60, -92], b + [120, -62], b + [176, -34], b + [198, 26], b + [90, 58], b + [-90, 58]], True, 9)
    L.forma(roca, 'roca-noche', tinta=6, sombra=(4, 14, 12, .36), filo=(9, .2, .16))
    for a in ([(-120, -30), (-90, 0), (-110, 34)], [(70, -50), (100, -16), (84, 30)], [(-20, -60), (-34, -20)]):
        L.tinta(b + curva(np.array(a, float)), 4, '#1e1528', vivo=0, opaco=.7, punta=(.2, .4))
    w = lambda y: np.interp(y, (-470, -70), (58, 96))
    torre = np.concatenate([curva([b + [-w(-70), -70], b + [-w(-270) - 2, -270], b + [-w(-470), -470]], n=14), curva([b + [w(-470), -470], b + [w(-270) + 2, -270], b + [w(-70), -70], b + [0, -50]], n=14)])
    z = L.forma(torre, 'felpa-blanca', tinta=6.4, sombra=(6, 18, 15, .36), filo=(10, .18, .16))
    for y0, y1 in ((-430, -360), (-290, -216), (-146, -70)):
        q = np.concatenate([curva([b + [-110, y0], b + [0, y0 + 22], b + [110, y0]]), curva([b + [110, y1], b + [0, y1 + 24], b + [-110, y1]])])
        m = L.mancha(q)
        x = (m.xy[0] - b[0]) / 100
        N = np.dstack([x, np.full_like(x, -.1), np.sqrt(np.clip(1.05 - x * x, .02, 1))]).astype(np.float32)
        L.pinta(m, N / np.linalg.norm(N, axis=2, keepdims=True), 'corazon', -.10, dentro=z)
        for q in (curva([b + [-110, y0], b + [0, y0 + 22], b + [110, y0]]), curva([b + [-110, y1], b + [0, y1 + 24], b + [110, y1]])):
            L.tinta(q, 4, '#5a0820', dentro=z, vivo=0, punta=None)
    L.tinta(torre, 6.4, '#4a3050', cerrada=True, vivo=.45)
    for y in (-320, -182):                                                                       # ventanas prendidas
        L.forma(b + [0, y] + curva(np.array([(-15, 26), (-15, -8), (0, -24), (15, -8), (15, 26)]), True, 6, picos=(0, 4)), 'sol', vol=(0, 0, 1), tinta=4.4, sombra=None)
    puerta = b + curva(np.array([(-28, -46), (-28, -96), (0, -124), (28, -96), (28, -46)]), True, 7, picos=(0, 4))
    L.forma(puerta, 'madera-clara', tinta=5, sombra=None, filo=(5, .2, .14))
    perla(L, *(b + [16, -76]), 5, 'laton-vivo', 2.6, None)
    # balcón, linterna y techo
    L.forma(b + curva(np.array([(-84, -478), (0, -462), (84, -478), (76, -452), (0, -436), (-76, -452)]), True, 8), 'tela-marina', tinta=5.6, sombra=(1, 8, 7, .34), filo=(5, .2, .14))
    L.brillo(elipse(*foco, 130, 120), 42, '#ffe680', .85)
    L.forma(b + np.array([(-46, -480), (-46, -588), (46, -588), (46, -480), (0, -470)]), 'sol', vol=(-.1, -.2, .97), tinta=5, sombra=None, sube=.18)
    L.brillo(elipse(*(foco + [0, 6]), 26, 32), 12, '#ffffff', .95)
    for x in (-46, -16, 16, 46):
        L.tinta(np.array([b + [x, -480], b + [x, -588]]), 5.4, '#122a5c', vivo=0, punta=None)
    for x in np.linspace(-80, 80, 7):                                                             # barandal
        L.tinta(np.array([b + [x, -474 + 14 * (1 - (x / 84)**2)], b + [x, -512 + 14 * (1 - (x / 84)**2)]]), 5, '#122a5c', vivo=0, punta=None)
    L.tinta(b + curva(np.array([(-82, -512), (0, -498), (82, -512)])), 6, '#122a5c', vivo=0, punta=None)
    L.forma(b + curva(np.array([(-66, -582), (-40, -630), (0, -672), (40, -630), (66, -582), (0, -570)]), True, 8, picos=(0, 4)), 'corazon', tinta=5.8, sombra=(1, 7, 6, .34), filo=(7, .2, .16))
    perla(L, *(b + [0, -684]), 15, 'laton-vivo', 4)
    # olas de adelante, una más clara que otra, y un barquito de papel
    _ola_de_papel(L, B, .72, -.78, .72, 56, 'mar-azul', 8, 1.2)
    p = B(-.50, .80, 34)
    L.forma(np.array([p + [-62, -14], p + [0, -4], p + [62, -14], p + [38, 34], p + [-38, 34]]), 'felpa-blanca', vol='placa', bisel=9, tinta=4.8, sombra=(2, 9, 8, .34))
    L.forma(np.array([p + [-30, -10], p + [0, -72], p + [30, -10], p + [0, -4]]), 'papel-crema', vol='placa', bisel=8, tinta=4.8, sombra=(1, 6, 5, .3))
    L.tinta(np.array([p + [0, -70], p + [0, -6]]), 3, '#7a5c3a', vivo=0, opaco=.7)
    _ola_de_papel(L, B, .93, -.88, .90, 54, 'mar-celeste', 10, .3)
    perla(L, *(B.cola + [0, 14]), 21, 'laton-vivo', 4.6)
    _chispas(L, ((150, 470, 22), (1200, 380, 26), (1130, 250, 16), (300, 250, 18)), '#fff0a0')
    return L.encuadra(crece=(.8, 1.18))


def _montanas(L, p, k=1.0):
    f = lambda q: np.asarray(q, float) * k + p
    for q, m in (([(-150, 40), (-74, -86), (0, 40)], 'piedra-lila'), ([(10, 40), (96, -104), (176, 40)], 'piedra-lila'), ([(-86, 48), (14, -150), (112, 48)], 'peña')):
        q = np.array(q, float)
        L.forma(f(curva([q[0], q[1], q[2], (q[0] + q[2]) / 2 + [0, 12]], True, 8, picos=(0, 1, 2))), m, vol='placa', bisel=26, tinta=5, sombra=(3, 12, 10, .34), filo=(7, .22, .16))
        a, c, b = q
        nieve = np.array([c, c + (b - c) * .34, c + (b - c) * .24 + (-14, -4), c + (b - c) * .36 + (-34, 0), c + (a - c) * .25 + (20, 0), c + (a - c) * .36])
        L.forma(f(nieve), 'nieve-blanda', tinta=4, sombra=None, filo=(4, .16, .1))


def _pinito(L, p, k=1.0, mat='trebol'):
    f = lambda q: np.asarray(q, float) * k + p
    L.forma(f(caja(-7, -12, 14, 26, 3)), 'cuero', tinta=3.6, sombra=None)
    for y, w in ((0, 38), (-26, 31), (-50, 23)):
        L.forma(f(curva([(0, y - 46), (w * .5, y - 18), (w, y), (0, y + 9), (-w, y), (-w * .5, y - 18)], True, 6, picos=(0, 2, 4))), mat, tinta=3.8, sombra=(1, 5, 4, .3), filo=(4, .2, .14))


def rio(px=1024):
    """Adónde va el riachuelo: nace en las montañas de una hoja, cruza la otra y se cae del libro."""
    L = Lamina(1470, 1240, px, semilla=523, origen=(-20, -20))
    B = Libro(L, 650, 640, tapa='mar-verde', separador='sol')
    for z in (B.izquierda, B.derecha):
        L.pon(z, '#cfe8a0', .55)
    B.orla('#5a9048')
    for s in (-1, 1):
        q = L.mancha(B.cuadro(0, s, 0, 1))
        q.m = q.m * np.clip(1 - np.abs((q.xy[0] - B.c[0]) - (q.xy[1] - B.c[1]) * B.y[0] / B.y[1]) / 100, 0, 1)**1.6
        L.pon(q, '#4a6a3a', .45)
    # el cauce: baja de la montaña, serpentea y se abre hasta la orilla derecha
    eje = np.array([(-.60, .28), (-.52, .42), (-.68, .56), (-.44, .70), (-.16, .60), (.12, .52), (.30, .66), (.56, .74), (.80, .66), (.99, .74)])
    e = curva(np.array([B(u, v) for u, v in eje]), n=22)
    w = np.interp(np.linspace(0, 1, len(e)), (0, .2, .6, 1), (18, 34, 62, 104))
    n = normales(e)
    orilla = lambda d: np.concatenate([e + n * (w / 2 + d)[:, None], (e - n * (w / 2 + d)[:, None])[::-1]])
    L.forma(orilla(13), 'arena-blanca', tinta=4.6, sombra=None, filo=(4, .16, .1))
    # la caída: lámina de agua que dobla la orilla del libro y termina en espuma
    a, b = e[-1] + n[-1] * w[-1] / 2, e[-1] - n[-1] * w[-1] / 2
    if a[1] > b[1]:
        a, b = b, a
    cae = np.concatenate([curva([a, a + [46, 8], a + [78, 60], a + [86, 190], a + [84, 330]], n=14), curva([b + [-10, 300], b + [-4, 150], b + [4, 60], b + [2, 16], b], n=14)])
    zc = L.forma(cae, 'mar-celeste', tinta=5.6, sombra=(4, 14, 12, .32), filo=(8, .2, .14))
    z = L.forma(orilla(0), 'mar-celeste', tinta=0, sombra=None, filo=(6, .18, .12))
    for s in (1, -1):
        L.tinta(e + s * n * (w / 2)[:, None], 5, '#123e66', vivo=0, punta=(.05, .02))
    for d, i, j in ((-.2, .05, .22), (.18, .24, .42), (-.22, .40, .60), (.24, .56, .74), (-.12, .72, .90), (.20, .84, .99)):
        i, j = int(i * len(e)), int(j * len(e))
        L.tinta(e[i:j] + n[i:j] * (w[i:j] * d)[:, None], 6.4, '#ffffff', dentro=z, vivo=0, opaco=.85, punta=(.4, .4))
    for t in (.16, .36, .58, .80):
        p, q = a * (1 - t) + b * t, a + [84, 330]
        L.tinta(curva([p + [6, 6], p + [56 * (1 - t) + 4, 60], [q[0] - 92 * t - 8, p[1] + 170], [q[0] - 96 * t - 10, q[1] - 40]]), 7, '#ffffff' if t in (.16, .58) else '#3a8ccc', dentro=zc, vivo=0, opaco=.8, punta=(.25, .3))
    fin = np.array([(a[0] + 84 + b[0] - 10) / 2, a[1] + 340])
    for dx, dy, r in ((-86, 6, 32), (-46, 22, 44), (6, 30, 50), (58, 20, 42), (94, 2, 28), (-20, -8, 36), (36, -8, 34)):
        L.forma(elipse(*(fin + [dx, dy]), r, r * .84), 'nieve-blanda', tinta=4.6, sombra=(1, 6, 5, .22), filo=(5, .16, .1))
    for dx, dy, r in ((-128, -30, 15), (132, -36, 17), (150, 20, 11), (-150, 22, 10), (112, -92, 11)):
        L.forma(elipse(*(fin + [dx, dy]), r, r), 'mar-celeste', tinta=4, sombra=None, filo=(3, .2, .14))
        L.pon(L.mancha(elipse(*(fin + [dx - r * .3, dy - r * .34]), r * .3, r * .22, -30)), '#ffffff', .95)
    # montañas, bosque, casita y puente parados sobre las hojas
    _montanas(L, B(-.62, .26) + [6, -34], 1.05)
    for u, v, k in ((-.88, .52, .95), (-.80, .66, 1.05), (-.26, .30, .95), (-.16, .40, .8), (.24, .36, 1.0), (.36, .30, .85), (.88, .42, 1.0), (.78, .34, .85), (.10, .82, 1.0), (.22, .92, .9), (-.86, .88, .95)):
        _pinito(L, B(u, v), k * 1.12, 'trebol' if int(v * 100) % 3 else 'menta-fresca')
    c = B(.56, .46)
    L.forma(c + np.array([(-46, 8), (-46, -46), (46, -46), (46, 8)]), 'papel-crema', vol='placa', bisel=8, tinta=4.6, sombra=(3, 10, 8, .34))
    L.forma(c + np.array([(-64, -40), (0, -98), (64, -40), (50, -30), (-50, -30)]), 'corazon', vol='placa', bisel=10, tinta=4.8, sombra=(1, 6, 5, .34))
    L.forma(c + curva(np.array([(-13, 8), (-13, -18), (0, -30), (13, -18), (13, 8)]), True, 6, picos=(0, 4)), 'madera-clara', tinta=4, sombra=None)
    for x in (-30, 30):
        L.forma(c + elipse(x, -18, 9, 9), 'sol', tinta=3.4, sombra=None)
    i = int(.47 * len(e))                                                                         # puente de tablas, atravesado al cauce
    p, t = e[i], np.gradient(e, axis=0)[i]
    t = t / np.linalg.norm(t)
    m = n[i]
    arco = lambda u, d: p + m * u * 62 + t * d - [0, 30 * (1 - u * u) + 8]
    for d in (-27, 27):
        L.cinta(np.array([arco(u, d) for u in np.linspace(-1, 1, 12)]), [13] * 3, 'cuero', 4, (2, 8, 7, .34), filo=None)
    for u in np.linspace(-.92, .92, 9):
        L.cinta(np.array([arco(u, -34), arco(u, 34)]), [14, 14], 'madera-clara', 3.6, (0, 4, 3, .3), filo=(3, .2, .14))
    # barquito de papel que baja por el agua y pez que salta en la caída
    p = e[int(.80 * len(e))] + [0, -10]
    L.forma(np.array([p + [-46, -12], p + [0, -4], p + [46, -12], p + [28, 22], p + [-28, 22]]), 'felpa-blanca', vol='placa', bisel=8, tinta=4.4, sombra=(2, 7, 6, .34))
    L.forma(np.array([p + [-23, -8], p + [0, -58], p + [23, -8], p + [0, -4]]), 'corazon', vol='placa', bisel=8, tinta=4.4, sombra=(1, 5, 4, .3))
    perla(L, *(B.cola + [0, 14]), 21, 'mar-celeste', 4.6)
    for x, y, k in ((B(-.40, .92), .0, 1), (B(.62, .92), 0, 1), (B(-.30, .84), 0, .7)):
        pasto(L, *x, 46 * k, 5, 40, 9 * k, 'pasto', 2.8, 3)
    _chispas(L, ((160, 160, 22), (1010, 130, 24), (1120, 210, 15), (480, 130, 16)))
    return L.encuadra(crece=(.8, 1.18))


def estrellas(px=1024):
    """Nombres para las estrellas: hojas de noche con la constelación de un gatito, y estrellas que se despegan del papel."""
    L = Lamina(1360, 1320, px, semilla=524, origen=(-20, -20))
    B = Libro(L, 660, 780, tapa='terciopelo', separador='sol')
    B.tine(('#1a1650', '#3a2a80', '#6a48a8'))
    for z, s in ((B.izquierda, -1), (B.derecha, 1)):
        for u, v, a, b, col, o in ((.5, .40, 190, 70, '#b06ad8', .5), (.72, .70, 130, 60, '#4a8ae0', .45), (.32, .74, 90, 60, '#ff8ac0', .32)):
            q = L.mancha(elipse(*B(s * u, v), a, b, -14 * s), margen=130)
            q.m = cv2.GaussianBlur(q.m, (0, 0), 30 * L.e)
            L.pon(q, col, o, dentro=z)
        L.tinta(B.cuadro(s * .06, s * .95, .065, .935), 4.4, '#ffd766', cerrada=True, vivo=0, opaco=.9)
        L.tinta(B.cuadro(s * .085, s * .925, .095, .905), 2.6, '#ffe9a0', cerrada=True, vivo=0, opaco=.7)
    r = np.random.default_rng(12)
    for i in range(90):
        u, v, k = r.uniform(.12, .9) * (1 if i % 2 else -1), r.uniform(.13, .87), r.uniform(1.8, 4.6)
        L.pon(L.mancha(elipse(*B(u, v), k, k)), ('#ffffff', '#fff0b0', '#c9e4ff')[i % 3], .85)
    # el gatito de estrellas, en la hoja izquierda
    gato = {'a': (-.74, .26), 'b': (-.68, .42), 'c': (-.52, .40), 'd': (-.44, .24), 'e': (-.40, .52), 'f': (-.50, .68), 'g': (-.70, .68), 'h': (-.80, .52)}
    lineas = ('ab', 'bc', 'cd', 'de', 'ef', 'fg', 'gh', 'ha')
    for x in lineas:
        L.tinta(np.array([B(*gato[x[0]]), B(*gato[x[1]])]), 4.6, '#ffe9a0', vivo=0, opaco=.9, punta=None)
    for u, v in ((-.67, .54), (-.53, .53)):
        L.pon(L.mancha(elipse(*B(u, v), 7, 10)), '#ffffff', .95)
    L.tinta(curva([B(-.64, .60), B(-.61, .625), B(-.60, .60), B(-.585, .625), B(-.555, .60)]), 3.6, '#ffffff', vivo=0, opaco=.9)
    for i, (u, v) in enumerate(gato.values()):
        L.brillo(elipse(*B(u, v), 20, 20), 9, '#fff0a0', .75)
        estrella(L, *B(u, v), 19 if i % 2 else 24, 'sol', 3.6, sombra=None)
    # carta del cielo en la hoja derecha: órbitas, luna y nombres
    c = B(.58, .38)
    for a in (92, 64, 36):
        L.tinta(elipse(*c, a * 1.18, a * .86, -8), 3.4, '#ffe9a0', cerrada=True, vivo=0, opaco=.85)
    L.forma(elipse(*c, 21, 21), 'sol', tinta=3.8, sombra=None)
    for a, g, m, k in ((92, 200, 'mar-celeste', 12), (64, 320, 'pluma-rosa', 11), (92, 40, 'perla-miel', 15), (36, 120, 'mar-verde', 9)):
        q = gira(np.array([[a * 1.18 * np.cos(np.radians(g)), a * .86 * np.sin(np.radians(g))]]), -8)[0] + c
        perla(L, *q, k, m, 3)
    B.renglones(1, .30, .88, (.66, .73, .80), '#ffe9a0', 4.4, 7)
    # estrellas que se despegan y suben, con su estela
    for (u, v), pts, k, m in (((-.10, .30), (-70, -210, -40, -330), 74, 'sol'), ((.12, .22), (66, -170, 150, -330), 92, 'sol'), ((.30, .16), (110, -90, 300, -200), 56, 'pluma-rosa'), ((-.30, .16), (-120, -100, -280, -230), 60, 'mar-celeste'), ((.02, .20), (20, -280, 40, -480), 58, 'mar-celeste')):
        p = B(u, v)
        q = curva([p, p + pts[:2], p + pts[2:]], n=20)
        L.tinta(q, np.linspace(5, 24, 10), '#fff0b0', vivo=0, opaco=.55, punta=(.6, .05))
        L.tinta(q, np.linspace(2, 9, 10), '#ffffff', vivo=0, opaco=.85, punta=(.6, .05))
        L.brillo(elipse(*q[-1], k * 1.1, k * 1.1), k * .4, '#ffe680', .55)
        estrella(L, *q[-1], k, m, 5.4, giro=(p[0] % 24) - 12, sombra=(2, 8, 7, .3))
    # lunita que cuelga del separador
    p = B.cola + [0, 40]
    L.forma(elipse(*(p - [0, 36]), 10, 10), 'laton-vivo', tinta=3.6, sombra=None, menos=[elipse(*(p - [0, 36]), 4.5, 4.5)])
    q = np.concatenate([elipse(*p, 34, 34, de=50, a=310, n=60), curva([p + [22, -26], p + [-9, 0], p + [22, 26]], n=16)[1:-1]])
    L.forma(q, 'laton-vivo', tinta=4.6, sombra=(2, 7, 6, .34), filo=(5, .22, .16))
    _chispas(L, ((200, 420, 20), (1140, 420, 22), (420, 210, 16), (980, 300, 14)), '#fff0b0')
    return L.encuadra(crece=(.8, 1.18))
