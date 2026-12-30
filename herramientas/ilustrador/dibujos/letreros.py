"""Letreros de las fiestas de la primera mitad del año: Año Nuevo, Reyes, Amistad, Primavera, Niñez y Verano."""
import numpy as np

from adornos import corazon, monyo
from amistades import _corazon
from cielos import _palmera, carita, lucecitas, sol
from dulceria import baston, cereza, gomita, horneado
from flores import florecita
from lamina import caja, curva, elipse, gira, materia
from letrero import SUELO, TINTA, VIGA, banderines, franjas, hilo, letrero, lunares, suelta, tendido
from mar import caracola, estrella_de_mar
from naturaleza import Hoja, corteza, hoja, pasto, piedra
from objetos_de_aurora import _mota
from objetos_de_aurora_de_mesa import _vapor
from objetos_de_aurora_en_casa import _regalo
from objetos_de_heroes import _mariposa
from objetos_de_heroes_en_casa import pegaso
from objetos_de_ofrenda import monarca
from objetos_del_centro_de_mesa import _carta, _tulipan, cubeta, florero
from objetos_del_centro_en_casa import _pajarito
from orfebre import Torno, estrella, gema, perla, torneado
from rincones import en_chico

FERIA = ('gomita-rosa', 'gomita-amarilla', 'gomita-verde', 'gomita-azul', 'gomita-lila', 'gomita-naranja')
BANDERAS = ('tela-roja', 'oro-vivo', 'tela-verde', 'tela-celeste', 'tela-morada', 'papel-rosa')


def _riega(x0, x1, n, semilla, y=(SUELO + 2, SUELO + 40)):
    r = np.random.default_rng(semilla)
    return [(x, r.uniform(*y)) for x in np.linspace(x0, x1, n) + r.uniform(-14, 14, n)]


# ---------- Año Nuevo ----------


def _reloj(L, x, y, r):
    """Reloj de plaza: las dos manecillas en las doce."""
    L.forma(elipse(x, y, r), 'oro-vivo', tinta=TINTA, sombra=(3, 10, 9, .38), filo=(7, .22, .16))
    z = L.forma(elipse(x, y, r * .78), 'papel-crema', vol=(0, 0, 1), tinta=TINTA * .75, sombra=None, filo=None)
    L.tinta(elipse(x + 2, y + 5, r * .76), 6, '#8a5a2a', cerrada=True, dentro=z, opaco=.22, vivo=0)
    for i in range(12):
        g = np.radians(i * 30 - 90)
        u = np.array([np.cos(g), np.sin(g)])
        if i % 3:
            L.pon(L.mancha(elipse(x + u[0] * r * .62, y + u[1] * r * .62, r * .045)), '#6a4a9a', 1, dentro=z)
        else:
            L.tinta(np.array([u * r * .54, u * r * .69]) + [x, y], r * .09, '#c2362e', punta=None, dentro=z)
    for l, w, d in ((.44, .13, -.03), (.62, .09, .03)):
        L.cinta(np.array([(x + d * r, y + r * .06), (x + d * r, y - r * l)]), [w * r, w * r, w * r * .3], 'fieltro', 2.6, (1, 4, 3, .3))
    perla(L, x, y, r * .10, 'oro-vivo', 3)


def _uvas(L, x, y, k):
    """Compotera dorada con las doce uvas."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    T = Torno(x, f([(26, -112), (20, -84), (15, -56), (24, -30), (70, -10), (78, 0)]) - [x, 0], k=.20)
    torneado(L, T, 'oro-vivo', TINTA * .9, (3, 9, 8, .38))
    z = L.forma(f(curva([(-128, -190), (128, -190), (116, -146), (62, -108), (0, -98), (-62, -108), (-116, -146)], True, 12, picos=(0, 1))), 'oro-vivo', tinta=TINTA, sombra=(3, 10, 9, .36))
    for i in range(7):
        g = -72 + i * 24
        L.tinta(f(curva([(g * 1.5, -182), (g * 1.05, -136), (g * .5, -108)])), 3, materia('oro-vivo').tinta, dentro=z, opaco=.45, punta=(.3, .4))
    hoja(L, Hoja(f([(-30, -272)])[0], f([(-138, -300)])[0], 66 * k, comba=-.12, nervios=5), 'olivo', tinta=TINTA * .8, sombra=(2, 6, 5, .3))
    hoja(L, Hoja(f([(30, -272)])[0], f([(130, -316)])[0], 60 * k, comba=.14, nervios=5), 'olivo', tinta=TINTA * .8, sombra=(2, 6, 5, .3))
    L.cinta(f(curva([(0, -262), (4, -306), (-14, -334)])), [13 * k, 10 * k], 'rama', TINTA * .8, (2, 5, 4, .3))
    for a, b in ((-84, -206), (-28, -200), (28, -200), (84, -206), (-56, -236), (0, -232), (56, -236), (-30, -270), (30, -270), (-86, -174 - 62), (88, -238), (0, -292)):
        q = f(elipse(a, b, 35, 37))
        u = L.forma(q, 'gomita-lila', tinta=TINTA * .85, sombra=(2, 6, 5, .32), filo=(5, .18, .2))
        L.pon(L.mancha(f(elipse(a - 12, b - 15, 9, 6, -30))), '#ffffff', .85, dentro=u)
    L.forma(f(caja(-138, -204, 276, 26, 13)), 'oro-vivo', vol='placa', bisel=8, tinta=TINTA, sombra=(1, 6, 5, .36))


def _gorrito(L, x, y, k, giro, mat, lunar, borla):
    """Gorro de fiesta de cartón, con su borla de estambre."""
    f = lambda p: gira(np.asarray(p, float) * k, giro) + [x, y]
    z = L.forma(f(curva([(-62, -4), (-30, 8), (0, 11), (30, 8), (62, -4), (30, -100), (0, -196), (-30, -100)], True, 9, picos=(0, 4, 6))), mat, tinta=TINTA, sombra=(3, 10, 9, .36))
    for a, b in ((-28, -26), (18, -14), (0, -62), (36, -48), (-18, -104), (16, -98), (0, -144)):
        L.pon(L.mancha(f(elipse(a, b, 9.5, 9.5))), lunar, .95, dentro=z)
    _mota(L, *f([(0, -200)])[0], 30 * k, borla, TINTA * .8, colores=('#ffffff', materia(borla).tinta))
    L.cinta(f(curva([(-64, -6), (-30, 7), (0, 10), (30, 7), (64, -6)])), [14 * k, 14 * k], borla, TINTA * .75, (1, 4, 3, .3))


def _serpentina(L, x, y, largo, mat, r=15):
    """Rizo de papel que cuelga de la viga."""
    t = np.linspace(0, 1, 90)
    L.cinta(np.stack([x + r * np.sin(t * 15) * (1 - .35 * t), y + largo * t], 1), [9, 9, 5], mat, 2.8, (2, 5, 4, .28))


def anio(px=2400):
    """Año Nuevo: las doce en punto, las doce uvas y los gorros de fiesta."""
    L = letrero(px, 601, marco='esmalte-morado', cadena='oro-vivo', adorno=lunares('#ffd766', 7, 46))
    banderines(L, (404, VIGA + 6), (726, VIGA + 6), 22, BANDERAS, 6)
    banderines(L, (874, VIGA + 6), (1196, VIGA + 6), 22, BANDERAS[::-1], 6)
    for x, l, m in ((376, 170, 'gomita-rosa'), (1224, 180, 'gomita-azul')):
        _serpentina(L, x, VIGA + 14, l, m)
    _reloj(L, 800, 90, 78)
    _uvas(L, 212, SUELO + 6, 1.02)
    _gorrito(L, 1432, SUELO - 12, 1.02, 12, 'gomita-azul', '#ffffff', 'gomita-rosa')
    _gorrito(L, 1310, SUELO + 6, 1.22, -7, 'tela-morada', '#ffd766', 'gomita-amarilla')
    suelta(L, _riega(110, 1500, 34, 3), 4, FERIA)
    lucecitas(L, ((96, 250, 17), (344, 150, 14), (1498, 236, 18), (1262, 176, 14)))
    return L


# ---------- Reyes ----------


def _rosca(L, x, y, k):
    """Rosca de reyes sobre su tabla: pan ovalado, tiras de ate, costra de azúcar y el muñequito que se asoma."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    for dy, m_ in ((12, 'madera-oscura'), (0, 'madera-clara')):                             # tabla redonda, con su canto
        L.forma(f(elipse(0, -104 + dy, 214, 116)), m_, vol=(0, -.2, 1), tinta=TINTA, sombra=(3, 9, 8, .36) if dy else None)
    t = np.linspace(0, 2 * np.pi, 96, endpoint=False)
    aro = lambda a, b, onda=0: f(np.stack([a * (1 + onda * np.cos(12 * t)) * np.cos(t), b * (1 + onda * np.cos(12 * t)) * np.sin(t) - 124], 1))
    # el muñequito, medio metido en el pan
    m = f([(118, -214)])[0]
    L.forma(curva(np.array([(-26, 40), (-28, 2), (0, -10), (28, 2), (26, 40)]) * k + m, True, 9), 'piel-muneca', tinta=TINTA * .8, sombra=(2, 6, 5, .3))
    c = L.forma(elipse(m[0], m[1] - 26 * k, 31 * k, 29 * k), 'piel-muneca', tinta=TINTA * .85, sombra=(2, 6, 5, .3))
    carita(L, m[0], m[1] - 24 * k, .42 * k, dentro=c)
    for s in (-1, 1):
        L.cinta(curva([m + [s * 22 * k, 8 * k], m + [s * 40 * k, -6 * k], m + [s * 44 * k, -24 * k]]), [17 * k, 15 * k], 'piel-muneca', TINTA * .75, (1, 4, 3, .3))
    pan = L.forma(aro(190, 104, .010), 'masa-dona', tinta=TINTA * 1.1, sombra=(3, 12, 11, .38), menos=[aro(74, 34)], filo=(8, .16, .18))
    r = np.random.default_rng(9)
    a = r.uniform(0, 2 * np.pi, 60)
    q = r.uniform(.56, .92, 60)
    horneado(L, pan, f(np.stack([190 * q * np.cos(a), 108 * q * np.sin(a) - 124], 1)), 3)
    # tiras de ate y franjas de azúcar, atravesadas sobre el lomo
    for i, m_ in enumerate(('gomita-roja', 'azucar', 'gomita-verde', 'gomita-amarilla', 'azucar', 'gomita-roja', 'gomita-verde', 'azucar', 'gomita-amarilla', 'gomita-roja', 'azucar', 'gomita-verde')):
        g = np.radians(i * 30 + 8)
        w = np.radians(7.2 if m_ != 'azucar' else 9)
        d = np.linspace(-1, 1, 7)
        fuera = np.stack([176 * np.cos(g + w * d), 98 * np.sin(g + w * d) - 124], 1)
        adentro = np.stack([92 * np.cos(g + w * d[::-1]), 44 * np.sin(g + w * d[::-1]) - 124], 1)
        z = L.forma(f(curva(np.concatenate([fuera, adentro]), True, 4)), m_, tinta=TINTA * .65, sombra=(1, 5, 4, .32), dentro=pan)
        if m_ == 'azucar':
            for j in range(3):
                b = g + w * (-.5 + .5 * j)
                L.tinta(f(np.stack([np.array([102, 166]) * np.cos(b), np.array([50, 92]) * np.sin(b) - 124], 1)), 3, '#c8a878', dentro=z, opaco=.7)
        else:
            L.tinta(f(np.stack([np.array([112, 158]) * np.cos(g - w * .4), np.array([56, 88]) * np.sin(g - w * .4) - 124], 1)), 5 * k, '#ffffff', dentro=z, opaco=.65)
    for i in range(6):
        g = np.radians(i * 60 + 23)
        cereza(L, *f([(134 * np.cos(g), 72 * np.sin(g) - 126)])[0], 14 * k, None)


def _taza_de_chocolate(L, x, y, k, mat='terracota'):
    """Taza de barro con chocolate espumoso y su vapor."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    _vapor(L, *f([(-24, -196)])[0], .62 * k)
    _vapor(L, *f([(40, -190)])[0], .48 * k, -1)
    L.cinta(f(curva([(78, -148), (140, -146), (146, -84), (74, -58)])), [22 * k, 24 * k, 20 * k], mat, TINTA, (3, 9, 8, .34))
    T = Torno(x, f([(92, -176), (94, -130), (86, -70), (66, -24), (54, 0)]) - [x, 0], k=.20)
    torneado(L, T, mat, TINTA, (3, 10, 9, .38))
    L.tinta(T.aro(.50), 9 * k, '#ffe2b0', opaco=.85, punta=None)
    for g in range(-66, 67, 22):
        L.pon(L.mancha(elipse(*T.punto(.30, g), 6 * k * np.cos(np.radians(g)), 6 * k)), '#ffe2b0', .9)
    L.forma(elipse(x, y - 176 * k, 92 * k, 18.4 * k), mat, vol=(0, -.3, 1), tinta=TINTA, sombra=None)
    z = L.forma(elipse(x, y - 174 * k, 78 * k, 13.6 * k), 'chocolate', vol=(0, -.2, 1), tinta=TINTA * .6, sombra=None)
    for a, b, r in ((-34, -176, 15), (-8, -172, 17), (22, -177, 14), (44, -173, 11)):
        L.forma(f(elipse(a, b, r, r * .46)), 'crema', tinta=2.2, sombra=None, dentro=z)


def _corona(L, x, y, k):
    """Corona de fiesta, de oro y gomitas."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    z = L.forma(f(curva([(-92, 0), (-112, -92), (-54, -44), (0, -118), (54, -44), (112, -92), (92, 0), (0, 13)], True, 10, picos=(0, 1, 2, 3, 4, 5, 6))), 'oro-vivo', tinta=TINTA * 1.1, sombra=(3, 10, 9, .38))
    L.tinta(f(curva([(-88, -26), (0, -12), (88, -26)])), 4, materia('oro-vivo').tinta, dentro=z, opaco=.6, punta=None)
    for a, b, m in ((-112, -98, 'gomita-verde'), (0, -124, 'gomita-roja'), (112, -98, 'gomita-azul')):
        perla(L, *f([(a, b)])[0], 14 * k, m, TINTA * .8)
    for a, b, c in ((0, -44, 'rubi'), (-52, -36, 'esmeralda'), (52, -36, 'esmeralda')):
        gema(L, f(np.array([(0, -17), (14, 0), (0, 17), (-14, 0)]) + [a, b]), c, TINTA * .6)


def _poste_de_caramelo(raya):
    return lambda L, x: (baston(L, np.array([(x, 40), (x, SUELO - 14)], float), 32, 'azucar', raya, 1.5, TINTA, (4, 8, 7, .34)), perla(L, x, 36, 22, raya, TINTA * .9, (2, 5, 4, .35)))


def _viga_de_caramelo(raya):
    return lambda L: baston(L, np.array([(356, VIGA), (1244, VIGA)], float), 32, 'azucar', raya, 1.5, TINTA, (2, 8, 7, .36))


def _de_galleta(L, z):
    """Marco de galleta con su orilla de glaseado."""
    r = np.random.default_rng(5)
    horneado(L, z, [(x, y) for x in np.linspace(450, 1150, 44) for y in (r.uniform(140, 184), r.uniform(408, 446))], 5)


def reyes(px=2400):
    """Día de Reyes: la rosca con su muñequito, el chocolate y el regalo."""
    L = letrero(px, 602, 'merengue', 'galleta', _poste_de_caramelo('gomita-verde'), _viga_de_caramelo('gomita-verde'), 'galleta', cadena='oro-vivo', adorno=_de_galleta)
    linea, lugares = tendido((404, VIGA + 6), (706, VIGA + 6), 26, 5)
    for a, b in (((404, VIGA + 8), (700, VIGA + 8)), ((900, VIGA + 8), (1196, VIGA + 8))):
        linea, lugares = tendido(a, b, 24, 5)
        for i, (p, g) in enumerate(lugares):
            estrella(L, p[0], p[1] + 24, 27, ('oro-vivo', 'gomita-roja', 'gomita-azul')[i % 3], TINTA * .7, giro=g)
        hilo(L, linea)
    _corona(L, 800, 130, .86)
    _rosca(L, 230, SUELO + 16, .94)
    _regalo(L, 1452, SUELO - 4, 150, 150, 'tela-morada', 'oro-vivo', '#a87ae0')
    _taza_de_chocolate(L, 1302, SUELO + 26, 1.06)
    for x, y, m in ((420, SUELO + 34, 'gomita-roja'), (520, SUELO + 44, 'gomita-amarilla'), (1100, SUELO + 46, 'gomita-verde'), (1164, SUELO + 28, 'gomita-roja'), (650, SUELO + 52, 'gomita-azul'), (960, SUELO + 50, 'gomita-lila')):
        gomita(L, elipse(x, y, 19, 13), m, TINTA * .7, (1, 5, 4, .3))
    lucecitas(L, ((70, 270, 15), (392, 236, 13), (1530, 262, 16), (1216, 210, 13)))
    return L


# ---------- Amistad ----------


def _caja_de_corazon(L, x, y, k):
    """Caja de corazón acostada, con sus bombones; la tapa se recarga atrás."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    chata = lambda r, dy=0: f(corazon(0, 0, r) * [1.12, .66] + [0, -88 + dy])
    t = L.forma(f(gira(corazon(0, 0, 128), 9) + [-22, -196]), 'tela-roja', tinta=TINTA * 1.05, sombra=(3, 11, 10, .36))
    L.cinta(f(gira(np.array([(-140, 0), (140, -10)]), 9) + [-22, -216]), [28 * k, 28 * k], 'oro-vivo', TINTA * .7, (1, 4, 3, .3), dentro=t, redondas=False)
    monyo(L, f([(30, -218)])[0], .72 * k, 'oro-vivo', 9, tinta=TINTA * .8)
    fondo, arriba = chata(146, 40), chata(146)
    L.forma(fondo, 'corazon', vol=(0, .35, 1), tinta=TINTA * 1.1, sombra=(4, 12, 11, .4), sube=-.18)
    L.forma(arriba, 'corazon', tinta=TINTA * 1.1, sombra=None)
    z = L.forma(chata(124), 'papel-rosa', vol=(0, -.2, 1), tinta=TINTA * .8, sombra=None, filo=None)
    L.tinta(chata(122, 7), 8, '#7a0f48', cerrada=True, dentro=z, opaco=.28, vivo=0)
    for i, (a, b) in enumerate(((-74, -128), (-20, -112), (34, -118), (84, -132), (-60, -92), (-4, -78), (54, -88), (0, -44))):
        m = ('chocolate', 'nuez', 'crema')[i % 3]
        L.forma(f(elipse(a, b + 8, 29, 16)), 'papel-crema', tinta=TINTA * .55, sombra=(1, 4, 3, .32))
        q = L.forma(f(curva([(a - 24, b + 6), (a - 20, b - 14), (a, b - 23), (a + 20, b - 14), (a + 24, b + 6), (a, b + 13)], True, 9)), m, tinta=TINTA * .7, sombra=(1, 4, 3, .3))
        c = '#fff3dc' if m != 'crema' else '#8a4a1c'
        L.tinta(f(curva([(a - 15, b - 2), (a - 7, b - 13), (a, b - 1), (a + 7, b - 13), (a + 15, b - 2)])), 3.6, c, dentro=q, punta=(.2, .2))


def _globo(L, x, y, r, mat, amarra, forma='redondo', tinta=TINTA):
    """Globo con su nudito y su listón, que baja hasta donde está amarrado."""
    cuerpo = curva([(x, y - r * 1.12), (x + r * .72, y - r * .80), (x + r * .98, y - r * .1), (x + r * .58, y + r * .70), (x, y + r * 1.02), (x - r * .58, y + r * .70), (x - r * .98, y - r * .1), (x - r * .72, y - r * .80)], True, 12) if forma == 'redondo' else corazon(x, y, r)
    pie = np.array([x, cuerpo[:, 1].max()])
    a = np.array(amarra, float)
    L.tinta(curva([pie + [0, 8], pie + (a - pie) * .4 + [12, 0], pie + (a - pie) * .75 + [-8, 0], a]), 3.6, '#8a5a78', punta=None)
    L.forma(np.array([(0, -5), (10, 12), (-10, 12)]) + pie, mat, tinta=tinta * .7, sombra=None)
    z = L.forma(cuerpo, mat, tinta=tinta, sombra=(3, 10, 9, .30), filo=(8, .18, .2))
    L.pon(L.mancha(elipse(x - r * .40, y - r * .46, r * .24, r * .13, -40)), '#ffffff', .85, dentro=z)
    L.pon(L.mancha(elipse(x - r * .62, y - r * .10, r * .07, r * .11)), '#ffffff', .7, dentro=z)


def amistad(px=2400):
    """Día de la Amistad: chocolates, globos de corazón y cartas."""
    L = letrero(px, 603, 'algodon-rosa', 'chocolate', _poste_de_caramelo('corazon'), _viga_de_caramelo('corazon'), 'papel-rosa', cadena='oro-vivo', adorno=lunares('#ffe2f1', 8, 44))
    for a, b in (((404, VIGA + 8), (700, VIGA + 8)), ((900, VIGA + 8), (1196, VIGA + 8))):
        linea, lugares = tendido(a, b, 24, 6)
        hilo(L, linea)
        for i, (p, g) in enumerate(lugares):
            _corazon(L, p[0], p[1] + 20, 24, ('corazon', 'algodon-rosa', 'tela-morada')[i % 3], g, TINTA * .7, (1, 5, 4, .3))
    monyo(L, (800, 118), 1.15, 'tela-roja', tinta=TINTA)
    _corazon(L, 800, 108, 60, 'corazon', 0, TINTA * 1.05, (3, 9, 8, .36))
    _caja_de_corazon(L, 208, SUELO + 18, 1.0)
    for x, y, r, m in ((1510, 222, 56, 'gomita-lila'), (1322, 196, 54, 'papel-rosa'), (1418, 134, 64, 'corazon')):
        _globo(L, x, y, r, m, (1420, SUELO - 146), 'corazon')
    _regalo(L, 1420, SUELO + 2, 176, 146, 'tela-celeste', 'corazon', '#a8dcff')
    _carta(L, 1294, SUELO - 26, 144, -9)
    _carta(L, 1346, SUELO + 8, 132, 6, 'tela-morada')
    for x, y, r, g in ((470, SUELO + 38, 17, 14), (580, SUELO + 48, 14, -20), (1010, SUELO + 50, 15, 12), (1120, SUELO + 42, 18, -14), (1500, SUELO + 26, 15, 18)):
        _corazon(L, x, y, r, 'corazon', g, TINTA * .7, (1, 4, 3, .3))
    lucecitas(L, ((66, 250, 15), (372, 226, 14), (1236, 262, 13)))
    return L


# ---------- Primavera ----------


def _poste_de_rama(L, x):
    s = 1 if x < 800 else -1
    corteza(L, curva([(x - s * 8, SUELO - 10), (x + s * 6, 380), (x - s * 4, 250), (x + s * 5, 130), (x, 30)]), [44, 36, 32, 30, 20], 'madera-clara', TINTA, (4, 8, 7, .34))


def _viga_de_rama(L):
    corteza(L, curva([(330, VIGA + 10), (480, VIGA - 6), (640, VIGA + 4), (800, VIGA - 4), (960, VIGA + 5), (1120, VIGA - 6), (1272, VIGA + 8)]), [16, 26, 28, 30, 28, 26, 16], 'madera-clara', TINTA, (2, 8, 7, .36))


def _mata(L, x, y, k, mat, giro=0):
    """Tulipán con su tallo y sus dos hojas, nacido del suelo."""
    c = np.array([x + 14 * k * np.sign(giro or 1), y - 150 * k])
    for s, l in ((-1, 118), (1, 104)):
        hoja(L, Hoja(np.array([x, y]), np.array([x + s * 52 * k, y - l * k]), 34 * k, comba=.20 * s, nervios=3), 'olivo', tinta=TINTA * .75, sombra=(2, 6, 5, .28))
    L.cinta(curva([(x, y), (x - 4 * k, y - 80 * k), tuple(c)]), [13 * k, 11 * k], 'olivo', TINTA * .8, (2, 5, 4, .3))
    _tulipan(L, *c, k, giro, mat)


def primavera(px=2400):
    """Llegada de la primavera: ramas en flor, tulipanes y mariposas."""
    L = letrero(px, 604, poste=_poste_de_rama, viga=_viga_de_rama, marco='madera-clara', cadena='cordel')
    r = np.random.default_rng(12)
    for i, x in enumerate(np.linspace(346, 1256, 20)):
        s = -1 if i % 2 else 1
        y = VIGA + 4 * np.sin(x / 40)
        hoja(L, Hoja(np.array([x, y]), np.array([x + r.uniform(-34, 34), y + s * r.uniform(46, 60)]), 27, comba=.14 * s, nervios=4), 'olivo' if i % 3 else 'brote', tinta=TINTA * .65, sombra=(1, 5, 4, .28))
    for i, x in enumerate(np.linspace(372, 1230, 13)):
        if abs(x - 800) > 60:
            florecita(L, x, VIGA + (-12 if i % 2 else 14), 22 + 4 * (i % 3), ('pluma-rosa', 'azucar', 'tela-crema')[i % 3], TINTA * .65, i * 31)
    for x, y, g in ((800, 122, 0), (736, 140, 20), (866, 140, -16)):
        florecita(L, x, y, 44 if g else 56, 'papel-rosa' if not g else 'azucar', TINTA * .85, g, 'sol')
    en_chico(L, florero, 216, SUELO + 34, 410)
    _pajarito(L, 520, SUELO - 8, .52)
    for x, y, k, m, g in ((1500, SUELO - 8, 1.0, 'oro-vivo', 8), (1256, SUELO - 6, .96, 'papel-rosa', -8), (1316, SUELO + 6, 1.26, 'corazon', -4), (1440, SUELO + 8, 1.16, 'tela-morada', 5), (1378, SUELO + 22, 1.0, 'papel-naranja', 3)):
        _mata(L, x, y, k, m, g)
    for i, (x, y, q) in enumerate(((440, SUELO + 30, 14), (590, SUELO + 38, 15), (1080, SUELO + 36, 15), (1180, SUELO + 34, 13), (720, SUELO + 48, 12), (900, SUELO + 50, 13))):
        florecita(L, x, y, q, ('azucar', 'pluma-rosa', 'tela-crema')[i % 3], TINTA * .55, i * 23)
    for x in (384, 428, 1176, 1220, 1284, 1470):
        pasto(L, x, SUELO + 2, 40, 6, 34)
    monarca(L, 1300, 96, .52, 14)
    _mariposa(L, 330, 150, .52, 16)
    return L


# ---------- Niñez ----------


def _tambor(L, x, y, k):
    """Tambor de desfile, con su cordón en zigzag y los palillos cruzados encima."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    T = Torno(x, f([(104, -142), (104, 0)]) - [x, 0], k=.24)
    torneado(L, T, 'tela-roja', TINTA * 1.1, (4, 12, 11, .4))
    g = np.linspace(-84, 84, 13)
    zig = np.array([T.punto(.16 if i % 2 else .86, a) for i, a in enumerate(g)])
    L.cinta(zig, [7 * k, 7 * k], 'azucar', TINTA * .5, (1, 4, 3, .32))
    for v in (.05, .95):
        L.cinta(T.aro(v), [24 * k, 24 * k], 'oro-vivo', TINTA * .8, (1, 5, 4, .34), redondas=False)
    L.forma(elipse(x, y - 144 * k, 104 * k, 25 * k), 'papel-crema', vol=(0, -.35, 1), tinta=TINTA, sombra=None)
    for s in (-1, 1):
        a, b = f([(-s * 74, -146), (s * 92, -196)])
        L.cinta(np.array([a, b]), [9 * k, 13 * k], 'madera-clara', TINTA * .75, (2, 7, 6, .34))
        perla(L, *a, 13 * k, 'madera-clara', TINTA * .8, (1, 5, 4, .34))


def _copa_de_nieve(L, x, y, k):
    """Copa de nieve de arcoíris, con barquillo y cereza."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    for d, g in ((46, 24), (66, 34)):
        L.cinta(f([(d - 6, -218), (d + 22, -318)]), [17 * k, 17 * k], 'galleta', TINTA * .7, (2, 6, 5, .32), redondas=False)
    for a, b, r, m in ((-46, -196, 44, 'gomita-azul'), (46, -196, 44, 'gomita-verde'), (0, -202, 46, 'gomita-amarilla'), (-26, -254, 43, 'gomita-naranja'), (28, -256, 42, 'gomita-lila'), (2, -304, 42, 'gomita-rosa')):
        t = np.linspace(0, 2 * np.pi, 60, endpoint=False)
        q = np.stack([(r + 1.6 * np.sin(9 * t + a)) * np.cos(t), (r * .94 + 1.4 * np.sin(9 * t + b)) * np.sin(t)], 1) + [a, b]
        z = L.forma(f(q), m, tinta=TINTA * .85, sombra=(2, 7, 6, .32), filo=(6, .18, .18))
        L.pon(L.mancha(f(elipse(a - r * .36, b - r * .42, r * .26, r * .13, -34))), '#ffffff', .8, dentro=z)
    cereza(L, *f([(2, -356)])[0], 17 * k)
    T = Torno(x, f([(90, -184), (84, -146), (50, -96), (17, -70), (13, -44), (22, -20), (62, -6), (66, 0)]) - [x, 0], k=.18)
    torneado(L, T, 'mar-celeste', TINTA, (3, 10, 9, .36))
    for g in range(-60, 61, 24):
        L.tinta(np.array([T.punto(v, g) for v in (.06, .22, .36)]), 3.6, '#ffffff', opaco=.65)


def ninez(px=2400):
    """Día de la Niñez: caballito de juguete, tambor, globos y nieve de arcoíris."""
    L = letrero(px, 605, poste=_poste_de_caramelo('tela-celeste'), viga=_viga_de_caramelo('tela-celeste'), marco='oro-vivo', cadena='plata', adorno=franjas('tela-roja', 24, 17))
    banderines(L, (404, VIGA + 6), (720, VIGA + 6), 22, BANDERAS, 6)
    banderines(L, (880, VIGA + 6), (1196, VIGA + 6), 22, BANDERAS[::-1], 6)
    estrella(L, 800, 108, 66, 'oro-vivo', TINTA * 1.1)
    carita(L, 800, 112, .40)
    en_chico(L, pegaso, 220, SUELO + 26, 372)
    for x, y, r, m in ((1528, 170, 50, 'gomita-verde'), (1396, 160, 50, 'gomita-azul'), (1462, 92, 56, 'corazon')):
        _globo(L, x, y, r, m, (1484, SUELO - 128))
    _tambor(L, 1450, SUELO + 8, .92)
    _copa_de_nieve(L, 1290, SUELO + 30, .84)
    suelta(L, _riega(400, 1180, 20, 8, (SUELO + 14, SUELO + 50)), 9, FERIA)
    lucecitas(L, ((62, 168, 14), (378, 206, 13)))
    return L


# ---------- Verano ----------


def _poste_de_bambu(L, x):
    z = L.cinta(np.array([(x, 26), (x, SUELO - 12)], float), [30, 32], 'palma', TINTA, (4, 8, 7, .34), redondas=False)
    for y in (108, 206, 304, 402):
        L.cinta(np.array([(x - 17, y), (x + 17, y)], float), [11, 11], 'palma', TINTA * .7, (1, 4, 3, .32))
        L.tinta(np.array([(x - 7, y + 18), (x - 7, y + 74)], float), 4, '#ffffff', dentro=z, opaco=.5)


def _viga_de_bambu(L):
    L.cinta(np.array([(338, VIGA), (1262, VIGA)], float), [30, 30], 'palma', TINTA, (2, 8, 7, .36), redondas=False)
    for x in (480, 640, 800, 960, 1120):
        L.cinta(np.array([(x, VIGA - 16), (x, VIGA + 16)], float), [11, 11], 'palma', TINTA * .7, (1, 4, 3, .32))
    for x in (404, 1196):                                                               # amarre de cuerda en cada cruce
        for d in (-15, 0, 15):
            L.cinta(np.array([(x - 22, VIGA - 20 + d), (x + 22, VIGA + 20 + d)], float), [9, 9], 'cordel', 2.6, (1, 4, 3, .3))


def _coco(L, x, y, k):
    """Coco con agua: cortado arriba, con popote, sombrillita y una rodaja de naranja."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    L.cinta(f([(20, -132), (64, -238), (100, -246)]), [14 * k, 14 * k], 'azucar', TINTA * .7, (2, 6, 5, .32))
    L.tinta(f([(24, -142), (62, -232)]), 5 * k, '#e83a5c', punta=None, opaco=.85)
    L.cinta(f([(-34, -130), (-62, -246)]), [6 * k, 6 * k], 'madera-clara', 2.6, (1, 4, 3, .3))
    c = np.array([-64, -250])
    for i in range(6):
        a, b = np.radians([-178 + i * 28, -150 + i * 28])
        g = 14
        q = gira(np.array([(0, 0), (70 * np.cos(a), 52 * np.sin(a)), (76 * np.cos((a + b) / 2), 58 * np.sin((a + b) / 2)), (70 * np.cos(b), 52 * np.sin(b))]), g)
        L.forma(f(q * [1, 1] + c + [0, 12]), ('papel-rosa', 'papel-crema')[i % 2], tinta=TINTA * .6, sombra=None)
    z = L.forma(f(curva([(-98, -104), (-104, -62), (-78, -18), (0, 0), (78, -18), (104, -62), (98, -104), (0, -84)], True, 12, picos=(0, 6))), 'nogal', tinta=TINTA * 1.1, sombra=(4, 12, 11, .4))
    r = np.random.default_rng(3)
    for _ in range(40):
        a, b = r.uniform(-86, 86), r.uniform(-78, -12)
        L.tinta(f([(a, b), (a + r.uniform(-7, 7), b + r.uniform(10, 20))]), 2.6, '#e8bf8a', dentro=z, opaco=.5)
    L.forma(f(elipse(0, -106, 99, 27)), 'nogal', vol=(0, -.3, 1), tinta=TINTA, sombra=None)
    L.forma(f(elipse(0, -107, 88, 22)), 'azucar', vol=(0, -.3, 1), tinta=TINTA * .6, sombra=None)
    w = L.forma(f(elipse(0, -104, 68, 15)), 'mar-celeste', vol=(0, -.2, 1), tinta=TINTA * .5, sombra=None)
    L.tinta(f(elipse(-8, -106, 44, 8, de=170, a=300)), 4, '#ffffff', dentro=w, opaco=.8)


def _tabla_de_olas(L, x, y, k, giro):
    """Tabla para montar olas, clavada en la arena."""
    f = lambda p: gira(np.asarray(p, float) * k, giro) + [x, y]
    z = L.forma(f(curva([(0, -400), (46, -330), (62, -210), (54, -80), (30, 10), (-30, 10), (-54, -80), (-62, -210), (-46, -330)], True, 14, picos=(0,))), 'mar-verde', tinta=TINTA * 1.1, sombra=(4, 12, 11, .36))
    for a, c in ((-262, '#fff3dc'), (-228, '#ff9f5a'), (-194, '#ffd766')):
        L.tinta(f(curva([(-70, a + 20), (-24, a - 8), (24, a + 12), (70, a - 14)])), 24 * k, c, dentro=z, punta=None)
    L.tinta(f([(0, -386), (0, 0)]), 3.6, materia('mar-verde').tinta, dentro=z, opaco=.5, punta=(.02, .02))
    florecita(L, *f([(0, -112)])[0], 30 * k, 'azucar', TINTA * .6, giro)
    L.tinta(f(curva([(-38, -318), (-50, -220), (-46, -120)])), 8 * k, '#ffffff', dentro=z, opaco=.55)


def verano(px=2400):
    """Fiesta del verano: palmera, coco, cubeta de conchas y un sol con lentes."""
    L = letrero(px, 606, 'arena-blanca', 'palma', _poste_de_bambu, _viga_de_bambu, 'mar-celeste', cadena='cordel', adorno=lunares('#eafcff', 8, 46))
    for a, b in (((404, VIGA + 8), (690, VIGA + 8)), ((910, VIGA + 8), (1196, VIGA + 8))):
        linea, lugares = tendido(a, b, 24, 5)
        hilo(L, linea)
        for i, (p, g) in enumerate(lugares):
            if i % 2:
                estrella_de_mar(L, p[0], p[1] + 20, 27, g + 10, tinta=TINTA * .65, granos=False)
            else:
                caracola(L, p[0], p[1] + 20, .20, ('caracol-crema', 'coral-rosa', 'perla-miel')[i // 2], g + 30, tinta=TINTA * .6)
    sol(L, 800, 100, 62, rayos=12, tinta=TINTA)
    for s in (-1, 1):                                                                   # los lentes del sol
        z = L.forma(curva(np.array([(6, -12), (30, -15), (44, -8), (40, 14), (22, 18), (8, 8)]) * [s, 1] + [800, 98], True, 9), 'fieltro', tinta=TINTA * .7, sombra=(1, 4, 3, .3))
        L.tinta(np.array([(800 + s * 25 - 8, 104), (800 + s * 25 + 6, 90)], float), 5, '#8adcff', dentro=z, opaco=.8)
    L.tinta(np.array([(792, 90), (808, 90)], float), 6, '#0d0c18', punta=None)
    L.tinta(curva([(782, 124), (800, 134), (818, 124)]), 4.6, '#7a2f10')
    _palmera(L, 178, SUELO + 4, .98, 1, TINTA)
    _coco(L, 318, SUELO + 36, .80)
    _tabla_de_olas(L, 1492, SUELO + 6, .98, 8)
    en_chico(L, cubeta, 1330, SUELO + 30, 258)
    estrella_de_mar(L, 438, SUELO + 32, 30, 16, 'estrella-rosa', TINTA * .8, .7)
    caracola(L, 1104, SUELO + 14, .27, 'caracol-crema', 0, tinta=TINTA * .8)
    for x, y, r in ((560, SUELO + 46, 12), (596, SUELO + 40, 8), (980, SUELO + 48, 11)):
        piedra(L, x, y, r, 'piedra-tibia', TINTA * .5, 3)
    return L
