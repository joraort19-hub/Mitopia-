"""Cosas de invierno: copos, nieve que se acumula, carámbanos, pelusa y números."""
import cv2
import numpy as np

import materiales  # noqa: F401 (registra el hielo y la nieve)
from lamina import TAU, curva, densa, elipse, gira
from naturaleza import de_tabla

NIEVE = 'nieve-blanda'
HIELO = 'hielo'


def une(*formas, fino=4.0):
    """Un solo contorno alrededor de varias formas encimadas."""
    p = np.concatenate(formas)
    a = p.min(0) - 4
    ancho, alto = np.ceil((p.max(0) - a + 8) * fino).astype(int)
    m = np.zeros((alto, ancho), np.uint8)
    for f in formas:
        cv2.fillPoly(m, [np.round((np.asarray(f, float) - a) * fino).astype(np.int32)], 255)
    lineas, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    q = max(lineas, key=len)[:, 0].astype(float)
    k = np.exp(-.5 * (np.arange(-6, 7) / 2.4)**2)
    k /= k.sum()
    q = np.stack([np.convolve(np.r_[q[-6:, i], q[:, i], q[:6, i]], k, 'valid') for i in (0, 1)], 1)       # quita los escalones
    return q[::3] / fino + a


def _vara(a, b, w):
    a, b = np.asarray(a, float), np.asarray(b, float)
    g = np.degrees(np.arctan2(*(b - a)[::-1]))
    return np.concatenate([gira(elipse(0, 0, w / 2, w / 2, 0, 10, de=90, a=270), g) + a, gira(elipse(0, 0, w / 2, w / 2, 0, 10, de=-90, a=90), g) + b])


def contorno_de_copo(r, w=.15, adorno=1):
    """Copo de seis brazos alrededor de (0, 0), en una sola pieza."""
    piezas = [gira(elipse(0, 0, r * .26, r * .26, 0, 6), 30)]
    for g in range(0, 360, 60):
        brazo = [_vara((0, 0), (r * .94, 0), r * w)]
        for d, l in (((.42, .34), (.68, .24)) if adorno else ((.55, .32), )):
            for s in (-1, 1):
                v = np.array([np.cos(np.radians(52 * s)), np.sin(np.radians(52 * s))])
                brazo.append(_vara((r * d, 0), np.array([r * d, 0]) + v * r * l, r * w * .82))
        if adorno > 1:
            brazo.append(elipse(r * .97, 0, r * .10, r * .10))
        piezas += [gira(q, g - 90) for q in brazo]
    return une(*piezas, fino=max(2.0, 240 / r))


def copo(L, x, y, r, mat=HIELO, tinta=4.0, giro=0, w=.15, adorno=1, sombra=(1, 6, 5, .3), dentro=None, aplasta=1.0, centro='#ffffff'):
    """Copo de nieve con volumen y su cristal en medio."""
    f = lambda p: gira(np.asarray(p, float), giro) * [aplasta, 1] + [x, y]
    if r < 40:                                                                                       # chiquito y al fondo: línea clara, para que no pese
        z = L.forma(f(contorno_de_copo(r, w * 1.5, 0)), NIEVE if mat == HIELO else mat, vol=(-.2, -.4, .9), tinta=tinta * .8, sombra=sombra, filo=None, dentro=dentro, color_tinta='#7fb4e4' if mat == HIELO else None)
        return z
    z = L.forma(f(contorno_de_copo(r, w, adorno)), mat, tinta=tinta, sombra=sombra, filo=(r * .03, .2, .14), dentro=dentro)
    for g in range(0, 360, 60):
        L.tinta(f(gira(np.array([(r * .20, 0), (r * .80, 0)]), g - 90)), max(r * .03, 1.6), centro, dentro=z, vivo=0, opaco=.85, punta=(.1, .4))
    L.pon(L.mancha(f(gira(elipse(0, 0, r * .12, r * .12, 0, 6), 30))), centro, .95, z)
    return z


def nevado(L, eje, alto, cuelga=26, gotas=6, semilla=1, tinta=5.0, sombra=(1, 9, 8, .3), dentro=None, mat=NIEVE):
    """Nieve que se acumula sobre una línea (de izquierda a derecha): lomo de bultos arriba y orilla que escurre abajo."""
    r = np.random.default_rng(semilla)
    e = densa(np.asarray(eje, float), cada=3)
    u = np.linspace(0, 1, len(e))
    lleno = np.sin(np.pi * np.clip(u, .001, .999))**.32
    lomo = e - np.stack([0 * u, alto * lleno * (.88 + .12 * np.sin(u * TAU * 1.7 + r.uniform(0, 6)))], 1)
    baja = np.zeros(len(e))
    for i in range(gotas):
        c, w = (i + .5 + r.uniform(-.22, .22)) / gotas, .30 / gotas
        baja = np.maximum(baja, r.uniform(.45, 1.0) * cuelga * np.clip(1 - ((u - c) / w)**2, 0, 1)**.5)
    baja = np.convolve(np.pad(baja, 4, 'edge'), np.ones(9) / 9, 'valid')
    orilla = np.concatenate([lomo, (e + np.stack([0 * u, baja + 3], 1))[::-1]])
    z = L.forma(orilla, mat, tinta=tinta, sombra=sombra, filo=(6, .14, .16), dentro=dentro)
    for i in range(3 + len(e) // 60):
        k = r.uniform(.12, .88)
        p = lomo[int(k * (len(e) - 1))] + [0, alto * r.uniform(.3, .75)]
        L.pon(L.mancha(elipse(*p, 3.4, 3.4)), '#ffffff', .95, z)
    return z


def carambano(L, x, y, ancho, largo, mat=HIELO, tinta=4.4, sombra=(2, 9, 8, .28), giro=0, luz=None, dentro=None):
    """Carámbano que cuelga de ``(x, y)``, con sus anillos, su reflejo y, si se pide, una gota de luz en la punta."""
    f = lambda p: gira(np.asarray(p, float), giro) + [x, y]
    w = ancho / 2
    q = curva([(-w, 0), (-w * .80, largo * .26), (-w * .60, largo * .46), (-w * .30, largo * .74), (0, largo), (w * .30, largo * .74), (w * .60, largo * .46), (w * .80, largo * .26), (w, 0)], True, 9, picos=(0, 4, 8))
    z = L.forma(f(q), mat, tinta=tinta, sombra=sombra, filo=(ancho * .08, .22, .16), dentro=dentro)
    for i, u in enumerate(np.linspace(.16, .72, max(int(largo / 70), 2))):
        a = w * (1 - u) * .92
        L.tinta(f(curva([(-a, largo * u), (0, largo * u + a * .34), (a, largo * u)])), 3.2, de_tabla(mat, .22), dentro=z, opaco=.45, vivo=0, punta=(.1, .1))
    L.pon(L.mancha(f(curva([(-w * .62, largo * .04), (-w * .34, largo * .04), (-w * .22, largo * .40), (-w * .20, largo * .58), (-w * .44, largo * .34)], True, 8))), '#ffffff', .75, z)
    for a, b, rr in ((.24, .22, .08), (.10, .42, .06), (.30, .10, .055)):                                  # burbujas atrapadas
        L.pon(L.mancha(f(elipse(w * a, largo * b, ancho * rr, ancho * rr))), '#ffffff', .6, z)
    if luz:
        p = f([(0, largo + ancho * .16)])[0]
        L.brillo(elipse(*p, ancho * .7, ancho * .7), ancho * .28, luz, .9)
        L.forma(curva(np.array([(0, -.62), (.32, -.06), (.30, .28), (0, .46), (-.30, .28), (-.32, -.06)]) * ancho * .8 + p, True, 9, picos=(0, )), 'sol', tinta=tinta * .8, sombra=None, filo=(3, .3, .1))
        L.pon(L.mancha(elipse(p[0] - ancho * .08, p[1] + ancho * .02, ancho * .07, ancho * .10)), '#ffffff')
    return z


def peluche(puntos, onda=7, cada=22, semilla=1):
    """El mismo contorno, con la orilla esponjada en mechoncitos."""
    q = densa(np.asarray(puntos, float), True, 2.0)
    c = q.mean(0)
    n = max(int(len(q) * 2.0 / cada), 6)
    t = np.linspace(0, n, len(q), endpoint=False)
    r = np.random.default_rng(semilla).uniform(.7, 1.25, n + 1)
    d = q - c
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-6
    return q + d * (np.abs(np.sin(np.pi * t))**.7 * r[t.astype(int)] * onda)[:, None]


def pelusa(L, z, puntos, n=60, largo=18, colores=('#ffffff', '#9fb4d8'), semilla=1, grueso=2.6, opaco=.6):
    """Pelitos cortos sobre una zona ya pintada, repartidos dentro de su caja."""
    r = np.random.default_rng(semilla)
    p = np.asarray(puntos, float)
    a, b = p.min(0), p.max(0)
    c = (a + b) / 2
    for i in range(n):
        o = a + (b - a) * r.uniform(.06, .94, 2)
        d = (o - c) / ((b - a) / 2) + r.uniform(-.5, .5, 2)
        d = d / (np.linalg.norm(d) + .2)
        L.tinta(curva([o, o + d * largo * .5 + r.uniform(-3, 3, 2), o + d * largo]), grueso, colores[i % len(colores)], dentro=z, vivo=0, opaco=opaco, punta=(.2, .5))


CIFRAS = {
    '0': [curva([(.5, 0), (.14, .22), (.12, .72), (.5, 1), (.88, .72), (.86, .22)], True, 8)],
    '1': [np.array([(.22, .22), (.55, 0), (.55, 1)])],
    '2': [np.concatenate([curva([(.14, .26), (.36, .01), (.76, .08), (.80, .40), (.46, .72), (.12, 1)], n=8), [(.90, 1)]])],
    '3': [np.concatenate([curva([(.14, .10), (.50, 0), (.82, .20), (.70, .42), (.40, .48)], n=8), curva([(.40, .48), (.80, .58), (.86, .82), (.50, 1), (.12, .88)], n=8)])],
    '4': [np.array([(.68, 1), (.68, 0), (.10, .68), (.92, .68)])],
    '5': [np.concatenate([[(.84, 0), (.24, 0)], curva([(.18, .44), (.56, .36), (.88, .62), (.66, .94), (.34, 1), (.10, .88)], n=8)])],
    '6': [curva([(.74, .02), (.34, .22), (.12, .64), (.30, .96), (.70, .96), (.88, .70), (.62, .46), (.20, .60)], n=8)],
    '7': [np.array([(.10, 0), (.90, 0), (.40, 1)])],
    '8': [curva([(.5, .46), (.18, .26), (.32, .01), (.68, .01), (.82, .26), (.5, .46), (.12, .70), (.26, .99), (.74, .99), (.88, .70), (.5, .46)], n=8)],
    '9': [curva([(.26, .98), (.66, .78), (.88, .36), (.70, .04), (.30, .04), (.12, .30), (.38, .54), (.80, .40)], n=8)],
}


def numero(L, texto, x, y, alto, color='#c2362e', grueso=.17, dentro=None, giro=0, orilla=None):
    """Número a pincel, centrado en ``(x, y)``."""
    w, texto = alto * .62, str(texto)
    paso = w * 1.22
    for i, c in enumerate(texto):
        o = np.array([(i - (len(texto) - 1) / 2) * paso - w / 2, -alto / 2])
        for q in CIFRAS[c]:
            q = gira(q * [w, alto] + o, giro) + [x, y]
            if orilla:
                L.tinta(q, alto * grueso * 1.9, orilla, dentro=dentro, vivo=0, punta=None)
            L.tinta(q, alto * grueso, color, dentro=dentro, vivo=0, punta=None)
