"""Frascos: vidrio grueso de cualquier silueta, líquido con superficie, burbujas y brillos, bocas, tapones, herrajes, conchas, perlas y espuma."""
import cv2
import numpy as np

from lamina import LUZ, MATERIAS, Materia, TAU, Zona, curva, densa, elipse, gira, materia, normales, paso, rampa, ruido
from orfebre import Torno, borde

VIDRIOS = {
    'mar': (['#0c5663', '#2b929c', '#6cc9c6', '#aeeae2', '#ecfffa'], '#0c2f3f'),
    'ambar': (['#6a2c0a', '#b5651d', '#e2a046', '#f8d490', '#fff5d8'], '#3a1a0c'),
    'naranja': (['#8a3206', '#d0621a', '#f39a3c', '#fdce88', '#fff2da'], '#4a1c0a'),
    'morado': (['#2c1470', '#5a35b0', '#9470de', '#cbb2fa', '#f5eeff'], '#22104a'),
}
MATERIAS.update({
    'cordel': Materia(['#3c2414', '#623f22', '#8a5f35', '#b0834e', '#d3a970', '#f0d2a0'], tinta='#2c180c', escalones=.4, agua=.04),
    'red': Materia(['#5b4a35', '#857052', '#ab9673', '#cdbb98', '#e8dabd', '#fbf4e2'], tinta='#3a2c1e', escalones=.4, agua=.04),
    'rojo': Materia(['#5a0612', '#91101f', '#c81f2e', '#ea4246', '#fb8478', '#ffd6cb'],
                    brillo=.9,
                    fino=34,
                    rebote='#ff8ab0',
                    tinta='#3d0710',
                    escalones=.3,
                    agua=0),
    'cobre': Materia(['#3f1708', '#76320f', '#b05425', '#da854a', '#f6bd88', '#ffecd6'],
                     metal=.5,
                     brillo=.5,
                     fino=36,
                     rebote='#ff9d6a',
                     tinta='#35130a',
                     escalones=.25,
                     agua=0),
    'laton': Materia(['#55300f', '#8a5a1c', '#bf8a30', '#e4b550', '#f8db8c', '#fff7da'],
                     metal=.55,
                     brillo=.5,
                     fino=36,
                     rebote='#e7a24c',
                     tinta='#3b240c',
                     escalones=.25,
                     agua=0),
    'espuma': Materia(['#6aa3cf', '#93c6e6', '#c0e3f4', '#e6f6fd', '#ffffff', '#ffffff'], tinta='#1f5a7c', escalones=.3, agua=.0),
    'nacar': Materia(['#8f86a8', '#b9b0cb', '#dcd3e0', '#f3ebee', '#fffaf6', '#ffffff'],
                     brillo=1.0,
                     fino=30,
                     rebote='#ffc7dc',
                     fuerza_rebote=.6,
                     tinta='#4a3f5c',
                     escalones=.2,
                     agua=0),
})


class Vidrio:
    """Cuerpo de vidrio: guarda su mancha, qué tan adentro queda cada punto y el hueco donde va el líquido."""

    def __init__(self, L, fuera, tono, pared=20):
        self.L, self.fuera, self.pared = L, densa(fuera, True), pared
        colores, self.linea = VIDRIOS[tono]
        self.tabla = rampa(colores)
        self.z = L.mancha(self.fuera)
        d = cv2.distanceTransform((self.z.m > .5).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE) / L.e
        self.d = cv2.GaussianBlur(d, (0, 0), 1.2)
        self.hueco = Zona(L, self.z.x0, self.z.y0, np.clip((self.d - pared) * L.e + .5, 0, 1).astype(np.float32))
        g = cv2.GaussianBlur(d, (0, 0), 3 * L.e)
        gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)
        l = np.sqrt(gx * gx + gy * gy) + 1e-6
        self.hacia_luz = (gx * .62 + gy * .78) / l # 1 en la orilla que mira a la luz, −1 en la contraria
        a, b = self.fuera.min(0), self.fuera.max(0)
        X, Y = self.z.xy
        self.u, self.v = (X - (a[0] + b[0]) / 2) / (b[0] - a[0]) * 2, (Y - a[1]) / (b[1] - a[1])

    def tono(self, t):
        return self.tabla[(np.clip(t, 0, 1) * 511).astype(int)]

    def orillas(self, y, zona=None):
        """Dónde empieza y acaba el hueco en ese renglón."""
        q = zona or self.hueco
        i = int(np.clip(round(y * self.L.e) - q.y0, 0, q.alto - 1))
        x = np.nonzero(q.m[i] > .5)[0]
        return ((x[0] + q.x0) / self.L.e, (x[-1] + q.x0) / self.L.e) if len(x) else (None, None)

    def cuerpo(self, sombra=None):
        """Pared gruesa con su luz, y adentro el aire del frasco."""
        L, d, p = self.L, self.d, self.pared
        if sombra:
            L.sombra(self.z, *sombra)
        q = np.clip(d / p, 0, 1)
        pared = .24 + .20 * self.hacia_luz * paso(0, .5, q) + .46 * np.maximum(np.sin(np.pi * q), 0)**1.5 - .10 * paso(.72, 1, q)
        aire = .82 - .16 * self.v - .08 * self.u + (.10 * self.hacia_luz - .16) * np.exp(-np.maximum(d - p, 0) / (p * .9))
        L.pon(self.z, self.tono(np.where(d < p, pared, aire)))

    def canto(self, opaco=.5):
        """La línea donde acaba la pared por dentro."""
        L, k = self.L, 1.1
        raya = np.exp(-((self.d - self.pared) / k)**2) * self.z.m
        L.pon(Zona(L, self.z.x0, self.z.y0, raya.astype(np.float32)), self.tono(.16), opaco)
        claro = np.exp(-((self.d - self.pared * .52) / 2.0)**2) * self.z.m * np.clip(self.hacia_luz, 0, 1)
        L.pon(Zona(L, self.z.x0, self.z.y0, claro.astype(np.float32)), '#ffffff', .75)
        luz = np.exp(-((self.d - self.pared * .55) / 2.4)**2) * self.z.m * np.clip(-self.hacia_luz, 0, 1)
        L.pon(Zona(L, self.z.x0, self.z.y0, luz.astype(np.float32)), self.tono(.95), .7)

    def ventana(self, y0, y1, lado=-1, sep=12, ancho=30, opaco=.85, baja=.35, zona=None):
        """Reflejo de una ventana: sigue la orilla del frasco y se apaga hacia abajo."""
        ys = np.linspace(y0, y1, 40)
        x = np.array([self.orillas(y, zona)[0 if lado < 0 else 1] for y in ys], float)
        x = np.convolve(np.pad(x, 4, mode='edge'), np.ones(9) / 9, 'valid')
        s = np.linspace(0, 1, 40)
        w = ancho * np.minimum(1, 4.2 * np.minimum(s, 1 - s) + .02)**.5
        a, b = np.stack([x - lado * sep, ys], 1), np.stack([x - lado * (sep + w), ys], 1)
        z = self.L.mancha(np.concatenate([a, b[::-1]]))
        z.m = z.m * (1 - (1 - baja) * np.clip((z.xy[1] - y0) / (y1 - y0), 0, 1))
        self.L.pon(z, '#ffffff', opaco, dentro=self.z)

    def contorno(self, grueso=6.5):
        self.L.tinta(self.fuera, grueso, self.linea, cerrada=True, vivo=.45)


class Liquido:
    """Líquido dentro de un frasco: cuerpo, superficie, remolinos, burbujas y chispas."""

    def __init__(self, V, nivel, colores, k=.13, inclina=0.0, hueco=None, parte=None):
        """`parte` (0 a 1 en cada punto del hueco) deja solo un pedazo, para dos líquidos que no se mezclan."""
        self.V, self.L, self.nivel, self.k = V, V.L, nivel, k
        self.hueco = hueco or V.hueco
        a, b = V.orillas(nivel, self.hueco)
        self.cx, self.w = (a + b) / 2, (b - a) / 2
        self.tabla = rampa(colores)
        X, Y = self.hueco.xy
        self.x, self.y = (X - self.cx) / self.w, Y
        frente = nivel + k * self.w * np.sqrt(np.clip(1 - self.x**2, 0, 1)) + inclina * self.w * self.x
        m = self.hueco.m * np.clip((Y - frente) * self.L.e + .5, 0, 1)
        if parte is not None:
            m = m * parte
        self.z = Zona(self.L, self.hueco.x0, self.hueco.y0, m.astype(np.float32))
        self.suyo = self.hueco if parte is None else Zona(self.L, self.hueco.x0, self.hueco.y0, (self.hueco.m * parte).astype(np.float32))
        fila = np.nonzero((self.hueco.m > .5).any(1))[0]
        self.fondo = (fila[-1] + self.hueco.y0) / self.L.e

    def tono(self, t):
        return self.tabla[(np.clip(t, 0, 1) * 511).astype(int)]

    def cuerpo(self, lumbre=.30, donde=(-.18, .42)):
        """Más claro donde entra la luz, más hondo hacia las orillas, y un reflejo en el fondo."""
        p = (self.y - self.nivel) / (self.fondo - self.nivel)
        d = self.V.d - self.V.pared
        t = .52 - .16 * p + lumbre * np.exp(-((self.x - donde[0])**2 / .34 + (p - donde[1])**2 / .16))
        t = t - .26 * np.exp(-d / (self.w * .10)) + .30 * paso(.80, 1.0, p) * paso(1.0, .2, np.abs(self.x + .1))
        t = t + .035 * ruido(*self.z.m.shape, 90 * self.L.e, self.L.semilla())
        self.L.pon(self.z, self.tono(t))

    def remolinos(self, trazos, semilla=3):
        """Corrientes de luz dentro del líquido. Cada una es (puntos en −1..1 y 0..1, ancho, color, fuerza)."""
        L, r = self.L, np.random.default_rng(semilla)
        for p, ancho, color, fuerza in trazos:
            p = np.asarray(p, float)
            q = curva(np.stack([self.cx + p[:, 0] * self.w, self.nivel + p[:, 1] * (self.fondo - self.nivel)], 1), n=18)
            for gordo, borra, f in ((1.0, .30, .55), (.52, .12, .55), (.18, .03, .85)):
                w = np.array([.08, .55, 1, .82, .45, .06]) * ancho * gordo
                z = L.linea(q, w, punta=(.45, .55), minimo=.01, margen=ancho * 1.2 * L.e)
                z.m = cv2.GaussianBlur(z.m, (0, 0), max(ancho * borra * L.e, .6))
                L.pon(z, color, fuerza * f, dentro=self.z)
            n = normales(q)
            for _ in range(int(len(q) / 7)):
                i = r.integers(4, len(q) - 4)
                c = q[i] + n[i] * r.normal(0, ancho * .42)
                L.pon(L.mancha(elipse(*c, r.uniform(1.2, 3.2), n=12)), '#ffffff', r.uniform(.5, 1), dentro=self.z)

    def superficie(self, ondas=True, linea=None, claro=.80):
        """El óvalo de arriba, con ondas que giran y su orilla mojada."""
        L, cx, y, w, h = self.L, self.cx, self.nivel, self.w, self.k * self.w
        t = np.linspace(0, TAU, 140, endpoint=False)
        o = np.stack([cx + w * np.cos(t), y + h * np.sin(t)], 1)
        z = L.mancha(o)
        X, Y = z.xy
        a, b = (X - cx) / w, (Y - y) / h
        L.pon(z, self.tono(claro - .10 * b - .08 * a + .10 * np.exp(-((a + .35)**2 / .12 + (b + .2)**2 / .5))), 1, dentro=self.suyo)
        if ondas:
            for k, (r, de, hasta, f) in enumerate(((.80, 200, 420, .55), (.58, 20, 260, .6), (.36, 190, 430, .6), (.17, 0, 250, .6))):
                q = elipse(cx + 6 * k, y + 1.5 * k, w * r, h * r, de=de, a=hasta)
                L.tinta(q, 4.2 - .6 * k, self.tono(.97), punta=(.4, .4), dentro=self.suyo, opaco=f)
                L.tinta(q + [0, 3.4], 2.2, self.tono(.45), punta=(.4, .4), dentro=self.suyo, opaco=f * .7)
        dentro = self.suyo
        L.tinta(elipse(cx, y, w, h, de=182, a=358), 2.4, self.tono(.50), punta=(.1, .1), dentro=dentro, opaco=.6)
        L.tinta(elipse(cx, y, w, h, de=2, a=178), 3.6, linea or self.tono(.10), punta=(.12, .12), dentro=dentro, opaco=.75)
        L.tinta(elipse(cx, y + 5, w * .985, h, de=12, a=168), 3.4, self.tono(.97), punta=(.3, .3), dentro=self.z, opaco=.8)

    def base(self, r=.62, sube=20, k=None):
        """El fondo del frasco visto a través del líquido."""
        h = (k or self.k) * self.w * r
        c = (self.cx, self.fondo - sube)
        self.L.pon(self.L.mancha(elipse(*c, self.w * r, h)), self.tono(.22), .45, dentro=self.z)
        self.L.tinta(elipse(*c, self.w * r, h), 2.6, self.tono(.92), cerrada=True, vivo=0, dentro=self.z, opaco=.55)

    def burbuja(self, x, y, r):
        L = self.L
        z = L.mancha(elipse(x, y, r))
        L.pon(z, self.tono(.88), .35, dentro=self.z)
        L.tinta(elipse(x, y, r), max(r * .16, 1.3), self.tono(.97), cerrada=True, vivo=0, dentro=self.z, opaco=.9)
        L.tinta(elipse(x + .6, y + 1, r * 1.02, de=10, a=100), max(r * .2, 1.4), self.tono(.12), dentro=self.z, opaco=.5)
        L.pon(L.mancha(elipse(x - r * .36, y - r * .38, r * .26, r * .18, giro=-40)), '#ffffff', .95, dentro=self.z)

    def plana(self, frente, tapa, k_ondas=.5):
        """Superficie de un frasco de caras rectas: `frente` es la orilla de adelante y `tapa`, el pedazo de agua que se ve por arriba."""
        L, tapa = self.L, np.asarray(tapa, float)
        z = L.mancha(tapa)
        c = tapa.mean(0)
        X, Y = z.xy
        a, b = tapa.min(0), tapa.max(0)
        L.pon(z, self.tono(.84 - .16 * (Y - a[1]) / (b[1] - a[1]) - .08 * (X - c[0]) / (b[0] - a[0])), 1, dentro=self.suyo)
        for f, o in ((.78, .5), (.52, .55), (.28, .5)):
            q = curva(c + (tapa - c) * f, True, 12)
            L.tinta(q, 3.2, self.tono(.97), cerrada=True, vivo=0, dentro=self.suyo, opaco=o * k_ondas * 1.6)
            L.tinta(q + [0, 3], 1.8, self.tono(.45), cerrada=True, vivo=0, dentro=self.suyo, opaco=o * k_ondas)
        L.tinta(densa(tapa, True), 2.2, self.tono(.5), cerrada=True, vivo=0, dentro=self.suyo, opaco=.6)
        f = densa(np.asarray(frente, float), cada=3)
        L.tinta(f, 3.6, self.tono(.10), punta=None, dentro=self.suyo, opaco=.7)
        L.tinta(f + [0, 5], 3.2, self.tono(.97), punta=None, dentro=self.z, opaco=.8)

    def recorta_con(self, frente, hasta=2000):
        """Cambia la orilla de adelante por la línea `frente` (de izquierda a derecha)."""
        f = np.asarray(frente, float)
        m = self.L.mancha(np.concatenate([f, [[f[-1, 0] + 400, f[-1, 1]], [f[-1, 0] + 400, hasta], [f[0, 0] - 400, hasta], [f[0, 0] - 400, f[0,
                                                                                                                                             1]]]]))
        self.z = Zona(self.L, self.hueco.x0, self.hueco.y0, self.L.cruce(self.suyo, m))

    def animos(self, burbujas=9, chispas=7, motas=26, semilla=2, color='#ffffff', radios=(5, 15)):
        """Burbujas, estrellitas y motas repartidas sin encimarse."""
        r = np.random.default_rng(semilla)
        puestos = []

        def lugar(talla):
            for _ in range(60):
                x, p = r.uniform(-.82, .82), r.uniform(.14, .90)
                c = np.array([self.cx + x * self.w, self.nivel + p * (self.fondo - self.nivel)])
                i, j = int(c[1] * self.L.e) - self.z.y0, int(c[0] * self.L.e) - self.z.x0
                if 0 <= i < self.z.alto and 0 <= j < self.z.ancho and self.z.m[i, j] > .9 and self.V.d[i, j] > self.V.pared + talla * 1.4 \
                        and all(np.linalg.norm(c - q) > talla + s + 14 for q, s in puestos):
                    puestos.append((c, talla))
                    return c
            return None

        for _ in range(burbujas):
            t = r.uniform(*radios)
            c = lugar(t)
            if c is not None:
                self.burbuja(*c, t)
        for _ in range(chispas):
            t = r.uniform(9, 20)
            c = lugar(t)
            if c is not None:
                self.L.brillo(elipse(*c, t * .5), t * .5, color, .5)
                self.L.destello(*c, t, color)
        for _ in range(motas):
            c = lugar(1)
            if c is not None:
                self.L.pon(self.L.mancha(elipse(*c, r.uniform(1.4, 3.0), n=14)), color, r.uniform(.5, .95))


def boca_de_frasco(L, cx, y, r, tono, alto=30, vuela=14, k=.15):
    """El labio del frasco: un aro grueso de vidrio con la boca abierta. Devuelve el óvalo de la boca (radio, k)."""
    colores, linea = VIDRIOS[tono]
    tabla = rampa(colores)
    R = r + vuela
    perfil = curva([(R - 7, y), (R + 1, y + alto * .22), (R + 2, y + alto * .55), (R - 5, y + alto * .88), (r + 1, y + alto)], n=10)
    T = Torno(cx, perfil, k)
    z = T.zona(L)
    L.sombra(z, 1, 7, 6, .4)
    t = np.clip(.52 + .30 * (z.N @ LUZ.astype(np.float32)) + .22 * np.exp(-((z.S + .55) / .16)**2) + .14 * paso(.75, 1, z.S), 0, 1)
    L.pon(z, tabla[(t * 511).astype(int)])
    v = T.en(y + alto * .34)
    L.tinta(T.aro(v, -80, 78), 5, '#ffffff', punta=(.3, .5), dentro=z, opaco=.65)
    L.tinta(T.aro(v, -66, -30), 8, '#ffffff', punta=(.3, .3), dentro=z, opaco=.95)
    L.tinta(T.aro(T.en(y + alto * .78), -84, 84), 2.4, tabla[70], punta=(.2, .2), dentro=z, opaco=.5)
    borde(L, z, 5, linea)
    ri = r - 5
    m = L.mancha(elipse(cx, y + 2, ri, ri * k))
    L.pon(m, tabla[120])
    L.tinta(elipse(cx, y + 2, ri, ri * k), 3, linea, cerrada=True, vivo=0)
    return ri


def corcho_adentro(V, cx, y, r, hondo=66, mat='corcho', opaco=.78):
    """La parte del tapón que se ve dentro del cuello, teñida por el vidrio."""
    L = V.L
    p = np.array([[cx - r, y], [cx + r, y], [cx + r * .88, y + hondo], [cx - r * .88, y + hondo]], float)
    base = elipse(cx, y + hondo, r * .88, r * .13, de=0, a=180)
    z = L.mancha(np.concatenate([p[:2], base]))
    x = np.clip((z.xy[0] - cx) / r, -.98, .98)
    L.pinta(z, np.dstack([x, np.zeros_like(x), np.sqrt(1 - x * x)]).astype(np.float32), mat, -.06, opaco=opaco, dentro=V.hueco)
    L.pon(z, V.tono(.55), .28, dentro=V.hueco)
    L.tinta(base, 3, materia(mat).tinta, punta=(.05, .05), dentro=V.hueco, opaco=.7)


# ---------- herrajes ----------


def poligono(puntos, r):
    """Polígono de esquinas redondas."""
    p = np.asarray(puntos, float)
    salida = []
    for i in range(len(p)):
        a, b, c = p[i - 1], p[i], p[(i + 1) % len(p)]
        u, w = (a - b) / np.linalg.norm(a - b), (c - b) / np.linalg.norm(c - b)
        t = np.linspace(0, 1, 12)[:, None]
        ini, fin = b + u * r, b + w * r
        salida.append((1 - t)**2 * ini + 2 * t * (1 - t) * b + t * t * fin)
    return densa(np.concatenate(salida), True)


def engrane(L, cx, y, r, dientes=14, alto=24, k=.17, mat='laton', tinta=3.2, hueco=.45, sombra=(2, 8, 6, .45), giro=8):
    """Rueda dentada acostada, vista un poco desde arriba."""
    paso_ = TAU / dientes
    a, q = [], []
    for i in range(dientes):
        g = i * paso_ + np.radians(giro)
        for s, m in ((-.50, .84), (-.30, .86), (-.20, 1.0), (.20, 1.0), (.30, .86)):
            a.append(g + s * paso_)
            q.append(m * r)
    a, q = np.array(a), np.array(q)
    plano_ = lambda baja: np.stack([cx + q * np.sin(a), y + baja + k * q * np.cos(a)], 1)
    todo = L.mancha(*[plano_(b) for b in np.linspace(0, alto, 9)])
    if sombra:
        L.sombra(todo, *sombra)
    s = np.clip((todo.xy[0] - cx) / r, -.98, .98)
    L.pinta(todo, np.dstack([s, np.full_like(s, .12), np.sqrt(1 - s * s)]).astype(np.float32), mat, -.12)
    for i in range(len(a)):
        if np.cos(a[i]) > -.05:
            p = np.array([[cx + q[i] * np.sin(a[i]), y + k * q[i] * np.cos(a[i])]])
            L.tinta(np.vstack([p, p + [0, alto]]), tinta * .5, materia(mat).tinta, punta=None, dentro=todo, opaco=.55)
    borde(L, todo, tinta, materia(mat).tinta)
    cara = L.mancha(plano_(0))
    N = L.placa(cara, 5, .8)
    L.pinta(cara, (N + [0, -.20, 0]).astype(np.float32), mat, -.16)
    L.tinta(plano_(0), tinta * .75, materia(mat).tinta, cerrada=True, vivo=.2)
    for f, g in ((hueco + .16, .8), (hueco, 1.0)):
        L.tinta(elipse(cx, y, r * f, r * f * k), tinta * .7 * g, materia(mat).tinta, cerrada=True, vivo=0, opaco=.8)
    return todo


def cincho(L, cx, y, r, alto=40, k=.15, mat='cobre', remaches=7, tinta=4, gordo=7, sombra=(1, 8, 6, .45)):
    """Banda de metal que abraza un cilindro, con sus remaches."""
    T = Torno(cx, curva([(r - 1, y), (r + gordo, y + 5), (r + gordo, y + alto - 5), (r - 1, y + alto)], n=8), k)
    z = T.zona(L)
    X, Y = z.xy
    frente = y + k * np.sqrt(np.clip(r * r - (X - cx)**2, 0, None)) # solo la cara de afuera: por atrás se ve el vidrio
    z.m = (z.m * np.clip((Y - frente) * L.e + 1, 0, 1)).astype(np.float32)
    if sombra:
        L.sombra(z, *sombra)
    L.pinta(z, z.N, mat, 0, (4, .12, .14))
    borde(L, z, tinta, materia(mat).tinta)
    for v in (y + alto * .16, y + alto * .84):
        L.tinta(T.aro(T.en(v)), 1.8, materia(mat).tinta, dentro=z, opaco=.55, punta=(.1, .1))
    for g in np.linspace(-72, 72, remaches):
        c = T.punto(T.en(y + alto * .5), g)
        remache(L, *c, alto * .19, mat, max(np.cos(np.radians(g)), .45))
    return z


def remache(L, x, y, r, mat='cobre', f=1.0):
    q = elipse(x, y, r * f, r, n=40)
    z = L.mancha(q)
    L.sombra(z, 1.5, 3, 2.5, .5)
    X, Y = z.xy
    nx, ny = (X - x) / (r * f), (Y - y) / r
    m = np.minimum(nx * nx + ny * ny, .98)
    L.pinta(z, np.dstack([nx, ny, np.sqrt(1 - m)]).astype(np.float32), mat, .10)
    L.tinta(q, 2, materia(mat).tinta, cerrada=True, vivo=.4)


def silueta(cx, perfil):
    """Contorno cerrado y parejo de los dos lados, a partir de (radio, altura) de arriba abajo."""
    p = np.asarray(perfil, float)
    return np.concatenate([np.stack([cx + p[:, 0], p[:, 1]], 1), np.stack([cx - p[::-1, 0], p[::-1, 1]], 1)])


def arco_de_abajo(r, y, k=.15, n=20):
    """Cómo remata por abajo un cilindro visto un poco desde arriba, en pares (radio, altura)."""
    t = np.linspace(0, np.pi / 2, n)
    return [(r * np.cos(a), y + k * r * np.sin(a)) for a in t]


# ---------- cosas del mar ----------


def abanico(x, y, r, giro=0, medio=58, costillas=8, onda=.045):
    """Silueta de una concha de abanico con el pico en (x, y) y la boca hacia arriba. Devuelve orilla y surcos."""
    g = np.linspace(-medio, medio, 240)
    paso_ = 2 * medio / costillas
    R = r * (1 - .10 * (g / medio)**2) * (1 - onda + onda * np.abs(np.sin(np.pi * (g + medio) / paso_))**.6)
    boca_ = np.stack([x + R * np.sin(np.radians(g)), y - R * np.cos(np.radians(g))], 1)
    lado = lambda s: curva([(x + s * r * .10, y + r * .015), (x + s * r * .20, y - r * .10), (x + s * r * .52, y - r * .33), boca_[0
                                                                                                                                   if s < 0 else -1]],
                           n=14)
    orilla = np.concatenate([lado(-1)[:-1], boca_, lado(1)[::-1][1:]])
    surcos = []
    for i in range(1, costillas):
        a = np.radians(-medio + i * paso_)
        f = 1 - .10 * ((-medio + i * paso_) / medio)**2 - onda
        t = np.linspace(.13, 1, 24)
        b = a * (.62 + .38 * t**.7)
        surcos.append(np.stack([x + r * t * f * np.sin(b), y - r * t * f * np.cos(b)], 1))
    return gira(orilla, giro, (x, y)), [gira(q, giro, (x, y)) for q in surcos]


def concha(L, x, y, r, mat='nacar', giro=0, medio=58, costillas=8, tinta=3.6, sombra=(2, 6, 5, .45), orejas=True):
    """Concha de abanico maciza, con sus costillas en relieve."""
    if orejas:
        q = gira(poligono([(x - r * .30, y - r * .15), (x + r * .30, y - r * .15), (x + r * .22, y + r * .05), (x - r * .22, y + r * .05)], r * .04),
                 giro, (x, y))
        L.forma(q, mat, vol='placa', bisel=r * .06, tinta=tinta * .8, sombra=sombra, filo=None)
    orilla, surcos = abanico(x, y, r, giro, medio, costillas)
    z = L.mancha(orilla)
    if sombra:
        L.sombra(z, *sombra)
    N = L.infla(z, .8)
    X, Y = z.xy
    t = np.radians(giro)
    dx, dy = X - x, Y - y
    ax, ay = dx * np.cos(t) + dy * np.sin(t), dx * np.sin(t) - dy * np.cos(t)
    ang, rad = np.degrees(np.arctan2(ax, np.maximum(ay, 1e-3))), np.hypot(dx, dy) / r
    f = -.80 * np.cos(np.pi * ((ang / (.62 + .38 * np.clip(rad, .1, 1)**.7) + medio) / (2 * medio / costillas) % 1)) * paso(.10, .35, rad)
    g = np.radians(ang) + t
    N = N + np.dstack([f * np.cos(g), f * np.sin(g), np.zeros_like(f)]).astype(np.float32)
    N /= np.linalg.norm(N, axis=2, keepdims=True)
    L.pinta(z, N, mat, filo=(4, .10, .14))
    for q in surcos:
        L.tinta(q, tinta * .7, materia(mat).tinta, punta=(.55, .02), dentro=z, opaco=.7)
    borde(L, z, tinta, materia(mat).tinta)
    return z


def perla_viva(L, x, y, r, tinta=4, sombra=(3, 8, 7, .4), dentro=None, mat='nacar'):
    """Perla con oriente: rosa de un lado, azul del otro y el reflejo de abajo."""
    z = L.mancha(elipse(x, y, r))
    if sombra:
        L.sombra(z, *sombra, dentro=dentro)
    N = L.infla(z, 1.0)
    L.pinta(z, N, mat, .02, dentro=dentro)
    X, Y = z.xy
    a, b = (X - x) / r, (Y - y) / r
    for color, cx, cy, s, f in (('#ffb3d2', -.10, .52, .30, .55), ('#a8dcf4', .56, .02, .28, .55), ('#ffe6b8', -.58, .10, .24, .40), ('#c9b6f4', .34,
                                                                                                                                      .62, .22, .45)):
        m = np.exp(-(((a - cx)**2 + (b - cy)**2) / (2 * s * s)))
        L.pon(Zona(L, z.x0, z.y0, (z.m * m).astype(np.float32)), color, f, dentro=dentro)
    L.pon(L.mancha(elipse(x - r * .34, y - r * .40, r * .27, r * .19, giro=-38)), '#ffffff', .96, dentro=z)
    L.pon(L.mancha(elipse(x - r * .62, y - r * .02, r * .07, r * .11, giro=-14)), '#ffffff', .8, dentro=z)
    L.tinta(elipse(x, y, r * .84, de=28, a=78), r * .10, '#ffffff', punta=(.4, .4), dentro=z, opaco=.75)
    if tinta:
        L.tinta(elipse(x, y, r), tinta, materia(mat).tinta, cerrada=True, vivo=.45, dentro=dentro)
    return z


def espuma(L, bolas, tinta=4, sombra=(2, 8, 7, .35), dentro=None, brillos=True):
    """Montón de espuma: una sola masa, con cada burbuja modelada. `bolas`: (x, y, radio), de atrás hacia adelante."""
    todo = [elipse(x, y, r, n=60) for x, y, r in bolas]
    z = L.mancha(*todo)
    if sombra:
        L.sombra(z, *sombra, dentro=dentro)
    tabla, linea = materia('espuma').tabla, materia('espuma').tinta
    L.pon(z, tabla[300], dentro=dentro)
    alto_, bajo_ = min(y - r for _, y, r in bolas), max(y + r for _, y, r in bolas)
    for x, y, r in bolas:
        q = L.mancha(elipse(x, y, r, n=60))
        X, Y = q.xy
        a, b = (X - x) / r, (Y - y) / r
        d = np.clip(np.hypot(a, b), 0, 1)
        t = np.clip(.96 - .50 * paso(.30, 1.25, (a * .62 + b * .78 + d) / 1.2) - .16 * d**4 - .10 * paso(alto_, bajo_, Y), 0, 1)
        c = Zona(L, q.x0, q.y0, q.m if dentro is None else L.cruce(q, dentro))
        L.pon(c, tabla[(t * 511).astype(int)])
        L.tinta(elipse(x, y, r, de=-30, a=150), max(r * .05, 1.6), linea, punta=(.45, .45), dentro=c, opaco=.38)
        if brillos and r > 13:
            L.tinta(elipse(x, y, r * .74, de=196, a=262), max(r * .11, 2), '#ffffff', punta=(.4, .4), dentro=c, opaco=.95)
            L.tinta(elipse(x, y, r * .80, de=30, a=74), max(r * .06, 1.5), '#ffd3ea', punta=(.4, .4), dentro=c, opaco=.8)
    borde(L, z if dentro is None else Zona(L, z.x0, z.y0, L.cruce(z, dentro)), tinta, linea)
    return z


def cuello_de_vidrio(L, cx, perfil, tono, k=.15, tinta=5):
    """Cuello suelto, torneado en vidrio, para los frascos que lo llevan aparte."""
    tabla, linea = rampa(VIDRIOS[tono][0]), VIDRIOS[tono][1]
    T = Torno(cx, perfil, k)
    z = T.zona(L)
    L.sombra(z, 3, 9, 8, .35)
    t = np.clip(
        .64 + .20 * (z.N @ LUZ.astype(np.float32)) + .26 * np.exp(-((z.S + .58) / .12)**2) + .12 * np.exp(-((z.S - .80) / .07)**2) -
        .42 * np.abs(z.S)**9, 0, 1)
    L.pon(z, tabla[(t * 511).astype(int)])
    borde(L, z, tinta, linea)
    return T, z


def esfera(L, z, cx, cy, R, boca=None):
    """El vidrio de una bola que ya tiene pintado lo de adentro (en la zona `z`): canto azul, luz de orilla, ventana y línea.

    Si es una pecera, ``boca`` es el ángulo donde el vidrio llega a la boca, y arriba de ahí no hay línea."""
    X, Y = z.xy
    d = R - np.hypot(X - cx, Y - cy)
    luz = -((X - cx) * .62 + (Y - cy) * .78) / R
    for f, c in ((.75 * np.exp(-d / 20) * (1 - .75 * paso(-.2, .9, luz)), '#23418c'), (.75 * np.exp(-((d - 15) / 5)**2) * paso(-.1, .9, luz), '#ffffff'), (.60 * np.exp(-((d - 13) / 6)**2) * paso(.1, .9, -luz), '#c9f2ff')):
        L.pon(Zona(L, z.x0, z.y0, (z.m * f).astype(np.float32)), c)
    ventana = L.mancha(np.concatenate([elipse(cx, cy, R - 34, de=192, a=250), elipse(cx + 26, cy + 34, R - 58, de=250, a=192)]))
    ventana.m = ventana.m * paso(cy + R * .02, cy - R * .62, ventana.xy[1])
    L.pon(ventana, '#ffffff', .62)
    L.pon(L.mancha(elipse(cx - R * .16, cy - R * .845, 22, 11, -10)), '#ffffff', .8)
    L.tinta(elipse(cx, cy, R - 30, de=22, a=58), 12, '#ffffff', opaco=.45, punta=(.4, .4))
    orilla = elipse(cx, cy, R) if boca is None else elipse(cx, cy, R, de=-boca, a=180 + boca)
    L.tinta(orilla, 6, '#1c2c5e', cerrada=boca is None, vivo=.45, punta=None)
