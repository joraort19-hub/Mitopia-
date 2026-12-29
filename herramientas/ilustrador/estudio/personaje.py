"""Pintor de personajes: trazos planos que se inflan, se iluminan, se cubren de pelo y se entintan.

Las coordenadas son las del dibujo (1400 × 1400); por dentro se pinta al doble."""
import re

from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

from acabado import *

LADO, E = 1400, 2
N = LADO * E
CAFE = np.array(hexa('#4a2412'))


def trazo(d, dx=0, dy=0, pasos=26):
    """Lee una ruta «M L C Z» y devuelve sus puntos."""
    p, aqui = [], None
    for letra, resto in re.findall(r'([MLCQZ])([^MLCQZ]*)', d):
        n = [float(x) for x in re.findall(r'-?\d*\.?\d+', resto)]
        q = np.array(n).reshape(-1, 2) if n else np.zeros((0, 2))
        if letra in 'ML':
            for z in q:
                if aqui is not None and letra == 'L':
                    p += [aqui + (z - aqui) * t for t in np.linspace(0, 1, 9)[1:]]
                else:
                    p.append(z)
                aqui = z
        elif letra == 'C':
            for a, b, c in q.reshape(-1, 3, 2):
                t = np.linspace(0, 1, pasos)[1:, None]
                p += list((1 - t) ** 3 * aqui + 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3 * c)
                aqui = c
        elif letra == 'Q':
            for a, c in q.reshape(-1, 2, 2):
                t = np.linspace(0, 1, pasos)[1:, None]
                p += list((1 - t) ** 2 * aqui + 2 * (1 - t) * t * a + t * t * c)
                aqui = c
    return np.array(p) + [dx, dy]


def ovalo(cx, cy, rx, ry, giro=0, n=80):
    t, g = np.linspace(0, TAU, n, endpoint=False), np.radians(giro)
    x, y = rx * np.cos(t), ry * np.sin(t)
    return np.stack([cx + x * np.cos(g) - y * np.sin(g), cy + x * np.sin(g) + y * np.cos(g)], 1)


TAU = 2 * np.pi


def mancha(puntos, suave=0.0):
    m = np.zeros((N, N), np.float32)
    cv2.fillPoly(m, [np.round(puntos * E * 16).astype(np.int32)], 1.0, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(m, (0, 0), suave * E) if suave else m


def infla(m, redondo=1.0, chico=7):
    """Altura de una forma inflada como globo (ecuación de Poisson) y sus normales."""
    k = E * chico
    n = N // k + 1
    c = cv2.resize(m, (n, n), interpolation=cv2.INTER_AREA) > .5
    ids = -np.ones((n, n), int)
    ids[c] = np.arange(c.sum())
    y, x = np.nonzero(c)
    q = ids[y, x]
    fi, co, va = [q], [q], [np.full(len(q), 4.0)]
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        yy, xx = np.clip(y + dy, 0, n - 1), np.clip(x + dx, 0, n - 1)
        v = ids[yy, xx]
        ok = v >= 0
        fi.append(q[ok]), co.append(v[ok]), va.append(np.full(ok.sum(), -1.0))
    A = coo_matrix((np.concatenate(va), (np.concatenate(fi), np.concatenate(co))), shape=(len(q), len(q))).tocsc()
    h = np.zeros((n, n), np.float32)
    h[c] = np.sqrt(np.maximum(spsolve(A, np.ones(len(q))), 0) * 2)
    h = cv2.GaussianBlur(cv2.resize(h, (N, N), interpolation=cv2.INTER_CUBIC), (0, 0), k * .55) * k
    gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1) / 8
    z = np.full_like(gx, 1 / redondo)
    l = np.sqrt(gx * gx + gy * gy + z * z)
    return np.dstack([-gx / l, -gy / l, z / l]), h


def escala_color(t, *paradas):
    """Rampa suave de colores."""
    x = [p for p, _ in paradas]
    c = np.array([hexa(h) for _, h in paradas])
    return np.dstack([np.interp(t, x, c[:, i]) for i in range(3)]).astype(np.float32)


class Lienzo:
    def __init__(self, semilla=1):
        self.c = np.zeros((N, N, 3), np.float32)     # color
        self.a = np.zeros((N, N), np.float32)        # cubierto
        self.t = np.zeros((N, N), np.float32)        # tinta
        self.tc = np.tile(CAFE.astype(np.float32), (N, N, 1))
        self.az = np.random.default_rng(semilla)

    # -- color
    def pinta(self, m, color, fuerza=1.0):
        m = (m * fuerza)[..., None]
        self.c = self.c * (1 - m) + np.asarray(color, np.float32) * m

    def multiplica(self, m, color):
        m = m[..., None]
        self.c = self.c * (1 - m) + self.c * np.array(hexa(color), np.float32) * m

    def aclara(self, m, color):
        m = m[..., None]
        self.c = 1 - (1 - self.c) * (1 - np.array(hexa(color), np.float32) * m)

    def parte(self, puntos, rampa, redondo=1.0, linea=10.5, sombra=.34, tapa=True, contorno=None, luz=(-.50, -.62, .60), duro=.55, cae=(9, 15, 13), junta=0.0):
        """Una forma con volumen. Devuelve su máscara, su luz (0..1) y sus normales."""
        m = mancha(puntos)
        n, h = infla(m, redondo)
        l = np.array(luz) / np.linalg.norm(luz)
        d = n @ l
        borde = np.clip((d - .18) / .42, 0, 1)
        borde = borde * borde * (3 - 2 * borde)
        t = np.clip(duro * borde + (1 - duro) * np.clip(d, 0, 1), 0, 1)
        color = escala_color(t, *rampa)
        # rebote violeta en el canto de la sombra
        rebote = np.clip(1 - n[..., 2] * 1.25, 0, 1) * np.clip(-d + .35, 0, 1)
        color = color + rebote[..., None] * np.array([.10, .05, .13], np.float32)
        if sombra:                                       # sombra que echa sobre lo de abajo
            s = cv2.GaussianBlur(np.roll(m, (cae[1] * E, cae[0] * E), (0, 1)), (0, 0), cae[2] * E) * self.a
            self.multiplica(s * sombra * (1 - m), '#8a4a34')
        mm = m if not junta else m * np.clip(cv2.GaussianBlur(m, (0, 0), junta * E) * 2 - .9, 0, 1)
        self.pinta(mm, color)
        self.a = np.maximum(self.a, m)
        if tapa:
            self.t *= 1 - m
        if linea:
            self.linea(puntos if contorno is None else contorno, linea, cerrada=contorno is None)
        return m, t, n

    # -- tinta
    def linea(self, puntos, grueso=9.0, cerrada=False, punta=.0, dentro=None, color=None):
        """Trazo de tinta que respira: más grueso abajo a la derecha; si es abierto, termina en punta."""
        p = np.vstack([puntos, puntos[:1]]) if cerrada else np.asarray(puntos)
        largo = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
        n = max(8, int(largo[-1] * 1.4))
        s = np.linspace(0, largo[-1], n)
        q = np.stack([np.interp(s, largo, p[:, i]) for i in (0, 1)], 1)
        tg = np.gradient(q, axis=0)
        tg /= np.linalg.norm(tg, axis=1, keepdims=True) + 1e-6
        w = grueso * (1 + .16 * (tg[:, 1] * .7 - tg[:, 0] * .7) + .07 * np.sin(s / 61))
        if not cerrada:
            u = s / largo[-1]
            w *= np.clip(np.minimum(u, 1 - u) / .28, 0, 1) ** .6 * (1 - punta) + punta
        m = np.zeros((N, N), np.float32)
        for (x, y), g in zip(q, w):
            cv2.circle(m, (int(x * E * 16), int(y * E * 16)), max(1, int(g * E * 8)), 1.0, -1, cv2.LINE_AA, 4)
        if dentro is not None:
            m *= dentro
        if color:
            mm = np.where(m > self.t, m, 0)[..., None]
            self.tc = self.tc * (1 - mm) + np.array(hexa(color), np.float32) * mm
        self.t = np.maximum(self.t, m)
        return m

    # -- pelo
    def pelo(self, m, guias, cuantos, largo, grueso, color, fuerza=.5, zona=None, riza=.25):
        """Mechones finos que siguen las ``guias`` [(x, y, ángulo)…]."""
        g = np.array(guias, float)
        peso = m if zona is None else m * zona
        chico = cv2.resize(peso, (350, 350), interpolation=cv2.INTER_AREA).ravel()
        if chico.sum() < 1:
            return
        quien = self.az.choice(len(chico), cuantos, p=chico / chico.sum())
        x, y = (quien % 350 + self.az.uniform(0, 1, cuantos)) * 4, (quien // 350 + self.az.uniform(0, 1, cuantos)) * 4
        capa = np.zeros((N, N), np.float32)
        giro = np.radians(g[:, 2])
        def rumbo(px, py):
            w = 1 / ((px[:, None] - g[:, 0]) ** 2 + (py[:, None] - g[:, 1]) ** 2 + 60) ** 1.5
            return np.arctan2((w * np.sin(giro)).sum(1), (w * np.cos(giro)).sum(1))
        l = largo * self.az.uniform(.5, 1.35, cuantos)
        r = rumbo(x, y) + self.az.normal(0, .13, cuantos)
        curva = self.az.normal(0, riza, cuantos)
        eje, ang = [np.stack([x, y], 1)], r
        for k in range(6):
            eje.append(eje[-1] + np.stack([np.cos(ang), np.sin(ang)], 1) * (l / 6)[:, None])
            ang = ang + curva / 6
        eje = np.stack(eje, 1)
        tg = np.gradient(eje, axis=1)
        tg /= np.linalg.norm(tg, axis=2, keepdims=True) + 1e-6
        nn = np.stack([-tg[..., 1], tg[..., 0]], -1)
        w = grueso * self.az.uniform(.6, 1.3, cuantos)[:, None] * np.array([.12, .7, 1, .9, .65, .35, .0])[None]
        poli = np.concatenate([eje + nn * w[..., None] / 2, (eje - nn * w[..., None] / 2)[:, ::-1]], 1)
        v = self.az.uniform(.35, 1, cuantos)
        for q, f in zip(np.round(poli * E * 16).astype(np.int32), v):
            cv2.fillPoly(capa, [q], float(f), cv2.LINE_AA, 4)
        self.pinta(capa * m, hexa(color), fuerza)

    def cierra(self, brocha=1.6):
        """Junta color y tinta, con una pasada de pincel, y reduce a la mitad."""
        c = np.clip(self.c, 0, 1)
        fuera = self.a < .5
        for _ in range(8):
            lleno = (~fuera).astype(np.float32)
            crece = cv2.blur(c * lleno[..., None], (7, 7)) / np.maximum(cv2.blur(lleno, (7, 7)), 1e-3)[..., None]
            nuevo = cv2.dilate(lleno.astype(np.uint8), np.ones((5, 5))) > 0
            c, fuera = np.where((nuevo & fuera)[..., None], crece, c), ~nuevo
        chico = cv2.resize(c.astype(np.float32), (LADO, LADO), interpolation=cv2.INTER_AREA)
        chico = nitido(pincel(chico, 2.6, .75), .55, 1.4)
        c = cv2.resize(chico, (N, N), interpolation=cv2.INTER_CUBIC)
        t = self.t[..., None]
        c = c * (1 - t) + self.tc * t
        a = np.maximum(self.a, self.t)
        c = cv2.resize((c * a[..., None]).astype(np.float32), (LADO, LADO), interpolation=cv2.INTER_AREA)
        a = cv2.resize(a, (LADO, LADO), interpolation=cv2.INTER_AREA)
        return np.clip(c / np.maximum(a, 1e-4)[..., None], 0, 1), a
