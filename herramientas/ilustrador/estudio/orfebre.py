"""Piezas torneadas, gemas, grabado, filigrana, trenzas y cadenas."""
import cv2
import numpy as np
from numba import njit, prange

from lamina import TAU, Zona, curva, densa, elipse, espiral, materia, normales, paso, rampa, vuelta
from naturaleza import de_tabla


@njit(parallel=True, cache=True, fastmath=True)
def _tornea(X, Y, cx, R, A, k):
    """Qué aro del torno se ve en cada punto: avance por el perfil y seno y coseno de la vuelta."""
    h, w = X.shape
    V, S, C = np.full((h, w), -1.0, np.float32), np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)
    ca = np.sqrt(1 - k * k)
    n = len(R)
    for j in prange(h):
        for i in range(w):
            dx, y = X[j, i] - cx, Y[j, i]
            mejor = -1e18
            fa, va = 0.0, False
            for q in range(n):
                r = R[q]
                ok = r > abs(dx)
                if ok:
                    c = np.sqrt(r * r - dx * dx)
                    f = A[q] + k * c - y
                else:
                    c, f = 0.0, A[q] - y
                if q > 0 and (ok or va) and ((f >= 0) != (fa >= 0)):
                    t = fa / (fa - f + 1e-12)
                    rr = R[q - 1] + t * (r - R[q - 1])
                    aa = A[q - 1] + t * (A[q] - A[q - 1])
                    cc = np.sqrt(max(rr * rr - dx * dx, 0.0))
                    z = -aa * k / ca + cc * ca
                    if z > mejor:
                        mejor = z
                        V[j, i] = (q - 1 + t) / (n - 1)
                        S[j, i] = max(-1.0, min(1.0, dx / max(rr, 1e-6)))
                        C[j, i] = cc / max(rr, 1e-6)
                fa, va = f, ok
    return V, S, C


class Torno:
    """Pieza torneada vista de frente y un poco desde arriba. `perfil`: puntos (radio, altura) de arriba abajo."""

    def __init__(self, cx, perfil, k=.16, n=260):
        p = np.asarray(perfil, float)
        s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
        t = np.linspace(0, s[-1], n)
        self.cx, self.k = cx, k
        self.R, self.A = np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])
        self.s = s / s[-1]
        dr, da = np.gradient(self.R), np.gradient(self.A)
        l = np.hypot(dr, da) + 1e-9
        q = np.ones(5) / 5
        self.nr, self.ny = [np.convolve(np.pad(v / l, 2, mode='edge'), q, 'valid') for v in (da, -dr)]

    def en(self, altura):
        """Avance por el perfil a cierta altura del dibujo."""
        return float(np.interp(altura, self.A, np.linspace(0, 1, len(self.A))))

    def punto(self, v, vuelta):
        """Del torno al dibujo: `v` de 0 a 1 por el perfil, `vuelta` en grados (0 es el frente)."""
        v, g = np.broadcast_arrays(np.asarray(v, float), np.radians(np.asarray(vuelta, float)))
        t = np.linspace(0, 1, len(self.R))
        r, a = np.interp(v, t, self.R), np.interp(v, t, self.A)
        return np.stack([self.cx + r * np.sin(g), a + self.k * r * np.cos(g)], -1)

    def aro(self, v, de=-90, a=90, n=80):
        return self.punto(v, np.linspace(de, a, n))

    def zona(self, L):
        cerca_ = np.interp(np.linspace(0, 1, 700), np.linspace(0, 1, len(self.R)), np.arange(len(self.R)))
        i = np.arange(len(self.R))
        z = L.mancha(
            *[elipse(self.cx, a, max(r, .5), max(self.k * r, .3), n=90) for r, a in zip(np.interp(cerca_, i, self.R), np.interp(cerca_, i, self.A))])
        V, S, C = _tornea(*z.xy, self.cx, self.R, self.A, self.k)
        malo = V < 0
        if malo.any() and not malo.all():
            V[malo] = 0
            S[malo] = np.clip((z.xy[0][malo] - self.cx) / max(self.R[0], 1), -1, 1)
        t = np.linspace(0, 1, len(self.R))
        nr, ny = np.interp(V, t, self.nr), np.interp(V, t, self.ny)
        ca = np.sqrt(1 - self.k**2)
        N = np.dstack([nr * S, ny * ca + nr * C * self.k, -ny * self.k + nr * C * ca]).astype(np.float32)
        N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-6
        N[..., 2] = np.maximum(N[..., 2], .02)
        z.V, z.S, z.C, z.N = V, S, C, N
        return z

    def banda(self, z, v0, v1):
        """La parte de la zona entre dos alturas del perfil."""
        g = np.maximum(np.hypot(np.gradient(z.V, axis=0), np.gradient(z.V, axis=1)), 1e-5)
        m = np.clip((z.V - v0) / g + .5, 0, 1) * np.clip((v1 - z.V) / g + .5, 0, 1)
        q = Zona.__new__(Zona)
        q.__dict__.update(z.__dict__)
        q.m = (z.m * m).astype(np.float32)
        return q


def torneado(L, torno, mat, tinta=3.4, sombra=(5, 9, 8, .45), filo=(6, .10, .12), aros=(), sube=0.0, contorno=True):
    """Pinta una pieza torneada entera con sus aros marcados."""
    z = torno.zona(L)
    if sombra:
        L.sombra(z, *sombra)
    L.pinta(z, z.N, mat, sube, filo)
    c = materia(mat).tinta
    for v in aros:
        q = torno.aro(v)
        L.tinta(q + [0, tinta * .8], tinta * .7, de_tabla(mat, .9), dentro=z, opaco=.55, punta=(.3, .3))
        L.tinta(q, tinta * .8, c, dentro=z, punta=(.12, .12))
    if contorno:
        borde(L, z, tinta, c)
    return z


def vetas(L, torno, z, mat, v0, v1, n=18, grueso=2.2, semilla=5, abre=78, onda=5, opaco=.7):
    """Vetas de madera que bajan por la pieza torneada; se juntan hacia las orillas, como pide la vuelta."""
    r = np.random.default_rng(semilla)
    clara, oscura = de_tabla(mat, .74), materia(mat).tinta
    for k in range(n):
        g0 = -abre + 2 * abre * (k + .5) / n + r.uniform(-3, 3)
        a = v0 + r.uniform(0, .3) * (v1 - v0)
        while a < v1 - .02:
            b = min(a + r.uniform(.25, .7) * (v1 - v0), v1)
            v = np.linspace(a, b, 40)
            q = torno.punto(v, g0 + onda * np.sin(v * 9 + k * 1.7) + r.uniform(-2, 2))
            g = grueso * r.uniform(.5, 1.0)
            L.tinta(q + [g * .8, g * .4], g * .8, clara, punta=(.3, .5), dentro=z, opaco=opaco * .55)
            L.tinta(q, g, oscura, punta=(.3, .5), dentro=z, opaco=opaco)
            a = b + r.uniform(.05, .3) * (v1 - v0)


def boca(L, cx, y, r, grueso, k, mat_aro='oro', mat_dentro='raiz', tinta=3.2, hondo=.62):
    """La boca de una copa: el grueso del borde y la pared de adentro, que se oscurece hacia el fondo."""
    fuera, dentro = elipse(cx, y, r, r * k), elipse(cx, y + grueso * k * .35, r - grueso, (r - grueso) * k)
    z = L.mancha(fuera)
    X, Y = z.xy
    g = np.arctan2((Y - y) / k, X - cx)
    N = np.dstack([.35 * np.cos(g), .35 * np.sin(g) * k - .75, np.full_like(X, .55)])
    L.pinta(z, (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32), mat_aro, filo=(2.5, .2, .1))
    d = L.mancha(dentro)
    X, Y = d.xy
    u, v = (X - cx) / (r - grueso), (Y - y) / ((r - grueso) * k)
    t = np.clip(.40 + .20 * u - .38 * v - .10 * np.abs(u)**3, .02, .9)
    tabla = materia(mat_dentro).tabla
    L.pon(d, tabla[(t * 511).astype(int)])
    fondo = L.mancha(elipse(cx, y + (r - grueso) * k * hondo, (r - grueso) * .86, (r - grueso) * k * .62), margen=24 * L.e)
    fondo.m = cv2.GaussianBlur(fondo.m, (0, 0), 7 * L.e)
    L.pon(fondo, tabla[14], .75, dentro=d)
    L.tinta(dentro, tinta * .8, materia(mat_aro).tinta, cerrada=True, vivo=-.3)
    L.tinta(elipse(cx, y + grueso * k * .1, r - grueso * .35, (r - grueso * .35) * k, de=195, a=290), tinta * .7, '#fff8dc', opaco=.85)
    return z, d


def borde(L, z, tinta, color, vivo=.45):
    for q in L.orilla(z):
        L.tinta(q, tinta, color, cerrada=True, vivo=vivo)


def grabado(L, q, grueso, mat, dentro=None, punta=(.15, .3), opaco=1.0, cerrada=False):
    """Surco tallado: línea oscura con su canto de luz abajo a la derecha."""
    L.tinta(q + np.array([grueso * .45, grueso * .55]),
            grueso * .8,
            de_tabla(mat, .93),
            dentro=dentro,
            punta=punta,
            opaco=.6 * opaco,
            cerrada=cerrada,
            vivo=0)
    return L.tinta(q, grueso, materia(mat).tinta, dentro=dentro, punta=punta, opaco=.92 * opaco, cerrada=cerrada, vivo=0)


def filigrana(L, q, ancho, mat='oro', tinta=2.0, sombra=(1.5, 3, 2.5, .5), dentro=None, bola=0):
    """Alambre labrado que se levanta de la pieza; puede acabar en bolita."""
    z = L.cinta(q, ancho, mat, tinta, sombra, filo=None, dentro=dentro)
    if bola:
        perla(L, *q[-1], bola, mat, tinta, sombra, dentro)
    return z


def perla(L, x, y, r, mat='oro', tinta=2.0, sombra=(1.5, 3, 2.5, .5), dentro=None):
    p = elipse(x, y, r, n=48)
    z = L.mancha(p)
    if sombra:
        L.sombra(z, *sombra, dentro=dentro)
    X, Y = z.xy
    nx, ny = (X - x) / r, (Y - y) / r
    q = np.minimum(nx * nx + ny * ny, .98)
    L.pinta(z, np.dstack([nx, ny, np.sqrt(1 - q)]).astype(np.float32), mat, dentro=dentro)
    L.tinta(p, tinta, materia(mat).tinta, cerrada=True, vivo=.4, dentro=dentro)
    return z


GEMAS = {
    'esmeralda': ['#07361f', '#0d6b3a', '#1fa257', '#54d07c', '#a9f3ae', '#f0fff0'],
    'ambar': ['#5b1f06', '#a3440d', '#df7a1a', '#f9ad3b', '#ffdb7a', '#fff8dc'],
    'zafiro': ['#0c1550', '#1d349c', '#3a63da', '#6d9cf6', '#b3d6ff', '#f4fbff'],
    'amatista': ['#2a0f55', '#542a9c', '#8450d2', '#b083f0', '#dcc2ff', '#fbf4ff'],
}


def gema(L, puntos, color='esmeralda', tinta=2.6, sombra=(1, 2, 2, .35), mesa=.54, corona=.80, semilla=3, linea=1.0):
    """Gema tallada: mesa al centro, corona de facetas, luz que entra arriba y sale por abajo."""
    tabla = rampa(GEMAS[color])
    p = np.asarray(puntos, float)
    c = p.mean(0)
    n = len(p)
    r = np.random.default_rng(semilla)
    z = L.mancha(p)
    if sombra:
        L.sombra(z, *sombra)
    medio = (p + np.roll(p, -1, 0)) / 2
    B = c + (medio - c) * corona * 1.02
    M = c + (p - c) * mesa
    X, Y = z.xy
    alto = max(np.abs(p - c).max(0))
    caras = []
    for i in range(n):
        j = (i + 1) % n
        caras += [([p[i], p[j], B[i]], .25), ([p[i], B[i], M[i]], .0), ([p[j], B[i], M[j]], .0), ([M[i], B[i], M[j]], .12)]
    for q, extra in caras:
        q = np.array(q)
        d = q.mean(0) - c
        d = d / alto
        luz = .44 - .30 * (d[0] * .55 + d[1] * .75) + r.uniform(-.11, .11) - extra * .35 + .30 * paso(.35, .85, d[1] * .8 + d[0] * .35)
        f = L.mancha(q)
        L.pon(f, tabla[int(np.clip(luz, .04, .97) * 511)])
    f = L.mancha(M)
    fx, fy = f.xy
    g = ((fx - c[0]) * .45 + (fy - c[1]) * .9) / (alto * mesa)
    L.pon(f, tabla[(np.clip(.50 + .24 * g + .10 * np.sin(g * 5 + 1), 0, 1) * 511).astype(int)])
    claro = tabla[470]
    for i in range(n):
        j = (i + 1) % n
        for a, b, o in ((p[i], B[i], .35), (p[j], B[i], .35), (M[i], M[j], .75), (M[i], B[i], .5), (M[j], B[i], .5)):
            L.tinta(np.array([a, b]), linea, claro, punta=None, dentro=z, opaco=o)
    a, b = M.min(0), M.max(0)
    t = b - a
    L.pon(L.mancha(np.array([a + t * [.20, .16], a + t * [.52, .10], a + t * [.34, .46], a + t * [.16, .50]])), '#ffffff', .78, dentro=f)
    L.pon(L.mancha(np.array([a + t * [.60, .10], a + t * [.70, .12], a + t * [.46, .52], a + t * [.41, .50]])), '#ffffff', .5, dentro=f)
    L.tinta(p, tinta, tabla[10], cerrada=True, vivo=.4)
    return z


def trenza(L, eje, ancho, mat='raiz', cabos=2, vueltas=4, grueso=.62, tinta=3.0, sombra=(4, 7, 6, .5), afina=(1, 1), vetas=2, semilla=20):
    """Cabos que se enroscan uno en otro: cada uno se pinta entero y se cruza por delante solo donde le toca."""
    from naturaleza import corteza
    eje = densa(eje, cada=2.5)
    n = normales(eje)
    s = np.linspace(0, 1, len(eje))
    w = np.interp(s, np.linspace(0, 1, len(afina)), afina) * ancho
    hechos = []
    for k in range(cabos):
        fase = TAU * (s * vueltas + k / cabos)
        q = eje + n * (np.sin(fase) * w * (1 - grueso))[:, None]
        capa = L.capa()
        z = corteza(capa, q, w[::max(len(w) // 14, 1)] * grueso, mat, tinta, None, vetas=vetas, largo=(.2, .45), semilla=semilla + k)
        largo = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
        z.frente = np.interp(z.S, largo / largo[-1], np.cos(fase)).astype(np.float32)
        hechos.append((capa, z))
    for i, (capa, z) in enumerate(hechos):
        L.pega(capa, sombra=sombra if i else None)
    for capa, z in hechos[:-1]:
        f = Zona(L, z.x0, z.y0, z.m * paso(.0, .55, z.frente))
        L.sombra(f, *sombra, dentro=hechos[-1][1])
        x0, y0, x1, y1 = capa.caja
        m = np.zeros((y1 - y0, x1 - x0), np.float32)
        m[z.y0 - y0:z.y0 - y0 + z.alto, z.x0 - x0:z.x0 - x0 + z.ancho] = z.frente > 0
        L.pega(capa, parte=Zona(L, x0, y0, m))
    return hechos


def cordon(L, eje, ancho, mat='oro', tinta=2.2, cada=1.05, sombra=(2, 4, 3, .45), dentro=None, cerrado=True):
    """Cordón torcido: gajos inclinados uno detrás de otro. `cerrado` si da la vuelta completa."""
    eje = densa(eje, cerrado, cada=1.5)
    n = normales(eje, cerrado)
    if cerrado:
        z = L.mancha(eje +
                     n * ancho / 2, menos=[eje -
                                           n * ancho / 2]) if vuelta(eje) * 1 > 0 else L.mancha(eje - n * ancho / 2, menos=[eje + n * ancho / 2])
        if z.m.max() < .5:
            z = L.mancha(eje -
                         n * ancho / 2, menos=[eje +
                                               n * ancho / 2]) if vuelta(eje) > 0 else L.mancha(eje + n * ancho / 2, menos=[eje - n * ancho / 2])
        if sombra:
            L.sombra(z, *sombra, dentro=dentro)
        N, _, _ = L.tubo(z, np.vstack([eje, eje[:2]]), ancho)
        L.pinta(z, N, mat, dentro=dentro)
        for s in (1, -1):
            L.tinta(eje + s * n * ancho / 2, tinta, materia(mat).tinta, cerrada=True, vivo=0, dentro=dentro)
    else:
        z = L.cinta(eje, ancho, mat, tinta, sombra, filo=None, dentro=dentro)
    m = max(int(len(eje) * 1.5 / (ancho * cada)), 2)
    d = int(ancho * .75 / 1.5)
    k = len(eje)
    for i in range(m):
        c = int(i / m * k)
        a, b = ((c - d) % k, (c + d) % k) if cerrado else (max(c - d, 0), min(c + d, k - 1))
        q = curva([eje[a] - n[a] * ancho * .52, eje[c], eje[b] + n[b] * ancho * .52], n=8)
        L.tinta(q + [tinta * .5, tinta * .5], tinta * .7, de_tabla(mat, .92), dentro=z, opaco=.55, punta=(.1, .1))
        L.tinta(q, tinta * .8, materia(mat).tinta, dentro=z, punta=(.05, .05))
    return z


def gallones(L, torno, z, mat, v0, v1, n=9, arco=.10, tinta=2.6, abre=84):
    """Gajos abombados alrededor de la panza de una pieza torneada, con la cabeza en arco."""
    paso_ = 2 * abre / n
    for g in np.linspace(-abre + paso_ / 2, abre - paso_ / 2, n):
        a, b = g - paso_ * .47, g + paso_ * .47
        t = np.linspace(0, 1, 18)
        cabeza = torno.punto(v0 + arco * (1 - np.sin(np.pi * t)**.7), a + (b - a) * t)
        baja = torno.punto(np.linspace(v0 + arco, v1, 24), b - (b - g) * .10 * np.linspace(0, 1, 24))
        sube_ = torno.punto(np.linspace(v1, v0 + arco, 24), a + (g - a) * .10 * np.linspace(1, 0, 24))
        p = np.concatenate([cabeza, baja[1:], sube_[:-1]])
        q = L.mancha(p)
        N = L.infla(q, .55) * [1, 1, 1] + L.recorta(z, z.N, q) * .9
        N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-6
        L.pinta(q, N.astype(np.float32), mat, filo=(4, .12, .12), dentro=z)
        L.tinta(p, tinta, materia(mat).tinta, cerrada=True, vivo=.3, dentro=z)


def estrella(L, x, y, r, mat='oro-claro', tinta=4, puntas=5, hondo=.50, giro=0, sombra=(3, 5, 5, .4)):
    """Estrella de caras talladas y puntas apenas redondas."""
    a = np.radians(giro) + np.arange(puntas * 2) * np.pi / puntas
    q = np.where(np.arange(puntas * 2) % 2 == 0, r, r * hondo)
    v = np.stack([x + q * np.sin(a), y - q * np.cos(a)], 1)
    borde_ = []
    for i in range(len(v)):
        ant, sig = v[i - 1], v[(i + 1) % len(v)]
        k = .10 if i % 2 == 0 else .14
        p, s = v[i] + (ant - v[i]) * k, v[i] + (sig - v[i]) * k
        t = np.linspace(0, 1, 9)[:, None]
        borde_.append((1 - t)**2 * p + 2 * t * (1 - t) * v[i] + t * t * s)
    borde_ = densa(np.concatenate(borde_), True)
    z = L.mancha(borde_)
    if sombra:
        L.sombra(z, *sombra)
    c = np.array([x, y])
    N = L.infla(z, .8) * .55
    X, Y = z.xy
    ang = np.arctan2(X - x, -(Y - y)) - np.radians(giro)
    cara = np.floor(ang / (np.pi / puntas)) * np.pi / puntas + np.pi / puntas / 2 + np.radians(giro)
    par = np.floor(ang / (np.pi / puntas)) % 2 == 0
    tuerce = np.where(par, .85, -.85)
    d = cara + tuerce
    N = N + np.dstack([np.sin(d) * .55, -np.cos(d) * .55, np.full_like(X, .6)])
    N /= np.linalg.norm(N, axis=2, keepdims=True)
    L.pinta(z, N.astype(np.float32), mat, .04, filo=(6, .14, .12))
    for i in range(len(v)):
        g = 1.5 if i % 2 == 0 else 1.1
        L.tinta(np.array([c, c + (v[i] - c) * .93]),
                tinta * .55 * g / 1.3,
                '#fffbe0' if i % 2 == 0 else materia(mat).tinta,
                punta=(.05, .6),
                dentro=z,
                opaco=.85 if i % 2 == 0 else .5)
    L.tinta(borde_, tinta, materia(mat).tinta, cerrada=True, vivo=.5)
    return z


def cristal(L, torno, color, vueltas=12, pisos=(0, .3, .68, 1), tinta=3.4, semilla=4, sombra=(4, 8, 7, .45), estrellas=0):
    """Pieza torneada de cristal tallado en caras."""
    tabla = rampa(GEMAS.get(color) or color)
    z = torno.zona(L)
    if sombra:
        L.sombra(z, *sombra)
    L.pon(z, tabla[90])
    r = np.random.default_rng(semilla)
    n = vueltas
    lineas = []
    for i, (a, b) in enumerate(zip(pisos[:-1], pisos[1:])):
        giro = 0 if i % 2 == 0 else 180 / n
        for k in range(-n, n + 1):
            g0, g1 = k * 180 / n - giro, (k + 1) * 180 / n - giro
            m = (g0 + g1) / 2
            for tri, claro in (([(a, g0), (a, g1), (b, m)], 1), ([(b, m), (b, m + 180 / n), (a, g1)], 0)):
                gs = np.clip([q[1] for q in tri], -90, 90)
                if np.ptp(gs) < 1:
                    continue
                p = np.concatenate(
                    [torno.punto(np.linspace(tri[j][0], tri[(j + 1) % 3][0], 10), np.linspace(gs[j], gs[(j + 1) % 3], 10)) for j in range(3)])
                f = L.mancha(p, margen=2)
                if f.m.sum() < 4:
                    continue
                c = gs.mean()
                luz = .40 + .28 * np.sin(np.radians(-c + 12)) + r.uniform(
                    -.13, .13) + (.07 if claro else -.05) + .16 * (i / max(len(pisos) - 2, 1)) * paso(-10, 60, c)
                L.pon(f, tabla[int(np.clip(luz, .05, .93) * 511)], dentro=z)
                lineas.append(p)
    for p in lineas:
        L.tinta(p, 1.1, tabla[440], cerrada=True, vivo=0, dentro=z, opaco=.42)
    for _ in range(estrellas):
        v, g = r.uniform(.12, .9), r.uniform(-65, 65)
        c = torno.punto(v, g)
        L.destello(*c, r.uniform(5, 11), '#ffffff', .9)
    borde(L, z, tinta, tabla[8])
    return z


def voluta(desde, rumbo, cx, cy, r, a0, vueltas, r1=4):
    """Tallo que sale de `desde` con cierto rumbo y se enrosca sobre (cx, cy) sin quebrarse."""
    e = espiral(cx, cy, r, r1, a0, vueltas, n=int(60 * abs(vueltas)) + 20)
    p = np.asarray(desde, float)
    t = e[1] - e[0]
    t /= np.linalg.norm(t)
    d = np.asarray(rumbo, float) / np.linalg.norm(rumbo)
    l = np.linalg.norm(e[0] - p) * .42
    s = np.linspace(0, 1, 50, endpoint=False)[:, None]
    llega = (1 - s)**3 * p + 3 * (1 - s)**2 * s * (p + d * l) + 3 * (1 - s) * s * s * (e[0] - t * l) + s**3 * e[0]
    return np.concatenate([llega, e])


@njit(cache=True, fastmath=True)
def _bolas(P, R, U, clave, Z, I, S, NX, NY, NZ):
    """Va poniendo esferas a lo largo del tubo y se queda con lo que está más al frente."""
    alto, ancho = Z.shape
    for k in range(len(P)):
        x, y, z, r = P[k, 0], P[k, 1], P[k, 2], R[k]
        for j in range(max(int(y - r), 0), min(int(y + r) + 2, alto)):
            dy = (j + .5 - y) / r
            for i in range(max(int(x - r), 0), min(int(x + r) + 2, ancho)):
                dx = (i + .5 - x) / r
                q = dx * dx + dy * dy
                if q < 1:
                    c = np.sqrt(1 - q)
                    if z + r * c > Z[j, i]:
                        Z[j, i], I[j, i], S[j, i] = z + r * c, clave, U[k]
                        NX[j, i], NY[j, i], NZ[j, i] = dx, dy, c


def tubos(L, lista, mat='oro', tinta=3.0, sombra=(3, 6, 5, .45), sombra_propia=.28, lejos=0.0):
    """Tubos en el espacio que se cruzan de verdad: cada uno tapa al que tiene detrás.

    `lista`: pares (puntos x, y, z; radio). La z crece hacia quien mira. `lejos` oscurece lo que queda atrás."""
    Z = np.full((L.H, L.W), -1e9, np.float32)
    I = np.zeros((L.H, L.W), np.int32)
    S, NX, NY, NZ = [np.zeros((L.H, L.W), np.float32) for _ in range(4)]
    for k, (p, r) in enumerate(lista):
        p = np.asarray(p, float) * L.e
        s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
        n = max(int(s[-1] / .8), 2)
        t = np.linspace(0, s[-1], n)
        q = np.stack([np.interp(t, s, p[:, i]) for i in range(3)], 1)
        radio = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(r)), np.atleast_1d(r)) * L.e
        _bolas(q, radio, np.linspace(0, 1, n), k + 1, Z, I, S, NX, NY, NZ)
    ys, xs = np.nonzero((I > 0).any(1))[0], np.nonzero((I > 0).any(0))[0]
    b = int(4 * tinta * L.e) + 4
    x0, x1, y0, y1 = max(xs[0] - b, 0), min(xs[-1] + b, L.W), max(ys[0] - b, 0), min(ys[-1] + b, L.H)
    v = np.s_[y0:y1, x0:x1]
    Z, I, S = Z[v], I[v], S[v]
    lleno = I > 0
    z = Zona(L, x0, y0, cv2.GaussianBlur(lleno.astype(np.float32), (0, 0), .7))
    if sombra:
        L.sombra(z, *sombra)
    # normales también un paso afuera, para que la orilla no quede sin color
    N = np.dstack([NX[v], NY[v], NZ[v]])
    gordo = np.ones((5, 5), np.uint8)
    for i in range(3):
        fuera = cv2.dilate(N[..., i], gordo) + cv2.erode(N[..., i], gordo)
        N[..., i] = np.where(lleno, N[..., i], fuera)
    N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-6
    fondo = np.where(lleno, Z, Z[lleno].min())
    d = 7 * L.e
    corrido = cv2.warpAffine(fondo, np.float32([[1, 0, d * .8], [0, 1, d]]), (fondo.shape[1], fondo.shape[0]), borderMode=cv2.BORDER_REPLICATE)
    tapa = cv2.GaussianBlur(np.clip((corrido - fondo) / (10 * L.e), 0, 1), (0, 0), 3.2 * L.e) * lleno
    sube = -sombra_propia * tapa
    if lejos:
        sube = sube - lejos * paso(.55, .1, (Z - Z[lleno].min()) / np.ptp(Z[lleno])) * lleno
    L.pinta(z, N.astype(np.float32), mat, sube.astype(np.float32))
    # línea: donde cambia de tubo, donde uno pasa por delante de sí mismo y en la silueta
    salto = 5 * L.e
    corte = np.zeros_like(lleno)
    for eje_ in (0, 1):
        a, c = np.take(Z, range(1, Z.shape[eje_]), eje_), np.take(Z, range(Z.shape[eje_] - 1), eje_)
        q = np.abs(a - c) > salto
        corte[1:] |= q if eje_ == 0 else False
        if eje_ == 1:
            corte[:, 1:] |= q
    lejos_ = cv2.distanceTransform((~corte).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
    gx, gy = cv2.Sobel(z.m, cv2.CV_32F, 1, 0, ksize=5), cv2.Sobel(z.m, cv2.CV_32F, 0, 1, ksize=5)
    k = max(tinta * 1.5 * L.e, 1)
    gx, gy = cv2.GaussianBlur(gx, (0, 0), k), cv2.GaussianBlur(gy, (0, 0), k)
    l = np.sqrt(gx * gx + gy * gy) + .02
    w = tinta * L.e / 2 * (1 + .45 * np.clip(-(gx * .55 + gy * .8) / l, -.6, 1))
    raya = cv2.GaussianBlur(np.clip(w - lejos_ + .5, 0, 1).astype(np.float32), (0, 0), .8)
    L.pon(Zona(L, x0, y0, raya), materia(mat).tinta)
    z.S, z.I = S, I
    return z
