"""Las noches especiales: luna llena, lluvia de estrellas y los dos solsticios, sobre las nueve tierras de JROV; y el deseo cumplido."""
import numpy as np

import materiales  # noqa: F401  registra pasto, nieve y felpas
from adornos import corazon
from cielos import carita
from constelaciones import constelacion
from flores import florecita
from lamina import Lamina, curva, elipse, gira
from naturaleza import pasto
from orfebre import estrella
from personaje import Pieza, coloca
from panorama import a_la_hora, camino_de_luz, cielo, con_su_luz, cortina, estrellas, fugaz, lomita, luciernagas, mar, nubarron, tierra, velo
from rincones import luna_menguante
from sorpresas import pino

TIERRAS = ('isla', 'aurora', 'caldera', 'coralina', 'cempasuchil', 'oasis', 'draco', 'dulce', 'heroes')
DE_NOCHE = ('#070d2e', '#15245e', '#2f55a0', '#79a9e0', '#eaf6ff')


def _luna(L, x, y, r):
    """Luna llena que sonríe con los ojos cerrados."""
    L.brillo(elipse(x, y, r * 1.5), r * .55, '#8fc0ff', .42)
    L.brillo(elipse(x, y, r * 1.12), r * .22, '#fff6d0', .65)
    z = L.forma(elipse(x, y, r, n=200), 'luna', tinta=4.6, sombra=None, filo=(9, .10, .16), redondo=.7)
    for a, b, q, o in ((-.52, -.46, .17, .5), (-.18, -.70, .10, .45), (.50, -.52, .13, .45), (.66, .30, .15, .5), (-.70, .18, .10, .4), (-.36, .66, .14, .45), (.24, .78, .09, .4), (.30, -.76, .06, .35)):
        L.pon(L.mancha(elipse(x + a * r, y + b * r, q * r, q * r * .9)), '#e6c98a', o, dentro=z)
        L.tinta(elipse(x + a * r, y + b * r, q * r, q * r * .9, de=190, a=330), 2.8, '#c09a58', dentro=z, opaco=.7)
    carita(L, x, y + r * .02, r / 150, 'calma', dentro=z)


def _vista(px, semilla, vista, horizonte, colores, sitios, tonos, sol, parejo):
    L = Lamina(1600, 600, px, semilla=semilla)
    cielo(L, colores, sitios, horizonte + 2, semilla)
    return L, lambda: mar(L, vista, horizonte, tonos, sol, parejo=parejo)


def _las_nueve(L, tierras, luz, lugares):
    """Las tierras que se piden, de la más lejana a la más cercana."""
    for clave, x, y, ancho in sorted(lugares, key=lambda uno: uno[2]):
        tierra(L, a_la_hora(tierras[clave], luz), x, y, ancho, .34)


def luna_llena(vista, *tierras, px=2400):
    """Luna llena enorme y dormilona sobre las nueve tierras."""
    tierras = dict(zip(TIERRAS, tierras))
    L, agua = _vista(px, 701, vista, 296, ['#0a1038', '#182463', '#2f479c', '#5b7fd0', '#a9c8f2'], [0, .34, .62, .86, 1], DE_NOCHE, 1180, .62)
    velo(L, 420, 110, 520, 70, '#6a62c8', .30, -12)
    estrellas(L, 230, 280, 5, ((160, 76, 15), (372, 150, 11), (590, 58, 13), (820, 128, 11), (1490, 62, 15), (944, 46, 9), (60, 190, 9)))
    _luna(L, 1180, 138, 122)
    nubarron(L, 1350, 284, 420, 74, 3, '#dce8ff', '#6f8ccc', '#2a3a7c', opaco=.96)
    nubarron(L, 984, 278, 330, 54, 5, '#c6d8fb', '#5f7ec4', '#2a3a7c', opaco=.92)
    nubarron(L, 230, 290, 560, 78, 8, '#8fabe4', '#4460ac', '#1c2a68', opaco=.85)
    agua()
    camino_de_luz(L, 1180, 300, 596, 210)
    _las_nueve(L, tierras, '#7f9ce0', (('draco', 168, 366, 250), ('caldera', 452, 356, 236), ('aurora', 742, 362, 250), ('oasis', 1034, 370, 238), ('heroes', 1420, 372, 262),
                                      ('dulce', 262, 520, 380), ('cempasuchil', 664, 512, 372), ('coralina', 1062, 526, 380), ('isla', 1396, 584, 380)))
    return L


def lluvia_de_estrellas(vista, isla, draco, heroes, px=2400):
    """Lluvia de estrellas: caen en diagonal sobre el mar en calma."""
    L, agua = _vista(px, 702, vista, 372, ['#120a34', '#2a1a66', '#4a3a9e', '#7a6ad0', '#c8a8ea'], [0, .32, .60, .86, 1], ('#0e0a34', '#241f68', '#4644a0', '#8a88dc', '#eee6ff'), None, 1.0)
    velo(L, 900, 170, 900, 80, '#8a5ad0', .34, -20)
    velo(L, 980, 160, 760, 34, '#d8a8f0', .30, -20)
    estrellas(L, 260, 360, 9, ((120, 60, 13), (1500, 220, 13), (300, 250, 10), (1090, 44, 11)))
    for x, y, l, k in ((210, 190, 250, 1.15), (404, 104, 190, .85), (560, 262, 300, 1.35), (742, 92, 170, .75), (858, 214, 240, 1.05), (1010, 306, 210, .9), (1130, 128, 250, 1.15), (1310, 262, 290, 1.3), (1420, 96, 180, .8), (70, 306, 150, .7), (1530, 330, 160, .7)):
        fugaz(L, x, y, l, 28, k)
    nubarron(L, 1330, 372, 520, 70, 4, '#a89ae6', '#5a4cae', '#2a1f70', opaco=.85)
    nubarron(L, 140, 372, 440, 62, 6, '#9a8cdc', '#5244a4', '#2a1f70', opaco=.85)
    agua()
    for clave, pieza, x, y, ancho in ((0, draco, 300, 452, 300), (1, heroes, 1330, 462, 330), (2, isla, 800, 584, 560)):
        tierra(L, a_la_hora(pieza, '#8f86dc'), x, y, ancho, .34)
    return L


def noche_mas_larga(vista, aurora, px=2400):
    """La noche más larga del año: cielo de invierno cuajado de estrellas, con sus constelaciones."""
    L, agua = _vista(px, 703, vista, 420, ['#050a2a', '#0e1a50', '#1d3a80', '#3a6eb4', '#9ad0ea'], [0, .36, .66, .88, 1], ('#0a1636', '#183468', '#3468a4', '#84c0e2', '#f0fcff'), None, 1.0)
    velo(L, 800, 150, 1100, 74, '#4a6ad0', .36, -9)
    velo(L, 840, 146, 900, 32, '#a8c8ff', .28, -9)
    cortina(L, 330, 190, .6, '#7dffcf', '#8f9cff', .42, 422)
    cortina(L, 372, 130, 3.0, '#a8ffd8', '#6fc4ff', .34, 422)
    estrellas(L, 460, 410, 11, ((90, 70, 14), (520, 60, 12), (1100, 70, 13), (1520, 90, 15), (640, 250, 11), (1010, 262, 10)))
    for especie, x, y, alto in (('siseo', 318, 336, 292), ('keta', 800, 236, 214), ('zarpon', 1282, 336, 292)):
        _en_el_cielo(L, especie, x, y, alto)
    agua()
    tierra(L, a_la_hora(aurora, '#8fb4ea'), 800, 574, 520, .36)

    def orillas(capa):
        for lado in (0, 1):
            f = (lambda x: x) if not lado else (lambda x: 1600 - x)
            lomita(capa, [(f(x), y) for x, y in ((-40, 470), (120, 476), (270, 520), (400, 580), (460, 640))][::1 if not lado else -1], 'nieve-blanda')
            for x, y, h, s in ((166, 520, 226, 5), (52, 536, 290, 3), (276, 572, 150, 7)):
                capa.pon(capa.mancha(elipse(f(x) + 10, y - 2, h * .17, h * .035)), '#3a5a9a', .35)
                pino(capa, f(x), y, h, s + lado * 10, 5)

    con_su_luz(L, orillas, '#a4c4f2')
    return L


def _en_el_cielo(L, especie, x, y, alto):
    """Una constelación de las especies, pintada en el cielo."""
    hoja = constelacion(especie, int(alto * L.e * 1.15))
    c = np.dstack([hoja.color, hoja.opaco]).astype(np.float32)
    ys, xs = np.nonzero(c[..., 3].max(1) > .1)[0], np.nonzero(c[..., 3].max(0) > .1)[0]
    c = c[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
    coloca(L, Pieza(np.ascontiguousarray(c) * .92), (c.shape[1] / 2, c.shape[0]), (x, y), 0, alto / c.shape[0])


def noche_mas_corta(vista, isla, coralina, px=2400):
    """La noche más corta del año: el cielo de verano no acaba de oscurecer y las luciérnagas salen temprano."""
    L, agua = _vista(px, 704, vista, 330, ['#1f3a86', '#3f74b8', '#7cb8c8', '#f6d49a', '#ff9e6a'], [0, .30, .58, .84, 1], ('#123a5e', '#2a6a88', '#5fa6b0', '#f2c08a', '#fff2d0'), 1060, .35)
    velo(L, 1060, 330, 620, 90, '#ffd98a', .55)
    estrellas(L, 80, 190, 13, ((180, 60, 13), (460, 96, 10), (760, 48, 12), (1420, 64, 13)))
    L.brillo(elipse(1290, 96, 50), 26, '#fff2c0', .5)
    L.forma(luna_menguante(1290, 96, 40, .5, 200), 'luna', tinta=3.4, sombra=None)
    nubarron(L, 300, 322, 560, 92, 4, '#ffe2c4', '#d88f9c', '#8a4f74', opaco=.95)
    nubarron(L, 1420, 326, 460, 76, 9, '#ffe8cc', '#e09a94', '#8a4f74', opaco=.95)
    nubarron(L, 760, 330, 340, 46, 2, '#ffeed4', '#eab08e', '#a0607a', opaco=.9)
    agua()
    tierra(L, a_la_hora(coralina, '#d8b4d0', '#3a2a5a'), 420, 424, 330, .30)
    tierra(L, a_la_hora(isla, '#d2c4c0', '#3a3a5a'), 1040, 506, 520, .32)

    def pradera(capa):
        r = np.random.default_rng(3)
        orilla = [(-40, 500), (180, 486), (420, 528), (700, 552), (980, 546), (1240, 532), (1440, 500), (1660, 488)]
        lomita(capa, orilla, 'loma')
        cima = lambda x: np.interp(x, *np.array(orilla, float).T)
        for x in r.uniform(10, 1590, 30):                                                 # matas chicas en la cima
            pasto(capa, x, cima(x) + r.uniform(8, 26), r.uniform(18, 30), 4, 22, 4.6, 'pasto', 2.2, int(x))
        matas = np.sort(r.uniform(20, 1580, 30))
        for i, x in enumerate(matas):
            y = max(cima(x) + r.uniform(44, 70), 582) + 12
            for j in range(int(r.integers(1, 4))):
                u, h = x + r.uniform(-34, 34), r.uniform(46, 104)
                capa.cinta(np.array([(u, y), (u + 5, y - h * .5), (u + r.uniform(-8, 8), y - h)]), [5, 4], 'olivo', 2.4, None)
                florecita(capa, u, y - h, r.uniform(12, 18), ('azucar', 'papel-rosa', 'oro-vivo', 'huella-lila')[(i + j) % 4], 2.6, i * 17, 'oro-claro' if (i + j) % 4 != 2 else 'corazon')
            pasto(capa, x, y, r.uniform(34, 62), 6, 40, 6.5, 'pasto', 2.6, i)

    con_su_luz(L, pradera, '#c8b4c8', '#2a2a5a')
    luciernagas(L, ((70, 440, 12), (150, 520, 10), (236, 474, 13), (330, 530, 10), (468, 492, 12), (610, 520, 11), (690, 566, 13), (820, 540, 11), (930, 576, 10), (1180, 556, 12), (1290, 500, 11), (1376, 540, 13), (1460, 446, 11), (1540, 512, 12), (548, 566, 10), (1240, 452, 9), (40, 556, 11), (1090, 520, 10), (380, 446, 9)))
    return L


def deseo(px=512):
    """Deseo cumplido: una estrella que revienta en destellos y corazoncitos."""
    L = Lamina(1024, 1024, px, semilla=705)
    L.brillo(elipse(512, 512, 230), 84, '#ffe48a', .62)
    for i in range(20):                                                                   # chispas en gota, que salen de la estrella
        g = i * 18 + 9
        a, b, w = ((236, 318, 13), (250, 362, 17))[i % 2]
        q = gira(curva([(0, -a), (w * .55, -(a + b) / 2), (w, -b + w), (0, -b - 2), (-w, -b + w), (-w * .55, -(a + b) / 2)], True, 9, picos=(0,)), g) + [512, 512]
        L.forma(q, ('papel-rosa', 'oro-vivo', 'huella-lila', 'oro-vivo')[i % 4], tinta=6, sombra=None, redondo=.8)
    for i, (g, d, k, m) in enumerate(((18, 432, 60, 'corazon'), (72, 420, 50, 'huella-lila'), (126, 428, 58, 'papel-rosa'), (180, 420, 52, 'corazon'), (234, 428, 58, 'huella-lila'), (288, 420, 50, 'papel-rosa'), (342, 432, 56, 'corazon'))):
        a = np.radians(g - 90)
        x, y = 512 + d * np.cos(a), 512 + d * np.sin(a)
        z = L.forma(gira(corazon(0, 0, k), (-1)**i * 12) + [x, y], m, tinta=7, sombra=(2, 8, 7, .3))
        L.pon(L.mancha(elipse(x - k * .40, y - k * .34, k * .20, k * .13, -36)), '#ffffff', .85, dentro=z)
    z = estrella(L, 512, 516, 214, 'oro-vivo', 10, sombra=(4, 14, 13, .36), hondo=.58)
    carita(L, 512, 530, 1.16, 'feliz', dentro=z)
    for g, q in ((45, 28), (99, 24), (153, 28), (207, 24), (261, 28), (315, 24)):
        x, y = np.array([512, 512]) + 440 * np.array([np.sin(np.radians(g)), -np.cos(np.radians(g))])
        L.destello(x, y, q * 1.5, '#ffd766')
        L.destello(x, y, q, '#fffbe6')
    return L
