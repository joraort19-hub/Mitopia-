"""Muebles y edificios en tres cuartos: puntos con ancho, fondo y alto que se proyectan a la lámina, cada cara con su luz."""
import numpy as np


class Vista:
    """Mira desde el frente, un poco de lado (``giro``) y un poco de arriba (``alza``). x va a la derecha, y al fondo, z hacia arriba."""

    def __init__(self, cx, cy, k=1.0, giro=28, alza=18):
        g, a = np.radians(giro), np.radians(alza)
        self.c, self.k, self.giro = np.array([cx, cy], float), k, giro
        self.g, self.a = (np.cos(g), np.sin(g)), (np.cos(a), np.sin(a))

    def __call__(self, *p):
        """Un punto (x, y, z) o una lista de puntos."""
        p = np.asarray(p[0] if len(p) == 1 else p, float)
        x, y, z = p[..., 0], p[..., 1], p[..., 2]
        X, Y = x * self.g[0] - y * self.g[1], x * self.g[1] + y * self.g[0]
        return self.c + self.k * np.stack([X, -(z * self.a[0] + Y * self.a[1])], -1)

    def normal(self, n):
        """Una dirección del mueble, vista desde la lámina."""
        x, y, z = np.asarray(n, float) / np.linalg.norm(n)
        X, Y = x * self.g[0] - y * self.g[1], x * self.g[1] + y * self.g[0]
        return X, -(z * self.a[0] + Y * self.a[1]), z * self.a[1] - Y * self.a[0]

    def cara(self, L, puntos, mat, normal=None, **k):
        """Cara plana: se pinta con la luz que le toca por su inclinación."""
        p = np.asarray(puntos, float)
        if normal is None:
            normal = np.cross(p[1] - p[0], p[2] - p[0])
            if np.linalg.norm(normal) < 1e-6:
                normal = np.cross(p[1] - p[0], p[3] - p[0])
        n = self.normal(normal)
        if n[2] < 0:
            n = tuple(-q for q in n)
        k.setdefault('sombra', None)
        return L.forma(self(p), mat, vol=n, **k)

    def caja(self, L, x, y, z, dx, dy, dz, mat, lado=None, techo=None, **k):
        """Caja con su frente, su costado visible y su tapa. Devuelve las tres zonas."""
        q = x if self.giro > 0 else x + dx
        otro = x + dx if self.giro > 0 else x
        costado = self.cara(L, [(q, y, z), (q, y + dy, z), (q, y + dy, z + dz), (q, y, z + dz)], lado or mat, (np.sign(q - otro), 0, 0), **k)
        tapa = self.cara(L, [(x, y, z + dz), (x + dx, y, z + dz), (x + dx, y + dy, z + dz), (x, y + dy, z + dz)], techo or mat, (0, 0, 1), **k)
        frente = self.cara(L, [(x, y, z), (x + dx, y, z), (x + dx, y, z + dz), (x, y, z + dz)], mat, (0, -1, 0), **k)
        return frente, costado, tapa

    def barra(self, L, puntos, ancho, mat, tinta=3.4, **k):
        """Palo o travesaño redondo que sigue los puntos."""
        return L.cinta(self(np.asarray(puntos, float)), np.atleast_1d(ancho) * self.k, mat, tinta, **k)

    def veta(self, L, a, b, grueso, color, dentro, opaco=.6, onda=0.0, punta=(.2, .3)):
        """Línea recta (con una onda chica) sobre una cara."""
        t = np.linspace(0, 1, 12)[:, None]
        p = self(np.asarray(a, float) * (1 - t) + np.asarray(b, float) * t)
        p[:, 1] += onda * np.sin(t[:, 0] * 9 + p[0, 0])
        return L.tinta(p, grueso, color, dentro=dentro, opaco=opaco, vivo=0, punta=punta)


def tablas(L, V, zona, a, b, c, n, color, luz, grueso=3.0):
    """Reparte una cara en ``n`` tablas: ``a`` es una esquina, ``b`` el rumbo de las tablas y ``c`` el lado que se reparte."""
    a, b, c = (np.asarray(q, float) for q in (a, b, c))
    for i in range(1, n):
        p = a + (c - a) * i / n
        V.veta(L, p, p + b - a, grueso, color, zona, .8, punta=(.02, .02))
        q = p + (c - a) / n * .10
        V.veta(L, q, q + b - a, grueso * .6, luz, zona, .5, punta=(.05, .1))
