"""Letreros de las fiestas de la segunda mitad del año: Noche mexicana, Otoño, Día de Muertos, Posadas y Navidad."""
import numpy as np

from adornos import monyo, pan_de_muerto, vela
from cielos import lucecitas
from dulceria import baston
from flores import cempasuchil, florecita
from invierno import nevado
from lamina import caja, curva, elipse, gira, materia
from letrero import SUELO, TINTA, VIGA, franjas, hilo, letrero, lunares, poste_de_madera, suelta, tendido, viga_de_madera
from letreros import _poste_de_caramelo, _riega, _viga_de_caramelo
from mecanica import cano, engranaje, remaches
from naturaleza import Hoja, corteza, hoja
from objetos_de_aurora import _cascabel
from objetos_de_aurora_de_mesa import _vapor, esfera_nevada
from objetos_de_aurora_en_casa import _regalo
from objetos_de_caldera_en_casa import mini_caldera
from objetos_de_ofrenda import _bandera, _calaverita, monarca, veladora
from objetos_de_ofrenda_en_casa import sombrerito
from objetos_del_centro_en_casa import bellota
from orfebre import Torno, estrella, perla, torneado
from rincones import en_chico
from sorpresas import pino

TRICOLOR = ('cinta-verde', 'papel-crema', 'corazon')


# ---------- Noche mexicana ----------


def _huacal(L, x, y, w, h):
    """Huacal de tablitas, de los del mercado."""
    L.forma(caja(x - w / 2 + 8, y - h + 6, w - 16, h - 10, 4), 'madera-oscura', vol=(0, 0, 1), tinta=TINTA * .8, sombra=(3, 10, 9, .36), sube=-.2)
    for i in range(3):
        v = y - h + 4 + i * (h - 4) / 3
        z = L.forma(caja(x - w / 2, v, w, h / 3 - 12, 5), 'madera-clara', vol='placa', bisel=5, tinta=TINTA * .85, sombra=(1, 5, 4, .34))
        L.tinta(curva([(x - w * .34, v + 12), (x, v + 16), (x + w * .30, v + 11)]), 2.6, materia('madera-clara').tinta, dentro=z, opaco=.45, punta=(.4, .5))
    for s in (-1, 1):
        L.forma(caja(x + s * (w / 2 - 13) - 13, y - h - 3, 26, h + 5, 5), 'madera-clara', vol='placa', bisel=5, tinta=TINTA * .85, sombra=(1, 5, 4, .34))
        for i in range(3):
            L.pon(L.mancha(elipse(x + s * (w / 2 - 13), y - h + 4 + (i + .42) * (h - 4) / 3, 3.6)), '#3d1c0a')


def _maraca(L, x, y, k, giro, mat, raya):
    """Maraca parada sobre su mango."""
    f = lambda p: gira(np.asarray(p, float) * k, giro) + [x, y]
    L.cinta(f([(0, 0), (0, -108)]), [15 * k, 19 * k], 'madera-clara', TINTA * .85, (2, 7, 6, .32))
    z = L.forma(f(curva([(0, -92), (46, -112), (58, -158), (38, -206), (0, -222), (-38, -206), (-58, -158), (-46, -112)], True, 12)), mat, tinta=TINTA, sombra=(3, 10, 9, .36))
    L.tinta(f(curva([(-64, -162), (0, -146), (64, -162)])), 20 * k, raya, dentro=z, punta=None)
    for a in (-38, -13, 13, 38):
        L.pon(L.mancha(f(elipse(a, -152 - abs(a) * .12, 5.6, 5.6))), '#fffaf0', 1, dentro=z)
    for a in (-24, 0, 24):
        L.tinta(f(curva([(a * .8, -214 + abs(a) * .3), (a * 1.25, -192), (a * 1.3, -178)])), 4, '#fffaf0', dentro=z, opaco=.7)


def _elote(L, x, y, k, giro):
    """Elote tierno en su palito, con las hojas abiertas abajo."""
    f = lambda p: gira(np.asarray(p, float) * k, giro) + [x, y]
    L.cinta(f([(0, 0), (0, -84)]), [13 * k, 13 * k], 'madera-clara', TINTA * .8, (2, 6, 5, .32))
    for s in (-1, 1):
        hoja(L, Hoja(f([(s * 6, -70)])[0], f([(s * 84, -206)])[0], 46 * k, comba=.26 * s, nervios=0), 'brote', tinta=TINTA * .8, sombra=(2, 6, 5, .3))
    z = L.forma(f(curva([(-46, -92), (-52, -170), (-44, -260), (-22, -318), (0, -332), (22, -318), (44, -260), (52, -170), (46, -92), (0, -74)], True, 12)), 'oro-vivo', tinta=TINTA * 1.05, sombra=(3, 10, 9, .38))
    for j in range(13):                                                                   # granos en hileras, que se angostan a los lados
        v = -92 - j * 18.4
        ancho = np.interp(v, [-332, -318, -260, -170, -92], [6, 24, 45, 52, 47])
        for i in range(5):
            u = (i - 2) / 2.5
            a, r = ancho * np.sin(u * 1.35) / .98, 11.6 * np.cos(u * 1.25) + 1.5
            L.forma(f(caja(a - r, v - 8 + 5 * u * u, 2 * r, 16.4, 6)), 'cinta-oro', vol='infla', tinta=2.4, sombra=None, dentro=z, filo=(3, .22, .16))
            L.pon(L.mancha(f(elipse(a - r * .3, v - 3 + 5 * u * u, r * .34, 2.6))), '#ffffff', .8, dentro=z)
    for s in (-1, 1):
        L.forma(f(curva([(s * 2, -56), (s * 44, -84), (s * 74, -132), (s * 70, -160), (s * 46, -128), (s * 22, -104)], True, 10, picos=(3,))), 'olivo', tinta=TINTA * .8, sombra=(2, 6, 5, .32))
    for a, b in ((-26, -250), (14, -276), (-8, -208), (24, -226), (-30, -168), (20, -160), (0, -300)):
        L.pon(L.mancha(f(elipse(a, b, 4.4, 3.2, 20))), '#e0402a', .95, dentro=z)


def _jarro(L, x, y, k, mat='terracota', franja='#fff3dc'):
    """Jarro de barro panzón con su cenefa. Devuelve la altura de la boca."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    L.cinta(f(curva([(66, -146), (122, -148), (128, -84), (84, -54)])), [18 * k, 20 * k, 17 * k], mat, TINTA, (3, 9, 8, .34))
    T = Torno(x, f([(66, -168), (60, -148), (74, -118), (94, -78), (84, -34), (56, 0)]) - [x, 0], k=.20)
    torneado(L, T, mat, TINTA, (3, 11, 10, .4))
    for v, g in ((.44, 7), (.72, 7)):
        L.tinta(T.aro(v), g * k, franja, opaco=.9, punta=None)
    for g in range(-70, 71, 20):
        c = T.punto(.58, g)
        L.pon(L.mancha(elipse(*c, 6.5 * k * np.cos(np.radians(g)) + .5, 6.5 * k)), franja, .95)
    L.forma(elipse(x, y - 168 * k, 66 * k, 13.2 * k), mat, vol=(0, -.3, 1), tinta=TINTA, sombra=None)
    L.forma(elipse(x, y - 166 * k, 54 * k, 9.4 * k), 'nogal', vol=(0, .3, 1), tinta=TINTA * .5, sombra=None, sube=-.25)
    return y - 166 * k


def _rehilete(L, x, y, r):
    """Rehilete de papel de tres colores, con su chinche dorada."""
    for i in range(8):
        g = i * 45 - 8
        m = TRICOLOR[i % 3] if i < 7 else 'papel-crema'
        m = ('cinta-verde', 'papel-crema', 'corazon', 'papel-crema')[i % 4]
        L.forma(gira(curva([(0, 0), (-r * .10, -r * .52), (r * .06, -r), (r * .52, -r * .80), (r * .34, -r * .40)], True, 9, picos=(0, 2, 3)), g) + [x, y], m, tinta=TINTA * .85, sombra=(2, 6, 5, .32))
        L.tinta(gira(curva([(r * .10, -r * .88), (r * .22, -r * .52), (r * .05, -r * .12)]), g) + [x, y], 3.4, materia(m).tinta, opaco=.55, punta=(.2, .3))
    perla(L, x, y, r * .17, 'oro-vivo', TINTA * .8)


def patria(px=2400):
    """Noche mexicana: papel picado, elotes, sombrero y maracas."""
    L = letrero(px, 607, 'piedra-tibia', 'terracota', _poste_de_caramelo('cinta-verde'), viga_de_madera, 'corazon', cadena='oro-vivo', adorno=franjas('cinta-verde', 13, 28))
    for a, b in (((404, VIGA + 8), (700, VIGA + 8)), ((900, VIGA + 8), (1196, VIGA + 8))):
        linea, lugares = tendido(a, b, 10, 3)
        for i, (p, g) in enumerate(lugares):
            m = TRICOLOR[i % 3]
            _bandera(L, *p, 92, 78, np.tan(np.radians(g)), m, '#fff0d8' if m != 'papel-crema' else '#d8c8b0', i)
        hilo(L, linea)
    _rehilete(L, 800, 96, 84)
    _maraca(L, 118, SUELO + 26, 1.04, -13, 'corazon', '#2f8f4a')
    _huacal(L, 244, SUELO + 24, 232, 136)
    en_chico(L, sombrerito, 244, SUELO - 62, 214)
    _maraca(L, 356, SUELO + 34, .96, 11, 'cinta-verde', '#c2362e')
    boca = _jarro(L, 1424, SUELO + 30, 1.08)
    ramo = L.capa()                                                                        # los elotes entran por la boca: la orilla de enfrente los tapa
    for x, k, g in ((1386, .88, -11), (1466, .86, 11), (1426, .97, 1)):
        _elote(ramo, x, boca + 34, k, g)
    L.pega(ramo, dentro=L.mancha(np.concatenate([elipse(1424, boca, 59, 10.5, de=0, a=180), [(1000, boca), (1000, 0), (1600, 0), (1600, boca)]])))
    _jarro(L, 1284, SUELO + 38, .74, 'corazon')
    suelta(L, _riega(420, 1160, 20, 8, (SUELO + 14, SUELO + 50)), 9, ('cinta-verde', 'papel-crema', 'corazon'))
    lucecitas(L, ((60, 190, 15), (376, 236, 14), (1564, 150, 13), (1280, 214, 15)))
    return L


# ---------- Otoño ----------


def _calabaza(L, x, y, r, tinta=TINTA, mat='zanahoria'):
    """Calabaza de gajos, con su rabo y su zarcillo."""
    corteza(L, curva([(x - 2, y - r * 1.36), (x + r * .02, y - r * 1.62), (x + r * .20, y - r * 1.84)]), [r * .26, r * .17, r * .20], 'olivo', tinta * .85, (2, 6, 5, .3), vetas=1)
    for dx, w in ((-.66, .44), (.66, .44), (-.36, .50), (.36, .50), (0, .50)):
        h = .74 - abs(dx) * .16
        L.forma(elipse(x + dx * r * 1.02, y - r * .72, r * w, r * h), mat, tinta=tinta, sombra=(3, 10, 9, .34), filo=(6, .16, .18))
    L.pon(L.mancha(elipse(x - r * .52, y - r * 1.02, r * .10, r * .20, 20)), '#ffffff', .6)
    t = np.linspace(0, 1, 50)
    L.tinta(np.stack([x + r * (.16 + .5 * t), y - r * 1.50 + r * .15 * np.sin(t * 14) * (.4 + t)], 1), 4.4, materia('olivo').tinta, punta=(.05, .4))
    hoja(L, Hoja(np.array([x - r * .06, y - r * 1.42]), np.array([x - r * .78, y - r * 1.60]), r * .52, comba=-.12, nervios=5), 'olivo', tinta=tinta * .75, sombra=(2, 6, 5, .3))


def _honguito(L, x, y, k, mat='corazon'):
    f = lambda p: np.asarray(p, float) * k + [x, y]
    L.forma(f(curva([(-20, -52), (-15, -24), (-24, 0), (0, 6), (24, 0), (15, -24), (20, -52)], True, 9)), 'crema', tinta=TINTA * .8, sombra=(2, 7, 6, .34))
    z = L.forma(f(curva([(-58, -46), (-50, -84), (0, -110), (50, -84), (58, -46), (0, -36)], True, 11, picos=(0, 4))), mat, tinta=TINTA * .9, sombra=(2, 8, 7, .34))
    for a, b, r in ((-26, -74, 9), (8, -88, 10), (32, -66, 8), (-2, -56, 7)):
        L.pon(L.mancha(f(elipse(a, b, r, r * .8))), '#fffaf0', .95, dentro=z)


def _poste_de_cobre(L, x):
    cano(L, np.array([(x, 34), (x, SUELO - 10)], float), 34, 'cobre-vivo', (.04, .52, .97), 'laton-vivo', TINTA, (4, 8, 7, .34), .30)


def _viga_de_cobre(L):
    cano(L, np.array([(346, VIGA), (1254, VIGA)], float), 34, 'cobre-vivo', (.02, .98), 'laton-vivo', TINTA, (2, 8, 7, .36), .30)


HOJAS = ('monarca', 'oro-vivo', 'corazon', 'zanahoria', 'nuez')


def otono(px=2400):
    """Llegada del otoño: hojas que cambian de color, calabazas y la caldera encendida."""
    L = letrero(px, 608, 'palma', 'cobre-vivo', _poste_de_cobre, _viga_de_cobre, 'cobre-vivo', cadena='laton-vivo')
    remaches(L, [(x, y) for x in np.linspace(530, 1070, 9) if abs(x - 800) > 110 for y in (171, 424)] + [(461, y) for y in (230, 296, 362)] + [(1139, y) for y in (230, 296, 362)], 6.5, 'laton-vivo', 2.6)
    for a, b in (((404, VIGA + 16), (716, VIGA + 16)), ((884, VIGA + 16), (1196, VIGA + 16))):
        linea, lugares = tendido(a, b, 12, 7)
        hilo(L, linea)
        for i, (p, g) in enumerate(lugares):
            hoja(L, Hoja(p, p + [(-8, 6)[i % 2], 60], 38, comba=(.12, -.12)[i % 2], nervios=5), HOJAS[i % 5], tinta=TINTA * .7, sombra=(1, 5, 4, .3))
    engranaje(L, 880, 118, 46, 10, 'cobre-vivo', 12, 'laton-vivo', 4, TINTA * .9)
    engranaje(L, 730, 122, 40, 9, 'cobre-vivo', 4, 'laton-vivo', 4, TINTA * .9)
    engranaje(L, 804, 92, 70, 12, 'laton-vivo', 0, 'cobre-vivo', 5, TINTA)
    _calabaza(L, 332, SUELO + 26, 64, mat='oro-vivo')
    _calabaza(L, 174, SUELO + 34, 116)
    _honguito(L, 60, SUELO + 26, .86)
    _honguito(L, 404, SUELO + 40, .62, 'monarca')
    en_chico(L, mini_caldera, 1400, SUELO + 40, 420)
    r = np.random.default_rng(5)
    for i, (x, y) in enumerate(_riega(450, 1240, 13, 6, (SUELO + 12, SUELO + 44))):
        g = r.uniform(0, 2 * np.pi)
        u = np.array([np.cos(g), .45 * np.sin(g)]) * 27
        hoja(L, Hoja(np.array([x, y]) - u, np.array([x, y]) + u, 24, comba=.12, nervios=3), HOJAS[i % 5], tinta=TINTA * .6, sombra=(1, 4, 3, .3))
    for x, y, g in ((1522, SUELO + 22, 30), (1238, SUELO + 42, -24)):
        bellota(L, x, y - 40, .23, g, tinta=TINTA * .75)
    return L


# ---------- Día de Muertos ----------


FLORES = ('cempasuchil-naranja', 'oro-vivo')


def _poste_florido(L, x):
    poste_de_madera(L, x, 'madera-oscura')
    for i, y in enumerate((196, 318, 436)):
        cempasuchil(L, x, y, 25, i * 40, 70 + i, ((-150, 1.6), (-28, 1.5)), tinta=TINTA * .5)


def _plato_de_pan(L, x, y, k):
    for dy, m in ((9, 'terracota'), (0, 'terracota')):
        L.forma(elipse(x, y + dy, 146 * k, 32 * k), m, vol=(0, -.25, 1), tinta=TINTA, sombra=(3, 9, 8, .38) if dy else None)
    L.tinta(elipse(x, y, 128 * k, 25 * k), 4, '#ffe2b0', cerrada=True, vivo=0, opaco=.8)
    pan_de_muerto(L, x, y - 6, 112 * k)


def muertos(px=2400):
    """Día de Muertos: arco de cempasúchil, pan, velas y calaveritas de azúcar."""
    L = letrero(px, 609, 'cempasuchil-naranja', 'madera-oscura', _poste_florido, lambda L: viga_de_madera(L, 'madera-oscura'), 'rebozo', cadena='oro-vivo', adorno=lunares('#ff82be', 7, 44))
    for a, b in (((404, VIGA + 10), (700, VIGA + 10)), ((900, VIGA + 10), (1196, VIGA + 10))):
        linea, lugares = tendido(a, b, 8, 3)
        for i, (p, g) in enumerate(lugares):
            m, c = (('papel-rosa', '#ffd0ea'), ('papel-verde', '#c6f7dc'), ('papel-naranja', '#ffe0a8'))[i % 3]
            _bandera(L, *p, 92, 78, np.tan(np.radians(g)), m, c, i)
        hilo(L, linea)
    for i, x in enumerate(np.r_[np.linspace(352, 690, 7), np.linspace(910, 1248, 7)]):
        cempasuchil(L, x, VIGA - 6 + (6 if i % 2 else -4), 31 if i % 2 else 34, i * 25, 40 + i, ((-140, 1.5), (30, 1.45)), tinta=TINTA * .55, **({} if i % 2 else {'mat': 'cempasuchil-naranja'}))
    for x, y, r_, s in ((716, 126, 30, 3), (884, 126, 30, 4)):
        cempasuchil(L, x, y, r_, 0, s, ((-160, 1.6), (-20, 1.6), (100, 1.4)), tinta=TINTA * .55)
    _calaverita(L, 800, 98, .50, 1)
    r = np.random.default_rng(9)
    for x, y in _riega(100, 1500, 46, 6, (SUELO + 8, SUELO + 50)):                           # pétalos del camino
        g = r.uniform(0, 180)
        L.forma(gira(curva([(-11, 0), (0, -6), (12, 0), (0, 6)], True, 6, picos=(0,)), g) * [1, .7] + [x, y], ('oro-vivo', 'papel-naranja')[int(r.integers(2))], tinta=2.2, sombra=(1, 3, 2, .3))
    vela(L, 86, SUELO + 6, 150, 17, 'cera', 1.0, 2)
    vela(L, 352, SUELO + 2, 118, 17, 'papel-rosa', 1.0, 5)
    _plato_de_pan(L, 222, SUELO + 28, 1.0)
    en_chico(L, veladora, 1430, SUELO + 34, 316)
    _calaverita(L, 1262, SUELO - 30, .46, 1)
    monarca(L, 1312, 168, .48, -12)
    monarca(L, 226, 214, .50, 14)
    return L


# ---------- Posadas ----------


PICOS = ('papel-rosa', 'oro-vivo', 'aleta', 'zancada', 'pluma', 'corazon')


def _fleco(L, a, b, u, largo, n, mat, dentro, tinta=TINTA * .5):
    """Tira de papel de China picado: de ``a`` a ``b``, con sus lengüetas hacia ``u``."""
    a, b, u = (np.asarray(q, float) for q in (a, b, u))
    d = (b - a) / n
    for i in range(n):
        p = a + d * i
        L.forma(curva([p, p + d, p + d * .96 + u * largo * .8, p + d * .5 + u * largo, p + d * .04 + u * largo * .8], True, 6, picos=(0, 1)), mat, vol=(u[0] * .3 - .12, u[1] * .3 - .3, 1), tinta=tinta, sombra=(1, 3, 3, .3), dentro=dentro, filo=None, sube=-.13)


def _pinata(L, x, y, r):
    """Piñata de picos: papel de China en flecos por hileras y tiras en cada punta."""
    tinta = '#4a1a3a'
    for i in range(8):
        g = np.radians(-90 + 45 * i)
        u, v = np.array([np.cos(g), np.sin(g)]), np.array([-np.sin(g), np.cos(g)])
        c, w = np.array([x, y]) + u * r * .60, r * .42
        punta = np.array([x, y]) + u * r * 1.72
        if i:                                                                             # la de arriba lleva el mecate
            for d, m in ((-15, 'pluma'), (-5, 'oro-vivo'), (5, 'papel-rosa'), (15, 'aleta')):
                e = punta - u * 4
                L.cinta(curva([e, e + u * 20 + v * d * .7 + [0, 10], e + u * 24 + v * d * 1.5 + [0, 48 + abs(d)]]), [6, 8, 7], m, 2.4, (1, 4, 3, .26), redondas=False)
        cono = curva([c - v * w, punta, c + v * w], True, 6, picos=(0, 1, 2))
        z = L.forma(cono, PICOS[i % 6], tinta=TINTA * .9, sombra=(3, 8, 7, .32), color_tinta=tinta)
        n = 5
        for j in range(n - 1, -1, -1):                                                    # de la punta hacia el cuerpo: cada hilera tapa el arranque de la otra
            q = c + (punta - c) * j / n
            k = w * (1 - j / n) + 2
            _fleco(L, q - v * k, q + v * k, u, r * 1.12 / n * 1.25, max(2, round(k / 6.5)), PICOS[(i + j) % 6], z)
        L.tinta(cono, TINTA * .9, tinta, cerrada=True, vivo=.4)
    z = L.forma(elipse(x, y, r * .78, r * .75), 'papel-rosa', tinta=TINTA, sombra=(3, 10, 9, .36), color_tinta=tinta)
    for j in range(6, -1, -1):
        h = y - r * .76 + j * r * .235
        _fleco(L, (x - r * .80, h), (x + r * .80, h), (0, 1), r * .30, 13, PICOS[(j + 1) % 6], z)
    m = L.mancha(elipse(x, y, r * .78, r * .75))                                           # redondez: luz arriba a la izquierda y sombra abajo
    X, Y = m.xy
    d = np.clip(((X - x) * .5 + (Y - y) * .85) / (r * .78), -1, 1)
    L.pon(type(m)(L, m.x0, m.y0, (m.m * np.clip(d - .15, 0, 1) * .55).astype(np.float32)), '#5a1a5a')
    L.pon(type(m)(L, m.x0, m.y0, (m.m * np.clip(-d - .35, 0, 1) * .7).astype(np.float32)), '#fff0c8')
    L.tinta(elipse(x, y, r * .78, r * .75), TINTA, tinta, cerrada=True, vivo=.4)


def _farolito(L, x, y, k, mat):
    """Farolito de papel plegado, encendido por dentro."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    L.brillo(f(elipse(0, 36, 50, 48)), 14 * k, '#ffd76a', .55)
    z = L.forma(f(curva([(-22, 6), (-36, 22), (-40, 40), (-34, 60), (-22, 72), (22, 72), (34, 60), (40, 40), (36, 22), (22, 6)], True, 9, picos=(0, 4, 5, 9))), mat, tinta=TINTA * .8, sombra=(2, 7, 6, .3))
    L.brillo(f(elipse(0, 42, 17, 20)), 10 * k, '#fff6c0', .9)
    for h, w in ((20, 34), (33, 38), (47, 38), (60, 33)):
        L.tinta(f(curva([(-w, h - 2), (0, h + 4), (w, h - 2)])), 2.6, materia(mat).tinta, dentro=z, opaco=.6, punta=None)
    for h in (4, 73):
        L.forma(f(caja(-24, h - 5, 48, 11, 4)), 'madera-oscura', vol='placa', bisel=3, tinta=TINTA * .6, sombra=(1, 4, 3, .3))
    for d in (-8, 0, 8):
        L.cinta(f([(d, 78), (d * 1.2, 98)]), [5 * k, 5 * k], 'oro-vivo', 2, None, redondas=False)


def _olla_de_ponche(L, x, y, k):
    """Olla de barro con ponche humeante, fruta que se asoma y su cucharón."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    for a, b, s, q in ((-46, -236, .60, 1), (18, -250, .74, -1)):
        _vapor(L, *f([(a, b)])[0], s * k, q)
    L.cinta(f(curva([(58, -190), (104, -278), (126, -296), (142, -282)])), [13 * k, 14 * k, 12 * k], 'madera-clara', TINTA * .85, (2, 7, 6, .32))
    for s in (-1, 1):
        L.cinta(f(curva([(s * 118, -168), (s * 168, -160), (s * 160, -104), (s * 122, -96)])), [22 * k, 23 * k, 19 * k], 'terracota', TINTA, (3, 9, 8, .34))
    T = Torno(x, f([(114, -204), (106, -182), (128, -140), (138, -96), (116, -40), (78, 0)]) - [x, 0], k=.22)
    torneado(L, T, 'terracota', TINTA * 1.05, (4, 13, 12, .42))
    for v, g in ((.34, 7), (.66, 7)):
        L.tinta(T.aro(v), g * k, '#fff3dc', opaco=.9, punta=None)
    for i, g in enumerate(range(-66, 67, 33)):
        c = T.punto(.50, g)
        florecita(L, *c, 19 * k, ('oro-vivo', 'papel-crema')[i % 2], TINTA * .5, i * 20, 'corazon')
    L.forma(elipse(x, y - 204 * k, 114 * k, 25 * k), 'terracota', vol=(0, -.3, 1), tinta=TINTA, sombra=None)
    z = L.forma(elipse(x, y - 202 * k, 98 * k, 19 * k), 'granate', vol=(0, -.2, 1), tinta=TINTA * .6, sombra=None)
    for a, b, r, m in ((-58, -203, 17, 'oro-vivo'), (-22, -197, 18, 'corazon'), (16, -205, 16, 'oro-vivo'), (-36, -210, 13, 'gomita-verde')):
        L.forma(f(elipse(a, b, r, r * .72)), m, tinta=TINTA * .65, sombra=(1, 3, 3, .3), dentro=z)
    L.cinta(f([(46, -200), (62, -196)]), [12 * k, 12 * k], 'nogal', TINTA * .6, None, dentro=z)


def _poste_nevado(L, x):
    poste_de_madera(L, x)
    nevado(L, np.array([(x - 22, 24), (x, 16), (x + 22, 24)], float), 16, 10, 2, 3, TINTA * .8)


def _nieve_en_la_viga(L):
    for a, b, s in ((356, 392, 1), (416, 1184, 4), (1208, 1244, 2)):
        x = np.linspace(a, b, max(3, int((b - a) / 40)))
        nevado(L, np.stack([x, 0 * x + VIGA - 13], 1), 15, 14, max(1, int((b - a) / 80)), s, TINTA * .8)


def _viga_nevada(L):
    viga_de_madera(L)
    _nieve_en_la_viga(L)


def posadas(px=2400):
    """Posadas: la piñata, los farolitos y el ponche calientito en la nieve."""
    L = letrero(px, 610, 'nieve-blanda', 'hielo', _poste_nevado, _viga_nevada, 'tela-morada', cadena='oro-vivo', adorno=franjas('oro-vivo', 15, 14))
    colores = ('corazon', 'gomita-amarilla', 'gomita-verde', 'gomita-rosa', 'gomita-azul')
    for a, b, d in (((404, VIGA + 16), (706, VIGA + 16), 0), ((894, VIGA + 16), (1196, VIGA + 16), 2)):
        linea, lugares = tendido(a, b, 8, 4)
        hilo(L, linea)
        for i, (p, g) in enumerate(lugares):
            _farolito(L, p[0], p[1] + 2, .64, colores[(i + d) % 5])
    for s in (-1, 1):
        _cascabel(L, 800 + s * 58, 138, 32, TINTA * .85)
    monyo(L, (800, 92), .86, 'tela-roja', tinta=TINTA)
    # la piñata cuelga de su propio brazo
    L.cinta(curva([(62, SUELO + 6), (58, 330), (60, 150), (84, 62), (150, 40), (210, 62)], n=20), [24, 24, 22, 20, 18, 14], 'madera-clara', TINTA, (4, 9, 8, .34))
    L.cinta(np.array([(212, 62), (212, 112)], float), [8, 8], 'cordel', 3, (1, 4, 3, .3))
    _pinata(L, 212, 268, 95)
    _olla_de_ponche(L, 1398, SUELO + 28, 1.0)
    for x, y, k, m in ((1244, SUELO + 36, .56, 'corazon'), (1516, SUELO + 38, .46, 'mar-verde')):
        _vapor(L, x - 4, y - 176 * k, .44 * k * 1.4)
        _jarro(L, x, y, k, m)
    for x, h, s in ((330, 72, 3), (374, 96, 4), (468, 62, 6), (1128, 66, 7)):
        vela(L, x, SUELO + 26 + (x % 3) * 6, h, 13, ('cera', 'papel-rosa', 'oro-vivo')[s % 3], 1.0, s)
    lucecitas(L, ((394, 262, 14), (1240, 238, 14), (1540, 190, 14)))
    return L


# ---------- Navidad ----------


def _esfera(L, x, y, r, mat, tinta=TINTA * .75):
    L.forma(caja(x - r * .26, y - r * 1.26, r * .52, r * .36, 3), 'oro-vivo', vol='placa', bisel=3, tinta=tinta * .8, sombra=None)
    z = L.forma(elipse(x, y, r), mat, tinta=tinta, sombra=(2, 6, 5, .32), filo=(4, .2, .2))
    L.pon(L.mancha(elipse(x - r * .36, y - r * .40, r * .24, r * .14, -36)), '#ffffff', .9, dentro=z)
    L.tinta(elipse(x, y, r * .74, de=20, a=80), r * .12, '#ffffff', dentro=z, opaco=.45)


def _guirnalda_de_pino(L, linea, semilla):
    """Rama de pino tupida, que sigue la línea."""
    r = np.random.default_rng(semilla)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(linea, axis=0), axis=1))]
    for capa, (mat, largo) in enumerate((('verde', 34), ('fieltro-verde', 28), ('olivo', 24))):
        for d in np.arange(6, s[-1] - 4, 9):
            p = np.array([np.interp(d, s, linea[:, i]) for i in (0, 1)])
            for lado in (-1, 1):
                g = np.radians(90 * lado + r.uniform(-46, 46))
                u = np.array([np.cos(g), np.sin(g)])
                L.cinta(np.array([p, p + u * largo * r.uniform(.75, 1.1)]), [6.4, 4.6, 1.6], mat, 1.9, None)


def navidad(px=2400):
    """Navidad: pino adornado, regalos, bastones y la esfera de nieve."""
    L = letrero(px, 611, 'nieve-blanda', 'hielo', _poste_de_caramelo('corazon'), _viga_de_caramelo('corazon'), 'cinta-verde', cadena='oro-vivo', adorno=lunares('#eaffe8', 7, 46))
    _nieve_en_la_viga(L)
    for a, b, d in (((404, VIGA + 14), (716, VIGA + 14), 0), ((884, VIGA + 14), (1196, VIGA + 14), 2)):
        linea, lugares = tendido(a, b, 20, 5)
        _guirnalda_de_pino(L, linea, 4 + d)
        for i, (p, g) in enumerate(lugares):
            _esfera(L, p[0], p[1] + 14, 16, ('corazon', 'oro-vivo', 'gomita-azul', 'corazon', 'tela-morada')[(i + d) % 5])
        for u in (.1, .3, .5, .7, .9):
            q = linea[int(u * 79)]
            L.halo(L.mancha(elipse(q[0], q[1] - 7, 5)), 9, '#ffe27a', .8)
            L.pon(L.mancha(elipse(q[0], q[1] - 7, 5)), '#fff6c8')
    for s in (-1, 1):
        _cascabel(L, 800 + s * 64, 142, 34, TINTA * .85)
    monyo(L, (800, 92), 1.0, 'tela-roja', tinta=TINTA)
    # pino con sus esferas
    pino(L, 196, SUELO + 4, 420, 3, 5)
    for x, y, m in ((196, 178, 'gomita-azul'), (160, 246, 'corazon'), (236, 256, 'oro-vivo'), (194, 316, 'tela-morada'), (120, 336, 'oro-vivo'), (268, 342, 'corazon'), (160, 404, 'gomita-azul'), (234, 410, 'oro-vivo'), (92, 418, 'corazon'), (302, 418, 'tela-morada')):
        _esfera(L, x, y, 14, m)
    estrella(L, 196, 84, 38, 'oro-vivo', TINTA * .9)
    _regalo(L, 330, SUELO + 24, 116, 92, 'corazon', 'oro-vivo', '#ff8a9c')
    _regalo(L, 82, SUELO + 26, 104, 78, 'tela-celeste', 'corazon', '#c8ecff')
    en_chico(L, esfera_nevada, 1420, SUELO + 34, 360)
    baston(L, curva([(1262, SUELO + 26), (1262, 402), (1262, 332), (1284, 296), (1318, 304), (1326, 340)], n=18), 24, 'azucar', 'corazon', 1.5, TINTA * .85, (3, 8, 7, .34))
    monyo(L, (1262, 428), .46, 'cinta-verde', tinta=TINTA * .8)
    for x, y, m in ((520, SUELO + 38, 'corazon'), (1088, SUELO + 40, 'oro-vivo'), (640, SUELO + 50, 'gomita-azul')):
        _esfera(L, x, y - 10, 17, m)
    lucecitas(L, ((388, 236, 14), (1238, 212, 14), (1560, 190, 15)))
    return L
