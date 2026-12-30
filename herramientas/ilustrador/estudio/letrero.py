"""El letrero de una fiesta: pedacito de tierra, dos postes con su viga y un tablero colgado, con el centro libre para escribir el nombre.

Las figuras se piden por el centro de su base, así todas quedan paradas en el mismo suelo."""
import numpy as np

import materiales  # noqa: F401  registra telas, maderas y papeles
from lamina import Lamina, caja, curva, densa, elipse, gira, materia
from naturaleza import de_tabla
from orfebre import perla

SUELO = 490
VIGA = 74
TINTA = 5.0
LETRA = caja(506, 196, 588, 196, 26)


def _suelo(L, mat, mat_tierra):
    """Pedazo de tierra ancho y bajito, con su canto a la vista. Devuelve la zona de encima."""
    L.forma(curva([(58, 506), (96, 556), (300, 584), (560, 574), (800, 590), (1060, 576), (1310, 585), (1504, 556), (1542, 506), (800, 470)], True, 14), mat_tierra, tinta=TINTA * 1.2, sombra=None, redondo=.6)
    arriba = curva([(48, 500), (150, 458), (420, 440), (800, 432), (1180, 440), (1450, 458), (1552, 500), (1500, 536), (1330, 556), (1080, 548), (820, 562), (560, 547), (300, 557), (104, 534)], True, 14)
    return L.forma(arriba, mat, tinta=TINTA * 1.2, sombra=(0, 8, 7, .35), redondo=.5)


def poste_de_madera(L, x, mat='madera-clara'):
    """Poste redondo con dos nudos y su remate de bola."""
    z = L.cinta(np.array([(x, 44), (x, SUELO - 14)], float), [30, 34], mat, TINTA, (4, 8, 7, .34), redondas=False)
    for y, l in ((150, 46), (258, 62), (372, 54)):
        L.tinta(curva([(x - 7, y), (x - 3, y + l * .5), (x - 8, y + l)]), 2.6, materia(mat).tinta, dentro=z, opaco=.45, punta=(.4, .5))
        L.tinta(curva([(x + 5, y - 30), (x + 8, y), (x + 4, y + l * .6)]), 2.4, materia(mat).tinta, dentro=z, opaco=.35, punta=(.4, .5))
    perla(L, x, 36, 21, mat, TINTA * .9, (2, 5, 4, .35))


def viga_de_madera(L, mat='madera-clara'):
    z = L.forma(caja(352, VIGA - 17, 896, 34, 15), mat, vol='placa', bisel=9, tinta=TINTA, sombra=(2, 8, 7, .36))
    for x, l in ((400, 120), (610, 90), (760, 140), (980, 100), (1110, 110)):
        L.tinta(curva([(x, VIGA - 4), (x + l * .5, VIGA - 1), (x + l, VIGA - 5)]), 2.6, materia(mat).tinta, dentro=z, opaco=.45, punta=(.4, .5))


def _contorno(a, b, c, d, r):
    """Tablero de orilla tallada: lomo que sube al centro y esquinas mordidas."""
    m = (a + b) / 2
    pico = [(a, c + r), (a + r * .72, c + r * .72), (a + r, c)]
    arriba = [(a + (b - a) * .30, c - 5), (m - 74, c - 24), (m, c - 32), (m + 74, c - 24), (b - (b - a) * .30, c - 5)]
    lado = [(b - r, c), (b - r * .72, c + r * .72), (b, c + r)]
    abajo = [(b, d - r), (b - r * .72, d - r * .72), (b - r, d), (m, d + 8), (a + r, d), (a + r * .72, d - r * .72), (a, d - r)]
    p = pico + arriba + lado + abajo
    return curva(p, True, 12, picos=(0, 2, 8, 10, 11, 13, 15, 17))


def tablero(L, marco='madera-clara', panel='papel-crema', cadena='laton', tinta=TINTA, adorno=None):
    """Tablero colgado de la viga. ``adorno(L, zona)`` pinta sobre el marco antes de poner el papel."""
    for x in (560, 1040):
        for i, y in enumerate(np.arange(VIGA + 12, 152, 20)):
            if i % 2:
                L.cinta(np.array([(x, y - 11), (x, y + 11)], float), [7, 7], cadena, 3, (1, 4, 3, .3))
            else:
                L.forma(elipse(x, y, 9, 13), cadena, tinta=3, sombra=(1, 4, 3, .3), menos=[elipse(x, y, 3.6, 7)])
    fuera = _contorno(442, 1158, 150, 442, 40)
    z = L.forma(fuera, marco, vol='placa', bisel=14, tinta=tinta * 1.15, sombra=(3, 14, 14, .38))
    if adorno:
        adorno(L, z)
    else:
        for y, x, l in ((172, 520, 180), (170, 880, 190), (420, 560, 220), (418, 900, 160)):
            L.tinta(curva([(x, y), (x + l * .5, y + 4), (x + l, y - 1)]), 2.8, materia(marco).tinta, dentro=z, opaco=.42, punta=(.4, .5))
    L.tinta(fuera, tinta * 1.15, materia(marco).tinta, cerrada=True, vivo=.45)
    dentro = _contorno(480, 1120, 186, 406, 30)
    q = L.forma(dentro, panel, vol='placa', bisel=5, tinta=tinta * .9, sombra=None, filo=None, color_tinta=materia(marco).tinta)
    L.tinta(dentro + [4, 7], 9, de_tabla(marco, .06), cerrada=True, vivo=0, dentro=q, opaco=.16)
    return z


def letrero(px, semilla, suelo='loma', tierra='madera-clara', poste=poste_de_madera, viga=viga_de_madera, marco='madera-clara', panel='papel-crema', cadena='laton', adorno=None):
    """La lámina con el letrero puesto y los lados libres para la fiesta."""
    L = Lamina(1600, 600, px, semilla=semilla)
    _suelo(L, suelo, tierra)
    for x in (404, 1196):
        L.pon(L.mancha(elipse(x + 6, SUELO - 14, 46, 13)), '#5a3550', .28)
        poste(L, x)
    viga(L)
    tablero(L, marco, panel, cadena, adorno=adorno)
    return L


def tendido(a, b, cae, n, orilla=.0):
    """Hilo colgado de ``a`` a ``b``: su línea y ``n`` lugares parejos con su pendiente en grados."""
    t = np.linspace(0, 1, 80)
    a, b = np.array(a, float), np.array(b, float)
    hilo = a + (b - a) * t[:, None] + np.stack([0 * t, cae * 4 * t * (1 - t)], 1)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(hilo, axis=0), axis=1))]
    s /= s[-1]
    lugares = []
    for u in np.linspace(orilla, 1 - orilla, n) if orilla else (np.arange(n) + .5) / n:
        p, q = [np.array([np.interp(np.clip(v, 0, 1), s, hilo[:, i]) for i in (0, 1)]) for v in (u - .01, u + .01)]
        lugares.append(((p + q) / 2, float(np.degrees(np.arctan2(*(q - p)[::-1])))))
    return hilo, lugares


def hilo(L, linea, mat='cordel', grueso=6, tinta=2.6):
    L.cinta(linea, [grueso, grueso], mat, tinta, (1, 4, 3, .3))


def banderines(L, a, b, cae, mats, n, w=52, h=54, tinta=3.6):
    """Banderines de tela en pico, cosidos a su hilo."""
    linea, lugares = tendido(a, b, cae, n)
    for i, (p, g) in enumerate(lugares):
        z = L.forma(gira(curva([(-w / 2, -2), (w / 2, -2), (w * .28, h * .52), (0, h), (-w * .28, h * .52)], True, 8, picos=(0, 1, 3)), g) + p, mats[i % len(mats)], tinta=tinta, sombra=(1, 6, 5, .3), redondo=.6)
        L.tinta(gira(np.array([(-w * .42, 7), (w * .42, 7)]), g) + p, 2.4, '#ffffff', dentro=z, opaco=.6, punta=None)
    hilo(L, linea)
    for q in (linea[0], linea[-1]):
        perla(L, *q, 7, 'oro-vivo', 2.8)


def suelta(L, lugares, semilla, mats, largo=17, ancho=9, tinta=2.2):
    """Confeti tirado en el suelo, acostado como se ve desde arriba."""
    r = np.random.default_rng(semilla)
    for x, y in lugares:
        q = gira(caja(-largo / 2, -ancho / 2, largo, ancho, 3), r.uniform(0, 180)) * [1, .6] + [x, y]
        L.forma(q, mats[int(r.integers(len(mats)))], vol=(0, 0, 1), tinta=tinta, sombra=(1, 3, 2, .3), filo=None)


def franjas(mat_a, n=26, ancho=20, giro=28):
    """Adorno de marco: rayas en diagonal, como de feria."""
    def pinta(L, z):
        for i in range(n):
            x = 420 + i * 760 / n
            q = gira(caja(-ancho / 2, -200, ancho, 400), giro) + [x, 296]
            L.pon(L.mancha(densa(q, True)), materia(mat_a).tabla[300], .85, dentro=z)
    return pinta


def lunares(color, r=9, paso=44):
    """Adorno de marco: lunares al tresbolillo."""
    def pinta(L, z):
        for j, y in enumerate(np.arange(130, 460, paso * .62)):
            for x in np.arange(440 + (j % 2) * paso / 2, 1170, paso):
                L.pon(L.mancha(elipse(x, y, r)), color, .85, dentro=z)
    return pinta
