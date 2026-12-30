"""Las piezas de papel de Trineo veloz: pinos, muñeco, tronco, roca, estrella, farol, sierra, bosque con cabañas y nieve del suelo."""
import numpy as np

from lamina import Lamina, MATERIAS, Materia, TAU, curva
from naturaleza import corteza

MATERIAS.update({
    'pino-noche': Materia(['#08263a', '#0f3d48', '#195752', '#2a7361', '#509a7a', '#9cd0a8'], tinta='#071d2e', escalones=.4, agua=.05),
    'nieve-noche': Materia(['#6f90cc', '#9dbbe8', '#c9def6', '#e8f3ff', '#fbfeff', '#ffffff'], tinta='#2f4f8a', escalones=.35, agua=.02),
    'tronco-noche': Materia(['#2a1510', '#4a2818', '#704022', '#965c33', '#bd8350', '#e2b683'], tinta='#1d0e0c', escalones=.4, agua=.05),
})


def _piso(x, yt, yb, w, wt):
    """El faldón de ramas como superficie: (u, v) con u de orilla a orilla y v de arriba abajo; los lados se abren en curva y las puntas suben."""
    ancho = lambda v: wt + (w - wt) * np.clip(v, 0, 2)**1.35
    return lambda u, v: np.array([x + u * ancho(v), yt + (yb - w * .24 * abs(u)**2 - yt) * v])


def _faldon(L, S, w, linea, r, sube=0):
    """Ramas de un piso: contorno con agujas caídas en mechones y rayas que siguen la caída."""
    n = max(int(w / linea / 3.0), 7)
    mechones = r.uniform(3.6, 4.6)
    fase = r.uniform(0, TAU)
    abajo, puntas = [], []
    for i in range(n):                                                                    # agujas: valle redondo, punta hacia afuera
        u = -1 + 2 * (i + .5) / n
        largo = 1 + .055 * np.sin(u * mechones * np.pi + fase) + r.uniform(-.02, .02)
        abajo.append(S(-1 + 2 * i / n, largo - .075 + r.uniform(-.02, .02)))
        abajo.append(S(u * 1.01 + .45 / n * np.sign(u), largo + .02 + r.uniform(0, .05)))
        puntas.append(2 * i + 1)
    abajo.append(S(1, .93))
    der = [S(1, v) for v in np.linspace(.90, 0, 9)]
    izq = [S(-1, v) for v in np.linspace(0, .90, 9)]
    borde = curva(np.array(abajo), False, 5, picos=puntas)
    z = L.forma(np.concatenate([izq, borde, der]), 'pino-noche', vol=(-.10, .42, .9), tinta=linea * .85, sombra=(1, linea * 5, linea * 4, .62), filo=(5, .10, .10))
    for i in range(int(n * 5)):                                                           # rayas de aguja, más juntas hacia la orilla
        u, v = r.uniform(-.97, .97), 1 - abs(r.normal(0, .26))
        if v < .2:
            continue
        d = r.uniform(.05, .11)
        L.tinta(np.array([S(u, v - d), S(u * 1.03, v - d * .4), S(u * 1.05 + .012 * np.sign(u), v + .02)]), linea * r.uniform(.5, .8), ('#06202f', '#0b3344', '#5fb79a')[i % 3], dentro=z, opaco=(.60, .55, .42)[i % 3], punta=(.2, .7), vivo=0)
    return z


def _copo(L, S, u0, u1, v0, v1, linea, r, lobulos):
    """Cojín de nieve sobre una rama: arriba sigue la caída, abajo cuelga en lóbulos redondos."""
    izq, der = [], []
    for i in range(lobulos):                                                              # valle estrecho, lóbulo de dos puntos para que quede romo
        t = (i + .5) / lobulos
        cae = np.sin(np.pi * np.clip(t, .14, .86))**.5
        largo = v0 + (v1 - v0) * (.76 + .24 * cae + r.uniform(-.09, .07))
        if i:
            izq.append(S(u0 + (u1 - u0) * (i + r.uniform(-.10, .10)) / lobulos, largo - (v1 - v0) * r.uniform(.11, .19)))
        for d in (-.27, .27):
            izq.append(S(u0 + (u1 - u0) * (t + d / lobulos), largo + r.uniform(-.015, .015)))
    for t in (.86, .62, .36, .12):
        der.append(S(u0 + (u1 - u0) * t, v0 + (v1 - v0) * (.30 * (2 * t - 1)**2) + r.uniform(-.02, .02)))
    q = np.array([S(u0, v0 + (v1 - v0) * .46), *izq, S(u1, v0 + (v1 - v0) * .46), *der])
    z = L.forma(curva(q, True, 9), 'nieve-noche', tinta=linea * .62, sombra=(1, linea * 2.2, linea * 1.8, .55), filo=(5, .10, .12))
    c, m = q.mean(0), np.ptp(q, axis=0)
    for k in range(2):                                                                    # pliegues azules de la nieve asentada
        e = c + m * [r.uniform(-.22, .22), r.uniform(-.04, .16)]
        L.tinta(curva([e + m * [-.17, .03], e + m * [-.02, .09], e + m * [.15, .01]]), linea * r.uniform(1.3, 2.0), '#8fadde', dentro=z, opaco=.75, vivo=0, punta=(.4, .5))


def _pino(L, x, base, alto, semilla, pisos=5, abre=.33, copos=3):
    """Pino nevado: faldones de abajo hacia arriba, cada uno con sus cojines de nieve, y la punta con su capucha."""
    r = np.random.default_rng(semilla)
    linea = max(alto * .0046, 3)
    corteza(L, [(x, base - alto * .022), (x - alto * .004, base - alto * .10), (x, base - alto * .30)], [alto * .092, alto * .058, alto * .048], 'tronco-noche', linea, (0, 6, 6, .3), vetas=4, semilla=semilla)
    for i in range(pisos):
        a = i / pisos
        yb = base - alto * (.085 + .74 * a**.94)
        yt = max(yb - alto * (.40 - .15 * a), base - alto * .90)
        w = alto * (abre * (1 - a)**.82 + .028)
        S = _piso(x + alto * .006 * np.sin(i * 2.4 + semilla), yt, yb, w, alto * .014)
        _faldon(L, S, w, linea, r)
        if i == pisos - 1:
            continue
        cuantos = copos - (i >= pisos - 2)
        cortes = np.linspace(-1, 1, cuantos + 1) + np.r_[0, r.uniform(-.13, .13, cuantos - 1), 0]
        orden = sorted(range(cuantos), key=lambda j: -abs(cortes[j] + cortes[j + 1]))     # del costado al frente
        for j in orden:
            u0, u1 = cortes[j], cortes[j + 1]
            lado = abs(u0 + u1) / 2
            hueco = (u1 - u0) * .06
            _copo(L, S, u0 + hueco * (u0 > -1) - .01, u1 - hueco * (u1 < 1) + .01, .40 + r.uniform(-.03, .05), .86 + .02 * lado + r.uniform(-.05, .03), linea, r, 2 + (w * (u1 - u0) > alto * .10) + (w * (u1 - u0) > alto * .22))
    n, gotas = 4, []                                                                      # la capucha: cono de punta redonda que escurre en gotas
    for i in range(n):
        v = .80 + r.uniform(-.06, .06)
        gotas += [S(-1.02 + 2.04 * (i + .02) / n, v - .11)] + [S(-1.02 + 2.04 * (i + .5 + d) / n, v) for d in (-.22, .22)]
    q = np.array([*(S(-1.03, t) for t in (.16, .34, .54)), *gotas, *(S(1.03, t) for t in (.60, .34, .16)), (x + alto * .009, base - alto * .988), (x, base - alto), (x - alto * .009, base - alto * .988)])
    z = L.forma(curva(q, True, 9), 'nieve-noche', tinta=linea * .9, sombra=(1, linea * 2.4, linea * 2, .55), filo=(6, .12, .12))
    for u in (.30, .62):
        L.tinta(curva([S(u, .26), S(u, .44), S(u + .04, .62)]), linea * 1.8, '#8fadde', dentro=z, opaco=.7, vivo=0, punta=(.5, .5))


def _monticulo(L, x, y, ancho, alto):
    """La nieve que se junta al pie."""
    q = [(x - ancho, y + alto * .7), (x - ancho * .82, y - alto * .1), (x - ancho * .40, y - alto * .55), (x, y - alto * .35), (x + ancho * .38, y - alto * .62), (x + ancho * .84, y - alto * .05), (x + ancho, y + alto * .7), (x + ancho * .5, y + alto), (x - ancho * .5, y + alto)]
    return L.forma(curva(q, True, 12), 'nieve-noche', tinta=5, sombra=None, filo=(6, .12, .12))


def pino_solo(px=1024):
    """Alto y solo."""
    L = Lamina(1024, 1536, px, semilla=91)
    _pino(L, 512, 1440, 1370, 5, 6, .30)
    _monticulo(L, 512, 1452, 190, 38)
    return L


def pinos_juntos(px=1024):
    """En pareja: uno ancho y su compañero, medio escondido."""
    L = Lamina(1024, 1536, px, semilla=92)
    _pino(L, 716, 1396, 960, 8, 5, .25, 2)
    _monticulo(L, 730, 1412, 150, 30)
    _pino(L, 420, 1440, 1220, 12, 6, .27)
    _monticulo(L, 470, 1452, 250, 40)
    return L


def pino_joven(px=1024):
    """Joven y bajito, muy cargado de nieve."""
    L = Lamina(1024, 1536, px, semilla=93)
    _pino(L, 512, 1440, 940, 21, 4, .38)
    _monticulo(L, 512, 1452, 210, 42)
    return L
