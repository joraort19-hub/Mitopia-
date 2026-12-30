"""Mesa de dibujo: cada forma se traza, se modela con luz, se sombrea con pocos valores limpios y se entinta con línea de peso variable.

Las medidas van en unidades del dibujo (el lienzo mide `ancho` × `alto`); por dentro se pinta más grande y al final se reduce."""
import cv2
import numpy as np
import skia
from numba import njit, prange

TAU = 2 * np.pi
LUZ = np.array([-.52, -.66, .54])
LUZ /= np.linalg.norm(LUZ)

# ---------- color ----------


def hexa(c):
    c = c.lstrip('#')
    return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255


_A = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
_B = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])


def a_lab(c):
    c = np.asarray(c, np.float64)
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055)**2.4)
    return np.cbrt(c @ _A.T) @ _B.T


def de_lab(c):
    c = (np.asarray(c) @ np.linalg.inv(_B).T)**3 @ np.linalg.inv(_A).T
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c**(1 / 2.4) - .055).astype(np.float32)


def rampa(colores, sitios=None, n=512):
    """Tabla de color de la sombra a la luz, mezclada como la ve el ojo."""
    lab = np.array([a_lab(hexa(c)) for c in colores])
    sitios = np.linspace(0, 1, len(colores)) if sitios is None else sitios
    t = np.linspace(0, 1, n)
    return de_lab(np.stack([np.interp(t, sitios, lab[:, i]) for i in range(3)], 1))


def paso(a, b, x):
    x = np.clip((x - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


# ---------- trazos ----------


def curva(puntos, cerrada=False, n=14, picos=()):
    """Línea suave que pasa por los puntos (Catmull-Rom centrípeta); en los `picos` hace esquina."""
    p = np.asarray(puntos, float)
    m = len(p)
    tramos = m if cerrada else m - 1
    salida = []
    for i in range(tramos):
        b, c = p[i], p[(i + 1) % m]
        a = p[(i - 1) % m] if (cerrada or i > 0) else 2 * b - c
        d = p[(i + 2) % m] if (cerrada or i + 2 < m) else 2 * c - b
        if i in picos:
            a = 2 * b - c
        if (i + 1) % m in picos:
            d = 2 * c - b
        ta, tb, tc = [max(np.linalg.norm(v), 1e-6)**.5 for v in (b - a, c - b, d - c)]
        m1 = tb * ((b - a) / ta - (c - a) / (ta + tb) + (c - b) / tb)
        m2 = tb * ((c - b) / tb - (d - b) / (tb + tc) + (d - c) / tc)
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        salida.append((2 * t**3 - 3 * t**2 + 1) * b + (t**3 - 2 * t**2 + t) * m1 + (-2 * t**3 + 3 * t**2) * c + (t**3 - t**2) * m2)
    if not cerrada:
        salida.append(p[-1:])
    return np.concatenate(salida)


def elipse(cx, cy, rx, ry=None, giro=0, n=120, de=0, a=360):
    ry = rx if ry is None else ry
    t = np.radians(np.linspace(de, a, n, endpoint=abs(a - de) < 360))
    g = np.radians(giro)
    x, y = rx * np.cos(t), ry * np.sin(t)
    return np.stack([cx + x * np.cos(g) - y * np.sin(g), cy + x * np.sin(g) + y * np.cos(g)], 1)


def caja(x, y, w, h, r=0, n=10):
    """Rectángulo de esquinas redondas."""
    if not r:
        return densa(np.array([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], float), True)
    q = [
        elipse(cx, cy, r, de=d, a=d + 90, n=n)
        for cx, cy, d in ((x + w - r, y + r, 270), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180))
    ]
    return densa(np.concatenate(q), True)


def densa(p, cerrada=False, cada=4.0):
    """Reparte puntos parejos a lo largo de la línea."""
    p = np.asarray(p, float)
    q = np.vstack([p, p[:1]]) if cerrada else p
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
    n = max(int(s[-1] / cada), 2)
    t = np.linspace(0, s[-1], n, endpoint=not cerrada)
    return np.stack([np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1])], 1)


def gira(p, grados, centro=(0, 0)):
    g = np.radians(grados)
    c = np.asarray(centro, float)
    return (np.asarray(p, float) - c) @ np.array([[np.cos(g), np.sin(g)], [-np.sin(g), np.cos(g)]]) + c


def espejo(p, x=500):
    p = np.array(p, float)
    p[..., 0] = 2 * x - p[..., 0]
    return p


def normales(p, cerrada=False):
    d = (np.roll(p, -1, 0) - np.roll(p, 1, 0)) if cerrada else np.gradient(p, axis=0)
    d = d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
    return np.stack([-d[:, 1], d[:, 0]], 1)


def espiral(cx, cy, r0, r1, a0, vueltas, n=90, aplasta=1.0):
    t = np.linspace(0, 1, n)
    r = r0 + (r1 - r0) * t**.85
    a = np.radians(a0) + TAU * vueltas * t
    return np.stack([cx + r * np.cos(a), cy + aplasta * r * np.sin(a)], 1)


# ---------- cuentas por punto ----------


@njit(parallel=True, cache=True, fastmath=True)
def mas_cerca(X, Y, P, S):
    """Punto más cercano de una línea: su avance, la distancia con lado y hacia dónde queda."""
    h, w = X.shape
    s, d = np.empty((h, w), np.float32), np.empty((h, w), np.float32)
    vx, vy = np.empty((h, w), np.float32), np.empty((h, w), np.float32)
    n = len(P)
    for j in prange(h):
        for i in range(w):
            x, y = X[j, i], Y[j, i]
            mejor, ms, md, ex, ey = 1e18, 0.0, 0.0, 0.0, 0.0
            for k in range(n - 1):
                ax, ay = P[k, 0], P[k, 1]
                bx, by = P[k + 1, 0] - ax, P[k + 1, 1] - ay
                l2 = bx * bx + by * by + 1e-12
                t = ((x - ax) * bx + (y - ay) * by) / l2
                t = 0.0 if t < 0 else (1.0 if t > 1 else t)
                dx, dy = x - ax - t * bx, y - ay - t * by
                q = dx * dx + dy * dy
                if q < mejor:
                    mejor = q
                    ms = S[k] + t * (S[k + 1] - S[k])
                    md = bx * dy - by * dx
                    ex, ey = dx, dy
            s[j, i] = ms
            d[j, i] = np.sqrt(mejor) * (1.0 if md >= 0 else -1.0)
            vx[j, i], vy[j, i] = ex, ey
    return s, d, vx, vy


@njit(parallel=True, cache=True, fastmath=True)
def _relaja(h, m, vueltas):
    a, b = h.shape
    for _ in range(vueltas):
        for color in range(2):
            for j in prange(1, a - 1):
                for i in range(1 + (j + color) % 2, b - 1, 2):
                    if m[j, i] > .5:
                        h[j, i] += 1.6 * ((h[j - 1, i] + h[j + 1, i] + h[j, i - 1] + h[j, i + 1] + 4.0) * .25 - h[j, i])
    return h


def ruido(alto, ancho, grano, semilla):
    """Mancha suave de acuarela, entre −1 y 1; `grano` en puntos."""
    r = np.random.default_rng(semilla)
    a = np.zeros((alto, ancho), np.float32)
    for k, peso in ((1, 1.0), (.5, .45), (.25, .2)):
        g = max(grano * k, 2)
        q = r.standard_normal((int(alto / g) + 4, int(ancho / g) + 4)).astype(np.float32)
        a += peso * cv2.resize(q, (int(q.shape[1] * g), int(q.shape[0] * g)), interpolation=cv2.INTER_CUBIC)[:alto, :ancho]
    return np.clip(a / 1.6, -1, 1)


# ---------- materiales ----------


class Materia:
    """Cómo se ve algo de la sombra a la luz. `metal` refleja; `brillo` pone el punto de luz; `rebote` es la luz que llega de abajo."""

    def __init__(self,
                 colores,
                 sitios=None,
                 metal=0.0,
                 brillo=0.0,
                 fino=26,
                 rebote=None,
                 fuerza_rebote=.35,
                 tinta='#3a2014',
                 escalones=.35,
                 agua=.05,
                 contraste=1.0):
        self.tabla = rampa(colores, sitios)
        self.metal, self.brillo, self.fino = metal, brillo, fino
        self.rebote = None if rebote is None else hexa(rebote)
        self.fuerza_rebote, self.tinta, self.escalones, self.agua, self.contraste = fuerza_rebote, tinta, escalones, agua, contraste

    def con(self, **cambios):
        otra = Materia.__new__(Materia)
        otra.__dict__.update(self.__dict__)
        otra.__dict__.update(cambios)
        return otra


MATERIAS = {
    'oro': Materia(['#4b2c10', '#7a5020', '#aa7a33', '#d0a24c', '#ecc873', '#fbe9ab', '#fffbe6'], [0, .18, .38, .58, .76, .9, 1],
                   metal=.62,
                   brillo=.55,
                   fino=40,
                   rebote='#e7a24c',
                   tinta='#43250f',
                   escalones=.2,
                   agua=.0),
    'oro-claro': Materia(['#6b4214', '#a56f22', '#d79c36', '#f3c451', '#fddf84', '#fff2bd', '#fffdf0'], [0, .18, .38, .58, .76, .9, 1],
                         metal=.45,
                         brillo=.6,
                         fino=36,
                         rebote='#ffc35c',
                         tinta='#502d10',
                         escalones=.2,
                         agua=.0),
    'raiz': Materia(['#2c170d', '#47291a', '#694129', '#8b5c3a', '#ae7d52', '#d0a478'],
                    brillo=.06,
                    fino=10,
                    rebote='#7c5a63',
                    fuerza_rebote=.22,
                    tinta='#24120b',
                    escalones=.45,
                    agua=.06),
    'nogal': Materia(['#23120b', '#3d2114', '#5d3520', '#7d4c2d', '#a26a41', '#c99565'],
                     contraste=1.15,
                     brillo=.10,
                     fino=12,
                     rebote='#8a5a6a',
                     fuerza_rebote=.25,
                     tinta='#1f0f09',
                     escalones=.4,
                     agua=.05),
    'rama': Materia(['#4a2a16', '#6d4322', '#946233', '#b8854c', '#d8ab70', '#f3d3a0'],
                    contraste=1.1,
                    brillo=.08,
                    fino=12,
                    rebote='#a06a5a',
                    fuerza_rebote=.2,
                    tinta='#38200f',
                    escalones=.4,
                    agua=.05),
    'pasto': Materia(['#1d4a22', '#2f6b2a', '#4c8f35', '#74b445', '#a2d05c', '#cbe486'], tinta='#17381a', escalones=.4, agua=.04),
    'brote': Materia(['#3a5a16', '#5d8420', '#86ad33', '#b0cf4d', '#d6e87c', '#f4fbc0'], brillo=.1, fino=16, tinta='#2c4511', escalones=.4, agua=.05),
    'miel': Materia(['#5b3216', '#87531f', '#b37a37', '#d6a056', '#eec27c', '#fde4b4'],
                    contraste=1.18,
                    brillo=.22,
                    fino=22,
                    rebote='#d9925a',
                    fuerza_rebote=.25,
                    tinta='#4a2a14',
                    escalones=.4,
                    agua=.05),
    'verde': Materia(['#16371f', '#255a2c', '#3d8236', '#66a942', '#9bce5a', '#d3ee95'],
                     brillo=.12,
                     fino=16,
                     rebote='#4fae8a',
                     fuerza_rebote=.2,
                     tinta='#143017',
                     escalones=.4,
                     agua=.06),
    'musgo': Materia(['#2a3d17', '#46601f', '#6b8a2c', '#93b13d', '#bcd060', '#e2ea9a'], tinta='#23330f', escalones=.5, agua=.08),
    'paño-verde': Materia(['#0c2a20', '#154030', '#1f5a41', '#2f7755', '#4d9a72', '#8cc9a4'],
                          rebote='#2f8f86',
                          fuerza_rebote=.2,
                          tinta='#0b2219',
                          escalones=.4,
                          agua=.05),
    'granate': Materia(['#3a0c12', '#641820', '#90262b', '#b93a37', '#db6353', '#f6a48c'],
                       brillo=.2,
                       fino=18,
                       rebote='#c0527a',
                       fuerza_rebote=.2,
                       tinta='#330a10',
                       escalones=.4,
                       agua=.05),
    'tierra': Materia(['#2a1a12', '#42291a', '#5f3d27', '#7e5638', '#a07650', '#c59f76'], tinta='#22130b', escalones=.5, agua=.09),
    'piedra': Materia(['#4b4a52', '#6e6c70', '#918d8b', '#b4aea6', '#d3ccbf', '#f0eadd'], tinta='#2f2c31', escalones=.5, agua=.08),
    'noche': Materia(['#101538', '#1d2a63', '#2c4593', '#4470c4', '#77a5ea', '#c6e2ff'],
                     brillo=.6,
                     fino=50,
                     rebote='#7f63d6',
                     tinta='#0e1130',
                     escalones=.3,
                     agua=.05),
    'plata': Materia(['#33364a', '#5d6278', '#8d93a8', '#bcc1d0', '#e4e7f0', '#ffffff'],
                     metal=.7,
                     brillo=.6,
                     fino=30,
                     rebote='#9a86d8',
                     tinta='#22222f',
                     escalones=.2,
                     agua=0),
    'garra': Materia(['#17141f', '#2b2836', '#454151', '#676274', '#918b9d', '#c8c2d0'],
                     contraste=1.15,
                     brillo=.16,
                     fino=14,
                     rebote='#8a62d8',
                     fuerza_rebote=.45,
                     tinta='#120f1a',
                     escalones=.4,
                     agua=.03),
    'cristal': Materia(['#2a1660', '#45279a', '#6844c8', '#9170e6', '#bfa6fa', '#efe6ff'],
                       brillo=.8,
                       fino=40,
                       rebote='#c58bff',
                       fuerza_rebote=.4,
                       tinta='#241042',
                       escalones=.3,
                       agua=0),
    'corcho': Materia(['#4b2a18', '#734527', '#9c6539', '#c08852', '#dcab76', '#f3d2a4'], tinta='#331b0e', escalones=.4, agua=.05),
    'pelo-miel': Materia(['#a4621c', '#c4852c', '#dea43a', '#eebf49', '#f7d463', '#feec9c'], [0, .24, .44, .64, .84, 1],
                         contraste=1.0,
                         rebote='#f2a86a',
                         fuerza_rebote=.18,
                         tinta='#552a10',
                         escalones=.45,
                         agua=.025),
    'pelo-crema': Materia(['#c49a63', '#d9b780', '#ecd29b', '#f8e4b0', '#fdf0cb', '#fffbea'], [0, .24, .44, .64, .84, 1],
                          contraste=.95,
                          rebote='#f0bd8c',
                          fuerza_rebote=.15,
                          tinta='#6b3a18',
                          escalones=.45,
                          agua=.02),
    'rosa': Materia(['#94505c', '#b56e76', '#d38e90', '#e8aaa6', '#f6c8bf', '#ffe6dd'], contraste=.9, tinta='#552a10', escalones=.4, agua=.02),
    'nuez': Materia(['#4a200d', '#74381a', '#a0572a', '#c87f44', '#e5a868', '#f9d6a2'],
                    contraste=1.1,
                    brillo=.5,
                    fino=24,
                    rebote='#d98a5a',
                    tinta='#3d1a0a',
                    escalones=.4,
                    agua=.03),
    'casco': Materia(['#8f683c', '#b48c58', '#d3b07a', '#e9cf9e', '#f8e8c4', '#fffaea'], tinta='#4a2a14', escalones=.4, agua=.04),
    'crema': Materia(['#8a6a45', '#b8976a', '#dcc196', '#f0dfba', '#fbf1d8', '#fffdf4'], tinta='#4f3420', escalones=.4, agua=.05),
}


def materia(m):
    return MATERIAS[m] if isinstance(m, str) else m


# ---------- la lámina ----------


class Zona:
    """Un pedazo del lienzo con la mancha de una forma."""

    def __init__(self, lamina, x0, y0, m):
        self.x0, self.y0, self.m = x0, y0, m
        self.alto, self.ancho = m.shape
        self.vista = np.s_[y0:y0 + self.alto, x0:x0 + self.ancho]
        self.e, self.o = lamina.e, lamina.o
        self._xy = None

    @property
    def xy(self):
        if self._xy is None:
            x = (np.arange(self.ancho, dtype=np.float32) + self.x0 + .5) / self.e + self.o[0]
            y = (np.arange(self.alto, dtype=np.float32) + self.y0 + .5) / self.e + self.o[1]
            self._xy = np.meshgrid(x, y)
        return self._xy


class Lamina:
    trazo = 1.0  # cuánto engorda la línea fina: un dibujo que entra en chico a otro conserva así el grueso de su vecino

    def __init__(self, ancho, alto, px, ss=2, semilla=7, origen=(0, 0)):
        """`origen` es el punto del dibujo que cae en la esquina: deja aire arriba y a la izquierda sin mover las medidas."""
        self.o = np.array(origen, float)
        self.ancho, self.alto, self.px, self.ss = ancho, alto, px, ss
        self.e = px * ss / ancho
        self.W, self.H = round(ancho * self.e), round(alto * self.e)
        self.c = np.zeros((self.H, self.W, 4), np.float32)
        self.azar = np.random.default_rng(semilla)
        self._semilla = semilla
        self.caja = None

    def capa(self):
        otra = Lamina.__new__(Lamina)
        otra.__dict__.update(self.__dict__)
        otra.c = np.zeros((self.H, self.W, 4), np.float32)
        otra.caja = None
        return otra

    def semilla(self):
        self._semilla += 1
        return self._semilla

    # --- manchas ---

    def _marco(self, puntos, margen):
        a, b = (puntos.min(0) - self.o) * self.e - margen, (puntos.max(0) - self.o) * self.e + margen
        x0, y0 = min(max(int(a[0]), 0), self.W - 1), min(max(int(a[1]), 0), self.H - 1)       # lo que cae fuera deja una zona vacía en la orilla
        x1, y1 = min(int(b[0]) + 2, self.W), min(int(b[1]) + 2, self.H)
        return x0, y0, max(x1 - x0, 1), max(y1 - y0, 1)

    def dibuja(self, puntos, margen, pinta):
        x0, y0, w, h = self._marco(puntos, margen)
        hoja = np.zeros((h, w, 4), np.uint8)
        lienzo = skia.Surface(hoja).getCanvas()
        lienzo.translate(-x0, -y0)
        lienzo.scale(self.e, self.e)
        lienzo.translate(*map(float, -self.o))
        pinta(lienzo)
        return Zona(self, x0, y0, hoja[..., 3].astype(np.float32) / 255)

    def mancha(self, puntos, *mas, margen=4, menos=()):
        """Zona cubierta por uno o varios contornos; `menos` quita huecos."""
        ruta, hueco = skia.Path(), skia.Path()
        rumbo = np.sign(vuelta(puntos))
        for q in (puntos, *mas): # todos hacia el mismo lado: si se enciman, se suman
            ruta.addPoly([skia.Point(float(x), float(y)) for x, y in (q if vuelta(q) * rumbo >= 0 else q[::-1])], True)
        for q in menos:
            hueco.addPoly([skia.Point(float(x), float(y)) for x, y in q], True)

        def pinta(lienzo):
            lienzo.drawPath(ruta, skia.Paint(AntiAlias=True))
            if menos:
                lienzo.drawPath(hueco, skia.Paint(AntiAlias=True, BlendMode=skia.BlendMode.kClear))

        return self.dibuja(np.concatenate([puntos, *mas]), margen, pinta)

    def linea(self, puntos, grueso, cerrada=False, punta=(.2, .25), minimo=.12, vivo=.0, margen=4):
        """Zona de una línea de tinta. `grueso` es un número o una lista; `punta` afila los extremos."""
        p = densa(puntos, cerrada, cada=max(1.2, 1.5 / self.e))
        n = len(p)
        w = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(grueso)), np.atleast_1d(grueso)).astype(float)
        w *= 1 + (self.trazo - 1) * np.clip((14 - w) / 7, 0, 1)
        if vivo:
            c = normales(p, cerrada)
            w *= 1 + vivo * np.clip(c @ np.array([.62, .78]) * (1 if vuelta(p) > 0 else -1), -.7, 1)
        if not cerrada and punta:
            t = np.linspace(0, 1, n)
            a, b = punta
            w *= np.minimum(1, minimo + (1 - minimo) * (np.sin(np.clip(t / max(a, 1e-6), 0, 1) * np.pi / 2) if a else 1))
            w *= np.minimum(1, minimo + (1 - minimo) * (np.sin(np.clip((1 - t) / max(b, 1e-6), 0, 1) * np.pi / 2) if b else 1))
        q = np.vstack([p, p[:1]]) if cerrada else p
        w = np.append(w, w[0]) if cerrada else w

        def pinta(lienzo):
            pluma = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeCap=skia.Paint.kRound_Cap)
            for i in range(len(q) - 1):
                pluma.setStrokeWidth(float((w[i] + w[i + 1]) / 2))
                lienzo.drawLine(float(q[i, 0]), float(q[i, 1]), float(q[i + 1, 0]), float(q[i + 1, 1]), pluma)

        return self.dibuja(p, margen + float(np.max(w)) * self.e, pinta)

    # --- poner color ---

    def cruce(self, z, dentro):
        """La mancha de `z`, recortada por otra zona."""
        if dentro is None:
            return z.m
        m = np.zeros_like(z.m)
        x0, y0 = max(z.x0, dentro.x0), max(z.y0, dentro.y0)
        x1, y1 = min(z.x0 + z.ancho, dentro.x0 + dentro.ancho), min(z.y0 + z.alto, dentro.y0 + dentro.alto)
        if x1 > x0 and y1 > y0:
            a, b = np.s_[y0 - z.y0:y1 - z.y0, x0 - z.x0:x1 - z.x0], np.s_[y0 - dentro.y0:y1 - dentro.y0, x0 - dentro.x0:x1 - dentro.x0]
            m[a] = z.m[a] * dentro.m[b]
        return m

    @staticmethod
    def recorta(z, datos, q):
        """Lo que `datos` (de la zona z) vale en la zona q."""
        i = np.clip(np.arange(q.alto) + q.y0 - z.y0, 0, z.alto - 1)
        j = np.clip(np.arange(q.ancho) + q.x0 - z.x0, 0, z.ancho - 1)
        return datos[i][:, j]

    def pon(self, z, color, opaco=1.0, dentro=None, modo='normal'):
        """Pinta la zona. Modos: normal, multiplica (sombra) y suma (luz)."""
        m = self.cruce(z, dentro) * opaco
        color = hexa(color) if isinstance(color, str) else color
        v = self.c[z.vista]
        if modo == 'normal':
            a = (z.x0, z.y0, z.x0 + z.ancho, z.y0 + z.alto)
            b = self.caja or a
            self.caja = (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))
        if modo == 'normal':
            a = m[..., None]
            v[..., :3] = v[..., :3] * (1 - a) + color * a
            v[..., 3] = v[..., 3] * (1 - m) + m
        elif modo == 'multiplica':
            v[..., :3] *= 1 - m[..., None] * (1 - color)
        elif modo == 'suma':
            v[..., :3] = v[..., :3] + m[..., None] * color * (v[..., 3:] - np.minimum(v[..., :3], v[..., 3:]))
        elif modo == 'sobre':
            a = m[..., None] * (v[..., 3:] > 0)
            v[..., :3] = v[..., :3] * (1 - a) + color * a * v[..., 3:]
        return z

    def tinta(self, puntos, grueso=3.0, color='#3a2014', cerrada=False, punta=(.2, .25), vivo=.35, dentro=None, opaco=1.0, modo='normal', minimo=.12):
        z = self.linea(puntos, grueso, cerrada, punta, minimo, vivo if cerrada else 0)
        return self.pon(z, color, opaco, dentro, modo)

    def sombra(self, z, dx=5, dy=8, suave=7, fuerza=.5, color='#5a3550', dentro=None):
        """Sombra que esta forma deja sobre lo que ya está pintado."""
        k = suave * self.e
        b = int(3 * k + max(abs(dx), abs(dy)) * self.e) + 2
        x0, y0 = max(z.x0 - b, 0), max(z.y0 - b, 0)
        x1, y1 = min(z.x0 + z.ancho + b, self.W), min(z.y0 + z.alto + b, self.H)
        m = np.zeros((y1 - y0, x1 - x0), np.float32)
        m[z.y0 - y0:z.y0 - y0 + z.alto, z.x0 - x0:z.x0 - x0 + z.ancho] = z.m
        mueve = np.float32([[1, 0, dx * self.e], [0, 1, dy * self.e]])
        m = cv2.GaussianBlur(cv2.warpAffine(m, mueve, (m.shape[1], m.shape[0])), (0, 0), max(k, .6))
        self.pon(Zona(self, x0, y0, m), hexa(color), fuerza, dentro, 'multiplica')

    # --- modelar ---

    def infla(self, z, redondo=1.0, tope=420):
        """Normales de la forma inflada como globo."""
        h, w = z.m.shape
        k = max(max(h, w) / tope, 1)
        medidas = [(max(int(h / k / q), 4) + 2, max(int(w / k / q), 4) + 2) for q in (16, 8, 4, 2, 1)]
        f = None
        for i, (a, b) in enumerate(medidas):
            m = np.zeros((a, b), np.float32)
            m[1:-1, 1:-1] = cv2.resize(z.m, (b - 2, a - 2), interpolation=cv2.INTER_AREA)
            f = np.zeros((a, b), np.float32) if f is None else cv2.resize(f, (b, a), interpolation=cv2.INTER_LINEAR) * 4
            f *= m > .5
            f = _relaja(f, m, 200 if i == 0 else 40)
        alto = cv2.GaussianBlur(np.sqrt(np.maximum(f, 0)), (0, 0), 1.1)[1:-1, 1:-1]
        alto = cv2.GaussianBlur(cv2.resize(alto, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), max(k * .8, .5)) * k * redondo
        return self.normal(alto)

    @staticmethod
    def normal(alto):
        gx, gy = cv2.Sobel(alto, cv2.CV_32F, 1, 0) / 8, cv2.Sobel(alto, cv2.CV_32F, 0, 1) / 8
        l = np.sqrt(gx * gx + gy * gy + 1)
        return np.dstack([-gx / l, -gy / l, 1 / l])

    def placa(self, z, bisel=12, fuerza=1.0, suave=.35):
        """Normales de una pieza plana con la orilla biselada."""
        d = cv2.distanceTransform((z.m > .5).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
        b = bisel * self.e
        t = np.clip(d / b, 0, 1)
        return self.normal(cv2.GaussianBlur((np.sin(t * np.pi / 2) * b * fuerza).astype(np.float32), (0, 0), max(b * suave * .5, .6)))

    def tubo(self, z, eje, ancho):
        """Normales de un tubo que sigue `eje`; devuelve también el avance (0 a 1) y el costado (−1 a 1)."""
        eje = densa(eje, cada=3)
        s = np.linspace(0, 1, len(eje))
        S, D, vx, vy = mas_cerca(*z.xy, eje.astype(np.float32), s.astype(np.float32))
        w = np.interp(S, np.linspace(0, 1, np.size(ancho)), np.atleast_1d(ancho)).astype(np.float32) / 2
        t = np.clip(D / w, -1, 1)
        vx, vy = vx / w, vy / w
        q = vx * vx + vy * vy
        c = np.sqrt(np.maximum(1 - q * .96, 0))
        r = np.sqrt(np.maximum(q, 1))
        return np.dstack([vx / r, vy / r, c]).astype(np.float32), S, t

    # --- sombrear ---

    def tono(self, z, N, mat, sube=0.0):
        """Valor de luz, de 0 a 1, y el brillo que va encima."""
        mat = materia(mat)
        d = N @ LUZ.astype(np.float32)
        t = .5 + .47 * mat.contraste * d - .02
        if mat.metal:
            rx, ry = 2 * N[..., 2] * N[..., 0], 2 * N[..., 2] * N[..., 1]
            cielo = paso(.15, -.75, ry - .25 * rx)
            franja = np.exp(-((ry + .42 - .2 * rx) / .16)**2) * .5
            tierra = paso(.2, .95, ry + .2 * rx)
            espejo_ = .30 + .42 * cielo + franja + .24 * tierra - .30 * np.exp(-((ry - .22 - .15 * rx) / .2)**2)
            nx = N[..., 0]
            llano = paso(.95, .35, np.abs(N[..., 1]))
            bandas = .34 * np.exp(-((nx + .50) / .15)**2) - .16 * np.exp(-((nx + .12) / .16)**2) - .05 * np.exp(-(
                (nx - .55) / .22)**2) + .20 * np.exp(-((nx - .90) / .06)**2)
            t = t * (1 - mat.metal) + espejo_ * mat.metal + mat.metal * (.12 * d + bandas * llano)
        t = t + sube
        if mat.agua:
            t = t + mat.agua * ruido(*z.m.shape, 60 * self.e, self.semilla())
        if mat.escalones:
            n = 5
            q = t * n
            f = np.floor(q)
            t = t * (1 - mat.escalones) + mat.escalones * (f + paso(.25, .75, q - f)) / n
        brillo = 0
        if mat.brillo:
            h = LUZ + [0, 0, 1]
            h /= np.linalg.norm(h)
            brillo = mat.brillo * paso(.35, .8, np.maximum(N @ h.astype(np.float32), 0)**mat.fino)
        return t, brillo

    def filo(self, z, ancho=5, luz=.22, sombra=.2):
        """Canto iluminado arriba a la izquierda y sombreado abajo a la derecha."""

        def corre(dx, dy):
            mueve = np.float32([[1, 0, dx * self.e], [0, 1, dy * self.e]])
            m = cv2.warpAffine(z.m, mueve, (z.ancho, z.alto))
            return cv2.GaussianBlur(m, (0, 0), max(ancho * .38 * self.e, .5))

        return luz * np.clip(1 - corre(ancho * .62, ancho * .78), 0, 1) - sombra * np.clip(1 - corre(-ancho * .62, -ancho * .78), 0, 1)

    def color(self, z, N, mat, sube=0.0, filo=None, rebote=True):
        """Color de cada punto de la zona, según su materia y su luz."""
        mat = materia(mat)
        t, brillo = self.tono(z, N, mat, sube)
        if filo:
            t = t + self.filo(z, *filo)
        color = mat.tabla[(np.clip(t, 0, 1) * (len(mat.tabla) - 1)).astype(np.int32)]
        if mat.rebote is not None and rebote:
            r = mat.fuerza_rebote * paso(.45, 1, 1 - N[..., 2]) * paso(.05, .8, N @ np.array([.55, .62, .2], np.float32))
            color = color * (1 - r[..., None]) + mat.rebote * r[..., None]
        if mat.brillo:
            color = color + (1 - color) * np.asarray(brillo)[..., None]
        return color.astype(np.float32)

    def pinta(self, z, N, mat, sube=0.0, filo=None, rebote=True, dentro=None, opaco=1.0):
        """Colorea la zona con su materia y su luz."""
        return self.pon(z, self.color(z, N, mat, sube, filo, rebote), opaco, dentro)

    # --- formas completas ---

    def forma(self,
              puntos,
              mat,
              vol='infla',
              tinta=3.2,
              sombra=(4, 7, 6, .45),
              filo=(5, .16, .14),
              sube=0.0,
              menos=(),
              redondo=1.0,
              bisel=12,
              vivo=.45,
              color_tinta=None,
              dentro=None):
        """Forma con volumen: su sombra, su color, su canto y su línea."""
        z = self.mancha(puntos, menos=menos)
        if sombra:
            self.sombra(z, *sombra, dentro=dentro)
        N = vol if isinstance(
            vol, np.ndarray) else self.infla(z, redondo) if vol == 'infla' else self.placa(z, bisel, redondo) if vol == 'placa' else plano(z, vol)
        self.pinta(z, N, mat, sube, filo, dentro=dentro)
        if tinta:
            for q in (puntos, *menos):
                self.tinta(q, tinta, color_tinta or materia(mat).tinta, cerrada=True, vivo=vivo, dentro=dentro)
        return z

    def cinta(self,
              eje,
              ancho,
              mat,
              tinta=3.0,
              sombra=(4, 7, 6, .45),
              filo=(4, .1, .1),
              sube=0.0,
              tapas=(True, True),
              color_tinta=None,
              dentro=None,
              redondas=True,
              nace=0.0):
        """Tubo de ancho variable (raíces, ramas, alambre). Con `nace`, el arranque se funde con lo que hay debajo."""
        eje = densa(eje, cada=3)
        w = np.interp(np.linspace(0, 1, len(eje)), np.linspace(0, 1, np.size(ancho)), np.atleast_1d(ancho)) / 2
        n = normales(eje)
        a, b = eje + n * w[:, None], eje - n * w[:, None]
        fin, ini = _tapa(eje[-1], n[-1], w[-1]) if redondas else a[-1:], _tapa(eje[0], -n[0], w[0]) if redondas else b[:1]
        borde = np.concatenate([a, fin, b[::-1], ini])
        giro = np.linalg.norm(np.gradient(np.gradient(eje, axis=0), axis=0), axis=1) / 9
        cerrado = tapas == (True, True) and not nace and np.max(giro * w) > .8
        z = self.linea(eje, 2 * w, punta=None) if cerrado else self.mancha(borde)
        N, S, T = self.tubo(z, eje, ancho)
        if nace:
            z.m = z.m * paso(nace * .15, nace, S)
        if sombra:
            self.sombra(z, *sombra, dentro=dentro)
        self.pinta(z, N, mat, sube, filo, dentro=dentro)
        if tinta:
            c = color_tinta or materia(mat).tinta
            fino = lambda v: tinta * np.clip(2 * v / (tinta * 2.6), .42, 1)
            if nace:
                i = int(len(a) * nace * .55)
                q = np.concatenate([a[i:], fin, b[i:][::-1]])
                self.tinta(q,
                           _parejo(q, np.concatenate([fino(w[i:]), fino(np.full(len(fin), w[-1])),
                                                      fino(w[i:])[::-1]])),
                           c,
                           punta=(.16, .16),
                           dentro=dentro)
            elif cerrado:
                for q in self.orilla(z):
                    self.tinta(q, tinta, c, cerrada=True, vivo=.45, dentro=dentro)
            elif tapas == (True, True):
                self.tinta(borde,
                           _parejo(borde, np.concatenate([fino(w),
                                                          fino(np.full(len(fin), w[-1])),
                                                          fino(w)[::-1],
                                                          fino(np.full(len(ini), w[0]))])),
                           c,
                           cerrada=True,
                           vivo=.45,
                           dentro=dentro)
            else:
                q = np.concatenate([a, fin, b[::-1]]) if tapas[1] else np.concatenate([b[::-1], ini, a]) if tapas[0] else None
                for linea in ([q] if q is not None else [a, b]):
                    self.tinta(linea, tinta, c, punta=(.03, .03), dentro=dentro)
        z.S, z.T, z.eje, z.w, z.borde = S, T, eje, w, borde
        return z

    def orilla(self, z):
        """Contornos de una zona, como líneas del dibujo."""
        lineas, _ = cv2.findContours((np.pad(z.m, 1) > .5).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        k = np.exp(-np.linspace(-2, 2, 11)**2)
        salida = []
        for c in lineas:
            q = c[:, 0, :].astype(float)
            if len(q) >= 24:
                q = np.stack([np.convolve(np.pad(q[:, i], 5, mode='wrap'), k / k.sum(), 'valid') for i in (0, 1)], 1)
                salida.append((q + [z.x0 - .5, z.y0 - .5]) / self.e + self.o)
        return salida

    # --- juntar capas ---

    def zona_de(self, capa):
        x0, y0, x1, y1 = capa.caja
        return Zona(self, x0, y0, capa.c[y0:y1, x0:x1, 3].copy())

    def pega(self, capa, contorno=0, sombra=None, color='#2a1610', opaco=1.0, parte=None, dentro=None):
        """Pone una capa encima, con su línea de fuera. `parte` es una zona que dice qué pedazo de la capa se pega."""
        z = self.zona_de(capa)
        if contorno:
            z = self.contorno(z, contorno, color, sombra)
        elif sombra:
            self.sombra(z, *sombra, dentro=dentro)
        x0, y0, x1, y1 = capa.caja if parte is None else (parte.x0, parte.y0, parte.x0 + parte.ancho, parte.y0 + parte.alto)
        q = Zona(self, x0, y0, np.ones((y1 - y0, x1 - x0), np.float32) if parte is None else parte.m)
        f = capa.c[y0:y1, x0:x1] * (self.cruce(q, dentro) * opaco)[..., None]
        v = self.c[y0:y1, x0:x1]
        v[...] = v * (1 - f[..., 3:]) + f
        a, b = (x0, y0, x1, y1), self.caja or (x0, y0, x1, y1)
        self.caja = (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))
        return z

    def contorno(self, z, grueso, color, sombra=None, vivo=.42):
        """Línea de fuera, más gruesa del lado de la sombra."""
        b = int(grueso * 2 * self.e) + 4
        m = np.zeros((min(z.y0 + z.alto + b, self.H) - max(z.y0 - b, 0), min(z.x0 + z.ancho + b, self.W) - max(z.x0 - b, 0)), np.float32)
        x0, y0 = max(z.x0 - b, 0), max(z.y0 - b, 0)
        m[z.y0 - y0:z.y0 - y0 + z.alto, z.x0 - x0:z.x0 - x0 + z.ancho] = z.m
        d = cv2.distanceTransform((m < .5).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
        s = cv2.GaussianBlur(d, (0, 0), max(grueso * .8 * self.e, 1))
        gx, gy = cv2.Sobel(s, cv2.CV_32F, 1, 0), cv2.Sobel(s, cv2.CV_32F, 0, 1)
        l = np.sqrt(gx * gx + gy * gy) + 1e-6
        ancho = grueso * self.e * (1 + vivo * np.clip((gx * .55 + gy * .8) / l, -.8, 1))
        ancho = cv2.GaussianBlur(ancho.astype(np.float32), (0, 0), max(grueso * 1.2 * self.e, 1))
        fuera = Zona(self, x0, y0, cv2.GaussianBlur(np.clip(ancho - d + .5, 0, 1).astype(np.float32), (0, 0), .7))
        if sombra:
            self.sombra(fuera, *sombra)
        self.pon(fuera, color)
        return fuera

    # --- luces ---

    def halo(self, z, suave, color, fuerza):
        """Resplandor detrás de lo pintado."""
        k = suave * self.e
        b = int(3 * k) + 2
        x0, y0, x1, y1 = max(z.x0 - b, 0), max(z.y0 - b, 0), min(z.x0 + z.ancho + b, self.W), min(z.y0 + z.alto + b, self.H)
        m = np.zeros((y1 - y0, x1 - x0), np.float32)
        m[z.y0 - y0:z.y0 - y0 + z.alto, z.x0 - x0:z.x0 - x0 + z.ancho] = z.m
        q = max(int(k / 6), 1)
        chico = cv2.GaussianBlur(cv2.resize(m, None, fx=1 / q, fy=1 / q, interpolation=cv2.INTER_AREA), (0, 0), k / q)
        m = cv2.resize(chico, (m.shape[1], m.shape[0]), interpolation=cv2.INTER_CUBIC).clip(0, 1) * fuerza
        v = self.c[y0:y1, x0:x1]
        libre = (1 - v[..., 3:]) * m[..., None]
        v[..., :3] += hexa(color) * libre
        v[..., 3:] += libre

    def destello(self, x, y, r, color='#fffbe6', opaco=1.0, fino=.09):
        """Estrella de cuatro puntas."""
        p = []
        for i in range(8):
            a = i * np.pi / 4
            q = r * ((1.0 if i % 4 == 0 else .74) if i % 2 == 0 else fino * 1.5)
            p.append([x + q * np.sin(a), y - q * np.cos(a)])
        p = np.array(p)
        borde = []
        for i in range(8):
            a, b = p[i], p[(i + 1) % 8]
            t = np.linspace(0, 1, 10, endpoint=False)[:, None]
            c = (a + b) / 2 * .72 + np.array([x, y]) * .28
            borde.append((1 - t)**2 * a + 2 * t * (1 - t) * c + t * t * b)
        z = self.mancha(np.concatenate(borde))
        self.brillo(elipse(x, y, r * .3), r * .22, color, .55 * opaco)
        self.pon(z, color, opaco)

    def brillo(self, puntos, suave, color, fuerza):
        """Luz difusa encima de lo que haya, también en lo vacío."""
        z = self.mancha(puntos, margen=suave * 3 * self.e + 4)
        z.m = cv2.GaussianBlur(z.m, (0, 0), max(suave * self.e, .6))
        self.pon(z, color, fuerza)

    # --- salida ---

    def imagen(self, px=None):
        """Lámina terminada en RGBA, a su tamaño."""
        px = px or self.px
        alto = round(self.alto * px / self.ancho)
        c = cv2.resize(self.c, (px, alto), interpolation=cv2.INTER_AREA)
        a = c[..., 3:]
        rgb = np.where(a > 1e-4, c[..., :3] / np.maximum(a, 1e-4), 0)
        fina = rgb + .35 * (rgb - cv2.GaussianBlur(rgb, (0, 0), .8)) * (a > .98)
        return (np.clip(np.dstack([fina, a]), 0, 1) * 255 + .5).astype(np.uint8)

    def encuadra(self, margen=.045, crece=(.86, 1.18), fijo=None):
        """Centra el dibujo y lo ajusta al lienzo con el mismo respiro en sus lados más largos. Los resplandores se apagan en ese
        respiro: si llegaran a la orilla, se verían cortados.

        `fijo` es (escala, x, y): lo usan las piezas de una misma familia, para quedar del mismo tamaño."""
        if fijo:
            k, cx, cy = fijo[0], (fijo[1] - self.o[0]) * self.e, (fijo[2] - self.o[1]) * self.e
            return self._mueve(k, cx, cy)
        a = self.c[..., 3] > .5
        ys, xs = np.nonzero(a.any(1))[0], np.nonzero(a.any(0))[0]
        w, h = xs[-1] - xs[0], ys[-1] - ys[0]
        k = float(np.clip(min(self.W * (1 - 2 * margen) / w, self.H * (1 - 2 * margen) / h), *crece))
        self._mueve(k, (xs[0] + xs[-1]) / 2, (ys[0] + ys[-1]) / 2)
        x, y = (np.clip((np.minimum(np.arange(n), n - 1 - np.arange(n))) / (n * margen), 0, 1) for n in (self.W, self.H))
        cerca = np.minimum(x[None], y[:, None])
        self.c *= np.maximum(cerca * cerca * (3 - 2 * cerca), np.clip(self.c[..., 3] * 4 - 2, 0, 1))[..., None].astype(np.float32)
        return self

    def _mueve(self, k, cx, cy):
        self.c = cv2.warpAffine(self.c,
                                np.float32([[k, 0, self.W / 2 - k * cx], [0, k, self.H / 2 - k * cy]]), (self.W, self.H),
                                flags=cv2.INTER_CUBIC).clip(0, 1)
        self.caja = (0, 0, self.W, self.H)
        return self

    def guarda(self, archivo, px=None):
        cv2.imwrite(archivo, cv2.cvtColor(self.imagen(px), cv2.COLOR_RGBA2BGRA))


def plano(z, n=(0, 0, 1)):
    n = np.asarray(n, np.float32)
    return np.broadcast_to(n / np.linalg.norm(n), (*z.m.shape, 3))


def vuelta(p):
    """Positivo si la vuelta va como las manecillas (con la y hacia abajo)."""
    q = np.roll(p, -1, 0)
    return float(np.sum(p[:, 0] * q[:, 1] - q[:, 0] * p[:, 1])) * -1


def _parejo(p, valores, n=200):
    """Valores de cada punto, repartidos parejos por el largo de la línea."""
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    return np.interp(np.linspace(0, s[-1], n), s, valores)


def _tapa(c, n, w, pasos=16):
    a = np.linspace(0, np.pi, pasos + 2)[1:-1, None]
    t = np.array([n[1], -n[0]])
    return c + w * (np.cos(a) * n + np.sin(a) * t)
