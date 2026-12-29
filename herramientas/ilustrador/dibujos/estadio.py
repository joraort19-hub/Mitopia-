"""El Estadio de la Raíz: el lugar donde se juegan los Duelos, bajo la copa del Gran Árbol."""
import cv2
import numpy as np

from lamina import Lamina, Materia, TAU, Zona, caja, curva, elipse, gira, hexa, materia, paso, plano, rampa, ruido
from naturaleza import Hoja, corteza, de_tabla, hoja, musgo, pasto
from orfebre import Torno, cordon, perla, torneado
from bosque import VERDES, bruma, enredadera, espiga, fronda, helecho, tallo_flor, verdes
from volumen import Camara, Modelo

CAM = Camara(875, 352, 430, 1500)
GRADAS = 5
RADIO, FONDO, ALTO = 655, 76, 58 # dónde empieza la primera grada, cuánto mide de fondo y de alto cada una
PASILLO = 8.5                    # medio ancho del pasillo del centro, en grados
LOSA = materia('piedra').con(tabla=rampa(['#3f4038', '#5f5e4d', '#7f7b63', '#a09a7b', '#c3bb98', '#e8e0bf']), tinta='#33352b')


def polar(r, g, h=0.0):
    """Punto del estadio: radio, grados desde el fondo (a la derecha, positivos) y altura."""
    r, g, h = np.broadcast_arrays(np.asarray(r, float), np.radians(np.asarray(g, float)), np.asarray(h, float))
    return np.stack([r * np.sin(g), h, -r * np.cos(g)], -1)


def ve(r, g, h=0.0):
    return CAM.plano(polar(r, g, h))


# ---------- el bosque del fondo ----------


def cielo(L):
    """Aire del bosque: verde agua a los lados y un claro de sol arriba a la izquierda."""
    z = L.mancha(caja(0, 0, 1750, 1000), margen=0)
    x, y = z.xy
    t = np.clip(y / 470, 0, 1)
    tabla = rampa(['#2f7262', '#5ba489', '#a3d7ae', '#d3efbe'], [0, .42, .8, 1], 256)
    c = tabla[(t * 255).astype(int)]
    sol = np.exp(-(((x - 560) / 330)**2 + ((y - 150) / 270)**2))[..., None]
    c = c * (1 - .95 * sol) + hexa('#fff3ab') * .95 * sol
    otro = np.exp(-(((x - 1250) / 260)**2 + ((y - 230) / 200)**2))[..., None]
    c = c * (1 - .5 * otro) + hexa('#f2f3bd') * .5 * otro
    L.pon(z, c.astype(np.float32))


def tronco_lejano(L, x, ancho, k, base=430, semilla=1, ramas=True):
    """Árbol del fondo: un tronco que se abre en raíces y dos o tres ramas, perdido en la bruma."""
    g = np.random.default_rng(semilla)
    m = bruma('raiz', k, '#9fd3b2')
    t = 3.2 * (1 - k)
    d = g.uniform(-14, 14)
    if ramas:
        for s in (-1, 1):
            y = g.uniform(90, 190)
            L.cinta(curva([(x + d * .3, y + 60), (x + s * ancho * .9, y + 6), (x + s * ancho * 2.0, y - 34), (x + s * ancho * 2.9, y - 92)]),
                    [ancho * .46, ancho * .32, ancho * .2, ancho * .08],
                    m,
                    tinta=t,
                    sombra=None,
                    filo=None)
    for s in (-1, 1):
        L.cinta(curva([(x + s * ancho * .16, base - 120), (x + s * ancho * .36, base - 34), (x + s * ancho * .86, base + 4),
                       (x + s * ancho * 1.35, base + 14)]), [ancho * .5, ancho * .5, ancho * .3, ancho * .08],
                m,
                tinta=t,
                sombra=None,
                filo=None)
    corteza(L,
            curva([(x + d, -30), (x - d * .3, 130), (x, 290), (x, base - 20), (x, base + 20)]),
            [ancho * .92, ancho * .84, ancho * .9, ancho * 1.12, ancho * 1.2],
            m,
            t or .1,
            None,
            vetas=4,
            semilla=semilla)


def fondo(L):
    cielo(L)
    for x, w, s in ((90, 44, 1), (236, 34, 2), (372, 40, 3), (505, 30, 4), (640, 34, 5), (1105, 34, 6), (1236, 42, 7), (1372, 30, 8), (1500, 40, 9),
                    (1660, 46, 10)):
        tronco_lejano(L, x, w, .74, 436, s)
    fronda(L, [(120, 418, 150, 46), (380, 424, 140, 40), (620, 422, 120, 42), (1120, 424, 130, 42), (1370, 420, 150, 44), (1640, 420, 150, 46)],
           verdes('medio', .66),
           13,
           semilla=8,
           tinta=.9,
           sube=.1)
    for x, w, s in ((20, 84, 21), (300, 78, 22), (1440, 82, 23), (1725, 90, 24)):
        tronco_lejano(L, x, w, .50, 452, s)
    fronda(L, [(200, 452, 150, 52), (480, 456, 130, 44), (1270, 456, 140, 46), (1560, 452, 150, 52)],
           verdes('medio', .46),
           14,
           semilla=9,
           tinta=1.1,
           sube=.06)


def gran_arbol(L):
    """El Gran Árbol: haces de madera que bajan de la copa, se tuercen y se vuelven raíces detrás de las gradas."""
    m = bruma('raiz', .10, '#9fc7a0')
    # ramas maestras, que salen del tronco y sostienen la copa
    for s in (-1, 1):
        f = lambda p: np.array([(875 + s * a, b) for a, b in p], float)
        corteza(L,
                curva(f([(60, 250), (190, 168), (360, 122), (540, 96), (720, 34)]), n=18), [120, 92, 66, 46, 26],
                m,
                3.0, (4, 10, 9, .4),
                vetas=4,
                semilla=61 + s)
        corteza(L, curva(f([(330, 128), (400, 150), (466, 132), (520, 144)]), n=14), [34, 26, 18, 8], m, 2.6, (3, 6, 6, .35), vetas=2, semilla=63 + s)
        corteza(L, curva(f([(70, 180), (170, 74), (250, 20), (330, -40)]), n=16), [92, 66, 50, 40], m, 3.0, (4, 8, 8, .4), vetas=3, semilla=65 + s)
    # raíces de los costados, de afuera hacia adentro
    for a, b, w, q in ((150, 420, 92, 1), (112, 300, 100, 2), (70, 196, 104, 3)):
        for s in (-1, 1):
            f = lambda p: np.array([(875 + s * u, v) for u, v in p], float)
            corteza(L,
                    curva(f([(a * .62, -30), (a * .70, 110), (a * .86, 250), (a * 1.16, 352), (b * .82, 424), (b * 1.08, 470)]), n=18),
                    [w * .8, w * .86, w * .92, w * .84, w * .52, w * .2],
                    m,
                    3.0, (s * 4, 6, 8, .38),
                    vetas=4,
                    semilla=70 + q + s)
    corteza(L,
            curva([(882, -30), (866, 110), (880, 250), (875, 360), (875, 500)], n=18), [118, 124, 132, 150, 170],
            m,
            3.0, (0, 6, 8, .4),
            vetas=6,
            nudos=0,
            semilla=77)
    for x, y, w, q in ((560, 112, 90, 5), (1180, 114, 100, 6)):
        musgo(L,
              curva([(x - w * .5, y + (8 if x < 875 else -8)), (x, y - 3), (x + w * .5, y + (-8 if x < 875 else 8))]),
              tinta=1.8,
              gota=.7,
              semilla=q)
    puerta(L, 875, 418, 58, 128)


def puerta(L, x, y, r, alto):
    """Entrada en el tronco: un arco de raíz con luz adentro y la hoja de oro arriba."""
    hueco = np.concatenate([[(x - r, y + 30)],
                            curva([(x - r, y), (x - r * .96, y - alto * .46), (x - r * .55, y - alto * .84), (x, y - alto),
                                   (x + r * .55, y - alto * .84), (x + r * .96, y - alto * .46), (x + r, y)],
                                  n=12), [(x + r, y + 30)]])
    z = L.mancha(hueco)
    X, Y = z.xy
    d = np.clip(np.hypot((X - x) / r, (Y - y + alto * .30) / (alto * .72)), 0, 1)
    L.pon(z, rampa(['#fff3bf', '#ffd267', '#d98a2c', '#7c3f1a', '#3a1c10'], [0, .22, .52, .8, 1], 256)[(d * 255).astype(int)])
    for s in (-1, 1):
        f = lambda p: np.array([(x + s * a, b) for a, b in p], float)
        corteza(L,
                curva(f([(r + 16, y + 36), (r + 8, y - 10), (r + 4, y - alto * .5), (r * .62, y - alto * .92), (-6, y - alto * 1.06)]), n=16),
                [30, 24, 20, 17, 12],
                'raiz',
                2.8, (3, 5, 6, .5),
                vetas=2,
                semilla=80 + s)
    L.brillo(elipse(x, y - alto * .42, r * .7, alto * .4), 26, '#ffcf6a', .55)
    # la hoja de oro cuelga de la clave del arco
    hoja(L, Hoja((x, y - alto * 1.02), (x, y - alto * 1.02 - 104), 64, comba=0, dientes=.05, nervios=6), 'oro-claro', tinta=2.8, sombra=(4, 7, 7, .5))
    L.halo(L.mancha(elipse(x, y - alto * 1.42, 30, 46)), 20, '#ffe08a', .35)
    perla(L, x, y - alto * 1.03, 9, 'oro-claro', 2.4)
    L.destello(x - 13, y - alto * 1.6, 15)


# ---------- las gradas ----------


def gradas(L):
    """Cinco gradas en arco: asiento de tablas, frente de raíces y un tronco delgado que remata cada orilla."""
    lejos = 103
    for i in reversed(range(GRADAS)):
        r, h = RADIO + FONDO * i, ALTO * (i + 1)
        k = .05 + .045 * i
        madera, frente, borde_ = bruma('miel', k + .04), bruma('raiz', k), bruma('rama', k * .8)
        for a, b in ((-lejos, -PASILLO), (PASILLO, lejos)):
            g = np.linspace(a, b, 70)
            # asiento
            z = L.mancha(np.concatenate([ve(r, g, h), ve(r + FONDO, g[::-1], h)]))
            x = z.xy[0]
            L.pinta(z, plano(z, (-.12, -.62, .72)), madera, .02 - .05 * paso(500, 900, np.abs(x - 875)))
            for q in (.36, .70):
                L.tinta(ve(r + FONDO * q, g, h), 1.5, madera.tinta, punta=None, dentro=z, opaco=.65)
            for j, v in enumerate(np.arange(a + 2, b, 5.5)):
                for q0, q1, dv in ((0, .36, 0), (.36, .70, 2.1), (.70, 1, 3.6)):
                    L.tinta(ve([r + FONDO * q0, r + FONDO * q1], [v + dv, v + dv], h), 1.3, madera.tinta, punta=None, dentro=z, opaco=.55)
            # sombra de la grada de atrás sobre el asiento
            s = L.mancha(np.concatenate([ve(r + FONDO * .66, g, h), ve(r + FONDO * 1.05, g[::-1], h)]), margen=8 * L.e)
            s.m = cv2.GaussianBlur(s.m, (0, 0), 3 * L.e)
            L.pon(s, hexa('#5b4450'), .55, dentro=z, modo='multiplica')
            # frente
            z = L.mancha(np.concatenate([ve(r, g, h), ve(r, g[::-1], h - ALTO)]))
            x, y = z.xy
            lado = np.clip((x - 875) / (r * .9), -1, 1).astype(np.float32)
            N = np.dstack([-lado * .8, np.full_like(lado, .12), np.sqrt(1.0 - .64 * lado**2)]).astype(np.float32)
            L.pinta(z, N, frente, -.20)
            _frente(L, z, r, h, a, b, frente, i)
        # orilla: tronco delgado y postes, en su lugar del espacio
        M = Modelo(CAM)
        for a, b in ((-lejos, -PASILLO), (PASILLO, lejos)):
            g = np.linspace(a, b, 60)
            onda = 2.2 * np.sin(np.radians(g) * 23 + i * 2)
            M.tubo(polar(r - 3, g, h - 5 + onda), [10, 10], borde_, 3, .02, curvo=False)
            for v in np.arange(a + (3 if a > 0 else 5.6), b, 11.0):
                M.tubo(polar([r - 2, r - 5, r - 2], [v, v + .3, v], [h - 6, h - ALTO * .5, h - ALTO - 2]), [6, 5, 7.5], borde_, 1)
        for s in (-1, 1):
            M.tubo(polar([r + 8, r + 3, r - 6], [s * PASILLO] * 3, [h + 4, h - ALTO * .4, h - ALTO - 3]), [11, 12, 15], borde_, 2)
        M.pinta(L, 2.2, (2, 5, 5, .4), semilla=90 + i)
        pasillo(L, r, h, i)
        for v, w, q in (((-62, 7, 1), (-31, 5, 2), (24, 6, 3), (71, 7, 4)), ((-48, 6, 5), (39, 6, 6), (-15, 3, 7)),
                        ((-70, 6, 8), (17, 4, 9), (56, 6, 10)), ((-38, 5, 11), (30, 5, 12)), ((-22, 4, 13), (47, 5, 14)))[i]:
            musgo(L,
                  ve(r - 8, np.linspace(v - w, v + w, 12), h + 1),
                  tinta=1.6,
                  gota=.7,
                  semilla=q,
                  sombra=(1, 4, 3, .35),
                  mat=bruma('musgo', .16, '#6f8a4a'))


def _frente(L, z, r, h, a, b, mat, i):
    """Frente de la grada: entre poste y poste, una hoja tallada en la madera."""
    for v in np.arange(a + (3 if a > 0 else 5.6) + 5.5, b - 3, 11.0):
        t = np.linspace(0, 1, 22)
        c, w = h - ALTO * .52, ALTO * .27
        arriba, abajo = [ve(r, v - 3.6 + 7.2 * t, c + s * w * np.sin(np.pi * t**.8)) for s in (1, -1)]
        f = np.concatenate([arriba, abajo[::-1]])
        q = L.mancha(f)
        L.pon(q, hexa(mat.tinta), .42, dentro=z)
        L.tinta(f + [1.2, 1.6], 1.4, de_tabla(mat, .78), cerrada=True, vivo=0, dentro=z, opaco=.6)
        L.tinta(f, 1.5, mat.tinta, cerrada=True, vivo=0, dentro=z, opaco=.9)
        L.tinta(ve(r, v - 3.6 + 6.2 * t, np.full_like(t, c)), 1.3, mat.tinta, punta=(.05, .5), dentro=z, opaco=.8)


def pasillo(L, r, h, i):
    """Escalera del centro: dos escalones por grada y una alfombra verde con orilla de oro."""
    g = np.linspace(-PASILLO + .7, PASILLO - .7, 14)
    m = bruma(LOSA, .04 + .03 * i)
    for dr, dh in ((FONDO * .5, 0), (0, -ALTO / 2)):
        r0, r1, h1 = r + dr, r + dr + FONDO * .5, h + dh
        h0 = h1 - ALTO / 2
        for p, N, s in ((np.concatenate([ve(r0, g, h1), ve(r1, g[::-1], h1)]), (-.1, -.7, .65), .02), (np.concatenate(
            [ve(r0, g, h1), ve(r0, g[::-1], h0)]), (0, .1, 1), -.26)):
            z = L.mancha(p)
            L.pinta(z, plano(z, N), m, s)
            L.tinta(p, 1.8, m.tinta, cerrada=True, vivo=0)
        f = np.linspace(-PASILLO * .52, PASILLO * .52, 12)
        for p, N, s in ((np.concatenate([ve(r0, f, h1), ve(r1, f[::-1], h1)]), (-.1, -.7, .65), -.10), (np.concatenate(
            [ve(r0, f, h1), ve(r0, f[::-1], h0)]), (0, .1, 1), -.24)):
            z = L.mancha(p)
            L.pinta(z, plano(z, N), 'paño-verde', s)
            L.tinta(p, 1.7, materia('paño-verde').tinta, cerrada=True, vivo=0)
        for s in (-1, 1):
            v = s * PASILLO * .43
            L.tinta(np.concatenate([ve([r1, r0], [v, v], h1), ve([r0], [v], h0)]), 2.4, '#e9bb55', punta=None)


# ---------- faroles y banderines ----------


def farol(L, x, y, r, encendido=1.0, k=0.0):
    """Farol redondo de papel y madera; (x, y) es la argolla de la que cuelga."""
    m = bruma('oro', k)
    c = y + r * 1.55
    L.cinta(np.array([(x, y - 2), (x, c - r * .95)], float), [r * .13] * 2, m, tinta=1.4, sombra=None, filo=None)
    L.halo(L.mancha(elipse(x, c, r)), r * 1.1, '#ffdf86', .60 * encendido)
    z = L.mancha(elipse(x, c, r, r * .92))
    X, Y = z.xy
    d = np.clip(np.hypot((X - x) / r, (Y - c - r * .08) / (r * .95)), 0, 1)
    L.pon(z, rampa(['#fffbe0', '#ffeda0', '#ffcf5c', '#ee9d34', '#b5601f'], [0, .34, .66, .9, 1], 256)[(d * 255).astype(int)])
    for v in (-.62, -.22, .22, .62):
        t = np.linspace(-.97, .97, 20)
        L.tinta(np.stack([x + r * np.sin(np.arcsin(v)) * np.sqrt(1 - t**2) * 1.0, c + r * .92 * t], 1),
                max(r * .05, 1.1),
                '#8a4a1a',
                punta=None,
                dentro=z,
                opaco=.75)
    L.tinta(elipse(x, c, r, r * .92), max(r * .10, 1.6), '#4a2610', cerrada=True, vivo=.4)
    for s, w in ((-1, .50), (1, .42)):
        T = Torno(x, [(r * w * .6, c + s * r * .90 - r * .14), (r * w, c + s * r * .90 - r * .04), (r * w, c + s * r * .90 + r * .10),
                      (r * w * .5, c + s * r * .90 + r * .18)], .2)
        torneado(L, T, m, tinta=max(r * .07, 1.4), sombra=None)
    L.forma(gota_(x, c + r * 1.10, r * .16, r * .5), 'granate', tinta=max(r * .05, 1.2), sombra=None, filo=None)


def gota_(x, y, w, h):
    return curva([(x, y - 1), (x + w * .8, y + h * .45), (x + w, y + h * .8), (x, y + h), (x - w, y + h * .8), (x - w * .8, y + h * .45)], True, 8)


def guirnalda(L, a, b, cae, n, talla, k=0.0, semilla=1, tinta=1.8):
    """Cordel entre dos puntos con banderines prendidos: verde, oro y crema."""
    a, b = np.array(a, float), np.array(b, float)
    t = np.linspace(0, 1, 60)
    p = a + (b - a) * t[:, None] + np.stack([np.zeros(60), 4 * cae * t * (1 - t)], 1)
    g = np.random.default_rng(semilla)
    for i in range(n):
        u = (i + .5) / n
        ancho = np.linalg.norm(b - a) / n * .82
        j = [np.array([np.interp(v, t, p[:, q]) for q in (0, 1)]) for v in (u - .41 / n, u, u + .41 / n)]
        d = g.uniform(-.10, .10)
        punta = j[1] + [talla * d, talla]
        f = np.concatenate([[j[0], j[2]],
                            curva([j[2], (j[2] + punta) / 2 + [-1.5, 2], punta], n=6)[1:],
                            curva([punta, (j[0] + punta) / 2 + [1.5, 2], j[0]], n=6)[1:-1]])
        m = bruma(('paño-verde', 'oro-claro', 'crema')[i % 3], k)
        z = L.mancha(f)
        L.sombra(z, 2, 4, 4, .35)
        X, Y = z.xy
        s = np.sin((X - j[1][0]) / ancho * 5 + d * 9 + .6)
        N = np.dstack([-s * .55, np.full_like(s, -.1), np.ones_like(s)])
        L.pinta(z, (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32), m.con(metal=0), (-.06, -.14, .0)[i % 3])
        L.tinta(f, tinta, m.tinta, cerrada=True, vivo=.4)
    m = bruma('corcho', k)
    L.tinta(p, 3.4, m.tinta, punta=None)
    L.tinta(p, 1.5, de_tabla(m, .7), punta=None)


def barandal(L):
    """Postes de rama en la última grada; en cada uno cuelga un farol y de uno a otro van los banderines."""
    r, h = RADIO + FONDO * GRADAS - 14, ALTO * GRADAS
    angulos = (14, 27, 40, 53, 66, 79)
    alto = 178
    for s in (-1, 1):
        puntas = []
        for v in angulos:
            pie, punta = polar(r, s * v, h), polar(r, s * v, h + alto)
            M = Modelo(CAM)
            M.tubo([pie - [0, 4, 0], pie + [s * 3, alto * .5, 0], punta], [11, 9, 8], bruma('raiz', .20), 2)
            dentro = polar(r - 34, s * v, h + alto - 8)
            M.tubo([punta - [0, 6, 0], (punta + dentro) / 2 + [0, 12, 0], dentro + [0, 6, 0], dentro], [7, 6, 5, 4], bruma('raiz', .20))
            M.pinta(L, 2.0, (3, 5, 5, .35), semilla=int(v))
            puntas.append(CAM.plano(punta - [0, 84, 0]))
            farol(L, *CAM.plano(dentro), 21 * float(CAM.escala(dentro[2])) / .62, k=.08)
        for i in range(len(puntas) - 1):
            a, b = puntas[i], puntas[i + 1]
            guirnalda(L, a, b, 12 + abs(b[0] - a[0]) * .06, max(int(abs(b[0] - a[0]) / 21), 3), 27 + i * 2, k=.10, semilla=i + 5)


def estandarte(L, x, y, ancho, alto, amarre, lado=1):
    """Pendón que cuelga de una rama por dos cordones, que le dan la vuelta (`amarre`: cuánto suben): tela verde, orilla de oro y la hoja bordada."""
    for s in (-1, 1):
        L.cinta(curva([(x + s * ancho * .40, y - amarre), (x + s * ancho * .44, y - 40), (x + s * ancho * .44, y + 2)]), [4, 4],
                'corcho',
                tinta=1.6,
                sombra=None,
                filo=None)
    tela = np.concatenate([[(x - ancho / 2, y), (x + ancho / 2, y)],
                           curva([(x + ancho / 2, y), (x + ancho * .47, y + alto * .5), (x + ancho * .5, y + alto)], n=10)[1:], [(x, y + alto * .84)],
                           curva([(x - ancho / 2, y + alto), (x - ancho * .47, y + alto * .5), (x - ancho / 2, y)], n=10)[:-1]])
    z = L.mancha(tela)
    L.sombra(z, 6, 10, 9, .4)
    X, Y = z.xy
    s = np.sin((X - x) / ancho * 7 + (Y - y) / alto * 1.4 + lado) * (.25 + .5 * (Y - y) / alto)
    N = np.dstack([-s, np.full_like(s, -.1), np.ones_like(s)])
    N = (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32)
    L.pinta(z, N, 'paño-verde', -.10)
    c = tela.mean(0)
    adentro = c + (tela - c) * [1 - 18 / ancho, 1 - 18 / alto]
    L.pinta(L.mancha(tela, menos=[adentro]), L.recorta(z, N, z), materia('oro-claro').con(metal=.1), -.04)
    L.tinta(adentro, 1.8, materia('oro').tinta, cerrada=True, vivo=0)
    L.tinta(tela, 2.8, materia('paño-verde').tinta, cerrada=True, vivo=.4)
    hoja(L,
         Hoja((x, y + alto * .66), (x, y + alto * .17), ancho * .46, comba=0, dientes=.05, nervios=5),
         'oro-claro',
         tinta=2.2,
         sombra=(2, 4, 4, .4))
    L.cinta(np.array([(x - ancho * .60, y), (x + ancho * .60, y)]), [10, 10], 'rama', tinta=2.4, sombra=(2, 5, 4, .45))
    for s in (-1, 1):
        perla(L, x + s * ancho * .61, y, 7, 'oro', 2)


# ---------- la arena ----------


def arena(L):
    """Piso de piedra en ruedas alrededor de la mesa, con pasto entre las juntas."""
    piso = np.concatenate([ve(RADIO, np.linspace(-100, 100, 120)), [(1760, 700), (1760, 1010), (-10, 1010), (-10, 700)]])
    z = L.mancha(piso)
    L.pinta(z, plano(z, (-.1, -.4, .9)), materia('pasto').con(tabla=rampa(['#1f3f22', '#32562a', '#4c7434', '#6f9443', '#97b45a', '#c6d589'])), -.16)
    azar = np.random.default_rng(12)
    m = LOSA
    for q, r in enumerate(np.arange(150, 1130, 64)):
        n = max(int(TAU * r / 104), 7)
        giro = azar.uniform(0, 360)
        for i in range(n):
            a0, a1 = giro + 360 * i / n, giro + 360 * (i + 1) / n
            medio = (a0 + a1) / 2
            c = polar(r + 32, medio)
            if c[2] > 640 or (r + 64 > RADIO - 8 and np.cos(np.radians(medio)) > -.12):
                continue
            j = np.degrees(5.5 / r)
            b0, b1 = a0 + j + azar.uniform(0, 2) * 60 / r, a1 - j - azar.uniform(0, 2) * 60 / r
            r0, r1 = r + 4 + azar.uniform(0, 5), r + 60 - azar.uniform(0, 5)
            t = np.linspace(0, 1, 5)
            p = np.concatenate([
                polar(r0, b0 + (b1 - b0) * t),
                polar(np.linspace(r0, r1, 4)[1:-1], b1),
                polar(r1, b1 + (b0 - b1) * t),
                polar(np.linspace(r1, r0, 4)[1:-1], b0)
            ])
            p[:, [0, 2]] += azar.normal(0, 1.5, (len(p), 2))
            f = curva(CAM.plano(p), True, 4)
            if f[:, 0].max() < -5 or f[:, 0].min() > 1755:
                continue
            losa(L, f, m, azar, float(CAM.escala(c[2])))
    # pasto en las juntas y al pie de las gradas
    for _ in range(150):
        r, a = azar.uniform(300, 980), azar.uniform(-180, 180)
        r = 150 + 64 * round((r - 150) / 64)
        p = polar(r, a)
        if p[2] > 560 or (r > RADIO - 20 and np.cos(np.radians(a)) > -.1) or (abs(p[0]) < 200 and abs(p[2]) < 120):
            continue
        x, y = CAM.plano(p)
        if -20 < x < 1770:
            pasto(L, x, y + 2, 15 * CAM.escala(p[2]), hojas=5, ancho=4, tinta=1.3, semilla=int(azar.integers(1e6)))
    for v in np.arange(-94, 95, 5.3):
        if abs(v) > PASILLO + 1:
            x, y = ve(RADIO - 8, v + azar.uniform(-1.5, 1.5))
            pasto(L,
                  x,
                  y + 3,
                  azar.uniform(18, 30) * float(CAM.escala(polar(RADIO, v)[2])),
                  hojas=6,
                  ancho=5,
                  tinta=1.4,
                  semilla=int(azar.integers(1e6)))


def losa(L, f, m, azar, s):
    """Una piedra del piso: canto que asoma, cara gastada, alguna grieta y su musgo."""
    L.pon(L.mancha(f + [0, 4.5 * s]), hexa('#3c4530'), .9)
    z = L.mancha(f)
    X, Y = z.xy
    a, b = f.min(0), f.max(0)
    u, v = (X - a[0]) / (b[0] - a[0]), (Y - a[1]) / (b[1] - a[1])
    L.pinta(z, plano(z, (-.12, -.52, .85)), m, (azar.uniform(-.09, .05) - .05 * u - .06 * v).astype(np.float32), filo=(4.5 * s, .16, .13))
    L.tinta(f, 2.1 * s**.5, m.tinta, cerrada=True, vivo=.35)
    c, d = (a + b) / 2, (b - a)
    if azar.random() < .45:
        p = c + d * azar.uniform(-.28, .1, 2)
        q = curva([p, p + d * [.12, .10], p + d * [.20, .04], p + d * [.32, .2]], n=6)
        L.tinta(q, 1.5 * s**.5, m.tinta, punta=(.1, .7), dentro=z, opaco=.7)
    for _ in range(azar.integers(1, 4)):
        p = c + d * azar.uniform(-.35, .35, 2)
        L.tinta([p, p + [d[0] * azar.uniform(.05, .13), 1.5]], 1.4, de_tabla(m, .86), punta=(.4, .4), dentro=z, opaco=.8)
    if azar.random() < .30:
        esquina = c + d * [azar.choice([-1, 1]) * .40, azar.uniform(-.2, .4)]
        g = np.linspace(0, TAU, 15, endpoint=False)
        borde_ = curva(esquina + np.stack([np.cos(g) * d[0] * .22, np.sin(g) * d[1] * .34], 1) * azar.uniform(.62, 1.15, (15, 1)), True, 4)
        q = L.mancha(borde_)
        L.pon(q, de_tabla('musgo', .50), 1, dentro=z)
        L.pon(L.mancha(borde_ * .72 + esquina * .28 - [1.5 * s, 1.5 * s]), de_tabla('musgo', .64), 1, dentro=z)
        L.tinta(borde_, 1.3 * s**.5, materia('musgo').tinta, cerrada=True, vivo=.4, dentro=z, opaco=.8)


def sombra_piso(L, x, z, r, fuerza=.55, corre=(16, 0)):
    """Sombra redonda en el suelo, corrida hacia el lado contrario del sol."""
    a = np.linspace(0, TAU, 60, endpoint=False)
    p = CAM.plano(np.stack([x + corre[0] + r * np.cos(a), np.zeros(60), z + corre[1] + r * np.sin(a)], 1))
    q = L.mancha(p, margen=r * .4 * L.e)
    q.m = cv2.GaussianBlur(q.m, (0, 0), r * .09 * L.e)
    L.pon(q, hexa('#3f3a52'), fuerza, modo='multiplica')


# ---------- la mesa y las once sillas ----------


def mesa(L):
    """Mesa redonda de raíz viva: las raíces suben del piso torcidas y sostienen la rueda; vetas de oro la cruzan."""
    R, H = 262, 138
    sombra_piso(L, 0, 0, 268, .60, (26, 6))
    sombra_piso(L, 0, 0, 170, .45, (8, 0))
    M = Modelo(CAM)
    n = 9
    for i in range(n):
        a = 360 / n * i + 12
        l = 1.0 if i % 2 else .88
        M.tubo(
            polar([278 * l, 246 * l, 206 * l, 156 * l, 100, 66, 78, 128, 190],
                  np.array([-44, -33, -24, -13, 0, 22, 40, 52, 58]) + a, [1, 4, 9, 18, 36, 66, 96, 116, 120]), [3, 7, 11, 16, 21, 23, 21, 17, 13],
            'raiz', 3)
    M.disco((0, 0), 74, 0, 112, materia('raiz').con(contraste=.6), 'raiz', 4, sube=-.22)
    M.disco((0, 0), R, H - 24, H, 'nogal', materia('miel').con(tabla=rampa(['#4a2511', '#6f3d18', '#97602a', '#bd8541', '#dcab62', '#f6dba2'])), 9)
    M.tubo(polar(R + 1, np.linspace(0, 360, 90), H - 22), [7, 7], 'raiz', 0, curvo=False)
    z = M.pinta(L, 2.8, None, semilla=5)
    cara = Zona(L, z.x0, z.y0, cv2.GaussianBlur((z.I == len(M.piezas) - 1).astype(np.float32), (0, 0), .6))
    tinta = materia('miel').tinta
    azar = np.random.default_rng(4)
    for r in (238, 214, 186, 158, 128, 96, 66, 38, 16):
        a = np.linspace(0, 360, 120)
        o = r * (1 + .022 * np.sin(np.radians(a) * 3 + r) + .014 * np.sin(np.radians(a) * 7 + r * 2))
        L.tinta(ve(o, a, H), azar.uniform(1.4, 2.2), tinta, cerrada=True, vivo=0, dentro=cara, opaco=.42)
    # barniz: un reflejo largo del claro de sol
    a = np.linspace(-150, -40, 40)
    q = L.mancha(np.concatenate([ve(212, a, H), ve(150, a[::-1], H)]), margen=20 * L.e)
    q.m = cv2.GaussianBlur(q.m, (0, 0), 8 * L.e)
    L.pon(q, hexa('#fff6d2'), .16, dentro=cara, modo='suma')
    # vetas de oro: nacen del centro y se abren como ramas
    vetas_ = []
    for i in range(7):
        a = i * 360 / 7 + 10
        d = azar.uniform(-14, 14, 4)
        guia = curva(np.stack([[8, 70, 130, 190, 254], a + np.array([0, *d])], 1), n=14) # radio y ángulo
        vetas_.append((ve(guia[:, 0], guia[:, 1], H), [6.5, 5, 3.6, 2]))
        for r, s in ((96, 1), (160, -1)):
            b = guia[np.argmin(np.abs(guia[:, 0] - r))]
            q = curva([b, b + [30, s * 11], b + [74, s * 19]], n=10)
            vetas_.append((ve(q[:, 0], q[:, 1], H), [3.8, 2.8, 1.4]))
    vetas_ = vetas_[::-1]
    for p, w in vetas_:
        q = L.linea(p, np.array(w) * 2.4, punta=(.02, .4), margen=16 * L.e)
        q.m = cv2.GaussianBlur(q.m, (0, 0), 4.5 * L.e)
        L.pon(q, hexa('#ffcf4d'), .75, dentro=cara, modo='suma')
    for p, w in vetas_:
        L.tinta(p + [0, 1.2], np.array(w) + 1.8, '#7a4a14', punta=(.02, .4), dentro=cara, opaco=.9)
        L.tinta(p, w, '#ffd75e', punta=(.02, .4), dentro=cara)
        L.tinta(p - [.4, .7], np.array(w) * .4, '#fffbe0', punta=(.1, .5), dentro=cara, opaco=.9)
    c = ve(0, 0, H)
    L.halo(L.mancha(elipse(*c, 14, 6)), 10, '#ffe08a', .6)
    perla(L, *c, 8, 'oro-claro', 2, (1, 3, 3, .4))


MADERA_VIEJA = Materia(['#2a211d', '#443833', '#62544a', '#83735f', '#a4937a', '#c6b79a'],
                       brillo=.04,
                       fino=10,
                       tinta='#211813',
                       escalones=.45,
                       agua=.06)
COJINES = {
    'coral': ['#6b1f24', '#98302f', '#cf4e42', '#ee7a5e', '#fcae8c', '#ffe0c8'],
    'naranja': ['#7a3a10', '#a85415', '#e07f22', '#f8a63c', '#ffcb74', '#fff0c4'],
    'mostaza': ['#6b4a10', '#977019', '#d2a126', '#f0c63f', '#fbe27e', '#fff8cf'],
    'limón': ['#46590f', '#677f18', '#98b32a', '#c0d446', '#e0ec86', '#f9fdd2'],
    'verde': ['#0f4028', '#1b6038', '#2f8e4e', '#55b56c', '#95d997', '#dcf7cf'],
    'turquesa': ['#0c4348', '#146468', '#239296', '#48bcb8', '#92e0d6', '#dcfaf2'],
    'azul': ['#142c66', '#21488f', '#3a70c4', '#649be6', '#a3c8fa', '#e4f1ff'],
    'morado': ['#2e1a63', '#482b90', '#6f49c4', '#9770e4', '#c2a4f8', '#eee2ff'],
    'rosa': ['#6b1f4a', '#963266', '#cf5590', '#ee82b2', '#fcb8d4', '#ffe8f2'],
    'crema': ['#7d6645', '#a88e66', '#d5bd92', '#efdcb6', '#fbf0d6', '#fffdf4']
}


def silla(x, z, giro, cojin=None):
    """Silla de raíz viva. `giro`: hacia dónde da la espalda, en grados desde el fondo. Sin `cojin` es la silla vieja."""
    M = Modelo(CAM)
    g = np.radians(giro)
    atras, lado = np.array([np.sin(g), -np.cos(g)]), np.array([np.cos(g), np.sin(g)])
    raiz, tabla = ('raiz', 'rama') if cojin else (MADERA_VIEJA, MADERA_VIEJA)

    def p(l, h, a):
        q = np.array([x, z]) + lado * l + atras * a
        return (q[0], h, q[1])

    for s in (-1, 1):
        for f in (-1, 1):
            M.tubo([p(40 * s, 84, 36 * f), p(38 * s, 52, 36 * f), p(46 * s, 22, 44 * f), p(62 * s, 4, 56 * f)], [14, 10, 10, 5], raiz, 1)
        M.tubo([p(44 * s, 84, 40), p(52 * s, 140, 48), p(50 * s, 196, 60), p(30 * s, 240, 68), p(0, 262, 72)], [12, 11, 10, 9, 8], raiz, 2)
        M.tubo([p(2 * s, 92, 44), p(24 * s, 132, 48), p(29 * s, 172, 55), p(16 * s, 212, 62), p(0, 246, 69)], [6, 6, 6, 5.5, 5], raiz, 1)
        M.tubo([p(52 * s, 146, 49), p(62 * s, 152, 14), p(60 * s, 148, -24), p(52 * s, 126, -40), p(48 * s, 92, -36)], [8, 9, 9, 8, 9], raiz, 1)
        M.tubo([p(41 * s, 40, 38), p(41 * s, 40, -38)], [6, 6], raiz)
    M.tubo([p(0, 94, 44), p(0, 170, 55), p(0, 250, 70)], [5.5, 5, 5], raiz)
    M.tubo([p(-41, 40, -38), p(41, 40, -38)], [6, 6], raiz)
    M.disco((x, z), 58, 80, 96, raiz, tabla, 8)
    if cojin:
        c = Materia(COJINES[cojin], contraste=1.05, brillo=.10, fino=14, tinta=COJINES[cojin][0], escalones=.35, agua=0)
        M.cojin((x, 108, z), (50, 18, 50), c)
        a = np.linspace(0, TAU, 60)
        M.tubo(np.stack([x + 49.5 * np.cos(a), np.full(60, 107), z + 49.5 * np.sin(a)], 1), [2.8, 2.8], 'oro-claro', curvo=False)
        M.cojin((x, 125, z), (6, 3, 6), 'oro-claro')
    return M, CAM.mira(p(0, 262, 72)), CAM.mira(p(0, 266, 76))


def pon_silla(L, x, z, giro, cojin, semilla=1):
    sombra_piso(L, x, z, 64, .55, (12, 2))
    M, cresta, _ = silla(x, z, giro, cojin)
    M.pinta(L, 2.3, None, semilla=semilla)
    cx, cy, s = cresta
    if cojin:
        for a, l in ((-58, 24), (58, 24), (0, 36)):
            u = gira([[0, -1]], a)[0]
            hoja(L,
                 Hoja((cx, cy), np.array([cx, cy]) + u * l * s * 1.15, l * .62 * s * 1.15, comba=0, nervios=3),
                 'oro-claro',
                 tinta=1.8,
                 sombra=(1, 3, 3, .35))
        perla(L, cx, cy, 6.5 * s, 'oro-claro', 1.8)


def sillas(L, delante):
    """Diez sillas en su lugar y un hueco: la once se quedó aparte, vieja, a la sombra."""
    anillo, hueco = 480, 9
    for i in sorted(range(11), key=lambda i: polar(anillo, -100 + 20 * i)[2]):
        a = -100 + 20 * i
        if i == hueco:
            continue
        x, _, z = polar(anillo, a) * [1.12, 1, 1]
        if (z > -120) == delante:
            pon_silla(L, x, z, a, list(COJINES)[i if i < hueco else i - 1], 20 + i)


def silla_vieja(L):
    """La silla once: apartada, sin cojín y a la sombra del árbol de la entrada."""
    x, _, z = polar(704, 95)
    pon_silla(L, x, z, 76, None, 44)
    penumbra = L.mancha(elipse(1650, 640, 150, 210), margen=200 * L.e)
    penumbra.m = cv2.GaussianBlur(penumbra.m, (0, 0), 46 * L.e)
    L.pon(penumbra, hexa('#4c6470'), .40, modo='multiplica')


# ---------- el tambor ----------


def tambor(L, x, y, r):
    """Tambor grande de madera sobre una rueda de tronco, con parche, cuerdas y dos baquetas."""
    K = .30
    alto = r * 1.72
    a, b = y - alto - r * .30, y - r * .30
    q = L.mancha(elipse(x + 12, y + 2, r * 1.30, r * .42), margen=r * .5 * L.e)
    q.m = cv2.GaussianBlur(q.m, (0, 0), r * .10 * L.e)
    L.pon(q, hexa('#3f3a52'), .6, modo='multiplica')
    torneado(L, Torno(x, [(r * 1.18, b), (r * 1.22, b + 5), (r * 1.20, b + r * .24), (r * 1.26, b + r * .34)], K), 'raiz', tinta=3, sombra=None)
    p = elipse(x, b, r * 1.18, r * 1.18 * K)
    z = L.mancha(p)
    L.pinta(z, plano(z, (-.1, -.55, .8)), 'miel', -.06)
    for q in (.96, 1.08):
        L.tinta(elipse(x, b, r * q, r * q * K), 1.5, materia('miel').tinta, cerrada=True, vivo=0, opaco=.6)
    L.tinta(p, 2.6, materia('raiz').tinta, cerrada=True, vivo=.3)
    T = Torno(x, curva([(r * .94, a), (r * 1.10, a + alto * .24), (r * 1.15, a + alto * .5), (r * 1.10, a + alto * .76), (r * .94, b)], n=20), K)
    z = torneado(L, T, 'nogal', tinta=3.2, sombra=None)
    for g in np.linspace(-84, 84, 15):
        L.tinta(T.punto(np.linspace(0, 1, 30), np.full(30, g)), 1.7, materia('nogal').tinta, punta=None, dentro=z, opaco=.7)
    for v0, v1 in ((.0, .13), (.87, 1.0)):
        B = Torno(x, [(np.interp(q_, np.linspace(0, 1, len(T.R)), T.R) + 5, np.interp(q_, np.linspace(0, 1, len(T.A)), T.A))
                      for q_ in np.linspace(v0, v1, 8)], K)
        f = np.linspace(-90, 90, 60)
        banda = np.concatenate([B.punto(0, f), B.punto(1, f[::-1])])
        zb = L.mancha(banda)
        u = np.clip((zb.xy[0] - x) / B.R.max(), -.98, .98)
        L.sombra(zb, 1, 5, 4, .45, dentro=z)
        L.pinta(zb, np.dstack([u, np.full_like(u, -.05), np.sqrt(1 - u * u)]).astype(np.float32), 'paño-verde', -.05)
        L.tinta(banda, 2.6, materia('paño-verde').tinta, cerrada=True, vivo=.3)
        for q_ in (.18, .82):
            L.tinta(B.aro(q_, -89, 89), 3, '#e9bb55', punta=None)
        for g in np.arange(-75, 76, 15):
            perla(L, *B.punto(.5, g), 4.4 * max(np.cos(np.radians(g)), .4), 'oro', 1.4, None)
    # cuerdas en zigzag, de un aro al otro
    g = np.arange(-90, 91, 15.0)
    for i in range(len(g) - 1):
        p = T.punto(np.linspace(.13, .87, 20) if i % 2 == 0 else np.linspace(.87, .13, 20), np.linspace(g[i], g[i + 1], 20))
        L.cinta(p, [4.2, 4.2], 'crema', tinta=1.5, sombra=(2, 3, 2, .35), filo=None, redondas=False)
    # hoja de oro clavada al frente
    c = T.punto(.5, 0)
    L.forma(elipse(*c, r * .40, r * .42), 'paño-verde', vol='placa', bisel=6, tinta=2.6, sombra=(2, 5, 5, .45), sube=-.08)
    cordon(L, elipse(*c, r * .40, r * .42), r * .085, 'oro', 1.8)
    hoja(L, Hoja(c + [0, r * .27], c - [0, r * .30], r * .32, comba=0, dientes=.05, nervios=5), 'oro-claro', tinta=2, sombra=(2, 3, 3, .4))
    # parche
    p = elipse(x, a, r * .95, r * .95 * K)
    z = L.mancha(p)
    X, Y = z.xy
    L.pinta(z, plano(z, (-.1, -.55, .8)), 'crema', (-.05 - .16 * np.hypot((X - x) / r, (Y - a) / (r * K))**2).astype(np.float32))
    L.tinta(elipse(x, a, r * .70, r * .70 * K), 1.5, materia('crema').tinta, cerrada=True, vivo=0, opaco=.4)
    cordon(L, p, r * .10, 'oro', 1.8)
    # baquetas, apoyadas en el parche
    for p0, p1, s in (((x - r * .52, a + r * .02), (x + r * .34, a - r * .20), 1), ((x + r * .50, a + r * .05), (x - r * .20, a - r * .22), 2)):
        L.cinta(np.array([p0, p1]), [7, 6], 'rama', tinta=1.9, sombra=(3, 6, 4, .4))
        L.forma(elipse(*p1, r * .12, r * .115), 'granate', tinta=2.1, sombra=(3, 6, 4, .4))


# ---------- el marco de adelante ----------


def marco(L):
    """Los dos árboles de la entrada, con sus ramas, su copa y sus enredaderas: enmarcan sin tapar."""
    for s in (-1, 1):
        f = lambda p: np.array([(875 + s * a, b) for a, b in p], float)
        m = bruma('nogal', .04, '#2c5a48')
        corteza(L,
                curva(f([(842, 470), (770, 330), (690, 214), (600, 150), (520, 128)]), n=16), [64, 52, 38, 26, 12],
                m,
                3.2, (4, 8, 8, .4),
                vetas=3,
                semilla=110 + s)
        for a, b, w in ((930, 900, 90), (890, 830, 96), (850, 800, 84)):
            corteza(L,
                    curva(f([(a + 30, -30), (a + 12, 200), (a + 4, 430), (a, 640), (b, 800), (b - 74, 868)]), n=16),
                    [w * .9, w * .86, w * .9, w, w * .74, w * .16],
                    m,
                    3.4, (-s * 4, 8, 9, .4),
                    vetas=5,
                    semilla=int(a) + s)
    farol(L, 262, 196, 30)
    farol(L, 1492, 192, 30)
    L.cinta(np.array([(262, 160), (262, 198)], float), [4, 4], 'corcho', tinta=1.6, sombra=None, filo=None)
    L.cinta(np.array([(1492, 156), (1492, 194)], float), [4, 4], 'corcho', tinta=1.6, sombra=None, filo=None)
    fronda(L, [(880, -46, 210, 66), (690, -36, 170, 84), (1070, -40, 180, 80), (560, -6, 150, 74), (1200, -8, 150, 72), (440, 22, 150, 92),
               (1322, 20, 150, 92)],
           verdes('sol', .06),
           17,
           semilla=31,
           tinta=1.8,
           sube=.12)
    enredadera(L, [(300, 60), (352, 210), (430, 196), (480, 70)], semilla=2)
    enredadera(L, [(1300, 60), (1362, 226), (1450, 204), (1500, 60)], semilla=3)
    fronda(L, [(330, 30, 180, 92), (1430, 30, 180, 92), (60, 60, 190, 150), (1690, 60, 190, 150), (210, 90, 150, 96), (1545, 92, 150, 96),
               (30, 200, 110, 90), (1722, 204, 110, 90)],
           VERDES['sombra'],
           20,
           semilla=33,
           tinta=2.2,
           sube=.10)
    fronda(L, [(120, 20, 170, 90), (1630, 20, 170, 90), (300, -20, 150, 74), (1450, -20, 150, 74)],
           VERDES['medio'],
           20,
           semilla=35,
           tinta=2.2,
           sube=.08)


def orillas(L):
    """Matas al pie de los árboles: ahí terminan las gradas."""
    fronda(L, [(40, 640, 110, 90), (1712, 640, 110, 90), (92, 726, 120, 82), (1668, 740, 118, 76)],
           VERDES['medio'],
           18,
           semilla=51,
           tinta=2.0,
           sube=.04)


def primer_plano(L):
    """Plantas de las esquinas."""
    fronda(L, [(20, 880, 150, 110), (1735, 880, 150, 110), (90, 990, 190, 90), (1660, 992, 190, 90)],
           VERDES['sombra'],
           19,
           semilla=41,
           tinta=2.2,
           sube=.10)
    helecho(L, 30, 960, (-64, -34, -8, 16, 40, 66), 190, semilla=3)
    helecho(L, 1694, 944, (-74, -46, -18, 12, 40, 68), 214, semilla=4)
    helecho(L, 250, 1020, (-60, -28, 4, 34, 62), 150, semilla=5)
    helecho(L, 1512, 1022, (-62, -34, -4, 28, 58), 150, semilla=6)


def flores(L):
    """Las flores de las esquinas van al final: son lo que está más cerca de la luz."""
    for x, y, h, r, t, i, q in ((150, 1010, 176, 40, 'naranja', -8, 1), (212, 1016, 120, 34, 'naranja', 10, 2), (96, 1020, 104, 36, 'naranja', -6, 3),
                                (322, 1022, 86, 24, 'margarita', 8, 4), (1590, 1012, 170, 42, 'lirio', 8, 5), (1530, 1018, 112, 34, 'lirio', -10, 6),
                                (1660, 1020, 108, 38, 'lirio', 6, 7), (1440, 1022, 84, 24, 'lila', -8, 8)):
        tallo_flor(L, x, y, h, r, t, i, q)
    for x, y, h, c, i, q in ((282, 1006, 128, 'azul', 6, 1), (36, 1006, 150, 'azul', -4, 2), (1482, 1006, 128, 'lila', -6, 3), (1722, 1006, 150,
                                                                                                                                'azul', 4, 4)):
        espiga(L, x, y, h, c, i, q)


# ---------- luz ----------


def aire(L, fuerza, motas=0.0):
    """La luz de la tarde sobre lo que ya está pintado: tibia donde pega el sol y fresca a la sombra; con `motas`, la que se cuela entre las hojas."""
    z = L.mancha(caja(0, 0, 1750, 1000), margen=0)
    x, y = z.xy
    sol = .30 + .78 * np.exp(-(((x - 700) / 640)**2 + ((y - 430) / 400)**2)) + .22 * np.exp(-(((x - 900) / 480)**2 + ((y - 800) / 190)**2))
    if motas:
        manchas = paso(.02, .34, ruido(L.H, L.W, 46 * L.e, 5) + .5 * ruido(L.H, L.W, 21 * L.e, 6))
        sol = sol + motas * (manchas - .40) * paso(470, 660, y)
    sol = np.clip(sol, 0, 1)[..., None]
    tinte = hexa('#86a8a6') * (1 - sol) + np.float32([1.14, 1.07, .90]) * sol
    L.c[..., :3] = np.clip(L.c[..., :3] * (1 + fuerza * (tinte - 1)), 0, 1)


def luz(L):
    """Rayos entre las hojas, motas doradas, hojas que caen y las orillas más oscuras."""
    z = L.mancha(caja(0, 0, 1750, 1000), margen=0)
    x, y = z.xy
    v = np.zeros_like(z.m)
    for x0, a, w, f in ((455, 30, 16, .55), (530, 27, 34, .72), (650, 23, 18, .60), (748, 19, 36, .62), (880, 14, 16, .48), (985, 10, 26, .40)):
        d = (x - x0) - np.tan(np.radians(a)) * (y + 40)
        ancho = w * (1 + y / 620)
        v += f * paso(-1.15, -.75, d / ancho) * paso(1.6, .55, d / ancho) * paso(-60, 160, y) * paso(720, 300, y)
    L.pon(Zona(L, 0, 0, v.astype(np.float32)), hexa('#ffcb52'), .46, modo='suma')
    charco = np.exp(-(((x - 850) / 460)**2 + ((y - 700) / 190)**2)**1.4)
    L.pon(Zona(L, 0, 0, charco.astype(np.float32)), hexa('#ffdc84'), .07, modo='suma')
    orilla = np.clip(np.hypot((x - 875) / 1010, (y - 520) / 660), 0, 1.2)
    L.pon(Zona(L, 0, 0, (paso(.66, 1.12, orilla)).astype(np.float32)), hexa('#2f5568'), .45, modo='multiplica')
    g = np.random.default_rng(6)
    for _ in range(26):
        a, b = g.uniform(250, 1500), g.uniform(180, 900)
        t, h = g.uniform(17, 30) * (.7 + .5 * b / 900), g.uniform(-180, 180)
        u = np.array([np.cos(np.radians(h)), np.sin(np.radians(h))])
        c = np.array([a, b])
        if abs(a - 875) < 270 and 560 < b < 760:
            continue
        hoja(L, Hoja(c, c + u * t, t * g.uniform(.34, .60), comba=g.uniform(-.2, .2), nervios=3), 'oro-claro', tinta=1.5, sombra=None, relieve=0)
    for _ in range(64):
        a, b, r = g.uniform(60, 1690), g.uniform(120, 470), g.uniform(1.4, 3.6)
        L.halo(L.mancha(elipse(a, b, r, n=12)), r * 2.8, '#ffe486', .60)
        L.pon(L.mancha(elipse(a, b, r, n=12)), '#fff3b4', .9)


def estadio(px=1344):
    L = Lamina(1750, 1000, px, semilla=7)
    fondo(L)
    gran_arbol(L)
    barandal(L)
    gradas(L)
    arena(L)
    aire(L, .75, motas=.55)
    sillas(L, delante=False)
    mesa(L)
    sillas(L, delante=True)
    orillas(L)
    silla_vieja(L)
    estandarte(L, 520, 206, 96, 184, 116, lado=0)
    estandarte(L, 1230, 206, 96, 184, 116, lado=2)
    tambor(L, 214, 862, 88)
    marco(L)
    primer_plano(L)
    aire(L, .45)
    luz(L)
    flores(L)
    return L
