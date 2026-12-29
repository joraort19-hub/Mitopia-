"""Hojas, ramas, raíces y musgo. Todo nace de algo: la hoja de su rabo, el rabo de su rama."""
import numpy as np

from lamina import TAU, curva, densa, elipse, gira, mas_cerca, materia, normales, paso


def _perfil(u, cadera=.40, punta=1.22):
    """Media anchura de la hoja a lo largo de su nervio (0 en el rabo, 1 en la punta)."""
    a = np.log(.5) / np.log(cadera)
    w = np.sin(np.pi * np.clip(u, 0, 1)**a)
    return np.where(u < cadera, w**.74, w**punta * (1 - .10 * paso(.72, .95, u) * paso(1, .96, u)))


class Hoja:
    """Hoja de nervio curvo. `rabo` y `punta` son puntos; `comba` dobla el nervio; `dientes` marca la orilla."""

    def __init__(self, rabo, punta, ancho, comba=.08, dientes=0, nervios=7, cadera=.40, torcido=0.0):
        a, b = np.asarray(rabo, float), np.asarray(punta, float)
        eje = b - a
        lado = np.array([-eje[1], eje[0]])
        t = np.linspace(0, 1, 90)[:, None]
        self.eje = a + eje * t + lado * (comba * 4 * t * (1 - t) + torcido * np.sin(TAU * t) * .5)
        self.largo, self.ancho, self.nervios, self.dientes, self.cadera = np.linalg.norm(eje), ancho, nervios, dientes, cadera
        self.n = normales(self.eje)
        self.u = np.linspace(0, 1, 90)
        self.inclina = .30 * ancho / self.largo * 1.15 + .05

    def media(self, u, lado=1, orilla=False):
        w = _perfil(u, self.cadera) * self.ancho / 2
        if orilla and self.dientes:
            f = (u - self.inclina) * self.nervios * 2 + (.5 if lado < 0 else 0)
            f = f - np.floor(f)
            w = w * (1 + self.dientes * (np.where(f < .78, f / .78, (1 - f) / .22) - .45) * paso(.04, .2, u) * paso(1.0, .9, u))
        return w

    def punto(self, u, v):
        """De coordenadas de la hoja (avance, costado −1 a 1) al dibujo."""
        u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float))
        c = np.stack([np.interp(u, self.u, self.eje[:, i]) for i in (0, 1)], -1)
        n = np.stack([np.interp(u, self.u, self.n[:, i]) for i in (0, 1)], -1)
        return c + n * (v * self.media(u))[..., None]

    @property
    def orilla(self):
        u = np.linspace(0, 1, 360)
        c = np.stack([np.interp(u, self.u, self.eje[:, i]) for i in (0, 1)], -1)
        n = np.stack([np.interp(u, self.u, self.n[:, i]) for i in (0, 1)], -1)
        n /= np.linalg.norm(n, axis=1, keepdims=True)
        return np.concatenate([c + n * self.media(u, 1, True)[:, None], (c - n * self.media(u, -1, True)[:, None])[::-1][1:-1]])

    def nervio(self, k, lado, hasta=.93):
        """Línea del nervio `k`, del centro a la orilla."""
        u0 = .07 + .80 * k / self.nervios + (.035 if lado < 0 else 0)
        v = np.linspace(0, hasta, 24)
        return self.punto(np.clip(u0 + self.inclina * v**1.35, 0, .985), v * lado)


def hoja(L, h, mat='verde', tinta=3.0, relieve=.15, pliegue=.32, sombra=(3, 6, 5, .4), detalle=True, luz_nervio=.5, sube=0.0, contorno=None):
    """Pinta una hoja: dos mitades a distinta luz, costillas suaves, nervios finos y orilla entintada."""
    mat = materia(mat)
    borde = h.orilla
    z = L.mancha(borde)
    if sombra:
        L.sombra(z, *sombra)
    S, D = mas_cerca(*z.xy, h.eje.astype(np.float32), h.u.astype(np.float32))[:2]
    w = np.maximum(np.interp(S, np.linspace(0, 1, 200), h.media(np.linspace(0, 1, 200))), 1e-3)
    v = np.clip(D / w, -1, 1).astype(np.float32)
    tx, ty = np.interp(S, h.u, h.n[:, 1]), np.interp(S, h.u, -h.n[:, 0])
    nx, ny = np.interp(S, h.u, h.n[:, 0]), np.interp(S, h.u, h.n[:, 1])
    fase = (S - .07 - np.where(v < 0, .035, 0) - h.inclina * np.abs(v)**1.35) * h.nervios / .80
    onda = np.sin(TAU * fase) * relieve * paso(0, .10, S) * paso(1, .9, S) * paso(1.02, .72, np.abs(v)) if detalle else 0
    lado = np.tanh(v * 5) * pliegue + v**3 * .30
    N = np.dstack([nx * lado - tx * onda, ny * lado - ty * onda, np.full_like(v, 1.0)])
    N /= np.linalg.norm(N, axis=2, keepdims=True)
    L.pinta(z, N.astype(np.float32), mat, sube, (max(h.ancho * .035, 2), .14, .10), rebote=False)
    clara, oscura = de_tabla(mat, .86), mat.tinta
    if detalle:
        for k in range(h.nervios):
            for lado_ in (1, -1):
                q = h.nervio(k, lado_)
                if len(q) and np.linalg.norm(q[-1] - q[0]) > 6:
                    L.tinta(q + [0, tinta * .55], tinta * .62, clara, punta=(.02, .55), dentro=z, opaco=luz_nervio)
                    L.tinta(q, tinta * .55, oscura, punta=(.02, .6), dentro=z, opaco=.85)
    medio = h.punto(np.linspace(0, .97, 60), 0)
    L.tinta(medio + [tinta * .5, tinta * .5], tinta * 1.25, clara, punta=(0, .8), dentro=z, opaco=min(luz_nervio * 1.5, 1))
    L.tinta(medio, tinta * .85, oscura, punta=(0, .8), dentro=z)
    L.tinta(borde, contorno or tinta, oscura, cerrada=True, vivo=.45)
    return z


def de_tabla(mat, t):
    tabla = materia(mat).tabla
    return tabla[int(np.clip(t, 0, 1) * (len(tabla) - 1))]


def ramita(L, eje, ancho, hojas, mat='raiz', mat_hoja='verde', tinta=2.6, largo=60, ancho_hoja=34, sombra=(3, 6, 5, .4)):
    """Rama con hojas que salen de ella. `hojas`: lista de (avance, ángulo, tamaño).

    El rabo de cada hoja arranca dentro de la rama; la hoja de la punta la remata: la rama se adelgaza hasta ser su rabo."""
    eje = densa(eje, cada=3)
    t = np.gradient(eje, axis=0)
    puntas = []
    for avance, angulo, talla in hojas:
        i = min(int(avance * (len(eje) - 1)), len(eje) - 1)
        d = np.arctan2(t[i, 1], t[i, 0]) + np.radians(angulo)
        u = np.array([np.cos(d), np.sin(d)])
        rabo = eje[i] + u * largo * talla * .26
        h = Hoja(rabo, rabo + u * largo * talla, ancho_hoja * talla, comba=.10 * np.sign(angulo or 1), nervios=5)
        if avance > .95:
            puntas.append((h, rabo + u * 4))
            continue
        L.cinta(curva([eje[i], eje[i] + u * largo * talla * .14 + [0, -1], rabo + u * 3], n=8), [ancho * .5, max(ancho * .28, tinta)],
                mat,
                tinta=tinta * .8,
                sombra=None,
                filo=None)
        hoja(L, h, mat_hoja, tinta=tinta, sombra=sombra)
    if puntas:
        eje = curva(np.concatenate([eje[:-1:max(len(eje) // 5, 1)], [puntas[0][1]]]), n=14)
    z = corteza(L, eje, [ancho, ancho * .88, ancho * .74, ancho * .56, max(ancho * .30, tinta * 1.2)], mat, tinta, sombra)
    for h, _ in puntas:
        hoja(L, h, mat_hoja, tinta=tinta, sombra=sombra)
    return z


def corteza(L,
            eje,
            ancho,
            mat='raiz',
            tinta=3.0,
            sombra=(4, 7, 6, .45),
            vetas=5,
            nudos=0,
            tapas=(True, True),
            dentro=None,
            musgo=0.0,
            sube=0.0,
            semilla=None,
            largo=(.18, .5),
            nace=0.0):
    """Rama o raíz con vetas talladas que corren a lo largo: pocas líneas, largas y con su luz al lado."""
    z = L.cinta(eje, ancho, mat, tinta, sombra, tapas=tapas, dentro=dentro, sube=sube, nace=nace)
    r = np.random.default_rng(semilla if semilla is not None else L.semilla())
    eje, w, n = z.eje, z.w, normales(z.eje)
    s = np.linspace(0, 1, len(eje))
    clara, oscura = de_tabla(mat, .72), materia(mat).tinta
    paso_t = 1.7 / (vetas + 1)
    for k in range(vetas):
        t0 = -.85 + paso_t * (k + 1) + r.uniform(-.25, .25) * paso_t
        a = r.uniform(-.05, .22)
        while a < .95:
            b = min(a + r.uniform(*largo), 1.02)
            u = np.linspace(max(a, .0), min(b, 1), 40)
            t = t0 + .07 * np.sin(u * TAU * 1.3 + k * 2.1) + r.uniform(-.05, .05)
            c = np.stack([np.interp(u, s, eje[:, i]) for i in (0, 1)], 1)
            m = np.stack([np.interp(u, s, n[:, i]) for i in (0, 1)], 1)
            q = c + m * (np.interp(u, s, w) * t)[:, None]
            g = tinta * r.uniform(.45, .85)
            L.tinta(q + [g * .75, g * .75], g * .8, clara, punta=(.35, .5), dentro=z, opaco=.42)
            L.tinta(q, g, oscura, punta=(.35, .5), dentro=z, opaco=.75)
            a = b + r.uniform(.06, .22)
    for _ in range(nudos):
        u = r.uniform(.2, .8)
        c = np.array([np.interp(u, s, eje[:, i]) for i in (0, 1)])
        g = np.interp(u, s, w) * .34
        d = np.degrees(np.arctan2(*np.gradient(eje, axis=0)[int(u * (len(eje) - 1))][::-1]))
        for f, op in ((1, .8), (.5, .8)):
            L.tinta(elipse(*c, g * 1.6 * f, g * f, d), tinta * .6, oscura, cerrada=True, dentro=z, opaco=op)
    return z


def musgo(L, puntos, tinta=2.2, gota=.5, semilla=None, sombra=(2, 5, 4, .4), mat='musgo', dentro=None):
    """Mata de musgo sobre una línea: nubecitas arriba y algunas gotas que cuelgan."""
    r = np.random.default_rng(semilla if semilla is not None else L.semilla())
    p = densa(puntos, cada=5)
    largo = np.linalg.norm(np.diff(p, axis=0), axis=1).sum()
    bolas = []
    n = max(int(largo / 9), 3)
    for i in range(n):
        u = (i + .5) / n
        c = np.array([np.interp(u, np.linspace(0, 1, len(p)), p[:, k]) for k in (0, 1)])
        g = r.uniform(6, 10.5) * (.55 + .45 * np.sin(np.pi * u))
        bolas.append((c + r.uniform(-2, 2, 2), g))
        if r.random() < gota * np.sin(np.pi * u):
            for q in range(r.integers(1, 4)):
                bolas.append((c + [r.uniform(-1.5, 1.5), g * .7 + q * g * .5], g * (.72 - .16 * q)))
    z = L.mancha(*[elipse(*c, g, g * .86, n=28) for c, g in bolas])
    if sombra:
        L.sombra(z, *sombra, dentro=dentro)
    L.pinta(z, L.infla(z, 1.2), mat, filo=(3, .2, .16), dentro=dentro)
    for linea in L.orilla(z):
        L.tinta(linea, tinta, materia(mat).tinta, cerrada=True, vivo=.5, dentro=dentro)
    for c, g in bolas:
        if r.random() < .8:
            L.tinta(elipse(*c, g * .55, g * .5, de=r.uniform(170, 220), a=r.uniform(290, 350), n=16),
                    tinta * .7,
                    de_tabla(mat, .95),
                    dentro=z,
                    opaco=.7)
        if r.random() < .5:
            L.tinta(elipse(c[0] + g * .3, c[1] + g * .3, g * .5, g * .45, de=0, a=110, n=16), tinta * .6, materia(mat).tinta, dentro=z, opaco=.45)
    return z


def piedra(L, x, y, r, mat='piedra', tinta=2.8, semilla=1, plana=.72, sombra=(2, 4, 4, .45), dentro=None):
    """Piedra de cantos suaves con una cara clara arriba."""
    g = np.random.default_rng(semilla)
    a = np.sort(np.linspace(0, TAU, 8, endpoint=False) + g.uniform(-.22, .22, 8))
    p = curva(np.stack([x + r * np.cos(a) * g.uniform(.86, 1.12, 8), y + r * plana * np.sin(a) * g.uniform(.88, 1.1, 8)], 1), True, 10)
    z = L.mancha(p)
    if sombra:
        L.sombra(z, *sombra, dentro=dentro)
    L.pinta(z, L.placa(z, r * .55, .95), mat, filo=(r * .12, .14, .1), dentro=dentro)
    c = np.array([x, y])
    q = curva([c + [-r * .55, -r * .02], c + [-r * .1, r * .14 * plana], c + [r * .35, r * .02]], n=8)
    L.tinta(q, tinta * .5, materia(mat).tinta, dentro=z, opaco=.4)
    L.tinta(p, tinta, materia(mat).tinta, cerrada=True, vivo=.5, dentro=dentro)
    return z


def pasto(L, x, y, alto=34, hojas=6, abre=34, ancho=6.5, mat='pasto', tinta=2.0, semilla=2, sombra=None):
    """Matita de pasto: hojas que nacen del mismo punto y se abren en abanico."""
    g = np.random.default_rng(semilla)
    orden = sorted(np.linspace(-1, 1, hojas), key=lambda v: -abs(v))
    for v in orden:
        h = alto * (1 - .35 * abs(v)) * g.uniform(.85, 1.12)
        a = v * abre + g.uniform(-4, 4)
        b = np.array([x + v * ancho * hojas * .32, y])
        p = b + gira([[0, -h]], a)[0]
        m = b + gira([[0, -h * .6]], a * .45)[0]
        eje = curva([b, m, p], n=10)
        n, w = normales(eje), ancho / 2 * np.sin(np.pi * (.28 + .72 * np.linspace(0, 1, len(eje))))**.8
        f = np.concatenate([eje + n * w[:, None], (eje - n * w[:, None])[::-1]])
        L.forma(f, mat, vol=(v * .5 - .1, -.15, 1), tinta=tinta, sombra=sombra, filo=None, sube=g.uniform(-.06, .08))


def brota(L, eje, hojas, mat='verde', tinta=2.6, sombra=(3, 6, 5, .45), relativo=1.0):
    """Hojas que nacen de un tallo ya trazado: (avance, ángulo, largo, ancho). Se pintan antes que el tallo, que les tapa el arranque."""
    eje = densa(eje, cada=2)
    d = np.gradient(eje, axis=0)
    for avance, angulo, largo, ancho in hojas:
        i = int(avance * (len(eje) - 1))
        a = np.arctan2(d[i, 1], d[i, 0]) + np.radians(angulo * relativo)
        u = np.array([np.cos(a), np.sin(a)])
        hoja(L, Hoja(eje[i], eje[i] + u * largo, ancho, comba=.10 * np.sign(angulo * relativo or 1), nervios=4), mat, tinta=tinta, sombra=sombra)
