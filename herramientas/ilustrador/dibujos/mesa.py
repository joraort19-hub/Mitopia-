"""La Mesa Raíz de los duelos, vista desde arriba: madera color miel con la veta en espiral, y raíces vivas que la abrazan por la orilla.

El sitio la estira por partes (las esquinas se quedan quietas y el centro se ajusta a la pantalla): lo que tiene forma propia vive
en las cuatro esquinas, las orillas son parejas y el círculo tallado va en su propio dibujo, para que siempre salga redondo."""
import numpy as np

from lamina import Lamina, TAU, caja, curva, elipse, normales, rampa, ruido
from naturaleza import Hoja, corteza, hoja, musgo
from orfebre import grabado

ANCHO, ALTO = 1200, 675
CX, CY = ANCHO / 2, ALTO / 2
ACHATA = 1.72           # la espiral es más ancha que alta, como la tabla
NUDOS = (222, 208, 1), (934, 486, 1.15), (884, 158, .85)


def _rodea(x, y, sentido):
    """La veta le da la vuelta a cada nudo: con sentido 1 aparta un trazo; con -1, dice de dónde viene el color de cada punto."""
    dx, dy = np.zeros_like(x), np.zeros_like(y)
    for cx, cy, t in NUDOS:
        u, v = (x - cx) / 1.9, y - cy
        d = np.hypot(u, v) + 1e-3
        empuja = 13 * t * d / (d + 4) * np.exp(-(d / (30 * t))**2)
        dx, dy = dx + sentido * 1.9 * u / d * empuja, dy + sentido * v / d * empuja
    return x + dx, y + dy


def _madera(L, z):
    """Color de la tabla: claro al centro y tostado hacia la orilla, con la fibra que sigue la espiral."""
    X, Y = z.xy
    x, y = _rodea(X, Y, -1)
    x, y = (x - CX) / ACHATA, y - CY
    r, a = np.hypot(x, y), np.arctan2(y, x)
    alto, ancho = z.m.shape
    ondula = 15 * ruido(alto, ancho, 260 * L.e, 3) + 5 * ruido(alto, ancho, 70 * L.e, 4)
    giro = r + ondula
    fibra = np.sin(giro * .62 + 3 * a) * .5 + np.sin(giro * 1.55 + 7 * a) * .3 + np.sin(giro * 3.3 + 15 * a) * .2      # vueltas enteras: sin costura
    tono = .60 - .28 * np.clip(r / 420, 0, 1)**1.5 + .055 * fibra + .05 * ruido(alto, ancho, 150 * L.e, 5)
    # dos zonas serenas para las cartas
    for cy in (CY - 128, CY + 128):
        d = np.maximum(np.abs(X - CX) - 440, 0) / 70, np.maximum(np.abs(Y - cy) - 62, 0) / 46
        tono += .055 * np.exp(-(d[0]**2 + d[1]**2))
    colores = rampa(['#6f3d17', '#a8662a', '#d0913f', '#e8b765', '#f6d590', '#fff0c4'])
    L.pon(z, colores[(np.clip(tono, 0, 1) * 511).astype(int)])
    orilla = np.minimum.reduce([X - 40, ANCHO - 40 - X, Y - 38, ALTO - 38 - Y])
    sombra = np.exp(-np.maximum(orilla, 0) / 26)
    z2 = L.mancha(z.puntos) if hasattr(z, 'puntos') else z
    m, z2.m = z2.m, z2.m * sombra
    L.pon(z2, '#5a2d10', .5)
    z2.m = m


def _espiral(L, z, vueltas=14):
    """La veta que nace en el centro y da vueltas hasta la orilla, tallada a mano: gruesa y delgada, con cortes."""
    g = np.random.default_rng(8)
    a = np.linspace(0, vueltas * TAU, vueltas * 480)
    r = 16 + 27 * a / TAU + 1.1 * (a / TAU)**2 + np.minimum(a / 20, 1) * (5 * np.sin(a * 2.3 + 1) + 3.5 * np.sin(a * 5.1) + 4 * np.sin(a * .9))
    p = np.stack(_rodea(CX + ACHATA * r * np.cos(a), CY + r * np.sin(a), 1), 1)
    i = 0
    while i < len(p) - 90:
        n = int(g.uniform(210, 630))
        q = p[i:i + n]
        if len(q) > 36:
            w = g.uniform(1.6, 3.4)
            L.tinta(q + [w * .5, w * .8], w * .8, '#ffe7ae', punta=(.3, .3), vivo=0, dentro=z, opaco=.55)
            L.tinta(q, w, '#8a4f1f', punta=(.3, .3), vivo=0, dentro=z, opaco=.62)
        i += int(n * g.uniform(.86, 1.05))
    for x, y, t in NUDOS:
        for k, op in ((1, .5), (.68, .6), (.36, .85)):
            L.tinta(elipse(x, y, 17 * t * k, 8.5 * t * k, -6), 2, '#7a431a', cerrada=True, vivo=0, dentro=z, opaco=op)


def _marco(L):
    """Raíces parejas por los cuatro lados."""
    g = np.random.default_rng(4)
    onda = lambda n, k: 2.4 * np.sin(np.linspace(0, TAU * k, n) + g.uniform(0, 6))
    x, y = np.linspace(60, ANCHO - 60, 90), np.linspace(60, ALTO - 60, 60)
    lados = [np.stack([x, 24 + onda(90, 5)], 1), np.stack([x, ALTO - 24 + onda(90, 5)], 1), np.stack([24 + onda(60, 3), y], 1), np.stack([ANCHO - 24 + onda(60, 3), y], 1)]
    for i, eje in enumerate(lados):
        corteza(L, eje, [30, 33, 30, 33, 30], 'raiz', 3.6, (0, 5, 5, .5), vetas=3, semilla=30 + i, largo=(.05, .16))
    for i, eje in enumerate(lados):        # una raíz delgada, trenzada con la gruesa
        corteza(L, eje + np.stack([onda(len(eje), 0), onda(len(eje), 0)], 1) + (np.array([[0, 12]]) if i == 0 else [[0, -12]] if i == 1 else [[12, 0]] if i == 2 else [[-12, 0]]),
                [10, 12, 10], 'nogal', 2.4, (1, 3, 3, .45), vetas=1, semilla=50 + i, largo=(.05, .1))


def _esquina(L, sx, sy, semilla):
    """Un nudo de raíces que abraza la esquina, con musgo y brotes. (sx, sy) dice cuál de las cuatro."""
    f = lambda p: np.array([[CX, CY]]) + (np.array(p, float) - [CX, CY]) * [sx, sy]
    k = sx * sy
    corteza(L, curva(f([(28, 116), (46, 111), (72, 102), (95, 108), (101, 126), (89, 137), (78, 129), (82, 121)])), [32, 28, 22, 17, 13, 10, 7, 3], 'raiz', 3.6, (3, 6, 6, .5), vetas=2, semilla=semilla + 1)
    corteza(L, curva(f([(114, 28), (112, 48), (113, 76), (125, 95), (145, 92), (151, 77), (141, 69), (134, 76)])), [32, 27, 21, 16, 12, 9, 6, 3], 'raiz', 3.6, (3, 6, 6, .5), vetas=2, semilla=semilla + 2)
    corteza(L, curva(f([(25, 178), (20, 140), (18, 104), (42, 48), (104, 20), (140, 22), (178, 27)])), [4, 17, 34, 48, 34, 17, 4], 'raiz', 4, (3, 7, 7, .5), vetas=4, semilla=semilla, nudos=1)
    corteza(L, curva(f([(14, 78), (40, 74), (66, 64), (82, 40), (86, 14)])), [14, 22, 26, 22, 14], 'nogal', 3.4, (3, 6, 6, .5), vetas=3, semilla=semilla + 3)
    for a, b, w, m in (((60, 70), (116, 128), 33, 'verde'), ((64, 60), (146, 58), 28, 'brote'), ((52, 76), (54, 148), 27, 'verde')):
        hoja(L, Hoja(f([a])[0], f([b])[0], w, comba=.08 * k, nervios=5), m, tinta=2.6, sombra=(2, 5, 4, .5))
    hoja(L, Hoja(f([(62, 72)])[0], f([(100, 92)])[0], 21, comba=.08 * k, nervios=4), 'oro-claro', tinta=2.4, sombra=(2, 4, 3, .5))
    # el musgo va al final: de él salen las hojas
    _mata(L, f([(20, 124), (25, 98), (41, 76), (62, 62)]), (3, 12, 15, 9), semilla)
    _mata(L, f([(94, 27), (118, 20), (144, 21)]), (3, 8, 3), semilla + 5)


def _mata(L, eje, anchos, semilla):
    """Un manto de musgo que sigue la raíz: la línea de matitas va y viene de una orilla a la otra."""
    eje = curva(eje)
    s = np.linspace(0, 1, len(eje))
    u = np.linspace(0, 1, 2 * int(np.linalg.norm(np.diff(eje, axis=0), axis=1).sum() / 11) + 2)
    w = np.interp(u, np.linspace(0, 1, len(anchos)), anchos) * np.where(np.arange(len(u)) % 2, 1, -1)
    n = normales(eje)
    q = np.stack([np.interp(u, s, eje[:, i]) + w * np.interp(u, s, n[:, i]) for i in (0, 1)], 1)
    musgo(L, q, 2.4, gota=.1, semilla=semilla)


def mesa(px=2400):
    L = Lamina(ANCHO, ALTO, px)
    tabla = caja(16, 16, ANCHO - 32, ALTO - 32, 44)
    z = L.mancha(tabla)
    _madera(L, z)
    _espiral(L, z)
    L.tinta(caja(43, 42, ANCHO - 86, ALTO - 84, 30), 6, '#f7dca0', cerrada=True, vivo=0, opaco=.75)
    _marco(L)
    for i, (sx, sy) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))):
        _esquina(L, sx, sy, 70 + 9 * i)
    return L


def circulo(px=600):
    """El círculo tallado en medio de la mesa, con once hojas: una por cada asiento del Estadio."""
    L = Lamina(220, 220, px)
    c, r = np.array([110., 110.]), 101
    z = L.mancha(elipse(*c, r, r))
    L.pon(z, '#e9b866', .9)
    X, Y = z.xy
    L.pon(z, '#f7dca0', .55 * np.exp(-((X - c[0])**2 + (Y - c[1])**2) / 60**2))
    for radio, grueso in ((r - 2, 3.0), (r - 10, 1.7), (43, 2.2)):
        grabado(L, elipse(*c, radio, radio), grueso, 'miel', dentro=z, cerrada=True, opaco=.75)
    for i in range(11):
        d = i * TAU / 11
        u = np.array([np.sin(d), -np.cos(d)])
        hoja(L, Hoja(c + u * 46, c + u * 88, 25, comba=.05, nervios=4), 'miel', tinta=1.7, sombra=(1, 1.8, 1.6, .35), relieve=.10)
    for i in range(11):
        d = (i + .5) * TAU / 11
        L.pon(L.mancha(elipse(c[0] + (r - 6) * np.sin(d), c[1] - (r - 6) * np.cos(d), 1.9)), '#7a431a', .8, dentro=z)
    grabado(L, elipse(*c, 15, 15), 2, 'miel', dentro=z, cerrada=True, opaco=.7)
    for i in range(5):
        d = np.radians(np.linspace(0, 150, 20) + i * 72)
        radio = np.linspace(16, 38, 20)
        grabado(L, np.stack([c[0] + radio * np.cos(d), c[1] + radio * np.sin(d)], 1), 1.8, 'miel', dentro=z, opaco=.6)
    return L
