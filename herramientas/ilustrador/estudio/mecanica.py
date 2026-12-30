"""Engranes, tuercas, manómetros, válvulas, caños, faroles, cuarzos y vapor para los objetos de Caldera de Engranes."""
import numpy as np

import materiales  # noqa: F401 (registra cobre, latón, rocas y cristales)
from invierno import une
from lamina import curva, densa, elipse, gira, normales
from naturaleza import de_tabla
from orfebre import perla

COBRE, LATON, NEGRO = 'cobre-vivo', 'laton-vivo', '#2a1830'


def contorno_de_engrane(r, dientes=10, hondo=.20, ancho=.50):
    """Rueda dentada alrededor de (0, 0), con las esquinas de cada diente redondeadas."""
    paso = 2 * np.pi / dientes
    p = []
    for i in range(dientes):
        a = i * paso
        for t, k in ((-.50, 1 - hondo), (-ancho * .62, 1 - hondo), (-ancho * .40, 1), (ancho * .40, 1), (ancho * .62, 1 - hondo)):
            p.append((r * k * np.cos(a + t * paso), r * k * np.sin(a + t * paso)))
    return curva(p, True, 5, picos=[i for i in range(len(p)) if i % 5])


def engranaje(L, x, y, r, dientes=10, mat=LATON, giro=0, centro=COBRE, radios=4, tinta=5.0, sombra=(3, 10, 9, .34), aplasta=1.0, dentro=None):
    """Engrane de frente: dientes, ventanas entre los radios y su perno."""
    f = lambda q: gira(np.asarray(q, float), giro) * [1, aplasta] + [x, y]
    huecos = []
    if radios:
        a = 180 / radios
        for i in range(radios):
            g = i * 360 / radios
            fuera, cerca = elipse(0, 0, r * .60, r * .60, 0, 14, de=g - a * .66, a=g + a * .66), elipse(0, 0, r * .34, r * .34, 0, 10, de=g + a * .50, a=g - a * .50)
            huecos.append(f(curva(np.concatenate([fuera, cerca]), True, 3)))
    z = L.forma(f(contorno_de_engrane(r, dientes)), mat, vol='placa', menos=huecos, tinta=tinta, sombra=sombra, filo=(r * .05, .26, .18), bisel=max(r * .08, 4), dentro=dentro)
    L.tinta(f(elipse(0, 0, r * .70, r * .70)), tinta * .55, de_tabla(mat, .12), cerrada=True, dentro=z, vivo=.3, opaco=.55)
    perla(L, x, y, r * .20, centro, tinta * .85, (1, 4, 3, .3), dentro=dentro)
    return z


def tuerca(L, x, y, r, mat='plata', giro=0, hueco=.46, tinta=5.0, sombra=(2, 9, 8, .34), relleno=None):
    """Tuerca hexagonal con su bisel y, si se pide, algo que rellena el hueco."""
    f = lambda q: gira(np.asarray(q, float), giro) + [x, y]
    hexa_ = np.array([(r * np.cos(np.radians(30 + 60 * i)), r * np.sin(np.radians(30 + 60 * i))) for i in range(6)])
    q = f(curva(np.concatenate([[a * .92 + b * .08, a * .08 + b * .92] for a, b in zip(hexa_, np.roll(hexa_, -1, 0))]), True, 4))
    z = L.forma(q, mat, vol='placa', menos=() if relleno else [f(elipse(0, 0, r * hueco))], tinta=tinta, sombra=sombra, filo=(r * .06, .26, .18), bisel=r * .16)
    L.tinta(f(elipse(0, 0, r * .74)), tinta * .55, de_tabla(mat, .18), cerrada=True, dentro=z, vivo=.3, opaco=.6)
    if relleno:
        perla(L, x, y, r * hueco, relleno, tinta * .9, (1, 4, 3, .3))
    return z


def remaches(L, puntos, r=11, mat=LATON, tinta=3.2, dentro=None):
    for p in puntos:
        perla(L, *p, r, mat, tinta, (1, 4, 3, .3), dentro)


def manometro(L, x, y, r, aguja=-40, mat=LATON, tinta=5.4, color='#ff4f6b', zona=True, sombra=(2, 10, 9, .34)):
    """Reloj de presión: marco, carátula con marcas, zona roja y aguja (0 apunta a la derecha)."""
    L.forma(elipse(x, y, r, r), mat, tinta=tinta, sombra=sombra, filo=(r * .10, .26, .18))
    z = L.forma(elipse(x, y, r * .76, r * .76), 'crema', vol=(0, -.1, .98), tinta=tinta * .7, sombra=None)
    if zona:
        L.tinta(elipse(x, y, r * .58, r * .58, de=-50, a=30), r * .13, color, dentro=z, vivo=0, opaco=.9, punta=None)
        L.tinta(elipse(x, y, r * .58, r * .58, de=-210, a=-130), r * .13, '#7fd36a', dentro=z, vivo=0, opaco=.9, punta=None)
    for g in np.arange(-210, 31, 30):
        v = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        L.tinta(np.array([v * r * .50, v * r * .66]) + [x, y], r * .06, NEGRO, vivo=0, punta=None)
    v = np.array([np.cos(np.radians(aguja)), np.sin(np.radians(aguja))])
    L.tinta(np.array([[x, y] - v * r * .16, [x, y] + v * r * .52]), r * .11, color, vivo=0, punta=(.02, .7))
    perla(L, x, y, r * .12, mat, tinta * .6, None)
    L.tinta(elipse(x, y, r * .64, r * .64, de=200, a=250), r * .08, '#ffffff', dentro=z, vivo=0, opaco=.9, punta=(.4, .4))
    return z


def valvula(L, x, y, r, mat='corazon', giro=20, radios=5, tinta=5.0, aplasta=1.0):
    """Llave de rueda con radios y perno de latón."""
    f = lambda q: gira(np.asarray(q, float), giro) * [1, aplasta] + [x, y]
    for i in range(radios):
        g = np.radians(i * 360 / radios)
        L.cinta(f([(0, 0), (r * .86 * np.cos(g), r * .86 * np.sin(g))]), [r * .20, r * .17], mat, tinta * .8, (1, 5, 4, .28))
    L.forma(f(elipse(0, 0, r, r)), mat, menos=[f(elipse(0, 0, r * .74, r * .74))], tinta=tinta, sombra=(2, 8, 7, .32), filo=(r * .06, .26, .16))
    perla(L, x, y, r * .24, LATON, tinta * .8, (1, 4, 3, .3))


def cano(L, eje, ancho, mat=COBRE, bridas=(0, 1), mat_brida=LATON, tinta=5.6, sombra=(4, 14, 12, .36), largo=.34):
    """Caño doblado con sus bridas en los avances que se pidan (0 es donde empieza, 1 donde acaba)."""
    z = L.cinta(eje, [ancho] * max(len(eje), 2) if np.ndim(ancho) == 0 else ancho, mat, tinta, sombra, filo=(ancho * .10, .24, .16))
    e = densa(np.asarray(eje, float), cada=2)
    n = normales(e)
    L.tinta(e + n * ancho * (.24 if n[len(n) // 2][0] + n[len(n) // 2][1] < 0 else -.24), ancho * .12, '#ffffff', dentro=z, vivo=0, opaco=.6, punta=(.1, .1))
    for t in bridas:
        i = int(np.clip(t, 0, 1) * (len(e) - 1))
        a, b = max(i - 3, 0), min(i + 3, len(e) - 1)
        u = (e[b] - e[a]) / np.hypot(*(e[b] - e[a])) * ancho * largo * .5
        v = np.array([-u[1], u[0]]) / np.hypot(*u) * ancho * .66
        q = np.array([e[i] - u - v, e[i] - u + v, e[i] + u + v, e[i] + u - v])
        c = q.mean(0)
        L.forma(curva(np.concatenate([[p * .86 + r_ * .14, p * .14 + r_ * .86] for p, r_ in zip(q, np.roll(q, -1, 0))]), True, 4), mat_brida, tinta=tinta * .86, sombra=(1, 6, 5, .3), filo=(4, .26, .16))
        L.pon(L.mancha(elipse(*(c - v * .4 * np.sign(v[0] + v[1] + 1e-6)), ancho * .08)), '#ffffff', .8)
    return z


def nubecita(L, x, y, k=1.0, semilla=1, tinta=4.0, color='#a8bce0', opaca=True):
    """Bocanada de vapor, redonda y de una sola pieza."""
    r = np.random.default_rng(semilla)
    bolas = [(0, 0, 44), (-44, 14, 32), (44, 12, 34), (-20, -28, 32), (24, -30, 34), (-72, 26, 18), (74, 26, 20)]
    q = une(*[elipse(x + (a + r.uniform(-5, 5)) * k, y + (b + r.uniform(-4, 4)) * k, c * k, c * k * .94) for a, b, c in bolas])
    z = L.forma(q, 'nieve-blanda', tinta=tinta, sombra=None, filo=(6 * k, .10, .12), color_tinta=color)
    for a, b, c in bolas[:5]:
        L.tinta(elipse(x + a * k, y + b * k, c * k * .62, c * k * .58, de=30, a=110), 4.4 * k, '#c4d4ee', dentro=z, vivo=0, opaco=.7, punta=(.4, .4))
    return z


def cuarzo(L, x, y, alto, ancho, giro=0, mat='cristal-rosa', tinta=5.0, sombra=(2, 9, 8, .32), dentro=None, luz=0.0):
    """Cuarzo de seis caras que nace en ``(x, y)``: tres caras a la vista y su punta tallada."""
    f = lambda q: gira(np.asarray(q, float) * [ancho, alto], giro) + [x, y]
    a, b, c, d = (-.5, 0), (-.5, -.70), (.5, -.70), (.5, 0)
    p, i, j, i0, j0 = (.04, -1), (-.18, -.64), (.24, -.62), (-.18, .03), (.24, .03)
    todo = f([a, b, p, c, d, j0, i0])
    z = L.forma(todo, mat, vol='placa', tinta=tinta, sombra=sombra, filo=None, dentro=dentro, sube=luz)
    for cara, s in (([a, b, i, i0], .10), ([i, j, j0, i0], -.02), ([j, c, d, j0], -.16), ([b, p, i], .20), ([i, p, j], .08), ([j, p, c], -.10)):
        L.forma(f(cara), mat, vol=(0, 0, 1), tinta=0, sombra=None, dentro=z, sube=s + luz)
    for u in ([a, b, p, c, d], ):
        L.tinta(f(u), tinta, de_tabla(mat, 0), dentro=dentro, vivo=0, opaco=.9, punta=None)
    for u in ([i0, i, p], [j0, j, p], [b, i, j, c]):
        L.tinta(f(u), tinta * .5, '#ffffff', dentro=z, vivo=0, opaco=.75, punta=(.05, .05))
    L.pon(L.mancha(f([(-.42, -.08), (-.42, -.62), (-.30, -.58), (-.30, -.12)])), '#ffffff', .6, z)
    L.tinta(todo, tinta, de_tabla(mat, 0), cerrada=True, vivo=.4, dentro=dentro)
    return z


def farol(L, x, y, k=1.0, mat=COBRE, luz='foco', tinta=5.0, giro=0):
    """Farol de jaula colgado de ``(x, y)``: tapa, vidrio, foco o cuarzo encendido, barrotes y base. Mide unos 300 de alto por ``k``."""
    f = lambda q: gira(np.asarray(q, float) * k, giro) + [x, y]
    brillo, claro = ('#fff3b0', '#fffbe4') if luz == 'foco' else ('#a8e8ff', '#f0fcff')
    L.brillo(f(elipse(0, 150, 126, 136)), 24 * k, brillo, .95)
    L.forma(f(elipse(0, 16, 24, 24)), mat, menos=[f(elipse(0, 16, 12, 12))], tinta=tinta * .8, sombra=(1, 5, 4, .3))
    z = L.forma(f(curva([(-74, 84), (-92, 150), (-74, 226), (74, 226), (92, 150), (74, 84)], True, 9)), 'hielo', vol=(0, 0, 1), tinta=tinta * .8, sombra=None, sube=.06)
    L.pon(z, brillo, .60)
    L.brillo(f(elipse(0, 158, 46, 50)), 16 * k, claro, .95)
    if luz == 'foco':
        L.forma(f(curva([(-18, 106), (-34, 150), (-24, 190), (0, 204), (24, 190), (34, 150), (18, 106)], True, 9)), 'sol', tinta=tinta * .6, sombra=None, sube=.14)
        L.tinta(f([(-9, 108), (-12, 150), (-5, 168), (0, 150), (5, 168), (12, 150), (9, 108)]), 5 * k, '#ff7a1c', vivo=0, punta=None)
        L.forma(f([(-20, 90), (20, 90), (18, 112), (-18, 112)]), LATON, tinta=tinta * .6, sombra=None)
    else:
        for a, h, w, g, m in ((-24, 74, 26, -14, 'hielo'), (26, 80, 28, 12, 'hielo'), (0, 116, 36, 0, 'mar-celeste')):
            cuarzo(L, *f([(a, 218)])[0], h * k, w * k, g + giro, m, tinta * .6, None, luz=.12)
    for a in (-1, 0, 1):
        b = curva([(a * 70, 84), (a * 88, 150), (a * 70, 226)], n=12)
        L.cinta(f(b), np.array([11, 11, 11]) * k, mat, tinta * .55, (1, 4, 3, .24))
    L.cinta(f([(-90, 152), (0, 164), (90, 152)]), np.array([11, 12, 11]) * k, mat, tinta * .55, (1, 4, 3, .24))
    L.pon(L.mancha(f(elipse(-52, 126, 9, 26, 10))), '#ffffff', .8)
    L.forma(f(curva([(-92, 92), (-70, 60), (-28, 32), (28, 32), (70, 60), (92, 92), (0, 104)], True, 8, picos=(0, 5))), mat, tinta=tinta, sombra=(1, 7, 6, .3), filo=(6 * k, .26, .16))
    L.forma(f(curva([(-88, 220), (0, 232), (88, 220), (80, 254), (40, 270), (-40, 270), (-80, 254)], True, 8, picos=(0, 2))), mat, tinta=tinta, sombra=(1, 7, 6, .3), filo=(5 * k, .26, .16))
    perla(L, *f([(0, 278)])[0], 12 * k, LATON, tinta * .7)
    remaches(L, f([(-56, 78), (0, 84), (56, 78)]), 7 * k, LATON, tinta * .5)


def chispas(L, lista, color='#ffd23f'):
    """Chispitas de metal: ``(x, y, tamaño)``."""
    for x, y, r in lista:
        L.destello(x, y, r, color)
        L.destello(x, y, r * .55, '#fffbe4')
