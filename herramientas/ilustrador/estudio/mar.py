"""El mar: coral, estrellas, caracoles, algas, burbujas, escamas y peces, para los objetos de Ciudad Coralina."""
import numpy as np

import materiales  # noqa: F401 (registra coral, nácar y pieles de mar)
from invierno import une
from lamina import TAU, Zona, curva, densa, elipse, gira, materia, normales, rampa
from naturaleza import de_tabla
from orfebre import borde

NEGRO = '#221a3c'


def tornasol(L, z, u, colores, opaco=.6, dentro=None):
    """Tiñe la zona con un degradado que cambia según ``u`` (de 0 a 1 en cada punto)."""
    L.pon(z, rampa(colores)[(np.clip(u, 0, 1) * 511).astype(int)], opaco, dentro)


def coral(L, x, y, alto, giro=0, semilla=1, mat='coral-rosa', tinta=5.0, niveles=2, grueso=.13, abre=(22, 36), sombra=(3, 10, 9, .34), dentro=None):
    """Rama de coral gordita y porosa, de una sola pieza, que se parte en dos en cada nivel. Devuelve sus puntas: ``(x, y, radio)``."""
    r = np.random.default_rng(semilla)
    tramos, puntas, ejes = [], [], []

    def rama(a, rumbo, largo, ancho, nivel):
        u = np.array([np.sin(np.radians(rumbo)), -np.cos(np.radians(rumbo))])
        n = np.array([-u[1], u[0]])
        b = a + u * largo
        e = curva([a, a + u * largo * .5 + n * r.uniform(-.09, .09) * largo, b], n=16)
        fin = ancho * (.84 if nivel else .92)
        w = np.linspace(ancho, fin, len(e))[:, None] * .5
        m = normales(e)
        tramos.append(np.concatenate([e + m * w, (e - m * w)[::-1]]))
        tramos.append(elipse(*b, fin * (.50 if nivel else .56), None, 0, 30))
        ejes.append((e, ancho))
        if not nivel:
            puntas.append((*b, fin * .56))
            return
        for s in (-1, 1):
            rama(b, rumbo + s * r.uniform(*abre), largo * r.uniform(.66, .84), ancho * .82, nivel - 1)
        if largo > ancho * 1.9:                                                                      # un brotecito a media rama
            s = r.choice((-1, 1))
            rama(a + u * largo * r.uniform(.42, .56), rumbo + s * r.uniform(46, 58), largo * .46, ancho * .70, 0)

    rama(np.array([x, y], float), giro, alto * (.44 if niveles > 1 else .56), alto * grueso, niveles)
    z = L.forma(une(*tramos), mat, tinta=tinta, sombra=sombra, filo=(alto * .022, .2, .14), dentro=dentro)
    for e, w in ejes:
        n = normales(e)
        for i in range(3, len(e), 6):
            q = e[i] + n[i] * r.uniform(-.26, .26) * w
            L.pon(L.mancha(elipse(*q, w * .085)), de_tabla(mat, .16), .75, z)
            L.pon(L.mancha(elipse(*(q + [w * .02, w * .05]), w * .05)), de_tabla(mat, .95), .6, z)
    return puntas


def estrella_de_mar(L, x, y, r, giro=0, mat='estrella-naranja', tinta=5.0, aplasta=.96, sombra=(3, 10, 9, .36), granos=True):
    """Estrella de mar regordeta, de brazos redondos y con su hilera de granitos."""
    p = []
    for i in range(5):
        a = np.radians(giro + i * 72)
        u, v = np.array([np.sin(a), -np.cos(a)]), np.array([np.cos(a), np.sin(a)])
        h = np.radians(giro + i * 72 + 36)
        p += [u * .80 - v * .20, u * 1.0 - v * .09, u * 1.0 + v * .09, u * .80 + v * .20, np.array([np.sin(h), -np.cos(h)]) * .47]
    f = lambda q: np.asarray(q, float) * [r, r * aplasta] + [x, y]
    z = L.forma(f(curva(p, True, 9)), mat, tinta=tinta, sombra=sombra, filo=(r * .06, .2, .15))
    if granos:
        for i in range(5):
            a = np.radians(giro + i * 72)
            u, v = np.array([np.sin(a), -np.cos(a)]), np.array([np.cos(a), np.sin(a)])
            for t, k in ((.50, .050), (.65, .044), (.79, .036), (.90, .028)):
                q = f([u * t])[0]
                L.pon(L.mancha(elipse(q[0] + r * .012, q[1] + r * .02, r * k * 1.15)), de_tabla(mat, .12), .6, z)
                L.pon(L.mancha(elipse(*q, r * k)), '#fff8e2', 1, z)
            for t, d in ((.40, .15), (.58, .12), (.74, .11)):
                for s in (-1, 1):
                    L.pon(L.mancha(elipse(*f([u * t + v * d * s])[0], r * .018)), de_tabla(mat, .16), .55, z)
    return z


def burbuja(L, x, y, r, dentro=None, orilla=None, color='#c4f0ff'):
    """Burbuja de agua: transparente, con canto azul y su ventana de luz. ``orilla`` le da otra silueta."""
    q = elipse(x, y, r) if orilla is None else orilla
    z = L.mancha(q)
    X, Y = z.xy
    d = np.hypot(X - x, Y - y) / r
    L.pon(z, color, .26, dentro)
    L.pon(Zona(L, z.x0, z.y0, (z.m * np.clip((d - .55) / .45, 0, 1)**1.6 * .8).astype(np.float32)), '#7cc8f4', 1, dentro)
    L.tinta(q, max(r * .085, 2.2), '#3a88c0', cerrada=True, vivo=.3, dentro=dentro)
    ventana = elipse(x, y, r * .70, de=192, a=262) if orilla is None else elipse(x - r * .40, y - r * .30, r * .30, de=180, a=290)
    L.tinta(ventana, max(r * .15, 2.4), '#ffffff', punta=(.4, .4), dentro=dentro)
    L.tinta(elipse(x, y, r * .74, de=24, a=66), max(r * .09, 1.8), '#ffffff', punta=(.4, .4), dentro=dentro, opaco=.8)


def alga(L, eje, ancho, mat='alga', tinta=4.4, sombra=(2, 8, 7, .3), dentro=None, onda=.24):
    """Cinta de alga con orillas onduladas, que nace delgada y acaba en punta."""
    e = densa(curva(eje, n=18), cada=3)
    n = normales(e)
    s = np.linspace(0, len(e) * 3, len(e))
    t = np.linspace(0, 1, len(e))
    w = ancho * .5 * np.clip(t / .16, .34, 1)**.6 * np.clip((1 - t) / .34, 0, 1)**.7
    a = w * (1 + onda * np.sin(s / ancho * 3.6))
    b = w * (1 + onda * np.sin(s / ancho * 3.6 + 2.4))
    z = L.forma(np.concatenate([e + n * a[:, None], (e - n * b[:, None])[::-1]]), mat, tinta=tinta, sombra=sombra, filo=(ancho * .08, .2, .14), dentro=dentro)
    z.m = L.cruce(z, dentro)                                                          # la vena tampoco se sale de ahí
    L.tinta(e[: int(len(e) * .92)], tinta * .7, de_tabla(mat, .10), dentro=z, vivo=0, opaco=.7, punta=(.05, .6))
    for i in range(int(ancho * .3) + 6, int(len(e) * .84), max(int(ancho * .20), 8)):
        for d in (-1, 1):
            c = e[i] + n[i] * d * w[i] * .66 + (e[min(i + 6, len(e) - 1)] - e[i]) * .8
            L.tinta(np.array([e[i], c]), tinta * .42, de_tabla(mat, .14), dentro=z, vivo=0, opaco=.5, punta=(.05, .6))
    return z


def caracol(L, x, y, r, mat='caracol-crema', giro=0, vueltas=3, paso=.15, tinta=5.0, sombra=(3, 11, 10, .36), lado=1, rayas=None, boca=True, color_boca=None):
    """Caracol de espiral visto de lado: cada vuelta monta sobre la siguiente y se abre en la boca."""
    f = lambda q: gira(np.asarray(q, float) * [lado, 1], giro) * r + [x, y]
    espiral = lambda th: np.stack([np.exp(paso * th) * np.cos(th), np.exp(paso * th) * np.sin(th)], 1)
    for i in range(vueltas):
        q = f(espiral(np.linspace(-TAU * (i + 1), -TAU * i, 110)))
        k = np.exp(-paso * TAU * i)
        z = L.forma(q, mat, tinta=tinta * max(k, .5)**.6, sombra=sombra if i == 0 else (0, 9 * k + 2, 8 * k + 2, .34), filo=(r * .05 * k + 2, .22, .14))
        for th in np.linspace(-TAU * (i + 1), -TAU * i, 17)[1:-1]:                                    # costillas de crecimiento
            a, b = espiral(np.array([th])) * .97, espiral(np.array([th - TAU])) * 1.02
            g = np.array([np.cos(th + .30), np.sin(th + .30)]) * np.exp(paso * th) * .66
            L.tinta(f(curva([a[0], g, b[0]])), tinta * .55 * max(k, .5), de_tabla(mat, .12), dentro=z, vivo=0, opaco=.55, punta=(.05, .5))
        if rayas:
            e = espiral(np.linspace(-TAU * (i + 1), -TAU * i, 110)) * .80
            L.tinta(f(e), r * .07 * k, rayas, dentro=z, vivo=0, opaco=.65, punta=None)
        L.tinta(f(espiral(np.linspace(-TAU * i - 2.4, -TAU * i - 1.3, 30)) * .82), r * .06 * k, '#ffffff', dentro=z, vivo=0, opaco=.8, punta=(.4, .4))
    if boca:
        a, b = 1.0, np.exp(-paso * TAU)
        c = np.array([(a + b) / 2, .04])
        h = (a - b) / 2 * 1.10
        L.forma(f(c + elipse(0, 0, h * 1.12, h * .52, 0)), mat, tinta=tinta, sombra=(0, 6, 5, .28), filo=(r * .03, .2, .1), sube=.10)
        L.forma(f(c + [0, .01] + elipse(0, 0, h * .84, h * .30, 0)), color_boca or 'almeja', vol=(0, .3, .9), tinta=tinta * .7, sombra=None, sube=-.22)


def torrecilla(L, x, y, largo, ancho, mat='almeja', giro=0, vueltas=7, tinta=4.6, sombra=(3, 10, 9, .34), rayas=None, boca=True):
    """Caracol de torre: vueltas que crecen de la punta a la boca. ``(x, y)`` es el centro de la base y crece hacia arriba."""
    f = lambda q: gira(np.asarray(q, float), giro) + [x, y]
    k = np.cumsum(np.r_[0, 1.36**np.arange(vueltas)])
    h = -largo + largo * k / k[-1]
    w = lambda v: ancho * .5 * ((v + largo) / largo) + ancho * .03
    if sombra:
        L.sombra(L.mancha(f([(0, -largo), (ancho * .5, 0), (-ancho * .5, 0)])), *sombra)
    for i in range(vueltas):
        a, b = h[i], h[i + 1]
        d = (b - a)
        q = curva([(-w(a) * .92, a + d * .06), (0, a - d * .16), (w(a) * .92, a - d * .10), (w(b) * 1.06, a + d * .52), (w(b) * .98, b), (0, b + d * .16), (-w(b) * .98, b + d * .12), (-w(b) * 1.08, a + d * .66)], True, 9)
        z = L.forma(f(q), mat, tinta=tinta * (.62 + .38 * i / vueltas), sombra=(0, 4, 4, .26), filo=(d * .10, .22, .14))
        if rayas:
            L.tinta(f(curva([(-w(b) * 1.06, a + d * .62), (0, a + d * .72), (w(b) * 1.06, a + d * .50)])), d * .22, rayas, dentro=z, vivo=0, opaco=.75, punta=None)
        L.pon(L.mancha(f(elipse(-w(b) * .50, a + d * .40, w(b) * .16, d * .13, -8))), '#ffffff', .85, z)
    if boca:
        d = h[-1] - h[-2]
        q = f(elipse(ancho * .20, -d * .12, ancho * .24, d * .46, -24))
        L.forma(q, mat, tinta=tinta, sombra=(0, 5, 4, .26), sube=.08)
        L.forma(f(elipse(ancho * .20, -d * .10, ancho * .15, d * .31, -24)), 'almeja' if mat != 'almeja' else 'caracol-crema', vol=(0, .2, .95), tinta=tinta * .7, sombra=None, sube=-.25)


def escamas(L, z, x0, y0, x1, y1, lado, linea='#1c5a8a', tinta=2.8, giro=0, opaco=.7, luz=.55):
    """Hileras de escamas sobre una zona ya pintada: cada una con su orilla, su luz y su sombrita."""
    c = np.array([(x0 + x1) / 2, (y0 + y1) / 2])
    paso_ = lado * .52
    for i in range(int((y1 - y0) / paso_) + 3):
        for j in range(int((x1 - x0) / lado) + 3):
            p = np.array([x0 + (j - .5 * (i % 2) - .5) * lado, y0 + (i - 1) * paso_])
            arco = gira(elipse(*p, lado * .50, lado * .60, 0, 26, de=4, a=176), giro, c)
            L.pon(L.mancha(gira(elipse(p[0], p[1] + lado * .34, lado * .30, lado * .13), giro, c)), '#ffffff', luz * .34, z)
            L.tinta(arco, tinta, linea, dentro=z, vivo=0, opaco=opaco, punta=(.1, .1))
            L.tinta(gira(elipse(*p, lado * .38, lado * .47, 0, 20, de=104, a=160), giro, c), tinta * .9, '#ffffff', dentro=z, vivo=0, opaco=luz, punta=(.4, .4))


def aleta(L, puntos, mat, venas=6, base=None, tinta=4.4, sombra=(2, 7, 6, .3), **mas):
    """Aleta con sus varillas: ``puntos`` da la silueta y ``base`` de dónde salen las venas."""
    q = curva(puntos, True, 10)
    z = L.forma(q, mat, tinta=tinta, sombra=sombra, filo=(5, .2, .14), **mas)
    c = q.mean(0) if base is None else np.asarray(base, float)
    d = q - c
    lejos = np.argsort(-np.hypot(*d.T))[: len(q) // 2]
    lejos = np.sort(lejos)
    for i in lejos[np.linspace(0, len(lejos) - 1, venas + 2).astype(int)[1:-1]]:
        L.tinta(np.array([c + d[i] * .22, c + d[i] * .86]), tinta * .55, de_tabla(mat, .10), dentro=z, vivo=0, opaco=.6, punta=(.1, .5))
    return z


def pez(L, x, y, k=1.0, mat='pez-sol', mat_aleta='estrella-naranja', lado=1, giro=0, franjas=None, tinta=4.6, sombra=(2, 7, 6, .3), feliz=True):
    """Pececito de cuerpo redondo que mira a la derecha (``lado=-1``, a la izquierda). Mide unos 200 puntos."""
    f = lambda q: gira(np.asarray(q, float) * [lado, 1], giro * lado) * k + [x, y]
    t = tinta
    aleta(L, f([(-58, 0), (-100, -46), (-134, -58), (-126, -10), (-134, 44), (-104, 40)]), mat_aleta, 5, f([(-56, 0)])[0], t, sombra)
    aleta(L, f([(-34, -44), (-26, -82), (18, -86), (34, -50)]), mat_aleta, 3, f([(0, -34)])[0], t, sombra)
    z = L.forma(f(curva([(-68, 0), (-40, -42), (10, -58), (62, -36), (84, 4), (62, 40), (10, 56), (-40, 40)], True, 11)), mat, tinta=t, sombra=sombra, filo=(5 * k, .2, .14))
    for u in (franjas or ()):
        L.forma(f(curva([(u - 8, -70), (u + 8, -70), (u + 16, 0), (u + 8, 70), (u - 8, 70), (u, 0)], True, 8)), 'felpa-blanca', tinta=t * .6, sombra=None, dentro=z)
    L.forma(f(curva([(2, 8), (-34, 6), (-46, 26), (-24, 34), (0, 24)], True, 9)), mat_aleta, tinta=t * .8, sombra=(1, 4, 3, .28))
    L.pon(L.mancha(f(elipse(44, -8, 10.5, 14))), NEGRO)
    L.pon(L.mancha(f(elipse(47, -13, 4.4, 5.2))), '#ffffff')
    L.pon(L.mancha(f(elipse(41, -1, 2.2, 2.6))), '#ffffff', .9)
    L.brillo(f(elipse(36, 16, 9, 6)), 3 * k, '#ff6b8a', .75)
    L.tinta(f(curva([(78, 14), (66, 21), (54, 16)] if feliz else [(78, 20), (68, 16), (58, 20)])), 3.6 * k, NEGRO, vivo=0, punta=(.15, .3))
    return z


def valva(L, cx, y, rx, ry, alto, pie, n=11, mat='almeja', tinta=5.6, sombra=(4, 14, 14, .42), hondo=38):
    """La valva de abajo de una almeja, por fuera: costillas que nacen de cada onda del labio y se juntan al pie.

    ``(cx, y)`` es el centro de la boca, de ``rx`` por ``ry``. Devuelve el labio y ``punto(vuelta, baja)`` para apoyar cosas en ella."""
    punto = lambda a, w: np.stack(np.broadcast_arrays(cx - (rx - (rx - pie) * w**1.7) * np.cos(a), y + ry * np.sin(a) + (alto - (ry - hondo) * np.sin(a)) * w), -1)
    k = np.linspace(0, n, 260)
    onda = np.abs(np.sin(np.pi * k))**.7
    a = np.pi * k / n
    labio = punto(a, 0.0) + np.stack([-rx * .024 * onda * np.cos(a), rx * .036 * onda * np.clip(np.sin(a), 0, 1)**.4], 1)
    cuerpo = np.concatenate([labio, punto(np.pi, np.linspace(0, 1, 40))[1:], punto(np.linspace(np.pi, 0, 80), 1.0)[1:], punto(0.0, np.linspace(1, 0, 40))[1:-1]])
    z = L.mancha(cuerpo)
    if sombra:
        L.sombra(z, *sombra)
    X, Y = z.xy
    w = np.full(np.broadcast(X, Y).shape, .4)
    for _ in range(12):                                                                              # de cada punto del dibujo, su vuelta y su altura
        v = np.arccos(np.clip(-(X - cx) / (rx - (rx - pie) * w**1.7), -1, 1))
        w = np.clip(.5 * w + .5 * (Y - y - ry * np.sin(v)) / (alto - (ry - hondo) * np.sin(v)), 0, 1)
    f = -.80 * np.cos(np.pi * (v / np.pi * n % 1))
    N = L.infla(z, .9) + np.dstack([f, np.zeros_like(f), np.zeros_like(f)])
    L.pinta(z, (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32), mat, filo=(7, .14, .16))
    for h in (.34, .66):                                                                             # anillos de crecimiento
        q = punto(a, h) + np.stack([0 * k, 9 * onda], 1)
        L.tinta(q + [0, 5], tinta * .75, '#ffffff', dentro=z, vivo=0, opaco=.6, punta=(.1, .1))
        L.tinta(q, tinta * .48, de_tabla(mat, .08), dentro=z, vivo=0, opaco=.6, punta=(.1, .1))
    for i in range(1, n):
        L.tinta(punto(np.pi * i / n, np.linspace(0, 1, 30)), tinta * .7, de_tabla(mat, .04), dentro=z, vivo=0, opaco=.85, punta=(.05, .2))
    borde(L, z, tinta, materia(mat).tinta)
    return labio, punto


def labio_de_valva(L, cx, y, labio, rx, ry, mat='almeja', tinta=5.0, grueso=.90):
    """El canto y el hueco de una valva vista desde arriba. Devuelve la zona del hueco y su contorno."""
    g = np.linspace(0, np.pi, 100)
    boca = np.concatenate([labio, np.stack([cx + rx * np.cos(g), y - ry * .92 * np.sin(g)], 1)])
    L.forma(boca, mat, vol=(-.1, -.5, 1), tinta=tinta, sombra=None, filo=(6, .2, .1), sube=.10)
    hueco = np.array([cx, y + ry * .06]) + (boca - [cx, y + ry * .06]) * [grueso, grueso * .90]
    z = L.forma(hueco, mat, vol=(0, .45, .9), tinta=tinta * .8, sombra=None, sube=-.12)
    return z, hueco


def cauri(L, x, y, r, mat='perla-miel', giro=0, tinta=4.6, sombra=(2, 8, 7, .34), manchas='#a8642e'):
    """Cauri: ovalado, lustroso, con su abertura dentada."""
    f = lambda q: gira(np.asarray(q, float) * r, giro) + [x, y]
    z = L.forma(f(curva([(-.62, .1), (-.50, -.72), (0, -1), (.52, -.70), (.62, .12), (.40, .84), (0, 1), (-.42, .82)], True, 12)), mat, tinta=tinta, sombra=sombra, filo=(r * .06, .22, .14))
    for a, b, t in ((-.40, -.42, .09), (-.44, .10, .11), (-.34, .54, .08), (.42, -.36, .10), (.46, .16, .09), (.34, .58, .10), (-.18, -.74, .07), (.22, -.70, .06)):
        L.pon(L.mancha(f(elipse(a, b, t, t * .85))), manchas, .75, z)
    q = np.array([(.06, -.78), (-.03, -.30), (.03, .20), (-.04, .76)])
    L.cinta(f(curva(q)), [r * .06, r * .15, r * .16, r * .06], 'almeja', tinta * .6, None, sube=-.2)
    e = curva(q, n=8)
    for p in e[3:-3:2]:
        for s in (-1, 1):
            L.tinta(f([p + [s * .07, 0], p + [s * .20, 0]]), r * .040, '#fffaf0', vivo=0, dentro=z, punta=(.1, .4))
    L.pon(L.mancha(f(elipse(-.28, -.50, .10, .20, 24))), '#ffffff', .9, z)


def caracola(L, x, y, k, mat='caracol-crema', giro=0, lado=1, tinta=5.2, sombra=(3, 11, 10, .36), rayas=None):
    """Caracola de labio abierto: aguja de vueltas arriba, cuerpo panzón y la boca rosa. Mide unos 300 por ``k``."""
    f = lambda q: gira(np.asarray(q, float) * [lado, 1], giro) * k + [x, y]
    z = L.forma(f(curva([(-92, -30), (-40, -62), (40, -60), (128, -44), (150, 20), (120, 96), (62, 150), (10, 190), (-14, 176), (-50, 110), (-92, 50)], True, 12, picos=(7, ))), mat, tinta=tinta, sombra=sombra, filo=(8 * k, .22, .14))
    for q in ([(-90, 0), (-30, 22), (40, 10)], [(-78, 60), (-28, 74), (24, 56)], [(-46, 116), (-16, 122), (16, 100)]):
        L.tinta(f(curva(q)), 9 * k, rayas or de_tabla(mat, .20), dentro=z, vivo=0, opaco=.65, punta=(.05, .4))
    zb = L.forma(f(curva([(44, -40), (120, -34), (140, 20), (108, 88), (46, 146), (8, 180), (10, 110), (22, 30)], True, 11, picos=(5, ))), 'almeja', vol=(-.3, 0, .95), tinta=tinta * .8, sombra=None)
    L.forma(f(curva([(56, -18), (88, -8), (84, 50), (46, 116), (20, 150), (30, 80)], True, 10, picos=(4, ))), 'estrella-rosa', vol=(-.4, .2, .9), tinta=0, sombra=None, dentro=zb, sube=-.12)
    h = [(-84, -34, 96), (-62, -72, 72), (-40, -102, 50), (-22, -126, 32)]
    for a, b, w in h[::-1]:
        L.forma(f(curva([(a, b + 8), (a + 8, b - 18), (a + w * .8, b - 26), (a + w * 1.42, b - 12), (a + w * 1.46, b + 10), (a + w * .8, b + 24)], True, 9)), mat, tinta=tinta * .85, sombra=(0, 4, 4, .26), filo=(4 * k, .22, .14))
        L.pon(L.mancha(f(elipse(a + w * .36, b - 8, w * .16, 4, -6))), '#ffffff', .85)
    L.forma(f(curva([(-14, -136), (-2, -168), (12, -138)], True, 7, picos=(1, ))), mat, tinta=tinta * .7, sombra=None)
    L.pon(L.mancha(f(elipse(-54, 10, 11, 26, 12))), '#ffffff', .8, z)
