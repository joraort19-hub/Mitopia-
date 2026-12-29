"""El cartel de la Copa: el Gran Árbol hecho trofeo, cinco retadores que se asoman y un listón liso donde el sitio escribe."""
import numpy as np

from copas import CUERPO, K, aro_de_oro, asa_de_rama
from mechas import rie
from lamina import Lamina, TAU, Zona, caja, curva, elipse, espejo, gira, hexa, paso, rampa, ruido
from naturaleza import Hoja, corteza, hoja, ramita
from orfebre import Torno, cristal, estrella, gallones, gema, perla, torneado
from personaje import Pieza, cel, coloca, compon

W, H = 1536, 2048
CX, CY = W / 2, 640
TINTA = '#1f130c'


def trofeo(px=1000):
    """El Gran Árbol en oro: raíces de pie, vaso en el tronco y la copa de hojas que nace de adentro."""
    L = Lamina(1000, 1300, px, 1, semilla=31, origen=(0, -320))
    for lado in (-1, 1):
        asa_de_rama(L, lado, 'oro-claro', 'oro-claro', lambda s: [(.24, 62 * s, .95), (.62, 56 * s, 1.0), (.78, -48 * s, .9), (.99, -4 * s, 1.15)])
    # base: cristal verde entre dos aros
    torneado(L, Torno(500, [(226, 890), (242, 894), (244, 910), (236, 924), (218, 928)], K), 'oro-claro', tinta=3.6)
    P = Torno(500, curva([(150, 806), (182, 820), (210, 848), (222, 880), (226, 898)], n=20), K)
    cristal(L, P, 'esmeralda', vueltas=8, pisos=(0, .45, 1), estrellas=0)
    torneado(L, Torno(500, [(148, 792), (162, 796), (164, 808), (150, 814)], K), 'oro-claro', tinta=3.2)
    # el árbol nace adentro del vaso: las hojas que caen por fuera quedan detrás; las demás, por delante de la boca
    frente = L.mancha(np.concatenate([elipse(500, 299, 191, 191 * K, de=180, a=0, n=80), [[691, -400], [309, -400]]]))
    F = L.capa()
    ramas = [(-86, 300), (86, 300), (0, 392), (-66, 350), (66, 350), (-22, 402), (22, 402), (-44, 385), (44, 385)]
    for i, (a, largo) in enumerate(ramas):
        u = np.array([np.sin(np.radians(a)), -np.cos(np.radians(a))])
        base, punta = np.array([500 + a * .5, 300]), np.array([500, 250]) + u * largo * [.98, 1]
        medio = (base + punta) / 2 + np.array([-u[1], u[0]]) * a * .5 * -1
        s = 1 if a >= 0 else -1
        hojas = [(t, s * d * (1 if j % 2 else -1), k) for j, (t, d, k) in enumerate([(.30, 62, .9), (.42, 58, 1.0), (.54, 56, 1.1), (.64, 52, 1.1), (.74, 48, 1.1), (.84, 42, 1.05), (.92, 34, 1.0)])]
        ramita(F, curva([base, medio, punta]), 26, hojas + [(.99, 0, 1.25)], 'oro', 'oro-claro' if i % 2 else 'oro', tinta=3, largo=98, ancho_hoja=64)
    corteza(F, curva([(500, 360), (498, 250), (502, 150), (500, 60)]), [84, 56, 40, 14], 'oro', 3.4, vetas=3, semilla=4)
    estrella(F, 500, 40, 92, tinta=4)
    L.pega(F)
    # tronco trenzado con sus raíces
    N = Torno(500, curva([(66, 590), (50, 640), (46, 700), (60, 760), (110, 806)], n=20), K)
    torneado(L, N, 'oro-claro', tinta=0, sombra=None, sube=-.25, contorno=False)
    T = Torno(500, CUERPO, K)
    z = torneado(L, T, 'oro-claro', tinta=3.8, sombra=(0, 14, 10, .5), sube=-.04)
    gallones(L, T, z, 'oro-claro', T.en(548), 1.0, n=9)
    for lado in (-1, 1):
        m = lambda p: curva(np.array(p, float) if lado > 0 else espejo(p), n=16)
        corteza(L, m([(352, 838), (410, 812), (446, 760), (470, 706), (530, 660), (590, 604), (640, 530), (676, 440)]), [8, 34, 44, 46, 42, 34, 22, 6], 'oro-claro', 3.4, vetas=3, semilla=31 + lado)
        corteza(L, m([(516, 690), (556, 756), (604, 796), (668, 822), (712, 856)]), [34, 44, 38, 26, 6], 'oro-claro', 3.4, vetas=3, semilla=33, nace=.25)
    corteza(L, curva([(506, 872), (514, 820), (510, 762), (494, 700), (484, 650), (490, 600), (500, 560)]), [8, 40, 50, 48, 38, 22, 7], 'oro-claro', 3.6, vetas=4, semilla=8)
    aro_de_oro(L, adentro='oro')
    L.pega(F, parte=Zona(L, frente.x0, frente.y0, frente.m))
    hoja_ = [(-46, 64), (46, 64), (-92, 52), (92, 52)]
    for a, r in hoja_:
        u = np.array([np.sin(np.radians(a)), -np.cos(np.radians(a))])
        hoja(L, Hoja(np.array([500, 470]) + u * 36, np.array([500, 470]) + u * (52 + r), 40, nervios=4), 'oro', tinta=2.6, sombra=(2, 4, 3, .5))
    gema(L, elipse(500, 462, 40, 52, n=12, giro=0), 'esmeralda', 2.8)
    return L


def _fondo(L):
    """Luz que nace detrás del trofeo: rayos verdes y dorados sobre un bosque de noche."""
    z = L.mancha(caja(-10, -10, W + 20, H + 20))
    X, Y = z.xy
    x, y = X - CX, Y - CY
    r, a = np.hypot(x, y * .92), np.arctan2(y, x)
    alto, ancho = z.m.shape
    nube = ruido(alto, ancho, 300 * L.e, 3)
    t = np.clip(r / 1250 + .035 * nube, 0, 1)
    base = rampa(['#fffbe0', '#ffe88f', '#f3c24b', '#8fb04a', '#2f7d4c', '#155440', '#0b342e', '#08221f'], [0, .10, .24, .40, .54, .70, .86, 1])[(t * 511).astype(int)]
    L.pon(z, base)
    # rayos: cuñas de orilla limpia que se apagan hacia afuera
    n = 22
    u = (a / TAU * n + .5 * np.sin(a * 3) * .12) % 1
    rayo = paso(.0, .035, u) * (1 - paso(.46, .50, u))
    fuerza = np.clip(1.15 - r / 1150, 0, 1) * paso(60, 330, r)
    for color, parte, cuanto in (('#fff2a8', rayo, .42), ('#0f5a3c', 1 - rayo, .20)):
        L.pon(Zona(L, z.x0, z.y0, (parte * fuerza).astype(np.float32)), hexa(color), cuanto)
    L.pon(Zona(L, z.x0, z.y0, np.exp(-(r / 330)**2).astype(np.float32)), hexa('#fffbe6'), .55)


def _banderines(L):
    """La guirnalda de lado a lado, por detrás de las hojas."""
    for (x0, y0), (x1, y1), baja, colores in (((-30, 60), (CX, 44), 140, 0), ((CX, 44), (W + 30, 60), 140, 2)):
        t = np.linspace(0, 1, 60)
        hilo = np.stack([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + baja * 4 * t * (1 - t)], 1)
        for i, u in enumerate((np.linspace(.09, .88, 7) if x0 < 0 else np.linspace(.12, .91, 7))):
            c = np.array([np.interp(u, t, hilo[:, k]) for k in (0, 1)])
            d = np.degrees(np.arctan2(*np.array([np.interp(u + .02, t, hilo[:, k]) - np.interp(u - .02, t, hilo[:, k]) for k in (1, 0)])))
            f = lambda q: gira(np.array(q, float), d * .8) + c
            claro, oscuro, orilla = (('#d8483a', '#a32a26', '#f6c75c'), ('#f4c553', '#d6942c', '#fff0ba'), ('#3f9a5c', '#1f6a42', '#f6c75c'))[(i + colores) % 3]
            z = cel(L, f([(-44, -3), (44, -3), (3, 104), (-3, 104)]), claro, oscuro, TINTA, 5, cae=(4, 8, 6, .35))
            L.tinta(f([(-34, 8), (-1, 88)]), 4, orilla, punta=None, vivo=0, dentro=z)
            L.tinta(f([(34, 8), (1, 88)]), 4, orilla, punta=None, vivo=0, dentro=z)
        L.tinta(hilo, 11, TINTA, punta=None, vivo=0)
        L.tinta(hilo, 6, '#e9c98a', punta=None, vivo=0)
    for a in (166, 14, 90):
        u = np.array([np.cos(np.radians(a)), np.sin(np.radians(a))])
        hoja(L, Hoja(np.array([CX, 44]) + u * 6, np.array([CX, 44]) + u * (96 if a == 90 else 78), 48, nervios=5), 'oro-claro', tinta=3, sombra=(3, 6, 5, .4))
    perla(L, CX, 44, 15, 'oro', 3)


def _farol(L, x, y, e=1.0):
    """Farol de latón con su vela: cuelga de una argolla."""
    f = lambda q, *a: curva(np.array(q, float) * e, *a) + [x, y]
    L.brillo(elipse(x, y + 118 * e, 80 * e, 100 * e), 60 * e, '#ffd76a', .85)
    L.tinta(f([(0, -40), (0, 6)], False), 7 * e, TINTA, punta=None, vivo=0)
    L.tinta(elipse(x, y + 14 * e, 15 * e), 11 * e, TINTA, cerrada=True, vivo=0)
    L.tinta(elipse(x, y + 14 * e, 15 * e), 5 * e, '#f0c257', cerrada=True, vivo=0)
    vidrio = np.array([(-50, 72), (50, 72), (42, 168), (-42, 168)], float) * e + [x, y]
    z = cel(L, vidrio, '#fff6c2', '#ffc04a', TINTA, 6 * e)
    L.pon(L.mancha(f([(0, 92), (15, 126), (9, 152), (-9, 152), (-15, 126)], True, 10, (0,))), '#ff8a2a', .9, dentro=z)
    L.pon(L.mancha(f([(0, 112), (8, 132), (5, 150), (-5, 150), (-8, 132)], True, 10, (0,))), '#fff8d8', dentro=z)
    for v in (-17, 17):
        L.tinta(np.array([(v * 1.05, 72), (v * .9, 168)]) * e + [x, y], 7 * e, TINTA, punta=None, vivo=0, dentro=z)
        L.tinta(np.array([(v * 1.05, 72), (v * .9, 168)]) * e + [x, y], 3 * e, '#d99a35', punta=None, vivo=0, dentro=z)
    cel(L, np.array([(-56, 164), (56, 164), (44, 190), (-44, 190)], float) * e + [x, y], '#f0c257', '#c1842c', TINTA, 6 * e, sombra=(-6 * e, -5 * e, '#9a641f', 1))
    cel(L, f([(-64, 76), (-30, 40), (0, 24), (30, 40), (64, 76), (0, 84)], True, 8, (0, 4)), '#f7d06a', '#c1842c', TINTA, 6 * e, sombra=(-8 * e, -6 * e, '#9a641f', 1))


def _enramada(L):
    """Dos ramas del Gran Árbol asoman por las esquinas; de ellas cuelgan los faroles."""
    for s in (-1, 1):
        m = lambda p: np.array([(CX + s * (x - CX), y) for x, y in p], float)
        for eje, ancho, hojas in (
            ([(1580, 250), (1500, 262), (1420, 300), (1336, 296)], 30, [(.35, -40, 1), (.5, 46, 1), (.66, -50, 1.05), (.80, 44, 1), (.99, 0, 1.2)]),
            ([(1580, 70), (1470, 64), (1380, 92), (1270, 74), (1180, 96)], 42, [(.22, 50, 1), (.34, -48, 1.1), (.48, 52, 1.1), (.60, -46, 1.1), (.72, 50, 1.1), (.84, -44, 1.05), (.99, 4, 1.3)]),
            ([(1580, 470), (1516, 440), (1486, 384)], 20, [(.45, -46, .9), (.65, 48, .95), (.99, -6, 1.1)]),
        ):
            ramita(L, curva(m(eje)), ancho, [(t, g * s, k) for t, g, k in hojas], 'raiz', 'verde' if ancho != 30 else 'brote', tinta=3.4, largo=104, ancho_hoja=60)
        _farol(L, CX + s * 646, 306, 1.06)


def _liston(L):
    """El listón: banda ancha y lisa, con sus dos cabos doblados por detrás."""
    x = np.linspace(70, W - 70, 80)
    arco = lambda q: 46 * ((q - CX) / 700)**2
    arriba, abajo = np.stack([x, 1418 + arco(x)], 1), np.stack([x, 1838 + arco(x)], 1)
    for s in (-1, 1):
        m = lambda p: np.array([(CX + s * (q - CX), y) for q, y in p], float)
        cabo = np.concatenate([curva(m([(1290, 1566), (1420, 1590), (1590, 1640)])), curva(m([(1590, 2020), (1420, 1980), (1290, 1950)]))])
        z = cel(L, cabo, '#176044', '#0d4431', TINTA, 9, cae=(0, 16, 12, .5))
        for d in (22, 44):
            L.tinta(curva(m([(1290, 1566 + d), (1420, 1590 + d), (1590, 1640 + d)])), 10 if d == 22 else 4, '#e8b84a', punta=None, vivo=0, dentro=z)
            L.tinta(curva(m([(1290, 1950 - d), (1420, 1980 - d), (1590, 2020 - d)])), 10 if d == 22 else 4, '#e8b84a', punta=None, vivo=0, dentro=z)
        cel(L, m([(1466, 1838 + arco(1466)), (1290, 1838 + arco(1290)), (1290, 1954)]), '#0b3a2a', '#062419', TINTA, 9)
    forma = np.concatenate([arriba, abajo[::-1]])
    z = L.mancha(forma)
    L.sombra(z, 0, 18, 16, .55)
    X, Y = z.xy
    v = (Y - 1418 - arco(X)) / 420
    tela = .56 + .20 * np.cos((v - .30) * 3.6) - .30 * np.exp(-((X - 70) / 46)**2) - .30 * np.exp(-((W - 70 - X) / 46)**2) + .05 * np.sin(X / 118 + 1)
    L.pon(z, rampa(['#0a3a2a', '#12563c', '#1c7150', '#2a8a62'])[(np.clip(tela, 0, 1) * 511).astype(int)])
    for d, g in ((24, 13), (50, 5)):
        for orilla in (arriba + [0, d], abajo - [0, d]):
            L.tinta(orilla, g + 6, '#0a2f22', punta=None, vivo=0, dentro=z)
            L.tinta(orilla, g, '#f0c257', punta=None, vivo=0, dentro=z)
            L.tinta(orilla - [0, g * .22], g * .3, '#fff0b8', punta=None, vivo=0, dentro=z)
    L.tinta(forma, 10, TINTA, cerrada=True, vivo=.2)


def _hojas_al_viento(L, donde):
    g = np.random.default_rng(12)
    for x, y, r, giro, mat in donde:
        u = np.array([np.cos(np.radians(giro)), np.sin(np.radians(giro))])
        hoja(L, Hoja(np.array([x, y]) - u * r / 2, np.array([x, y]) + u * r / 2, r * .56, comba=g.uniform(-.2, .2), nervios=5), mat, tinta=2.8, sombra=(4, 9, 7, .35))


DETRAS = [(400, 300, 60, 30, 'oro-claro'), (1130, 306, 66, 150, 'oro-claro'), (54, 700, 70, 60, 'oro-claro'), (1490, 800, 74, 130, 'oro-claro'), (300, 500, 48, -20, 'brote'),
          (1090, 470, 46, 200, 'brote'), (1500, 1010, 56, 160, 'brote')]
DELANTE = [(96, 1372, 80, 40, 'oro-claro'), (1470, 1376, 84, 140, 'oro-claro'), (648, 1384, 62, -30, 'oro-claro'), (1000, 1392, 50, 200, 'brote')]


def _maleza(L):
    """Hojas del suelo del bosque: tapan el pie del cartel y le dan dónde pararse al listón."""
    g = np.random.default_rng(21)
    for fila, (y, largo, color) in enumerate(((1990, 190, .55), (2050, 170, .30), (2100, 150, .0))):
        for i, x in enumerate(np.linspace(-20, W + 20, 17 - fila)):
            a = np.radians(g.uniform(-26, 26) + (x - CX) / CX * 14)
            r = largo * g.uniform(.85, 1.15)
            q = np.array([x + g.uniform(-16, 16), y])
            hoja(L, Hoja(q, q + r * np.array([np.sin(a), -np.cos(a)]), r * .46, comba=g.uniform(-.12, .12), nervios=6), ('verde', 'brote', 'verde')[(i + fila) % 3], tinta=3, sombra=(4, 8, 7, .4))
        velo = L.mancha(caja(-10, 1780, W + 20, 300))
        L.pon(velo, '#08271f', color)


def cartel(mechas, leoncio, ventisca, cosmo, avellana, px=1536):
    L = Lamina(W, H, px, 2, semilla=5)
    _fondo(L)
    _banderines(L)
    _enramada(L)
    _hojas_al_viento(L, DETRAS)
    T = trofeo(int(1000 * L.e))
    coloca(L, Pieza(T.c), (500 * T.e, 1260 * T.e), (CX, 1452), 0, .95 / T.e, sombra=(0, 18, 18, .5))
    coloca(L, ventisca, (870, 1515), (310, 1122), -4, .38, sombra=(6, 14, 12, .4))
    coloca(L, cosmo.entera(), (900, 1550), (1256, 1112), 5, .40, sombra=(6, 14, 12, .4))
    coloca(L, compon(mechas, rie), (900, 1530), (356, 1524), 0, .455, sombra=(8, 14, 14, .45))
    coloca(L, leoncio, (900, 1530), (1206, 1524), 0, .455, sombra=(8, 14, 14, .45))
    coloca(L, avellana, (900, 1530), (828, 1474), 0, .25, sombra=(6, 12, 10, .45))
    _maleza(L)
    _liston(L)
    _hojas_al_viento(L, DELANTE)
    return L
