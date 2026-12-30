"""Accesorios de Aldea Aurora: orejeras, resortera, patines, cascabeles, gorro, chal, varita, casco y abrigo."""
import numpy as np

from adornos import monyo
from invierno import NIEVE, copo, numero, peluche, pelusa, une
from lamina import Lamina, caja, curva, densa, elipse, gira, normales
from naturaleza import de_tabla
from objetos_del_centro import _carita
from orfebre import estrella, perla, trenza


def _mota(L, x, y, r, mat='felpa-blanca', tinta=5.0, sombra=(3, 12, 10, .36), semilla=1, onda=.09, pelos=70, colores=('#ffffff', '#a8bce0')):
    """Bola de peluche con la orilla en mechones."""
    q = peluche(elipse(x, y, r * .95, r * .95), r * onda, max(r * .26, 9), semilla)
    z = L.forma(q, mat, tinta=tinta, sombra=sombra, filo=(r * .06, .14, .14))
    pelusa(L, z, q, pelos, r * .20, colores, semilla, max(r * .022, 1.8))
    return z


def orejeras(px=1024):
    """Orejeras de peluche con un copo bordado y su pompón."""
    L = Lamina(1240, 1140, px, semilla=221, origen=(-20, -20))
    cx, cy = 600, 560
    arco_ = np.stack([cx + 420 * np.cos(np.radians(np.linspace(-178, -2, 100))), cy + 440 * np.sin(np.radians(np.linspace(-178, -2, 100)))], 1)
    L.cinta(arco_, [58, 74, 84, 88, 84, 74, 58], 'tela-morada', 6.6, (4, 14, 12, .38), filo=(9, .2, .16))
    e = densa(arco_, cada=26)
    n = normales(e)
    for i in range(3, len(e) - 3, 2):                                                                       # tejido de la diadema
        for s in (-1, 1):
            L.tinta(curva([e[i] - n[i] * 26 * s, e[i] + (e[i + 1] - e[i]) * .5, e[i] + n[i] * 26 * s]) if s > 0 else np.array([e[i + 1] - n[i] * 27, e[i + 1] + n[i] * 27]), 4, '#5a3a9a', vivo=0, opaco=.55, punta=(.2, .2))
    for s in (-1, 1):
        x, y = cx + s * 424, cy + 130
        L.cinta(np.array([(cx + s * 420, cy - 40), (cx + s * 422, cy + 40)], float), [66, 76], 'plata', 5.6, (2, 9, 8, .35), filo=(6, .22, .18))
        L.cinta(curva([(x + s * 20, y + 150), (x + s * 34, y + 210), (x + s * 20, y + 262)]), [12, 12], 'tela-morada', 4, (1, 6, 5, .3))
        _mota(L, x + s * 18, y + 300, 58, 'algodon-crema', 5, semilla=4, pelos=40, colores=('#ffffff', '#d8b88c'))
        _mota(L, x, y, 184, 'felpa-blanca', 6.6, semilla=2)
        L.brillo(elipse(x, y, 116, 116), 14, '#dbe8fb', .8)
        L.tinta(elipse(x, y, 126, 126), 5, '#8fb0dc', cerrada=True, vivo=0, opaco=.7)
        copo(L, x, y, 104, 'plata', 4.6, giro=s * 8, w=.13)
        copo(L, x, y, 92, 'tela-celeste', 0, giro=s * 8, w=.085, sombra=None)
    for x, y, r in ((cx - 130, 300, 24), (cx + 90, 420, 30), (cx - 20, 640, 22), (cx + 160, 700, 17)):
        copo(L, x, y, r, 'hielo', 2.6, giro=x % 40, sombra=None, adorno=0)
    return L.encuadra()


def lanzabolas(px=1024):
    """Resortera de madera con copo tallado y una bola de nieve sonriente lista para salir."""
    L = Lamina(1120, 1340, px, semilla=222, origen=(-20, -20))
    cx = 540
    puntas = {-1: np.array([cx - 300, 210.0]), 1: np.array([cx + 300, 210.0])}
    bolsa = np.array([cx, 420.0])
    # horqueta de una pieza
    q = une(curva([(cx - 62, 1250), (cx - 70, 1000), (cx - 74, 860), (cx, 780), (cx + 74, 860), (cx + 70, 1000), (cx + 62, 1250), (cx, 1282)], True, 10),
            *[np.concatenate([a, b[::-1]]) for a, b in [_lados(curva([(cx, 860), (cx + s * 150, 700), (cx + s * 262, 460), (cx + s * 300, 200)]), [150, 118, 100, 92]) for s in (-1, 1)]], *[elipse(*puntas[s], 50, 46) for s in (-1, 1)], fino=2)
    # la mitad de la liga que pasa por detrás
    for s in (-1, 1):
        L.cinta(curva([puntas[s] + [0, 34], (puntas[s] + bolsa) / 2 + [s * 10, 40], bolsa + [s * 100, 24]]), [26, 22, 26], 'corazon', 5, None)
    z = L.forma(q, 'cuero', tinta=7, sombra=(5, 18, 15, .4), filo=(11, .18, .16))
    for d in (-34, -8, 22, 42):                                                                              # veta que sube y se abre
        L.tinta(curva([(cx + d, 1230), (cx + d * .9, 1000), (cx + d * 1.1, 880)]), 4.4, de_tabla('cuero', .10), dentro=z, vivo=0, opaco=.6, punta=(.2, .4))
    for s in (-1, 1):
        for d in (-22, 6, 28):
            L.tinta(curva([(cx + s * (70 + d), 800 - d), (cx + s * (176 + d * .8), 660 - d * .4), (cx + s * (270 + d * .7), 440), (cx + s * (298 + d * .7), 290)]), 4.2, de_tabla('cuero', .10), dentro=z, vivo=0, opaco=.55, punta=(.3, .3))
    for y in np.arange(1040, 1226, 27):                                                                        # mango forrado
        L.cinta(curva([(cx - 72, y + 8), (cx, y + 18), (cx + 72, y - 4)]), [26, 28, 26], 'tela-celeste', 4, (0, 5, 4, .32), filo=(4, .18, .14))
    copo(L, cx, 886, 78, 'hielo', 4.4, w=.16)
    # amarres y la mitad de adelante
    for s in (-1, 1):
        p = puntas[s]
        L.cinta(curva([p + [0, 26], (p + bolsa) / 2 + [s * 6, 66], bolsa + [s * 118, 62]]), [30, 24, 30], 'pluma-rosa', 5.4, (2, 10, 9, .35), filo=(5, .22, .15))
        for d in (0, 24):
            L.cinta(curva([p + [-56, 14 + d], p + [0, 26 + d], p + [56, 14 + d]]), [24, 26, 24], 'pluma-rosa', 4.6, (0, 5, 4, .35))
    # bolsita y bola de nieve
    x, y = bolsa
    zb = _mota(L, x, y - 40, 150, NIEVE, 6, semilla=5, onda=.035, pelos=0)
    for a, b, rr in ((-70, -110, 18), (60, -120, 13), (96, -40, 11), (-104, -50, 10)):
        L.pon(L.mancha(elipse(x + a, y + b, rr, rr * .8)), '#ffffff', .95, zb)
    _carita(L, x, y - 56, 2.7)
    zc = L.forma(curva([(x - 176, y - 8), (x - 90, y + 40), (x, y + 54), (x + 90, y + 40), (x + 176, y - 8), (x + 156, y + 92), (x + 70, y + 142), (x - 70, y + 142), (x - 156, y + 92)], True, 11, picos=(0, 4)), 'corazon', tinta=6, sombra=(2, 12, 10, .38), filo=(8, .2, .15))
    e = densa(curva([(x - 150, y + 26), (x - 70, y + 66), (x, y + 74), (x + 70, y + 66), (x + 150, y + 26)]), cada=22)
    for a, b in zip(e[:-1:2], e[1::2]):
        L.tinta(np.array([a, b]), 5, '#ffe0e8', dentro=zc, vivo=0, punta=(.1, .1))
    for a, b, r in ((cx - 400, 460, 28), (cx + 410, 540, 32), (cx - 340, 700, 20), (cx + 330, 820, 22)):
        copo(L, a, b, r, 'hielo', 2.8, giro=a % 50, sombra=None, adorno=0)
    return L.encuadra()


def _lados(eje, anchos):
    """Los dos costados de una tira que sigue ``eje``."""
    e = densa(eje, cada=4)
    w = np.interp(np.linspace(0, 1, len(e)), np.linspace(0, 1, len(anchos)), anchos)[:, None] / 2
    n = normales(e)
    return e + n * w, e - n * w


def _patin(L, f, k, lejos=False):
    """Botín de lado con la punta a la izquierda, su cuchilla de cristal, agujetas y pompón."""
    m = dict(sombra=None if lejos else (4, 14, 12, .36), filo=(8 * k, .14, .13), sube=-.10 if lejos else 0)
    # cuchilla: canto facetado con la punta curva
    hoja_ = curva([(-318, 470), (-352, 420), (-346, 372), (-322, 372), (-306, 420), (-260, 440), (240, 440), (262, 452), (250, 486), (-250, 492)], True, 9, picos=(3, 6, 8))
    for x0, x1 in ((-190, -130), (90, 160)):                                                                   # postes
        L.forma(f(np.array([(x0 - 20, 330), (x1 + 20, 330), (x1 - 4, 452), (x0 + 4, 452)], float)), 'hielo', tinta=5 * k, **m)
    z = L.forma(f(hoja_), 'hielo', tinta=5.4 * k, **m)
    for x in np.arange(-280, 240, 62):
        L.pon(L.mancha(f(np.array([(x, 436), (x + 34, 436), (x + 12, 492), (x - 14, 492)], float))), '#ffffff', .55, z)
    # suela y tacón
    L.forma(f(curva([(-300, 306), (-120, 316), (60, 308), (200, 300), (206, 352), (90, 356), (70, 340), (-120, 346), (-290, 344)], True, 9, picos=(3, 4, 5, 6))), 'cuero', tinta=5.6 * k, **m)
    bota = curva([(-70, -250), (80, -258), (196, -240), (190, -80), (206, 80), (214, 220), (206, 306), (40, 318), (-140, 322), (-290, 316), (-322, 250), (-290, 170), (-190, 120), (-110, 60), (-84, -80)], True, 11, picos=(6, 9))
    z = L.forma(f(bota), 'felpa-blanca', tinta=6.6 * k, **m)
    L.tinta(f(curva([(-300, 224), (-220, 196), (-150, 230), (-128, 316)])), 5 * k, '#8a94c0', dentro=z, vivo=0, opaco=.7, punta=(.05, .05))
    L.tinta(f(curva([(206, 100), (120, 130), (80, 210), (76, 314)])), 5 * k, '#8a94c0', dentro=z, vivo=0, opaco=.7, punta=(.05, .05))
    L.brillo(f(elipse(110, 20, 40, 120)), 22 * k, '#ffffff', .6)
    # lengüeta y agujetas
    borde = curva([(-74, -210), (-88, -80), (-116, 56), (-196, 120)], n=20)
    dentro_ = curva([(-6, -214), (-22, -70), (-50, 66), (-130, 156)], n=20)
    L.forma(f(np.concatenate([borde + [-10, 0], dentro_[::-1]])), 'pluma-rosa', tinta=4.6 * k, sombra=None, dentro=z, filo=(5 * k, .16, .14))
    for i, u in enumerate(np.linspace(.04, .96, 7)):
        a, b = borde[int(u * (len(borde) - 1))], dentro_[int(u * (len(dentro_) - 1))]
        c = dentro_[int(min(u + .13, 1) * (len(dentro_) - 1))]
        L.cinta(f(np.array([a + [-6, 0], c])), [13 * k, 13 * k], 'corazon', 3.4 * k, (0, 4 * k, 3, .3))
        L.cinta(f(np.array([b, a + [-6, 16]])), [13 * k, 13 * k], 'corazon', 3.4 * k, (0, 4 * k, 3, .3))
        perla(L, *f([b])[0], 9 * k, 'plata', 2.8 * k, None)
    estrella(L, *f([(148, 190)])[0], 44 * k, 'oro-vivo', 4.6 * k)
    q = peluche(f(curva([(-108, -300), (60, -318), (226, -290), (236, -226), (70, -206), (-100, -214)], True, 11)), 12 * k, 26 * k, 3)       # borde de peluche
    zq = L.forma(q, NIEVE, tinta=6 * k, **m)
    pelusa(L, zq, q, 46, 22 * k, ('#ffffff', '#a0b8e0'), 3, 2.6 * k)
    for (x, y), c in (((-128, -150), curva([(-60, -218), (-110, -196), (-128, -150)])), ((-170, -80), curva([(-60, -214), (-150, -170), (-170, -80)]))):
        L.cinta(f(c), [9 * k, 9 * k], 'corazon', 3 * k, None)
        _mota(L, *f([(x, y + 26)])[0], 38 * k, 'pluma-rosa', 4.4 * k, None if lejos else (2, 7, 6, .3), semilla=6, pelos=22, colores=('#ffe8f4', '#d86aa4'))


def patines(px=1024):
    """Par de patines blancos con cuchilla de cristal, agujetas rosas y estrella en el talón."""
    L = Lamina(1340, 1280, px, semilla=223, origen=(-20, -20))
    _patin(L, lambda p: gira(np.asarray(p, float) * 1.0, 7) + [860, 460], 1.0, True)
    _patin(L, lambda p: gira(np.asarray(p, float) * 1.12, -5) + [560, 590], 1.10)
    for x, y, s in ((230, 1080, 24), (720, 1120, 20), (1100, 990, 22)):
        L.destello(x, y, s, '#ffffff')
    for x, y, r in ((190, 260, 34), (300, 160, 22), (1190, 210, 30)):
        copo(L, x, y, r, 'hielo', 2.8, giro=x % 50, sombra=None, adorno=0)
    return L.encuadra()


def _cascabel(L, x, y, r, tinta=5.4):
    """Cascabel de latón: esfera con cincho, ranura y hoyitos."""
    L.forma(caja(x - r * .20, y - r * 1.26, r * .40, r * .42, r * .10), 'oro-vivo', menos=[elipse(x, y - r * 1.10, r * .09, r * .09)], tinta=tinta * .8, sombra=None)
    z = L.forma(elipse(x, y, r, r), 'oro-vivo', tinta=tinta, sombra=(4, 14, 12, .4), filo=(r * .07, .22, .16))
    L.brillo(gira(elipse(x - r * .36, y - r * .46, r * .24, r * .13), -34, (x - r * .36, y - r * .46)), r * .06, '#ffffff', .95)
    q = elipse(x, y - r * .02, r * 1.0, r * .20, de=0, a=180)
    L.cinta(q, [r * .16, r * .20, r * .16], 'oro-vivo', tinta * .75, (0, r * .06, r * .05, .4), dentro=z)
    L.tinta(curva([(x - r * .52, y + r * .50), (x, y + r * .62), (x + r * .52, y + r * .50)]), r * .13, '#3c1c04', dentro=z, vivo=0, punta=None)
    for s in (-1, 0, 1):
        L.pon(L.mancha(elipse(x + s * r * .52, y + r * (.50 if s else .62), r * .13, r * .13)), '#3c1c04', 1, z)
        L.tinta(elipse(x + s * r * .52, y + r * (.50 if s else .62), r * .13, r * .13, de=20, a=160), r * .03, '#fff0a0', dentro=z, vivo=0, opaco=.8)


def _monyo_escoces(L, x, y, k, tinta=5.4):
    """Moño de tela escocesa: dos lazos, dos colas y su nudo, con los cuadros que siguen el doblez."""
    f = lambda p, s=1: np.asarray(p, float) * [s * k, k] + [x, y]
    def cuadros(z, s, g):
        r = lambda a: f(gira(np.asarray(a, float), g), s)
        for d in np.arange(-240, 260, 46):
            for q, c, w in (([(d, -260), (d, 260)], '#fff1d6', 9), ([(-260, d), (260, d)], '#fff1d6', 9), ([(d + 20, -260), (d + 20, 260)], '#c2362e', 5), ([(-260, d + 20), (260, d + 20)], '#c2362e', 5)):
                L.tinta(r(q), w * k, c, dentro=z, vivo=0, opaco=.80, punta=None)
    m = dict(sombra=(3, 12, 10, .36), filo=(7 * k, .2, .15))
    for s in (-1, 1):
        cola = f(curva([(8, 20), (66, 90), (126, 214), (74, 190), (44, 236), (20, 120)], True, 8, picos=(2, 3, 4)), s)
        z = L.forma(cola, 'fieltro-verde', tinta=tinta, **m)
        cuadros(z, s, -28)
        L.tinta(cola, tinta, de_tabla('fieltro-verde', 0), cerrada=True, vivo=.4)
    for s in (-1, 1):
        lazo = f(curva([(0, 0), (74, -92), (176, -104), (212, -30), (190, 56), (96, 60)], True, 12, picos=(0, )), s)
        z = L.forma(lazo, 'fieltro-verde', tinta=tinta, **m)
        cuadros(z, s, 12)
        L.tinta(lazo, tinta, de_tabla('fieltro-verde', 0), cerrada=True, vivo=.4)
        L.forma(f(curva([(46, -14), (116, -58), (164, -40), (160, 14), (104, 22)], True, 10, picos=(0, )), s), 'fieltro-verde', tinta=tinta * .8, sombra=None, sube=-.22)
        for q in ([(24, -8), (70, -40), (112, -56)], [(24, 8), (66, 26), (106, 36)]):
            L.tinta(f(curva(q), s), tinta * .8, de_tabla('fieltro-verde', .02), vivo=0, opaco=.7, punta=(.05, .5))
    nudo = f(caja(-40, -40, 80, 84, 26))
    z = L.forma(nudo, 'fieltro-verde', tinta=tinta, **m)
    cuadros(z, 1, 6)
    L.tinta(nudo, tinta, de_tabla('fieltro-verde', 0), cerrada=True, vivo=.4)


def collar(px=1024):
    """Collar de cuero rojo con tres cascabeles y un moño escocés."""
    L = Lamina(1340, 1300, px, semilla=224, origen=(-20, -20))
    cx, cy, a, b = 640, 380, 500, 230
    # por dentro se ve la mitad de atrás
    L.cinta(elipse(cx, cy, a, b, 0, 100, de=172, a=368), [86, 78, 86], 'fieltro-rojo', 6, (0, 8, 7, .25), filo=(8, .16, .14), sube=-.10)
    L.tinta(elipse(cx, cy + 22, a - 6, b - 4, 0, 90, de=186, a=354), 4.4, '#ffd9b0', vivo=0, opaco=.6, punta=(.1, .1))
    x, y = cx + a * np.cos(np.radians(-38)), cy + b * np.sin(np.radians(-38))                                       # hebilla
    q = lambda p: gira(np.asarray(p, float), 34) + [x, y]
    L.forma(q(caja(-50, -62, 100, 124, 22)), 'oro-vivo', menos=[q(caja(-28, -40, 56, 80, 10))], tinta=5.4, sombra=(2, 8, 7, .35), filo=(5, .24, .18))
    L.cinta(q([(-34, 0), (44, 0)]), [13, 11], 'oro-vivo', 4, (0, 5, 4, .35))
    frente = elipse(cx, cy, a, b, 0, 120, de=-4, a=184)
    z = L.cinta(frente, [84, 108, 118, 108, 84], 'fieltro-rojo', 7, (4, 18, 15, .4), filo=(10, .2, .16), tapas=(False, False))
    e, n = densa(frente, cada=22), normales(densa(frente, cada=22))
    for s in (-1, 1):                                                                                               # pespunte
        w = np.interp(np.linspace(0, 1, len(e)), [0, .25, .5, .75, 1], [84, 108, 118, 108, 84])[:, None] * .34 * s
        c = e + n * w
        for i in range(0, len(c) - 1, 2):
            L.tinta(c[i:i + 2], 5.4, '#ffe6c4', dentro=z, vivo=0, opaco=.95, punta=(.1, .1))
    for g in (24, 48, 132, 156):
        estrella(L, cx + a * np.cos(np.radians(g)), cy + b * np.sin(np.radians(g)), 26, 'oro-vivo', 4)
    for g, r, baja in ((60, 104, 0), (120, 104, 0), (90, 126, 74)):
        x, y = cx + a * np.cos(np.radians(g)), cy + b * np.sin(np.radians(g))
        for h in np.arange(0, baja + 1, 37):
            L.forma(elipse(x, y + 62 + h, 30, 36), 'oro-vivo', menos=[elipse(x, y + 62 + h, 16, 21)], tinta=4.6, sombra=(1, 6, 5, .35))
        _cascabel(L, x, y + 84 + baja + r * 1.18, r)
    _monyo_escoces(L, cx, cy + b - 6, .98)
    for s in (-1, 1):                                                                                              # ondas de sonido
        for i, w in enumerate((46, 74)):
            c = np.array([cx + s * 400, 850.0])
            L.cinta(elipse(*c, w, w, 0, 30, de=-46 if s > 0 else 134, a=46 if s > 0 else 226), [6, 14, 6], 'oro-vivo', 3.4, None)
    return L.encuadra()


def gorro(px=1024):
    """Gorro largo y caído de aprendiz, con borde de piel, cascabel en la punta y su lápiz."""
    L = Lamina(1360, 1240, px, semilla=225, origen=(-20, -20))
    # cuerpo que sube, se dobla y cae a la derecha
    der = curva([(870, 850), (850, 640), (820, 480), (900, 420), (1010, 520), (1070, 690)], n=22)
    izq = curva([(250, 850), (270, 600), (370, 350), (560, 190), (800, 180), (1010, 300), (1120, 480), (1140, 690)], n=18)
    cuerpo = np.concatenate([izq, der[::-1]])
    z = L.forma(cuerpo, 'fieltro-verde', tinta=7.4, sombra=(6, 20, 17, .4), filo=(13, .16, .15))
    i = lambda q, u: q[int(np.clip(u, 0, 1) * (len(q) - 1))]
    for u0, u1 in ((.16, .30), (.46, .58), (.72, .83)):                                                              # franjas rojas que siguen el doblez
        a, b = [i(izq, u) for u in np.linspace(u0, u1, 12)], [i(der, u) for u in np.linspace(u1, u0, 12)]
        c = lambda p, q, s: curva([p, (np.asarray(p) + q) / 2 + [s, 26 * (1 - u0)], q], n=14)
        franja = np.concatenate([a, c(a[-1], b[0], 0), b, c(b[-1], a[0], 0)])
        L.forma(franja, 'fieltro-rojo', tinta=5, sombra=None, dentro=z, filo=(8, .14, .14))
        for p, q in ((a[0], b[-1]), (a[-1], b[0])):
            e = densa(c(p, q, 0), cada=20)
            for m, n in zip(e[:-1:2], e[1::2]):
                L.tinta(np.array([m, n]), 5, '#ffe6c4', dentro=z, vivo=0, opaco=.9, punta=(.1, .1))
    for q in ([(840, 470), (760, 430), (700, 330)], [(830, 500), (740, 510), (650, 460)], [(900, 420), (900, 340), (870, 260)]):    # pliegues del doblez
        L.tinta(curva(q), 8, '#0e3220', dentro=z, vivo=0, opaco=.5, punta=(.02, .7))
    L.tinta(cuerpo, 7.4, de_tabla('fieltro-verde', 0), cerrada=True, vivo=.4)
    q = peluche(curva([(1050, 690), (1108, 672), (1166, 692), (1160, 740), (1106, 752), (1054, 736)], True, 10), 8, 20, 4)
    zp = L.forma(q, NIEVE, tinta=5.4, sombra=(2, 9, 8, .32))
    pelusa(L, zp, q, 18, 16, ('#ffffff', '#a0b8e0'), 4)
    _cascabel(L, 1106, 850, 82)
    # lápiz metido entre el gorro y el borde, con la goma hacia arriba
    P = lambda p: gira(np.asarray(p, float), 66) + [420, 770]
    L.forma(P(np.array([(-150, -26), (190, -26), (190, 26), (-150, 26)], float)), 'sol', tinta=5.4, sombra=(3, 12, 10, .36), filo=(5, .22, .16))
    for d in (-9, 9):
        L.tinta(P([(-148, d), (188, d)]), 3.4, '#a8660a', vivo=0, opaco=.6, punta=None)
    L.forma(P(caja(-190, -28, 44, 56, 6)), 'plata', tinta=4.8, sombra=(2, 6, 5, .3), filo=(4, .24, .18))
    for x in (-178, -166):
        L.tinta(P([(x, -26), (x, 26)]), 3.4, '#5a6a88', vivo=0, opaco=.7, punta=None)
    L.forma(P(caja(-246, -27, 60, 54, 20)), 'pluma-rosa', tinta=5, sombra=(2, 6, 5, .3), filo=(5, .2, .14))
    # borde de piel
    banda = np.concatenate([curva([(170, 850), (360, 812), (560, 800), (760, 812), (950, 850)], n=14), curva([(976, 930), (950, 1020), (760, 1060), (560, 1072), (360, 1060), (170, 1020), (144, 930)], n=14)])
    q = peluche(banda, 14, 34, 5)
    zb = L.forma(q, NIEVE, tinta=7, sombra=(4, 16, 13, .4), filo=(13, .16, .15))
    pelusa(L, zb, q, 150, 30, ('#ffffff', '#a0b8e0'), 7, 3.2)
    copo(L, 700, 938, 74, 'tela-celeste', 4.6, giro=10)
    for x, y, s in ((230, 380, 26), (520, 470, 18), (1190, 400, 22)):
        L.destello(x, y, s, '#fff6c0')
    return L.encuadra()


AURORA = ('#7ff0c4', '#74dce4', '#7fb8ff', '#a4a8ff', '#c9a7ff')


def _arcoiris(z, u, colores=AURORA):
    """Color de cada punto de la zona según ``u`` (0 a 1) por la lista de colores."""
    col = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in colores], float) / 255
    k = np.clip(u, 0, 1) * (len(col) - 1)
    i = np.clip(k.astype(int), 0, len(col) - 2)
    return col[i] + (col[i + 1] - col[i]) * (k - i)[..., None]


def chal(px=1024):
    """Chal de aurora boreal: tejido en ondas de verde a lila, con flecos de cuentas de hielo y un copo bordado."""
    L = Lamina(1480, 1300, px, semilla=226, origen=(-20, -20))
    cx = 710
    # la vuelta de atrás del cuello
    L.forma(curva([(cx - 300, 320), (cx - 240, 190), (cx, 140), (cx + 240, 190), (cx + 300, 320), (cx + 160, 300), (cx, 290), (cx - 160, 300)], True, 12), 'menta-fresca', tinta=6, sombra=None, sube=-.06)
    cuerpo = curva([(cx - 262, 270), (cx - 470, 390), (cx - 640, 620), (cx - 600, 660), (cx - 330, 780), (cx, 1090), (cx + 330, 780), (cx + 600, 660), (cx + 640, 620), (cx + 470, 390), (cx + 262, 270), (cx + 190, 400), (cx, 500), (cx - 190, 400)], True, 12, picos=(3, 5, 7))
    # flecos con su cuenta, por debajo de la orilla
    filo_ = [curva([(cx - 612, 650), (cx - 330, 778), (cx, 1086)], n=30), curva([(cx, 1086), (cx + 330, 778), (cx + 612, 650)], n=30)]
    for q in filo_:
        for i, p in enumerate(densa(q, cada=42)):
            l = 74 + 12 * (i % 2)
            L.cinta(curva([p - [0, 10], p + [3, l * .5], p + [0, l]]), [13, 11], ('felpa-blanca', 'tela-celeste')[i % 2], 3.4, (1, 5, 4, .28))
            L.forma(curva(np.array([(0, -20), (13, 0), (12, 14), (0, 22), (-12, 14), (-13, 0)]) + p + [0, l + 16], True, 8, picos=(0, )), 'hielo', tinta=3.6, sombra=(1, 5, 4, .28))
            L.pon(L.mancha(elipse(p[0] - 4, p[1] + l + 14, 3, 5)), '#ffffff')
    z = L.forma(cuerpo, 'felpa-blanca', tinta=0, sombra=(4, 20, 17, .38), filo=(12, .16, .15))
    X, Y = z.xy
    u = (Y - 250 - np.abs(X - cx) * .36) / 800 + .035 * np.sin((X - cx) / 60)
    L.pon(z, _arcoiris(z, u), .92, z, 'multiplica')
    for i, k in enumerate(np.linspace(.06, 1.02, 21)):                                                                  # vueltas de punto, en ondas
        xs = np.linspace(cx - 660, cx + 660, 260)
        ys = 250 + (k - .035 * np.sin((xs - cx) / 60)) * 800 + np.abs(xs - cx) * .36
        L.tinta(np.stack([xs, ys], 1), 4, '#3c5a9a', dentro=z, vivo=0, opaco=.34, punta=None)
        L.tinta(np.stack([xs, ys + 6], 1), 3, '#ffffff', dentro=z, vivo=0, opaco=.42, punta=None)
        for x in np.arange(cx - 640, cx + 650, 26) + 13 * (i % 2):                                                    # puntadas en V
            y = 250 + (k + .02 - .035 * np.sin((x - cx) / 60)) * 800 + abs(x - cx) * .36
            L.tinta(np.array([(x - 8, y - 8), (x, y + 6), (x + 8, y - 8)]), 2.6, '#ffffff', dentro=z, vivo=0, opaco=.38, punta=(.1, .1))
    for k, c in ((.26, '#d8fff0'), (.58, '#e4f0ff')):                                                                    # cintas de aurora
        xs = np.linspace(cx - 660, cx + 660, 200)
        ys = 250 + (k - .06 * np.sin((xs - cx) / 90)) * 800 + np.abs(xs - cx) * .36
        L.tinta(np.stack([xs, ys], 1), 30, c, dentro=z, vivo=0, opaco=.42, punta=None)
    L.tinta(cuerpo, 7, '#3a4a8c', cerrada=True, vivo=.4)
    cuello = curva([(cx - 268, 262), (cx - 196, 396), (cx, 498), (cx + 196, 396), (cx + 268, 262)])
    L.cinta(cuello, [54, 64, 70, 64, 54], 'felpa-blanca', 6, (0, 12, 10, .35), filo=(8, .16, .14))
    e, n = densa(cuello, cada=20), normales(densa(cuello, cada=20))
    for i in range(1, len(e) - 1):
        L.tinta(np.array([e[i] - n[i] * 24, e[i] + n[i] * 24 + (e[i + 1] - e[i]) * .6]), 3.6, '#8a9ac8', vivo=0, opaco=.6, punta=(.2, .2))
    copo(L, cx, 720, 124, 'felpa-blanca', 5, w=.12, adorno=2, centro='#bfe6ff')
    # broche
    L.forma(elipse(cx, 508, 56, 56), 'oro-vivo', tinta=5.4, sombra=(2, 10, 9, .38), filo=(7, .24, .18))
    L.forma(gira(elipse(0, 0, 38, 38, 0, 6), 30) + [cx, 508], 'hielo', tinta=4.4, sombra=None, vol='placa', bisel=14)
    for x, y, s in ((cx - 420, 540, 24), (cx + 400, 480, 26), (cx + 180, 860, 18)):
        L.destello(x, y, s, '#ffffff')
    return L.encuadra()


def varita(px=1024):
    """Varita de cristal en espiral con un copo gigante y su listón."""
    L = Lamina(1160, 1480, px, semilla=227, origen=(-30, -30))
    a, c = np.array([170.0, 1370.0]), np.array([700.0, 430.0])
    v = (c - a) / np.linalg.norm(c - a)
    L.brillo(elipse(*c, 360, 360), 70, '#cdeeff', .75)
    eje = np.array([a, a + (c - a) * .5, a + (c - a) * .82])
    trenza(L, eje, 62, 'hielo', 2, 7, tinta=5, sombra=(5, 14, 12, .36), afina=(.7, 1), vetas=0)
    g = np.degrees(np.arctan2(v[1], v[0]))
    perla(L, *(a - v * 4), 40, 'cristal-rosa', 6, (4, 12, 10, .36))
    L.destello(a[0] - 12, a[1] - 16, 16, '#ffffff')
    m = a + (c - a) * .80
    L.forma(gira(curva([(-36, -30), (30, -52), (70, 0), (30, 52), (-36, 30)], True, 8), g) + m, 'oro-vivo', tinta=5.4, sombra=(2, 9, 8, .36), filo=(6, .24, .18))
    # listón que ondea
    for s, q in ((1, [(8, 10), (120, 60), (190, 180), (300, 200)]), (-1, [(-4, 20), (30, 140), (-30, 240), (30, 360)])):
        e = curva(np.array(q, float) + m)
        L.cinta(e, [22, 40, 44, 40], 'tela-celeste', 5, (3, 11, 9, .32), filo=(6, .2, .15), redondas=False)
        L.tinta(e, 3.4, '#ffffff', vivo=0, opaco=.7, punta=(.1, .2))
    copo(L, *c, 330, 'hielo', 7, giro=g + 90, w=.135, adorno=2, sombra=(5, 18, 15, .34))
    for i in range(6):                                                                                                   # puntas y pétalos de cristal
        w = np.radians(g + 60 * i + 30)
        d = np.array([np.cos(w), np.sin(w)])
        n = np.array([-d[1], d[0]])
        L.forma(np.array([c + d * 56, c + d * 92 + n * 24, c + d * 150, c + d * 92 - n * 24]), 'cristal-rosa', vol='placa', tinta=4.6, sombra=(1, 6, 5, .3))
    L.forma(gira(elipse(0, 0, 74, 74, 0, 6), g) + c, 'oro-vivo', tinta=5.4, sombra=(2, 8, 7, .35), filo=(6, .24, .18))
    L.forma(gira(elipse(0, 0, 50, 50, 0, 6), g) + c, 'hielo', tinta=4.6, sombra=None, vol='placa', bisel=18)
    L.pon(L.mancha(elipse(c[0] - 14, c[1] - 16, 13, 9, -30)), '#ffffff')
    monyo(L, m + [4, 6], 1.0, 'tela-celeste', giro=g + 90, colas=.8, tinta=4.6)
    for x, y, r in ((250, 760, 34), (160, 560, 22), (1010, 820, 30), (900, 1000, 20), (330, 330, 26)):
        copo(L, x, y, r, 'hielo', 2.8, giro=x % 50, sombra=None, adorno=0)
    return L.encuadra()


def casco(px=1024):
    """Casco del Trineo Veloz: franja roja, orejitas de oso, visera con reflejo de aurora y el número 1."""
    L = Lamina(1240, 1180, px, semilla=228, origen=(-20, -20))
    cx, cy = 600, 600
    for s in (-1, 1):                                                                                                     # orejas
        L.forma(elipse(cx + s * 306, cy - 330, 132, 132), 'pelo-crema', tinta=6.4, sombra=(3, 12, 10, .35), filo=(9, .18, .15))
        L.forma(elipse(cx + s * 306, cy - 320, 82, 82), 'pluma-rosa', tinta=4.6, sombra=None, sube=-.05)
    concha_ = curva([(cx - 460, cy + 60), (cx - 440, cy - 160), (cx - 320, cy - 350), (cx - 120, cy - 450), (cx + 120, cy - 450), (cx + 320, cy - 350), (cx + 440, cy - 160), (cx + 460, cy + 60), (cx + 430, cy + 260), (cx + 330, cy + 380), (cx + 130, cy + 430), (cx - 130, cy + 430), (cx - 330, cy + 380), (cx - 430, cy + 260)], True, 12)
    z = L.forma(concha_, 'felpa-blanca', tinta=7.4, sombra=(5, 20, 17, .4), filo=(14, .16, .15))
    franja = np.concatenate([curva([(cx - 96, cy - 460), (cx - 130, cy - 300), (cx - 138, cy - 120)], n=16), curva([(cx + 138, cy - 120), (cx + 130, cy - 300), (cx + 96, cy - 460)], n=16)])
    L.forma(franja, 'fieltro-rojo', tinta=5, sombra=None, dentro=z, filo=(8, .16, .14))
    for s in (-1, 1):
        L.tinta(curva([(cx + s * 120, cy - 460), (cx + s * 154, cy - 300), (cx + s * 164, cy - 120)]), 10, '#ffcf3f', dentro=z, vivo=0, punta=None)
    L.brillo(gira(elipse(cx - 260, cy - 300, 100, 40), -44, (cx - 260, cy - 300)), 14, '#ffffff', .95)
    L.tinta(concha_, 7.4, de_tabla('felpa-blanca', 0), cerrada=True, vivo=.4)
    # hueco de la cara, con forro
    cara = curva([(cx - 390, cy - 60), (cx - 330, cy - 140), (cx, cy - 170), (cx + 330, cy - 140), (cx + 390, cy - 60), (cx + 370, cy + 170), (cx + 260, cy + 280), (cx, cy + 306), (cx - 260, cy + 280), (cx - 370, cy + 170)], True, 12)
    L.forma(cara, 'fieltro-rojo', tinta=6, sombra=None, filo=(8, .2, .14))
    c0 = np.array([cx, cy + 70.0])
    q = peluche(c0 + (cara - c0) * [.92, .90], 7, 26, 3)
    L.forma(q, 'algodon-crema', tinta=4.6, sombra=None, sube=-.10)
    # visera
    vis = curva([(cx - 420, cy - 90), (cx - 330, cy - 160), (cx, cy - 196), (cx + 330, cy - 160), (cx + 420, cy - 90), (cx + 410, cy + 70), (cx + 300, cy + 180), (cx, cy + 214), (cx - 300, cy + 180), (cx - 410, cy + 70)], True, 12)
    zv = L.forma(vis, 'hielo', tinta=6.6, sombra=(2, 18, 15, .42), filo=(9, .24, .16))
    X, Y = zv.xy
    u = (X - cx) / 900 + .5 + (Y - cy) / 900
    L.pon(zv, _arcoiris(zv, u, ('#3c5ac0', '#4a90e0', '#58d8d8', '#7ff0c4', '#9cd0ff', '#b89cff', '#7a68d8')), .84)
    for k, c, w in ((-96, '#c4ffe4', 34), (-20, '#e6d4ff', 26)):                                                              # cortinas de aurora
        xs = np.linspace(cx - 420, cx + 420, 160)
        L.tinta(np.stack([xs, cy + k + 40 * np.sin((xs - cx) / 84) + 26 * np.sin((xs - cx) / 37)], 1), w, c, dentro=zv, vivo=0, opaco=.55, punta=(.1, .1))
    for x, y, r in ((cx - 210, cy - 90, 4), (cx - 40, cy - 130, 5), (cx + 140, cy - 100, 4), (cx + 270, cy - 30, 5), (cx - 300, cy + 30, 4), (cx + 40, cy + 110, 4)):
        L.pon(L.mancha(elipse(x, y, r, r)), '#ffffff', .95, zv)
    L.pon(L.mancha(curva([(cx - 372, cy - 60), (cx - 300, cy - 122), (cx - 180, cy - 150), (cx - 210, cy - 104), (cx - 300, cy - 50), (cx - 340, cy + 40)], True, 10)), '#ffffff', .78, zv)
    L.pon(L.mancha(elipse(cx - 330, cy + 84, 12, 18, 20)), '#ffffff', .75, zv)
    L.tinta(vis, 6.6, '#1c2c6a', cerrada=True, vivo=.4)
    for s in (-1, 1):                                                                                                        # bisagras
        L.forma(elipse(cx + s * 436, cy - 6, 50, 58), 'oro-vivo', tinta=5.4, sombra=(2, 9, 8, .36), filo=(6, .24, .18))
        L.tinta(np.array([(cx + s * 436 - 20, cy - 22), (cx + s * 436 + 20, cy + 10)]), 9, '#8a5410', vivo=0, punta=None)
    # número
    L.forma(elipse(cx, cy - 320, 92, 92), 'oro-vivo', tinta=5.6, sombra=(1, 8, 7, .35), filo=(8, .24, .18))
    L.forma(elipse(cx, cy - 320, 68, 68), 'felpa-blanca', tinta=4, sombra=None)
    numero(L, 1, cx - 3, cy - 320, 76, '#c2362e', .24, orilla='#5a0c16')
    # correa
    for s in (-1, 1):
        L.cinta(curva([(cx + s * 330, cy + 372), (cx + s * 220, cy + 470), (cx + s * 60, cy + 506)]), [44, 44, 40], 'cuero', 5.4, (2, 10, 9, .35), filo=(5, .2, .16))
    L.forma(caja(cx - 52, cy + 470, 104, 74, 18), 'oro-vivo', tinta=5.4, sombra=(2, 9, 8, .36), filo=(6, .24, .18))
    copo(L, cx, cy + 507, 25, 'felpa-blanca', 2.6, sombra=None, adorno=0, w=.2)
    return L.encuadra()


def abrigo(px=1024):
    """Capa corta de lana rizada con capucha de reno: orejitas, cuernos de fieltro y botones de nuez."""
    L = Lamina(1340, 1520, px, semilla=229, origen=(-20, -20))
    cx = 640
    lana, m = 'felpa-hueso', dict(sombra=(4, 16, 14, .38), filo=(11, .16, .15))
    def rizos(z, x0, y0, x1, y1, n, r=17, semilla=1):
        g = np.random.default_rng(semilla)
        for i in range(n):
            x, y, a, b = g.uniform(x0, x1), g.uniform(y0, y1), g.uniform(0, 360), r * g.uniform(.7, 1.15)
            t = np.radians(np.linspace(a, a + 400, 22))
            k = np.linspace(1, .25, 22)
            L.tinta(np.stack([x + b * k * np.cos(t), y + b * k * np.sin(t)], 1), 3.6, ('#a08258', '#fffdf4')[i % 3 == 0], dentro=z, vivo=0, opaco=.55, punta=(.1, .3))
    # cuernos de fieltro
    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [cx, 0]
        for q, w in (([(216, 236), (270, 150), (380, 110), (420, 30)], [58, 54, 44, 30]), ([(300, 136), (290, 70), (320, 20)], [40, 36, 26]), ([(384, 104), (450, 112), (500, 74)], [38, 34, 24])):
            L.cinta(f(curva(q)), w, 'cuero', 6, (3, 11, 9, .34), filo=(6, .18, .15))
        L.cinta(f(curva([(222, 226), (270, 150), (374, 112)])), [34, 40, 30], 'cuero', 0, None)
    for s in (-1, 1):                                                                                                         # orejitas
        f = lambda p: gira(np.asarray(p, float) * [s, 1], s * 14) + [cx + s * 290, 330]
        L.forma(f(curva([(-40, 40), (30, -46), (130, -66), (200, -10), (130, 60), (30, 74)], True, 11, picos=(3, ))), lana, tinta=6, **m)
        L.forma(f(curva([(10, 26), (60, -14), (126, -30), (166, -6), (116, 34), (50, 44)], True, 10, picos=(3, ))), 'pluma-rosa', tinta=4, sombra=None, sube=-.05)
    # espalda de la capa, por dentro
    L.forma(curva([(cx - 330, 700), (cx - 430, 1300), (cx, 1360), (cx + 430, 1300), (cx + 330, 700)], True, 10), 'fieltro-rojo', tinta=6, sombra=None, sube=-.14)
    # dos hojas de adelante
    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [cx, 0]
        hoja_ = curva([(16, 640), (180, 590), (330, 640), (430, 800), (500, 1050), (560, 1290), (400, 1360), (210, 1392), (52, 1400), (30, 1000)], True, 12, picos=(0, 5, 8))
        z = L.forma(f(hoja_), lana, tinta=7, **m)
        a, b = f([(20, 600)])[0], f([(560, 1400)])[0]
        rizos(z, min(a[0], b[0]), 620, max(a[0], b[0]), 1390, 150, semilla=5 + s)
        for q in ([(300, 760), (360, 1000), (390, 1330)], [(170, 760), (190, 1000), (200, 1360)]):
            L.tinta(f(curva(q)), 9, '#8a6a42', dentro=z, vivo=0, opaco=.42, punta=(.4, .1))
        L.tinta(f(hoja_), 7, de_tabla(lana, 0), cerrada=True, vivo=.4)
        # bolsa
        zb = L.forma(f(curva([(190, 1090), (380, 1070), (392, 1170), (380, 1240), (210, 1256), (194, 1180)], True, 9, picos=(0, 1))), 'fieltro-rojo', tinta=5.4, sombra=(1, 8, 7, .32), filo=(7, .18, .14))
        L.tinta(f(curva([(200, 1122), (290, 1118), (386, 1104)])), 4.4, '#ffd9b0', dentro=zb, vivo=0, opaco=.9, punta=(.05, .05))
        copo(L, *f([(290, 1180)])[0], 36, 'felpa-blanca', 3, sombra=None, adorno=0, w=.18)
        q = peluche(f(curva([(44, 1384), (220, 1376), (404, 1340), (566, 1272), (590, 1330), (420, 1420), (220, 1452), (44, 1460)], True, 10)), 10, 28, 4)     # dobladillo de borrega
        zz = L.forma(q, NIEVE, tinta=6, sombra=(3, 12, 10, .34), filo=(8, .16, .14))
        pelusa(L, zz, q, 44, 22, ('#ffffff', '#a0b8e0'), 4)
    # capucha
    cap = curva([(cx - 330, 560), (cx - 350, 360), (cx - 250, 190), (cx, 124), (cx + 250, 190), (cx + 350, 360), (cx + 330, 560), (cx + 220, 680), (cx, 716), (cx - 220, 680)], True, 13)
    z = L.forma(cap, lana, tinta=7.4, **m)
    rizos(z, cx - 350, 140, cx + 350, 700, 150, semilla=9)
    L.tinta(cap, 7.4, de_tabla(lana, 0), cerrada=True, vivo=.4)
    hueco = curva([(cx - 216, 520), (cx - 226, 390), (cx - 150, 290), (cx, 256), (cx + 150, 290), (cx + 226, 390), (cx + 216, 520), (cx + 130, 624), (cx, 656), (cx - 130, 624)], True, 13)
    zh = L.forma(hueco, 'fieltro-rojo', tinta=6, sombra=None, sube=-.26)
    L.brillo(elipse(cx, 610, 130, 40), 26, '#f08a7a', .5)
    for x in (-130, -66, 0, 66, 130):
        L.tinta(curva([(cx + x * .5, 270), (cx + x * 1.05, 440), (cx + x * .8, 640)]), 6, '#4a0c16', dentro=zh, vivo=0, opaco=.5, punta=(.2, .2))
    c0 = np.array([cx, 456.0])
    anillo = c0 + (hueco - c0) * 1.13
    q = peluche(anillo, 14, 34, 6)
    zr = L.forma(q, NIEVE, menos=[c0 + (hueco - c0) * .92], tinta=6.4, sombra=(1, 12, 10, .36), filo=(8, .16, .14))
    pelusa(L, zr, q, 170, 24, ('#ffffff', '#a0b8e0'), 8)
    # botones de nuez con presilla
    for y in (820, 960, 1100):
        for s in (-1, 1):
            L.cinta(curva([(cx, y), (cx + s * 50, y - 20), (cx + s * 96, y)]), [18, 18, 18], 'fieltro-rojo', 4.4, (1, 6, 5, .32))
            L.forma(elipse(cx + s * 98, y, 17, 17), 'fieltro-rojo', tinta=4, sombra=None)
        L.forma(curva([(cx - 34, y + 4), (cx - 24, y - 26), (cx, y - 36), (cx + 24, y - 26), (cx + 34, y + 4), (cx + 18, y + 28), (cx, y + 38), (cx - 18, y + 28)], True, 9), 'nuez', tinta=5.2, sombra=(2, 9, 8, .38), filo=(6, .2, .16))
        L.tinta(curva([(cx, y - 32), (cx + 5, y), (cx, y + 34)]), 4, de_tabla('nuez', .06), vivo=0, opaco=.8, punta=(.1, .1))
        L.pon(L.mancha(elipse(cx - 13, y - 10, 6, 10, 20)), '#ffffff', .75)
    _monyo_escoces(L, cx, 712, .66, 4.8)
    for x, y, r in ((cx - 520, 520, 28), (cx + 530, 600, 32), (cx - 560, 900, 20)):
        copo(L, x, y, r, 'hielo', 2.8, giro=x % 50, sombra=None, adorno=0)
    return L.encuadra()
