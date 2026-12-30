"""Repostería: chispitas, crema batida, cerezas, bastones, gomitas, donas y masa horneada."""
import numpy as np

import materiales  # noqa: F401 (registra dulces y masas)
from flores import Pincel
from lamina import TAU, curva, elipse, gira, materia, normales
from naturaleza import de_tabla

CHISPAS = ('#ff6bb5', '#7fd3ff', '#ffe066', '#9be36a', '#c9a7ff', '#ff8a5c')


def chispitas(L, z, puntos, largo=20, semilla=1, colores=CHISPAS, tinta='#7a4a6a'):
    """Chispitas de azúcar regadas en ``puntos``: cada una con su bulto, su luz y su sombra, sin salirse de ``z``."""
    r = np.random.default_rng(semilla)
    P = Pincel(L, L.o[0], L.o[1], L.ancho, L.alto)
    for i, (x, y) in enumerate(puntos):
        g, w = r.uniform(0, 180), largo * .34
        q = gira(np.concatenate([elipse(x + largo / 2 - w / 2, y, w / 2, w / 2, de=-90, a=90, n=7), elipse(x - largo / 2 + w / 2, y, w / 2, w / 2, de=90, a=270, n=7)]), g, (x, y))
        P.forma(q + [largo * .05, largo * .14], tinta, opaco=.35)
        P.forma(q, colores[i % len(colores)], largo * .07, tinta, opaca_tinta=.75)
        P.raya(gira(np.array([(x - largo * .24, y - w * .16), (x + largo * .16, y - w * .16)]), g, (x, y)), '#ffffff', w * .26, .75)
    P.pon(dentro=z)


def riega(n, cx, cy, a, b, semilla=1, junto=.92):
    """Lugares parejos dentro de un óvalo, sin filas."""
    r = np.random.default_rng(semilla)
    i = np.arange(n) + .5
    q, g = np.sqrt(i / n) * junto, i * 2.39996 + r.uniform(-.2, .2, n)
    return np.stack([cx + a * q * np.cos(g), cy + b * q * np.sin(g)], 1)


def crema(L, cx, y, r, alto, vueltas=4, mat='merengue', tinta=4.0, punta=True, surcos=9):
    """Copete de crema de manga: vueltas acostadas una sobre otra, con los surcos de la boquilla. Regresa dónde queda la cima."""
    paso_ = alto / (vueltas + .35)
    for i in range(vueltas):
        ra = r * (1 - i / vueltas * .86)**.9
        h = max(min(paso_ * .92, ra * .70), paso_ * .66)
        c = np.array([cx + r * .015 * (-1)**i, y - paso_ * (i + .35)])
        t = np.linspace(0, TAU, 120, endpoint=False)
        n = max(surcos - i, 5) * 2
        onda = 1 + .045 * np.abs(np.sin(n * t / 2 + i))
        giro_ = -5 - 1.2 * i
        q = gira(np.stack([c[0] + ra * onda * np.sign(np.cos(t)) * np.abs(np.cos(t))**.86, c[1] + h * onda * np.sin(t)], 1), giro_, c)
        z = L.mancha(q)
        L.sombra(z, 0, h * .16, h * .16, .32)
        x, w = z.xy[0] - c[0], z.xy[1] - c[1]
        g = np.radians(giro_)
        u, v = (x * np.cos(g) + w * np.sin(g)) / ra, (-x * np.sin(g) + w * np.cos(g)) / h
        fase = lambda u, v: np.arcsin(np.clip(u, -.985, .985)) * n * .92 + v * 2.4 + v * v * 1.3 + i
        N = L.infla(z).copy()
        N[..., 0] += -.50 * np.cos(fase(u, v)) * np.clip(1.15 - np.abs(u), 0, 1)
        N /= np.linalg.norm(N, axis=2, keepdims=True)
        L.pinta(z, N.astype(np.float32), mat, filo=(5, .12, .12))
        for k in range(-n, n + 1):                                                        # el fondo de cada surco
            v_ = np.linspace(-.80, .90, 18)
            f0 = np.pi / 2 + TAU * k
            u_ = np.sin(np.clip((f0 - i - v_ * 2.4 - v_ * v_ * 1.3) / (n * .92), -1.5, 1.5))
            if np.abs(u_).max() < .97:
                L.tinta(gira(np.stack([c[0] + u_ * ra, c[1] + v_ * h], 1), giro_, c), tinta * .8, de_tabla(mat, .22), dentro=z, opaco=.75, vivo=0, punta=(.35, .15))
        L.tinta(q, tinta, materia(mat).tinta, cerrada=True, vivo=.4)
        cima = np.array([c[0], c[1] - h * .72])
        ancho = ra
    if punta:
        q = np.array([(-.62, .16), (-.46, -.44), (-.10, -.92), (.40, -1.22), (.26, -.84), (.50, -.38), (.62, .16), (.0, .36)]) * ancho
        z = L.forma(curva(q + cima, True, 10, picos=(3,)), mat, tinta=tinta, sombra=(0, 5, 5, .3), filo=(5, .12, .12))
        L.tinta(curva(np.array([(-.16, .20), (-.12, -.40), (.18, -.94)]) * ancho + cima), tinta * .62, materia(mat).tinta, dentro=z, opaco=.5, vivo=0, punta=(.3, .5))
        cima = cima + np.array([.40, -1.22]) * ancho
    return cima


def cereza(L, x, y, r, rabo=(.5, -1.5), tinta=None, hojita=False):
    """Cereza brillante con su rabito."""
    t = tinta or max(r * .10, 2.4)
    if rabo:
        eje = curva(np.array([(x, y - r * .72), (x + r * rabo[0] * .25, y + r * rabo[1] * .72), (x + r * rabo[0], y + r * rabo[1])]), n=10)
        L.cinta(eje, [r * .13, r * .11, r * .19], 'verde', t * .7, (1, 3, 3, .35))
        if hojita:
            L.forma(curva(np.array([eje[-1], eje[-1] + [r * .45, -r * .34], eje[-1] + [r * 1.0, -r * .10], eje[-1] + [r * .5, r * .14]]), True, 7, picos=(0, 2)), 'verde', tinta=t * .7, sombra=(1, 3, 3, .3))
    z = L.forma(curva([(x, y - r * .80), (x + r * .50, y - r * .96), (x + r, y - r * .20), (x + r * .72, y + r * .72), (x, y + r), (x - r * .72, y + r * .72), (x - r, y - r * .20), (x - r * .50, y - r * .96)], True, 10), 'cereza', tinta=t, sombra=(1, r * .16, r * .14, .4), filo=(4, .16, .16))
    if rabo:
        L.tinta(curva([(x - r * .30, y - r * .74), (x, y - r * .60), (x + r * .30, y - r * .74)]), t * .9, '#5a0418', dentro=z, vivo=0, opaco=.8)
    L.pon(L.mancha(elipse(x - r * .38, y - r * .36, r * .26, r * .15, -38)), '#ffffff', .92, z)
    L.pon(L.mancha(elipse(x + r * .46, y + r * .46, r * .20, r * .09, -40)), '#ffb0b8', .6, z)
    return z


def baston(L, eje, ancho, mat='azucar', raya='corazon', cada=1.5, tinta=4.0, sombra=(2, 8, 7, .4), tuerce=.75):
    """Bastón de caramelo: tubo con rayas que lo envuelven."""
    z = L.cinta(eje, ancho, mat, tinta, sombra)
    p, w, n = z.eje, z.w, normales(z.eje)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    g = float(np.mean(w)) * 2
    en = lambda t: np.array([np.interp(t, s, p[:, k]) for k in (0, 1)])
    ne = lambda t: np.array([np.interp(t, s, n[:, k]) for k in (0, 1)])
    for t in np.arange(-g, s[-1] + g, g * cada):
        lados = []
        for dt in (0, g * .56):
            lados.append([en(np.clip(t + dt + g * tuerce * v + g * .16 * (1 - (2 * v - 1)**2), 0, s[-1])) + ne(np.clip(t + dt + g * tuerce * v, 0, s[-1])) * (np.interp(np.clip(t, 0, s[-1]), s, w) * (2 * v - 1) * 1.04) for v in np.linspace(0, 1, 9)])
        q = np.concatenate([lados[0], lados[1][::-1]])
        f = L.mancha(q)
        f.m = f.m * L.cruce(f, z)
        L.pon(f, de_tabla(raya, .52), .94)
        L.tinta(np.array(lados[1]), g * .05, de_tabla(raya, .15), dentro=z, opaco=.55, vivo=0, punta=None)
    u = np.linspace(.06, .94, 50) * s[-1]
    L.tinta(np.array([en(t) - ne(t) * np.interp(t, s, w) * .46 * np.sign(ne(t)[1] or 1) for t in u]), g * .13, '#ffffff', dentro=z, opaco=.75, vivo=0, punta=(.1, .2))
    L.tinta(np.array([en(t) + ne(t) * np.interp(t, s, w) * .60 * np.sign(ne(t)[1] or 1) for t in u]), g * .20, '#a04a78', dentro=z, opaco=.22, vivo=0, punta=(.1, .1))
    L.tinta(np.concatenate([p + n * w[:, None], (p - n * w[:, None])[::-1]]), tinta, '#5c3f6e', vivo=.4, punta=None, cerrada=True)
    return z


def gomita(L, puntos, mat, tinta=4.0, sombra=(2, 9, 8, .35), azucar=0, semilla=1):
    """Gomita: cuerpo de color con la luz que le entra por abajo, reflejo limpio arriba y, si se pide, azúcar encima."""
    p = np.asarray(puntos, float)
    z = L.forma(p, mat, tinta=tinta, sombra=sombra, filo=(7, .16, .22))
    c, m = p.mean(0), np.ptp(p, axis=0) / 2
    luz = L.mancha(p)
    d = np.hypot((luz.xy[0] - c[0] - m[0] * .22) / m[0], (luz.xy[1] - c[1] - m[1] * .42) / m[1])
    luz.m = luz.m * np.clip(1 - d * 1.15, 0, 1)
    L.pon(luz, de_tabla(mat, .95), .60)
    if azucar:
        r = np.random.default_rng(semilla)
        for x, y in riega(azucar, *c, *m, semilla=semilla, junto=1.0) + r.uniform(-3, 3, (azucar, 2)):
            s = r.uniform(1.6, 3.4)
            L.pon(L.mancha(elipse(x, y, s, s, n=8)), '#ffffff', r.uniform(.55, .95), z)
    L.pon(L.mancha(elipse(c[0] - m[0] * .36, c[1] - m[1] * .52, m[0] * .26, m[1] * .11, -24)), '#ffffff', .85, z)
    return z


def horneado(L, z, puntos, semilla=1, claro='#ffe2b0', oscuro='#8a4a1c'):
    """Poros y migas de masa recién horneada."""
    r = np.random.default_rng(semilla)
    for x, y in puntos:
        s = r.uniform(2.0, 4.6)
        L.pon(L.mancha(elipse(x, y, s, s * .8, n=9)), oscuro, .42, z)
        L.pon(L.mancha(elipse(x + s * .4, y + s * .6, s * .8, s * .4, n=8)), claro, .55, z)


def dona(L, cx, cy, R, r, glaseado='betun-rosa', k=1.0, tinta=5.0, semilla=1, n=46, largo=20, inclina=0):
    """Dona de frente: masa, glaseado de orilla escurrida y chispitas. ``k`` la aplasta para verla de lado."""
    f = lambda p: gira(np.asarray(p, float) * [1, k] + [cx, cy], inclina, (cx, cy))
    t = np.linspace(0, TAU, 72, endpoint=False)
    aro = lambda a: np.stack([a * np.cos(t), a * np.sin(t)], 1)
    g = np.random.default_rng(semilla)
    fase = g.uniform(0, TAU, 3)
    L.forma(f(aro(R)), 'masa-dona', vol='infla', tinta=tinta, sombra=(2, 12, 10, .4), menos=[f(aro(r))], filo=(6, .14, .16))
    onda = 1 + .035 * np.sin(7 * t + fase[0]) + .022 * np.sin(11 * t + fase[1])
    fuera = np.stack([R * .885 * onda * np.cos(t), R * .885 * onda * np.sin(t)], 1)
    dentro = aro(r * 1.0) * (1.20 + .06 * np.sin(5 * t + fase[2]))[:, None]
    z = L.forma(f(fuera), glaseado, vol='infla', tinta=tinta * .7, sombra=(1, 5, 4, .35), menos=[f(dentro)], filo=(6, .18, .14))
    i = np.arange(n)
    q = np.sqrt((r * 1.42)**2 + ((R * .80)**2 - (r * 1.42)**2) * ((i + .5) / n))
    a = i * 2.39996 + fase[0]
    chispitas(L, z, f(np.stack([q * np.cos(a), q * np.sin(a)], 1)), largo, semilla)
    for a0, a1, w in ((200, 262, .085), (272, 284, .07)):
        u = np.radians(np.linspace(a0, a1, 20))
        L.tinta(f(np.stack([(R * .74) * np.cos(u), (R * .74) * np.sin(u)], 1)), R * w, '#ffffff', dentro=z, opaco=.72, vivo=0, punta=(.25, .3))
    return z


def osito(L, x, y, k, mat, giro=0, tinta=3.2, brazos=(0, 0)):
    """Osito de gomita de frente; ``brazos`` dice cuánto abre cada uno."""
    f = lambda p: gira(np.asarray(p, float) * k + [x, y], giro, (x, y))
    o = dict(tinta=tinta, sombra=(1, 5 * k + 1, 4 * k + 1, .35), filo=(5, .16, .20))
    for s in (-1, 1):
        L.forma(f(elipse(s * 34, -78, 17, 17)), mat, **o)
        L.forma(f(elipse(s * 34, -77, 8, 8)), mat, tinta=tinta * .5, sombra=None, sube=-.14)
        L.forma(f(elipse(s * 30, 74, 25, 21, s * 18)), mat, **o)
        b = brazos[0 if s < 0 else 1]
        L.cinta(f(curva([(s * 30, -4), (s * (46 + 8 * b), 6 - 16 * b), (s * (56 + 24 * b), 12 - 34 * b)])), [26 * k, 25 * k, 23 * k], mat, tinta, (1, 4, 3, .3))
    gomita(L, f(curva([(0, -22), (38, -4), (46, 38), (30, 74), (0, 82), (-30, 74), (-46, 38), (-38, -4)], True, 9)), mat, tinta, (1, 5 * k + 1, 4 * k + 1, .35))
    gomita(L, f(curva([(0, -100), (38, -88), (52, -56), (40, -22), (0, -10), (-40, -22), (-52, -56), (-38, -88)], True, 9)), mat, tinta, (1, 6 * k + 1, 5 * k + 1, .4))
    L.forma(f(elipse(0, -40, 19, 14)), mat, tinta=tinta * .55, sombra=None, sube=.16)
    c = de_tabla(mat, .02)
    L.pon(L.mancha(f(elipse(0, -47, 7, 5))), c)
    L.tinta(f(curva([(-8, -36), (0, -31), (8, -36)])), 3 * k**.5, c, vivo=0)
    for s in (-1, 1):
        L.pon(L.mancha(f(elipse(s * 21, -60, 5.6, 7.4))), c)
        L.pon(L.mancha(f(elipse(s * 21 - 2, -63, 2.2, 2.6))), '#ffffff')
