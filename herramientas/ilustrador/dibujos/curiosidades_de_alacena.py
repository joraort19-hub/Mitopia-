"""Curiosidades de la alacena: ungüento de miel, cataplasma de hojas, vainilla y chile seco."""
import numpy as np

from adornos import lazada
from lamina import Lamina, Materia, caja, curva, densa, elipse, gira, normales
from naturaleza import Hoja, hoja
from orfebre import cordon


def _vaina(L, pts, ancho, giro_punta=0):
    """Vaina de vainilla: larga, brillante, con sus surcos y la punta en gancho."""
    e = densa(curva(np.array(pts, float), n=22), cada=2)
    u = np.linspace(0, 1, 24)
    w = ancho * np.interp(u, (0, .05, .16, .5, .84, .95, 1), (.46, .42, .80, 1, .84, .44, .30))
    L.cinta(e, w, VAINA, 5.4, (4, 13, 11, .36), filo=(6, .22, .16))
    n = normales(e)
    W = np.interp(np.linspace(0, 1, len(e)), u, w)
    for d, a, b, c, g in ((-.24, .10, .90, '#e0b088', .13), (.08, .14, .88, '#1c0a04', .08), (.28, .12, .86, '#1c0a04', .07)):
        i, j = int(a * len(e)), int(b * len(e))
        L.tinta(e[i:j] + n[i:j] * (W[i:j] * d)[:, None], ancho * g, c, vivo=0, opaco=.85, punta=(.12, .2))
    return e


VAINA = Materia(['#1c0a06', '#341710', '#50281a', '#6e3d28', '#9a6648', '#dcb498'], brillo=.6, fino=20, tinta='#160703', escalones=.3, agua=.03)


def _orquidea(L, x, y, r, giro=0):
    """Flor de la vainilla: tres sépalos, dos pétalos y el labio en trompeta con su garganta amarilla."""
    f = lambda q, g=0: gira(gira(np.asarray(q, float) * r, g) + [0, 0], giro) + [x, y]
    petalo = lambda l, w: curva([(0, .02), (w * .55, -l * .30), (w, -l * .66), (w * .42, -l * .95), (0, -l * 1.02), (-w * .42, -l * .95), (-w, -l * .66), (-w * .55, -l * .30)], True, 9, picos=(4,))
    for g, l, w in ((0, 1.16, .30), (122, 1.10, .30), (-122, 1.10, .30), (62, 1.06, .36), (-62, 1.06, .36)):
        z = L.forma(f(petalo(l, w), g), 'algodon-amarillo', tinta=4.6, sombra=(2, 8, 7, .3), filo=(7, .18, .14))
        for d in (-.10, 0, .10):
            L.tinta(f([(d * .5, -.22), (d, -l * .56), (d * .9, -l * .84)], g), 3, '#c9a23a', dentro=z, vivo=0, opaco=.6, punta=(.1, .6))
    labio = curva([(-.20, -.18), (.20, -.18), (.40, .16), (.62, .40), (.46, .58), (.26, .54), (.12, .68), (-.12, .68), (-.26, .54), (-.46, .58), (-.62, .40), (-.40, .16)], True, 9)
    z = L.forma(f(labio), 'algodon-crema', tinta=5, sombra=(2, 9, 8, .34), filo=(8, .2, .14))
    g = L.forma(f(elipse(0, .14, .25, .30)), 'sol', tinta=4, sombra=None, filo=(5, -.24, -.1), dentro=z)
    L.pon(L.mancha(f(elipse(0, .04, .14, .15))), '#a8560c', .85, g)
    for d in (-.34, -.17, 0, .17, .34):
        L.tinta(f([(d * .55, .36), (d, .50), (d * 1.1, .60)]), 3.4, '#e08a2a', dentro=z, vivo=0, opaco=.8, punta=(.1, .6))
    L.forma(f(elipse(0, -.16, .15, .13)), 'pluma-blanca', tinta=4, sombra=(0, 4, 3, .28))


def vainilla(px=1024):
    """Atado de vainas de vainilla con su flor, dos hojas y las semillitas que suelta la vaina abierta."""
    L = Lamina(1240, 1240, px, semilla=533, origen=(-20, -20))
    L.sombra(L.mancha(elipse(600, 1030, 440, 60)), 0, 0, 22, .22)
    # hojas por detrás
    for a, b, w, c in (((560, 640), (190, 330), 190, .10), ((640, 640), (1030, 380), 180, -.12), ((600, 700), (250, 760), 150, -.08)):
        hoja(L, Hoja(a, b, w, comba=c, nervios=7), 'trebol', tinta=5, sombra=(4, 13, 11, .32))
    # vainas en abanico, amarradas a la mitad
    for pts, w in (([(236, 214), (262, 150), (330, 150), (420, 330), (566, 610), (700, 820), (770, 1010), (842, 1060), (872, 1030)], 40), ([(968, 190), (936, 130), (872, 140), (790, 330), (642, 610), (500, 830), (430, 1020), (356, 1060), (330, 1024)], 40),
                   ([(410, 120), (440, 64), (500, 84), (520, 330), (590, 610), (610, 860), (556, 1080), (500, 1130), (462, 1104)], 44), ([(812, 110), (786, 56), (724, 78), (704, 330), (620, 610), (648, 860), (690, 1090), (742, 1130), (780, 1100)], 44),
                   ([(560, 60), (596, 22), (634, 56), (596, 330), (604, 610), (636, 880), (610, 1130), (570, 1170), (534, 1146)], 50)):
        e = _vaina(L, pts, w)
    # la del centro está abierta: se le ven las semillas
    n = normales(e)
    i, j = int(.56 * len(e)), int(.82 * len(e))
    u = np.linspace(0, 1, j - i)
    ancho = 15 * np.sin(np.pi * u)**.7
    q = np.concatenate([e[i:j] + n[i:j] * ancho[:, None], (e[i:j] - n[i:j] * ancho[:, None])[::-1]])
    zq = L.forma(q, 'miel', vol=(0, .3, .95), tinta=4, sombra=None, color_tinta='#1c0a04')
    r = np.random.default_rng(6)
    for _ in range(80):
        t = r.uniform(.05, .95)
        p = e[i + int(t * (j - i - 1))] + n[i + int(t * (j - i - 1))] * r.uniform(-.8, .8) * 15 * np.sin(np.pi * t)**.7
        L.pon(L.mancha(elipse(*p, 3.4, 3)), '#1c0a04', .95, zq)
    # cordel y moño
    for k, y in enumerate((600, 630, 660)):
        cordon(L, curva([(486 + k * 4, y - 10), (606, y + 12), (728 - k * 4, y - 10)], n=14), 30, 'cordel', 4.4, cada=1.1, sombra=(2, 9, 7, .38), cerrado=False)
    lazada(L, (700, 646), 128, 19, 'cordel', -6, 8)
    _orquidea(L, 470, 560, 190, -14)
    for a, b in (((330, 700), 34), ((292, 640), 26)):                                             # botones
        L.forma(gira(curva([(0, -b), (b * .55, -b * .2), (b * .4, b * .8), (0, b), (-b * .4, b * .8), (-b * .55, -b * .2)], True, 8, picos=(0,)), -40) + a, 'algodon-amarillo', tinta=4.2, sombra=(1, 5, 4, .3), filo=(5, .2, .14))
    for x, y in ((880, 1040), (930, 1076), (850, 1092), (980, 1030), (900, 1120), (300, 1040), (262, 1074)):
        L.pon(L.mancha(elipse(x, y, 7, 6)), '#1c0a04')
        L.pon(L.mancha(elipse(x - 2, y - 2, 2, 1.6)), '#ffffff', .8)
    for x, y, s in ((170, 200, 24), (1060, 230, 26), (1110, 330, 15), (140, 880, 18)):
        L.destello(x, y, s, '#ffe27a')
    return L.encuadra()


CHILE = Materia(['#34060a', '#640e14', '#971c1e', '#c4342c', '#e6614c', '#ffc0a4'], brillo=.5, fino=20, rebote='#ff8a5a', tinta='#2a0407', escalones=.3, agua=.06)


def _chile(L, x, y, largo, giro, comba=.16, semilla=1, ancho=.30, espejo=1):
    """Chile seco: nace de su rabo en ``(x, y)``, con la piel arrugada y un brillo largo."""
    r = np.random.default_rng(semilla)
    f = lambda q: gira(np.asarray(q, float) * [largo, largo * espejo], giro) + [x, y]
    c = comba
    a = curva([(.10, -.06), (.17, -ancho * .46), (.36, -ancho * .52 - c * .4), (.62, -ancho * .36 - c * .62), (.84, -ancho * .15 - c * .42), (1.0, c * .10)], n=12)
    b = curva([(1.0, c * .10), (.86, ancho * .10 - c * .06), (.64, ancho * .30 - c * .30), (.38, ancho * .46 - c * .16), (.18, ancho * .46), (.10, .06)], n=12)
    onda = lambda q, k: q + np.stack([np.zeros(len(q)), .0085 * np.sin(np.arange(len(q)) * k + semilla)], 1)
    z = L.forma(f(np.concatenate([onda(a, .32), onda(b, .28)[1:]])), CHILE, tinta=5.8, sombra=(4, 13, 11, .38), filo=(8, .2, .18))
    for i in range(4):                                                                          # arrugas a lo largo
        t = (i - 1.2) / 2.2
        u = np.linspace(r.uniform(.16, .30), r.uniform(.60, .88), 24)
        centro = -c * np.interp(u, (.1, .36, .62, .84, 1), (0, .28, .46, .24, -.1))
        w = ancho * np.interp(u, (.1, .2, .4, .65, .86, 1), (.2, .46, .5, .33, .12, 0))
        q = np.stack([u, centro + w * t * .82 + .008 * np.sin(u * 22 + i)], 1)
        L.tinta(f(q), 4.6, '#2a0407', dentro=z, vivo=0, opaco=.6, punta=(.4, .5))
    u = np.linspace(.20, .66, 20)
    L.tinta(f(np.stack([u, -c * np.interp(u, (.1, .36, .62, .84), (0, .30, .48, .26)) - ancho * np.interp(u, (.1, .2, .4, .65), (.1, .28, .30, .20))], 1)), largo * .036, '#ffd8c4', dentro=z, vivo=0, opaco=.85, punta=(.4, .5))
    L.cinta(f([(-.10, .01), (-.02, -.01), (.06, 0)]), [largo * .045, largo * .055, largo * .07], 'olivo', 4.4, None, filo=None)
    L.forma(f(curva([(.03, -.045), (.10, -.105), (.155, -.10), (.135, -.03), (.165, .02), (.135, .06), (.145, .105), (.09, .10), (.03, .045)], True, 6)), 'olivo', tinta=4.6, sombra=(1, 5, 4, .34), filo=(5, .2, .16))
    return z


def chile(px=1024):
    """Ristra de chiles secos: colgados por pares de un cordel trenzado, con su moño de hoja de maíz."""
    L = Lamina(1240, 1420, px, semilla=534, origen=(-20, -20))
    cx = 600
    # argolla del cordel y tira que los sostiene
    cordon(L, curva([(cx - 6, 300), (cx - 66, 190), (cx - 44, 80), (cx + 14, 50), (cx + 68, 90), (cx + 74, 190), (cx + 8, 300)], n=18), 32, 'cordel', 4.6, cada=1.15, sombra=(2, 9, 7, .34), cerrado=False)
    cordon(L, curva([(cx, 280), (cx + 6, 560), (cx - 4, 860), (cx, 1080)], n=18), 40, 'cordel', 4.8, cada=1.1, sombra=(2, 9, 7, .34), cerrado=False)
    # de abajo hacia arriba: cada par tapa el rabo del de abajo
    _chile(L, cx, 990, 372, 90, .10, semilla=3)
    for i, (y, l, g) in enumerate(((900, 392, 58), (762, 404, 50), (622, 400, 44), (484, 384, 38), (360, 340, 26))):
        for s in (-1, 1):
            k = 1 if (i + (s > 0)) % 2 else .94
            _chile(L, cx + s * 14, y + (12 if s > 0 else 0), l * k, 90 - s * (94 - g), .20, i * 2 + (s > 0) + 5, .29 if k == 1 else .31, s)
        # la vuelta de cordel que amarra los dos rabos
        cordon(L, curva([(cx - 48, y + 14), (cx, y - 14), (cx + 48, y + 20)], n=12), 26, 'cordel', 4.2, cada=1.1, sombra=(1, 7, 6, .36), cerrado=False)
    # moño de hoja de maíz
    c = np.array([cx, 322.0])
    for s in (-1, 1):
        for q in ([(0, 0), (s * 40, 60), (s * 92, 150), (s * 130, 176), (s * 60, 160), (s * 14, 80)],):
            z = L.forma(curva(np.array(q, float) + c, True, 9, picos=(3,)), 'palma', tinta=5, sombra=(2, 9, 8, .34), filo=(6, .18, .14))
            for d in (.25, .55):
                L.tinta(curva([c + [s * 16, 26], c + [s * (40 + 30 * d), 90], c + [s * (84 + 26 * d), 156]]), 3, '#9a7434', dentro=z, vivo=0, opaco=.7, punta=(.2, .4))
        lazo = curva(np.array([(0, 0), (s * 66, -76), (s * 168, -88), (s * 196, -20), (s * 150, 44), (s * 60, 34)], float) + c, True, 11)
        z = L.forma(lazo, 'palma', tinta=5.6, sombra=(3, 11, 9, .36), filo=(8, .2, .16))
        L.forma(curva(np.array([(s * 78, -14), (s * 122, -44), (s * 160, -18), (s * 124, 14)], float) + c, True, 9), 'palma', tinta=4, sombra=None, sube=-.30, dentro=z)
        for a, b, d in ((-60, -76, -52), (-34, -50, -46), (24, 30, 26)):
            L.tinta(curva([c + [s * 22, a * .3], c + [s * 70, a], c + [s * 120, b]]), 3, '#9a7434', dentro=z, vivo=0, opaco=.7, punta=(.2, .5))
    L.forma(caja(c[0] - 34, c[1] - 36, 68, 74, 20), 'palma', tinta=5.4, sombra=(1, 7, 6, .36), filo=(6, .2, .16))
    for d in (-12, 4, 18):
        L.tinta(curva([c + [-28, d - 6], c + [0, d], c + [28, d - 5]]), 3, '#9a7434', vivo=0, opaco=.7)
    for x, y, s in ((170, 300, 22), (1040, 280, 24), (1100, 420, 14), (160, 1080, 18)):
        L.destello(x, y, s, '#ffd28a')
    return L.encuadra(crece=(.8, 1.18))
