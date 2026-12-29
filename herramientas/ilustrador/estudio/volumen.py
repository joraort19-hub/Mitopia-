"""Muebles y objetos en el espacio: tubos, cojines y discos que se tapan de verdad, vistos por una cámara a la altura de los ojos.

Las medidas del mundo son las del dibujo a la distancia del centro (z = 0): x a la derecha, y hacia arriba, z hacia quien mira."""
import cv2
import numpy as np
from numba import njit, prange

from lamina import Zona, materia, normales


class Camara:

    def __init__(self, cx, horizonte, altura, lejos):
        self.cx, self.horizonte, self.altura, self.lejos = cx, horizonte, altura, lejos

    def escala(self, z):
        return self.lejos / (self.lejos - np.asarray(z, float))

    def mira(self, p):
        """Punto(s) del mundo → (x, y del dibujo, escala)."""
        p = np.asarray(p, float)
        s = self.escala(p[..., 2])
        return np.stack([self.cx + p[..., 0] * s, self.horizonte + (self.altura - p[..., 1]) * s, s], -1)

    def plano(self, p):
        return self.mira(p)[..., :2]


@njit(parallel=True, cache=True)
def _cojin(X, Y, cx, hor, alt, lejos, C, R, clave, Z, I, NX, NY, NZ):
    """Elipsoide con centro C y medias medidas R."""
    h, w = Z.shape
    for j in prange(h):
        for i in range(w):
            d0, d1, d2 = X[j, i] - cx, hor - Y[j, i], -lejos
            o0, o1, o2 = -C[0] / R[0], (alt - C[1]) / R[1], (lejos - C[2]) / R[2]
            e0, e1, e2 = d0 / R[0], d1 / R[1], d2 / R[2]
            a, b, c = e0 * e0 + e1 * e1 + e2 * e2, o0 * e0 + o1 * e1 + o2 * e2, o0 * o0 + o1 * o1 + o2 * o2 - 1
            q = b * b - a * c
            if q <= 0:
                continue
            t = (-b - np.sqrt(q)) / a
            z = lejos + t * d2
            if z > Z[j, i]:
                n0, n1, n2 = (o0 + t * e0) / R[0], (o1 + t * e1) / R[1], (o2 + t * e2) / R[2]
                l = np.sqrt(n0 * n0 + n1 * n1 + n2 * n2)
                Z[j, i], I[j, i], NX[j, i], NY[j, i], NZ[j, i] = z, clave, n0 / l, -n1 / l, n2 / l


@njit(parallel=True, cache=True)
def _disco(X, Y, cx, hor, alt, lejos, C, r, y0, y1, canto, tapa, bisel, Z, I, NX, NY, NZ):
    """Rueda gruesa y acostada: canto y tapa, con la arista redondeada."""
    h, w = Z.shape
    for j in prange(h):
        for i in range(w):
            d0, d1, d2 = X[j, i] - cx, hor - Y[j, i], -lejos
            if d1 < 0:
                t = (y1 - alt) / d1
                x, z = t * d0 - C[0], lejos + t * d2 - C[1]
                q = np.sqrt(x * x + z * z)
                if q < r:
                    if z + C[1] > Z[j, i]:
                        f = max(0.0, (q - r + bisel) / bisel)
                        f = f * f * .8
                        n0, n1, n2 = f * x / r, 1.0, f * z / r
                        l = np.sqrt(n0 * n0 + n1 * n1 + n2 * n2)
                        Z[j, i], I[j, i], NX[j, i], NY[j, i], NZ[j, i] = z + C[1], tapa, n0 / l, -n1 / l, n2 / l
                    continue
            a = d0 * d0 + d2 * d2
            b = -C[0] * d0 + (lejos - C[1]) * d2
            q = b * b - a * (C[0] * C[0] + (lejos - C[1])**2 - r * r)
            if q <= 0:
                continue
            t = (-b - np.sqrt(q)) / a
            y = alt + t * d1
            if y0 <= y <= y1:
                x, z = t * d0 - C[0], lejos + t * d2 - C[1]
                if z + C[1] > Z[j, i]:
                    v = (2 * y - y0 - y1) / (y1 - y0) * .75
                    l = np.sqrt(1 + v * v)
                    Z[j, i], I[j, i], NX[j, i], NY[j, i], NZ[j, i] = z + C[1], canto, x / r / l, -v / l, z / r / l


class Modelo:
    """Reúne piezas, las encuentra con la cámara y las pinta de una vez: color, sombra propia, línea y vetas."""

    INCLINA = .30 # la luz ve los planos acostados un poco de frente, como el dibujo

    def __init__(self, camara):
        self.camara, self.piezas = camara, []

    def tubo(self, puntos, radio, mat='raiz', vetas=0, sube=0.0, curvo=True):
        p = np.asarray(puntos, float)
        if curvo and len(p) > 2:
            t = np.linspace(0, len(p) - 1, (len(p) - 1) * 14 + 1)
            p = np.stack([_suave(p[:, i], t) for i in range(3)], 1)
        self.piezas.append(('tubo', p, np.atleast_1d(np.asarray(radio, float)), mat, vetas, sube))
        return p

    def cojin(self, centro, medidas, mat, sube=0.0):
        self.piezas.append(('cojin', np.asarray(centro, float), np.asarray(medidas, float), mat, 0, sube))

    def disco(self, centro, radio, y0, y1, canto, tapa, bisel=6.0, sube=0.0):
        self.piezas.append(('disco', np.asarray([centro[0], centro[-1]], float), (float(radio), float(y0), float(y1), float(bisel)), canto, 0, sube))
        self.piezas.append(('tapa', None, None, tapa, 0, sube))

    def _orilla(self):
        P = []
        for tipo, a, b, *_ in self.piezas:
            if tipo == 'tubo':
                q = self.camara.mira(a)
                g = b.max() * q[:, 2:].max()
                P += [q[:, :2].min(0) - g, q[:, :2].max(0) + g]
            elif tipo == 'cojin':
                q = np.array([[a[0] + i * b[0], a[1] + j * b[1], a[2] + k * b[2]] for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)])
                P += list(self.camara.plano(q))
            elif tipo == 'disco':
                q = np.array([[a[0] + i * b[0], y, a[1] + k * b[0]] for i in (-1, 1) for y in b[1:3] for k in (-1, 1)])
                P += list(self.camara.plano(q))
        return np.min(P, 0), np.max(P, 0)

    def pinta(self, L, tinta=2.4, sombra=None, propia=.26, filo=(4, .10, .12), semilla=3, salto=9.0):
        """`salto`: a partir de qué distancia entre dos piezas se traza línea."""
        c = self.camara
        a, b = self._orilla()
        z = L.dibuja(np.array([a, b]), 4 * tinta * L.e + 4, lambda _: None)
        alto, ancho = z.m.shape
        X, Y = z.xy
        X, Y = X.astype(np.float64), Y.astype(np.float64)
        Z = np.full((alto, ancho), -1e9, np.float32)
        I = np.zeros((alto, ancho), np.int32)
        S, NX, NY, NZ = [np.zeros((alto, ancho), np.float32) for _ in range(4)]
        for k, (tipo, p, r, *_) in enumerate(self.piezas):
            if tipo == 'tubo':
                q = c.mira(p)
                s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q[:, :2], axis=0), axis=1) + np.abs(np.diff(p[:, 2])) * .4)]) * L.e
                n = max(int(s[-1] / .8), 2)
                t = np.linspace(0, s[-1], n)
                q3 = np.stack([np.interp(t, s, v) for v in ((q[:, 0] * L.e - z.x0), (q[:, 1] * L.e - z.y0), p[:, 2])], 1)
                esc = np.interp(t, s, q[:, 2])
                rad = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(r)), r)
                _esferas(q3, rad * esc * L.e, rad, np.linspace(0, 1, n), k + 1, Z, I, S, NX, NY, NZ)
            elif tipo == 'cojin':
                _cojin(X, Y, c.cx, c.horizonte, c.altura, c.lejos, p, r, k + 1, Z, I, NX, NY, NZ)
            elif tipo == 'disco':
                _disco(X, Y, c.cx, c.horizonte, c.altura, c.lejos, p, *r[:3], k + 1, k + 2, r[3], Z, I, NX, NY, NZ)
        lleno = I > 0
        z.m = cv2.GaussianBlur(lleno.astype(np.float32), (0, 0), .7)
        if sombra:
            L.sombra(z, *sombra)
        N = np.dstack([NX, NY, NZ])
        cc, ss = np.cos(self.INCLINA), np.sin(self.INCLINA)
        N = np.dstack([N[..., 0], N[..., 1] * cc, N[..., 2] * cc - N[..., 1] * ss]).astype(np.float32)
        N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-6
        # sombra de unas piezas sobre otras: la luz llega de arriba a la izquierda
        fondo = np.where(lleno, Z, Z[lleno].min())
        d = 7 * L.e
        corrido = cv2.warpAffine(fondo, np.float32([[1, 0, d * .8], [0, 1, d]]), (ancho, alto), borderMode=cv2.BORDER_REPLICATE)
        tapa = cv2.GaussianBlur(np.clip((corrido - fondo - 3) / 16, 0, 1), (0, 0), 3 * L.e) * lleno
        color = np.zeros((alto, ancho, 3), np.float32)
        for k, (*_, mat, _v, sube) in enumerate(self.piezas):
            mia = I == k + 1
            if not mia.any():
                continue
            ys, xs = np.nonzero(mia.any(1))[0], np.nonzero(mia.any(0))[0]
            v = np.s_[max(ys[0] - 2, 0):ys[-1] + 3, max(xs[0] - 2, 0):xs[-1] + 3]
            q = Zona(L, z.x0 + v[1].start, z.y0 + v[0].start, mia[v].astype(np.float32))
            color[v][mia[v]] = L.color(q, N[v], mat, (sube - propia * tapa[v]).astype(np.float32), filo)[mia[v]]
        fuera = cv2.dilate(color, np.ones((5, 5), np.uint8))
        L.pon(z, np.where(lleno[..., None], color, fuera))
        self._vetas(L, z, I, S, tinta, semilla)
        self._linea(L, z, Z, I, lleno, tinta, salto)
        z.Z, z.I, z.N = Z, I, N
        return z

    def _vetas(self, L, z, I, S, tinta, semilla):
        """Líneas de la madera que siguen cada tubo, solo donde el tubo se ve."""
        g = np.random.default_rng(semilla)
        for k, (tipo, p, r, mat, vetas, _) in enumerate(self.piezas):
            if tipo != 'tubo' or not vetas:
                continue
            q = self.camara.mira(p)
            e = q[:, :2]
            n = normales(e)
            w = np.interp(np.linspace(0, 1, len(e)), np.linspace(0, 1, len(r)), r) * q[:, 2]
            ys, xs = np.nonzero((I == k + 1).any(1))[0], np.nonzero((I == k + 1).any(0))[0]
            if not len(ys):
                continue
            v = np.s_[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
            mia = Zona(L, z.x0 + xs[0], z.y0 + ys[0], (I[v] == k + 1).astype(np.float32))
            u = np.linspace(0, 1, len(e))
            for j in range(vetas):
                lado = -.62 + 1.24 * (j + .5) / vetas + g.uniform(-.1, .1)
                a = g.uniform(0, .2)
                while a < .92:
                    b = min(a + g.uniform(.2, .5), 1)
                    m = (u >= a) & (u <= b)
                    if m.sum() > 3:
                        L.tinta(e[m] + n[m] * (w[m] * lado)[:, None],
                                tinta * g.uniform(.4, .7),
                                materia(mat).tinta,
                                punta=(.35, .5),
                                dentro=mia,
                                opaco=.6)
                    a = b + g.uniform(.05, .2)

    @staticmethod
    def _linea(L, z, Z, I, lleno, tinta, salto):
        corte = np.zeros_like(lleno)
        for eje in (0, 1):
            a, b = [np.take(Z, q, eje) for q in (range(1, Z.shape[eje]), range(Z.shape[eje] - 1))]
            c, d = [np.take(I, q, eje) for q in (range(1, Z.shape[eje]), range(Z.shape[eje] - 1))]
            q = (np.abs(a - b) > salto) | ((c != d))
            corte[(slice(1, None), slice(None)) if eje == 0 else (slice(None), slice(1, None))] |= q
        cerca = cv2.distanceTransform((~corte).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
        orilla = cv2.GaussianBlur(z.m, (0, 0), max(tinta * 2.2 * L.e, 1))
        gx, gy = cv2.Sobel(orilla, cv2.CV_32F, 1, 0, ksize=5), cv2.Sobel(orilla, cv2.CV_32F, 0, 1, ksize=5)
        l = np.sqrt(gx * gx + gy * gy)
        afuera = np.clip(l / (l.max() * .35 + 1e-6), 0, 1)
        lado = -(gx * .55 + gy * .8) / (l + 1e-6)
        w = tinta * L.e / 2 * (.62 + afuera * (.38 + .42 * np.clip(lado, -.4, 1)))
        L.pon(Zona(L, z.x0, z.y0, cv2.GaussianBlur(np.clip(w - cerca + .5, 0, 1).astype(np.float32), (0, 0), .7)), '#2a160c')


@njit(cache=True)
def _esferas(P, R, G, U, clave, Z, I, S, NX, NY, NZ):
    """Barrido de esferas: R es el radio en puntos del lienzo y G en medidas del mundo."""
    alto, ancho = Z.shape
    for k in range(len(P)):
        x, y, z, r = P[k, 0], P[k, 1], P[k, 2], max(R[k], .5)
        for j in range(max(int(y - r), 0), min(int(y + r) + 2, alto)):
            dy = (j + .5 - y) / r
            for i in range(max(int(x - r), 0), min(int(x + r) + 2, ancho)):
                dx = (i + .5 - x) / r
                q = dx * dx + dy * dy
                if q < 1:
                    c = np.sqrt(1 - q)
                    if z + G[k] * c > Z[j, i]:
                        Z[j, i], I[j, i], S[j, i] = z + G[k] * c, clave, U[k]
                        NX[j, i], NY[j, i], NZ[j, i] = dx, dy, c


def _suave(v, t):
    """Catmull-Rom sobre una medida."""
    v = np.concatenate([[2 * v[0] - v[1]], v, [2 * v[-1] - v[-2]]])
    i = np.clip(t.astype(int), 0, len(v) - 4)
    f = t - i
    a, b, c, d = v[i], v[i + 1], v[i + 2], v[i + 3]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f**2 + (3 * b - a - 3 * c + d) * f**3)
