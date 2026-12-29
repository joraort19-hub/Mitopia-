"""Bosque: follaje hoja por hoja, matas, helechos, flores, enredaderas, troncos y la bruma de lo que está lejos."""
import cv2
import numpy as np
import skia

from lamina import Materia, TAU, Zona, a_lab, curva, de_lab, densa, elipse, gira, hexa, materia, rampa
from naturaleza import Hoja, de_tabla, hoja

BRUMA = '#a9d8b4'


def bruma(mat, k, color=BRUMA, tinta=None):
    """La misma materia vista a través del aire: `k` de 0 (cerca) a 1 (se pierde)."""
    m = materia(mat)
    c = a_lab(hexa(color))
    lejos = lambda q, f: a_lab(q) * (1 - f) + c * f
    a = de_lab(lejos(hexa(m.tinta), min(k * 1.15, 1)))
    return m.con(tabla=de_lab(lejos(m.tabla, k)),
                 tinta=tinta or '#' + ''.join(f'{int(v * 255 + .5):02x}' for v in a),
                 rebote=None,
                 brillo=m.brillo * (1 - k))


class Pincel:
    """Muchas formas pequeñas de una sola pasada: se dibujan en una hoja aparte y se ponen juntas en la lámina."""

    def __init__(self, L, x, y, w, h):
        e = L.e
        self.L = L
        self.x0, self.y0 = max(int(x * e), 0), max(int(y * e), 0)
        self.w, self.h = max(min(int((x + w) * e) + 1, L.W) - self.x0, 1), max(min(int((y + h) * e) + 1, L.H) - self.y0, 1)
        self.hoja = np.zeros((self.h, self.w, 4), np.uint8)
        self.lienzo = skia.Surface(self.hoja, colorType=skia.kRGBA_8888_ColorType).getCanvas()
        self.lienzo.translate(-self.x0, -self.y0)
        self.lienzo.scale(e, e)

    @staticmethod
    def _color(c, a=1.0):
        c = hexa(c) if isinstance(c, str) else c
        return skia.Color4f(float(c[0]), float(c[1]), float(c[2]), float(a))

    def forma(self, puntos, color, tinta=0.0, color_tinta='#14301a', opaco=1.0, opaca_tinta=1.0):
        ruta = skia.Path()
        ruta.addPoly([skia.Point(float(a), float(b)) for a, b in puntos], True)
        if color is not None:
            self.lienzo.drawPath(ruta, skia.Paint(Color4f=self._color(color, opaco), AntiAlias=True))
        if tinta:
            self.lienzo.drawPath(
                ruta,
                skia.Paint(Color4f=self._color(color_tinta, opaca_tinta),
                           AntiAlias=True,
                           Style=skia.Paint.kStroke_Style,
                           StrokeWidth=float(tinta),
                           StrokeJoin=skia.Paint.kRound_Join))

    def raya(self, puntos, color, grueso, opaco=1.0):
        ruta = skia.Path()
        ruta.addPoly([skia.Point(float(a), float(b)) for a, b in puntos], False)
        self.lienzo.drawPath(
            ruta,
            skia.Paint(Color4f=self._color(color, opaco),
                       AntiAlias=True,
                       Style=skia.Paint.kStroke_Style,
                       StrokeWidth=float(grueso),
                       StrokeCap=skia.Paint.kRound_Cap,
                       StrokeJoin=skia.Paint.kRound_Join))

    def pon(self, opaco=1.0, dentro=None, suave=0.0):
        f = self.hoja.astype(np.float32) / 255
        if suave:
            f = cv2.GaussianBlur(f, (0, 0), suave * self.L.e)
        z = Zona(self.L, self.x0, self.y0, np.full((self.h, self.w), opaco, np.float32))
        if dentro is not None:
            z.m = self.L.cruce(z, dentro) * opaco
        f = f * z.m[..., None]
        v = self.L.c[z.vista]
        v[...] = v * (1 - f[..., 3:]) + f
        return z


_ALMENDRA = np.array([(0, 0), (.16, .20), (.36, .30), (.58, .27), (.80, .14), (1, 0), (.80, -.14), (.58, -.27), (.36, -.30), (.16, -.20)])


def hojita(c, angulo, largo, gordo=1.0):
    """Hoja sencilla de diez puntos: nace en `c` y apunta hacia `angulo` (radianes)."""
    p = _ALMENDRA * [largo, largo * gordo]
    a, b = np.cos(angulo), np.sin(angulo)
    return np.stack([p[:, 0] * a - p[:, 1] * b, p[:, 0] * b + p[:, 1] * a], 1) + c


def fronda(L, bolas, tonos, talla=15, densidad=1.0, tinta=2.0, semilla=1, luz=(-.55, -.75), cuelga=.35, linea=None, sube=0.0):
    """Follaje: `bolas` (x, y, rx, ry) de atrás hacia adelante; `tonos` de la sombra a la luz. Cada hoja nace de la bola y sale hacia afuera."""
    g = np.random.default_rng(semilla)
    tabla = rampa(tonos, n=256)
    linea = linea or tonos[0]
    for x, y, rx, ry in bolas:
        m = talla * 2.4
        p = Pincel(L, x - rx - m, y - ry - m, 2 * (rx + m), 2 * (ry + m))
        # orilla entintada, con sus hojas asomadas
        n = int(np.pi * (rx + ry) / talla * 1.5)
        a = np.linspace(0, TAU, n, endpoint=False) + g.uniform(-.05, .05, n)
        r = 1 + .06 * np.sin(a * 3 + g.uniform(0, 6)) + .05 * np.sin(a * 5 + g.uniform(0, 6))
        c = np.stack([x + np.cos(a) * rx * r * .92, y + np.sin(a) * ry * r * .92], 1)
        rumbo = np.arctan2(np.sin(a) / ry + cuelga * .012, np.cos(a) / rx) + g.uniform(-.45, .45, n)
        for entinta in (True, False):
            for q, f, l in zip(c, rumbo, np.full(n, talla)):
                p.forma(hojita(q, f, l * 1.05), tabla[14], tinta * 2 if entinta else 0, linea)
            p.forma(c, tabla[14 if entinta else 34], tinta if entinta else 0, linea)
        # hojas de adentro: primero las de la sombra y al final las que reciben el sol
        n = int(rx * ry * np.pi / (talla * talla) * 3.0 * densidad)
        u, v = np.sqrt(g.uniform(0, .98, n)), g.uniform(0, TAU, n)
        d = np.stack([u * np.cos(v), u * np.sin(v)], 1)
        alto = np.sqrt(np.maximum(1 - (d**2).sum(1), 0))
        t = .34 + .40 * (d @ np.array(luz)) + .16 * alto + .10 * np.sin(d[:, 0] * 5 + x) * np.cos(d[:, 1] * 6 + y) + g.normal(0, .055, n) + sube
        t = np.clip(t, .05, .98)
        for i in np.argsort(t + g.normal(0, .05, n)):
            q = np.array([x, y]) + d[i] * [rx * .93, ry * .93]
            f = np.arctan2(d[i, 1] + cuelga, d[i, 0]) + g.normal(0, .55)
            k = np.round(t[i] * 7) / 7 # pocos tonos, como a pincel
            l = talla * g.uniform(.75, 1.15)
            h = hojita(q, f, l, g.uniform(.85, 1.15))
            p.forma(h, tabla[int(k * 255)], tinta * .42, tabla[int(max(k - .30, 0) * 255)], opaca_tinta=.75)
            if k > .55 and l > 9:
                p.raya([h[0] * .85 + h[5] * .15, h[0] * .25 + h[5] * .75], tabla[int(max(k - .28, 0) * 255)], tinta * .34, .7)
        p.pon()


VERDES = {
    'sol': ['#1b3f22', '#2c5c29', '#477f30', '#74a93a', '#aace4c', '#e2ec86'],
    'medio': ['#163a27', '#235331', '#38743a', '#5a9742', '#8cbb52', '#c8de80'],
    'sombra': ['#0e2a24', '#163d30', '#21543a', '#357144', '#588f4e', '#8bb35f'],
}


def verdes(nombre, k=0.0, color=BRUMA):
    """Tonos de follaje con bruma."""
    c = a_lab(hexa(color))
    return ['#' + ''.join(f'{int(v * 255 + .5):02x}' for v in de_lab(a_lab(hexa(q)) * (1 - k) + c * k)) for q in VERDES[nombre]]


def helecho(L, x, y, ramas, largo, mat='pasto', tinta=1.9, semilla=1, ancho=.30):
    """Helecho: cada rama nace del mismo pie, se dobla con su peso y lleva hojitas que se van haciendo chicas. `ramas`: ángulos en grados desde arriba."""
    g = np.random.default_rng(semilla)
    m = materia(mat)
    for a in sorted(ramas, key=lambda v: -abs(v)):
        l = largo * g.uniform(.85, 1.08) * (1 - .12 * abs(a) / 90)
        d = np.sign(a) or 1
        eje = curva([(0, 0), gira([[0, -l * .40]], a * .72)[0],
                     gira([[0, -l * .76]], a * .98)[0],
                     gira([[0, -l]], a * 1.22 + 7 * d)[0]], n=26) + [x, y]
        t = np.gradient(eje, axis=0)
        n = max(int(l / 11), 8)
        lado_luz = -1 if a > -30 else 1
        P = Pincel(L, *(eje.min(0) - l * ancho - 6), *(np.ptp(eje, axis=0) + 2 * l * ancho + 12))
        for s in (-lado_luz, lado_luz):
            for i in range(n, 0, -1):
                u = .10 + .90 * i / n
                k = min(int(u * (len(eje) - 1)), len(eje) - 1)
                f = np.arctan2(t[k, 1], t[k, 0]) + s * np.radians(66 - 26 * u)
                h = l * ancho * 1.62 * u**.45 * (1.02 - u)**.62 + 2.5
                v = np.clip(.42 + (.16 if s == lado_luz else -.12) + .16 * u + g.uniform(-.05, .05), 0, 1)
                P.forma(hojita(eje[k], f, h, .72), de_tabla(m, v), tinta, m.tinta)
                P.raya([eje[k], eje[k] + np.array([np.cos(f), np.sin(f)]) * h * .7], de_tabla(m, min(v + .22, 1)), tinta * .5, .8)
        P.raya(eje, m.tinta, tinta * 2.1)
        P.raya(eje, de_tabla(m, .72), tinta * .9)
        P.pon()


def flor(L, x, y, r, tipo='naranja', aplasta=.86, giro=0, semilla=1, tinta=2.0):
    """Flor de pétalos encimados: `naranja` (cempasúchil), `lirio` (seis puntas) o `margarita`."""
    g = np.random.default_rng(semilla)
    colores = {
        'naranja': ['#8a330a', '#c9540c', '#ee7d14', '#fb9f26', '#ffc544', '#ffe78e'],
        'lirio': ['#8a4a10', '#c47a18', '#eea42a', '#ffc94c', '#ffe58c', '#fff8d2'],
        'margarita': ['#8f8a78', '#bdb8a2', '#e2ddca', '#f6f2e2', '#ffffff', '#ffffff'],
        'lila': ['#3d2a7c', '#5f45ae', '#8567d6', '#a98df0', '#cdb8ff', '#f0e8ff']
    }[tipo]
    m = Materia(colores, tinta=colores[0] if tipo != 'margarita' else '#4d4a3c', escalones=.3, agua=0)
    lugar = lambda a, q: np.array([x + np.cos(a) * q, y + np.sin(a) * q * aplasta])
    if tipo == 'naranja':
        pisos = ((1.0, 13, .62, .50), (.84, 12, .56, .57), (.66, 10, .46, .66), (.47, 8, .36, .76), (.27, 5, .26, .88))
    elif tipo == 'lirio':
        pisos = ((1.0, 6, .95, .56), )
    else:
        pisos = ((1.0, 11, .80, .72), )
    P = Pincel(L, x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8)
    for q, n, largo, v in pisos:
        giro_ = g.uniform(0, 1) + np.radians(giro)
        for i in range(n):
            a = giro_ + i * TAU / n
            base = lugar(a, r * max(q - largo, 0))
            fin = lugar(a, r * q)
            eje = fin - base
            l, f = np.linalg.norm(eje), np.arctan2(eje[1], eje[0])
            luz = v - .16 * (np.cos(a) * .55 + np.sin(a) * .8) + g.uniform(-.04, .04)
            if tipo == 'naranja':
                w = r * q * 3.9 / n
                p = np.array([(0, 0), (.5 * l, w * .42), (.86 * l, w * .56), (l, w * .30), (.95 * l, 0), (l, -w * .30), (.86 * l, -w * .56),
                              (.5 * l, -w * .42)])
            else:
                w = r * (.52 if tipo == 'lirio' else .30)
                p = np.array([(0, 0), (.35 * l, w * .42), (.62 * l, w * .5), (.86 * l, w * .28), (l, 0), (.86 * l, -w * .28), (.62 * l, -w * .5),
                              (.35 * l, -w * .42)])
            p = curva(gira(p, np.degrees(f)) + base, True, 5)
            P.forma(p, de_tabla(m, np.clip(luz, 0, 1)), tinta * (.55 if tipo == 'naranja' else .8), m.tinta)
            P.raya([base * .6 + fin * .4, base * .15 + fin * .85], de_tabla(m, np.clip(luz - .25, 0, 1)), tinta * .45, .7)
    if tipo != 'naranja':
        P.forma(elipse(x, y, r * .24, r * .24 * aplasta, n=30), '#e0921e', tinta * .8, '#6b3a0e')
        P.forma(elipse(x - r * .05, y - r * .05, r * .11, r * .09, n=20), '#ffd766')
    P.pon()


def tallo_flor(L, x, y, alto, r, tipo='naranja', inclina=0, semilla=1, hojas=3):
    """Flor con su tallo y sus hojas, plantada en (x, y)."""
    p = np.array([x, y]) + gira([[0, -alto]], inclina)[0]
    eje = curva([(x, y), np.array([x, y]) + gira([[0, -alto * .55]], inclina * .4)[0], p], n=16)
    for i in range(hojas):
        k = int((.18 + .52 * i / max(hojas - 1, 1)) * (len(eje) - 1))
        a = np.radians(-90 + (52 if i % 2 else -52) + inclina)
        l = alto * .30 + 10
        hoja(L, Hoja(eje[k], eje[k] + np.array([np.cos(a), np.sin(a)]) * l, l * .38, nervios=4), 'verde', tinta=1.7, sombra=(2, 4, 4, .35))
    L.cinta(eje, [5.5, 4.5, 4], 'verde', tinta=1.6, sombra=None, filo=None)
    flor(L, *p, r, tipo, semilla=semilla)


def espiga(L, x, y, alto, color='azul', inclina=0, semilla=1):
    """Espiga luminosa: florecitas en pares que se van haciendo chicas hacia la punta."""
    tonos = {'azul': ['#1c4a86', '#2f74bd', '#55a5e6', '#8fd2fb', '#d2f3ff'], 'lila': ['#43308a', '#6549bd', '#8d72e2', '#b9a3f8', '#e9e0ff']}[color]
    tabla = rampa(tonos, n=64)
    eje = curva([(x, y), np.array([x, y]) + gira([[0, -alto * .5]], inclina * .4)[0], np.array([x, y]) + gira([[0, -alto]], inclina)[0]], n=20)
    L.halo(L.mancha(elipse(*eje[-len(eje) // 3], alto * .16, alto * .34, inclina)), alto * .14, tonos[3], .45)
    P = Pincel(L, *(eje.min(0) - 30), *(np.ptp(eje, axis=0) + 60))
    P.raya(eje, '#173a2a', 4.2)
    P.raya(eje, '#4f8f5a', 2.0)
    for s, u in ((-1, .06), (1, .14), (-1, .22)):
        P.forma(hojita(eje[int(u * (len(eje) - 1))], np.radians(-90 + inclina + s * 38), alto * .30, .8), '#3f7d4a', 1.5, '#173a2a')
    n = 8
    for i in range(n):
        u = .34 + .62 * i / (n - 1)
        c = eje[int(u * (len(eje) - 1))]
        l = alto * .20 * (1 - .55 * i / n)
        for s in (-1, 1):
            P.forma(hojita(c, np.radians(-90 + inclina + s * (46 - 3 * i)), l, 1.15), tabla[int((.38 + .5 * i / n + .08 * -s) * 63)], 1.5, tonos[0])
    P.forma(hojita(eje[-1] + [0, 3], np.radians(-90 + inclina), alto * .11, 1.2), tabla[60], 1.4, tonos[0])
    P.pon()


def enredadera(L, puntos, mat='verde', grueso=4.5, cada=34, talla=20, tinta=1.7, semilla=1, sombra=(3, 6, 5, .35)):
    """Guía que cuelga entre dos puntos, con hojas que nacen a un lado y a otro."""
    g = np.random.default_rng(semilla)
    eje = densa(curva(puntos, n=24), cada=3)
    n = max(int(len(eje) * 3 / cada), 2)
    t = np.gradient(eje, axis=0)
    for i in range(n):
        k = int((i + .5) / n * (len(eje) - 1))
        a = np.arctan2(t[k, 1], t[k, 0]) + (1 if i % 2 else -1) * np.radians(g.uniform(48, 78))
        l = talla * g.uniform(.8, 1.15)
        u = np.array([np.cos(a), np.sin(a) + .35])
        u /= np.linalg.norm(u)
        hoja(L, Hoja(eje[k], eje[k] + u * l, l * .62, nervios=3), mat, tinta=tinta, sombra=sombra, relieve=0)
    L.cinta(eje, [grueso, grueso * .8, grueso * .5], mat, tinta=tinta * .9, sombra=None, filo=None, sube=-.1)
