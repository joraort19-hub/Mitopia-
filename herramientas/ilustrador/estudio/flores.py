"""Flores: muchos pétalos de una sola pasada de pincel."""
import cv2
import numpy as np
import skia

from lamina import Materia, TAU, Zona, curva, elipse, gira, hexa, materia
from naturaleza import Hoja, de_tabla, hoja
from orfebre import perla


class Pincel:
    """Muchas formas pequeñas de una sola pasada: se dibujan en una hoja aparte y se ponen juntas en la lámina."""

    def __init__(self, L, x, y, w, h):
        e = L.e
        self.L = L
        a, b = (x - L.o[0]) * e, (y - L.o[1]) * e
        self.x0, self.y0 = max(int(a), 0), max(int(b), 0)
        self.w, self.h = max(min(int(a + w * e) + 1, L.W) - self.x0, 1), max(min(int(b + h * e) + 1, L.H) - self.y0, 1)
        self.hoja = np.zeros((self.h, self.w, 4), np.uint8)
        self.lienzo = skia.Surface(self.hoja, colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kPremul_AlphaType).getCanvas()
        self.lienzo.translate(-self.x0, -self.y0)
        self.lienzo.scale(e, e)
        self.lienzo.translate(*map(float, -L.o))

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


CEMPASUCHIL = Materia(['#8a330a', '#c9540c', '#ee7d14', '#fb9f26', '#ffc544', '#ffe78e'], tinta='#8a330a', escalones=.3, agua=0)
CEMPASUCHIL_AMARILLO = Materia(['#a8600a', '#d98a10', '#f5b21c', '#ffcf3f', '#ffe272', '#fff6c0'], tinta='#94520a', escalones=.3, agua=0)
VUELTAS = ((1.0, 13, .62, .50), (.84, 12, .56, .57), (.66, 10, .46, .66), (.47, 8, .36, .76), (.27, 5, .26, .88)) # radio, pétalos, largo y luz


def cempasuchil(L, x, y, r, giro=0, semilla=1, hojas=((-152, 1.75), (-24, 1.6), (150, 1.6)), aplasta=.94, tinta=3.2, mat=CEMPASUCHIL):
    """Flor de cempasúchil con sus hojas (rumbo y largo de cada una), lista para prenderla a un cuello."""
    for a, l in hojas:
        u = np.array([np.cos(np.radians(a + giro)), np.sin(np.radians(a + giro))])
        hoja(L, Hoja(np.array([x, y]) + u * r * .4, np.array([x, y]) + u * r * l, r * .62, nervios=5), 'verde', tinta=2.8, sombra=(2, 6, 5, .4))
    L.sombra(L.mancha(elipse(x, y, r * .98, r * .92)), 3, 8, 6, .5)
    L.pon(L.mancha(elipse(x, y, r * .86, r * .80 * aplasta / .94)), de_tabla(mat, .2))
    g = np.random.default_rng(semilla)
    lugar = lambda a, q: np.array([x + np.cos(a) * q, y + np.sin(a) * q * aplasta])
    P = Pincel(L, x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8)
    for q, n, largo, v in VUELTAS:
        arranca = g.uniform(0, 1) + np.radians(giro)
        for i in range(n):
            a = arranca + i * TAU / n
            base, fin = lugar(a, r * max(q - largo, 0)), lugar(a, r * q)
            eje = fin - base
            l, f = np.linalg.norm(eje), np.arctan2(eje[1], eje[0])
            luz = v - .16 * (np.cos(a) * .55 + np.sin(a) * .8) + g.uniform(-.04, .04)
            w = r * q * 3.9 / n
            p = np.array([(0, 0), (.5 * l, w * .42), (.86 * l, w * .56), (l, w * .30), (.95 * l, 0), (l, -w * .30), (.86 * l, -w * .56),
                          (.5 * l, -w * .42)])
            P.forma(curva(gira(p, np.degrees(f)) + base, True, 5), de_tabla(mat, np.clip(luz, 0, 1)), tinta * .55, materia(mat).tinta)
            P.raya([base * .6 + fin * .4, base * .15 + fin * .85], de_tabla(mat, np.clip(luz - .25, 0, 1)), tinta * .45, .7)
    P.pon()


def florecita(L, x, y, r, mat, tinta=4.0, giro=0, centro='oro-claro'):
    """Flor sencilla de cinco pétalos con su botón, de las que JROV riega en las orillas."""
    for i in range(5):
        L.forma(gira(elipse(0, -r * .68, r * .46, r * .56), i * 72 + giro) + [x, y], mat, tinta=tinta, sombra=None)
    perla(L, x, y, r * .34, centro, tinta * .8)
