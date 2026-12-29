"""Cuerda Nueva, de la Caldera de Engranes, y Nido de Monedas, de Isla Draco."""
import cv2
import numpy as np

from lamina import (
    Lamina,
    MATERIAS,
    Materia,
    TAU,
    Zona,
    caja,
    curva,
    densa,
    elipse,
    espejo,
    gira,
    materia,
    normales,
    rampa,
    vuelta,
)
from naturaleza import corteza, de_tabla
from orfebre import GEMAS, Torno, borde, grabado, torneado, tubos
from vidrio import (
    Liquido,
    Vidrio,
    arco_de_abajo,
    boca_de_frasco,
    cincho,
    corcho_adentro,
    cuello_de_vidrio,
    engrane,
    poligono,
    remache,
    silueta,
)
from adornos import cadena, collar, dije, lazada, vuelta_de_cordel

MATERIAS.update({
    'dragon': Materia(['#1c1454', '#33268a', '#4e3bb8', '#7058de', '#9d8af6', '#ddd4ff'],
                      contraste=1.1,
                      brillo=.35,
                      fino=20,
                      rebote='#ff9ad0',
                      fuerza_rebote=.3,
                      tinta='#1a1040',
                      escalones=.35,
                      agua=.03),
    'panza': Materia(['#a86a34', '#d49a58', '#f0c88c', '#fde4b4', '#fff4d8', '#ffffff'],
                     brillo=.15,
                     fino=16,
                     tinta='#5a3018',
                     escalones=.35,
                     agua=.02),
})


def hojita_(x, y, r):
    """Hoja acostada, el sello de la casa, para grabar en los metales."""
    return curva([(x - r, y), (x - r * .2, y - r * .52), (x + r, y), (x - r * .2, y + r * .52)], True, 12, picos=(0, 2))


def cuerda(px=1000):
    """Cuerda Nueva: cilindro de vidrio ámbar con un resorte adentro y su llave de cuerda al costado."""
    L = Lamina(1000, 1200, px, semilla=11)
    cx, r = 440, 226
    # llave de cuerda: nace de un botón remachado en el costado
    eje_y = 772
    L.cinta(np.array([[cx + r - 6, eje_y], [cx + r + 118, eje_y]], float), [30, 30], 'laton', 4, None)
    o1, o2 = elipse(cx + r + 176, eje_y - 80, 36, 34), elipse(cx + r + 176, eje_y + 80, 36, 34)
    zl = L.mancha(elipse(cx + r + 176, eje_y - 80, 76, 72),
                  elipse(cx + r + 176, eje_y + 80, 76, 72),
                  caja(cx + r + 100, eje_y - 40, 112, 80, 22),
                  menos=[o1, o2])
    L.sombra(zl, 4, 8, 6, .4)
    L.pinta(zl, L.infla(zl, .8), 'laton', filo=(5, .14, .14))
    grabado(L, hojita_(cx + r + 176, eje_y, 26), 2.4, 'laton', zl, cerrada=True, punta=None)
    grabado(L, np.array([[cx + r + 150, eje_y], [cx + r + 206, eje_y]], float), 2.0, 'laton', zl)
    borde(L, zl, 5, materia('laton').tinta)
    for c in (-80, 80):
        L.tinta(elipse(cx + r + 176, eje_y + c, 56, 53, de=150, a=330), 3, '#fff8dc', punta=(.4, .4), opaco=.75, dentro=zl)
    # cuerpo
    perfil = np.concatenate([
        curva([(70, 262), (70, 372), (92, 408), (170, 436), (r, 492), (r + 2, 560)], n=14), [(r + 2, 700), (r + 2, 1040)],
        arco_de_abajo(r + 2, 1058)
    ])
    V = Vidrio(L, silueta(cx, perfil), 'ambar', 24)
    V.cuerpo()
    Q = Liquido(V, 560, ['#5a2206', '#a4500f', '#e08a2e', '#f8b954', '#ffe29a', '#fffbe6'], k=.14)
    Q.cuerpo(.32)
    Q.remolinos([([(-.9, .75), (-.4, .62), (.2, .70), (.9, .50)], 80, '#ffe9a8', .45)])
    Q.base(.72, 26)
    # resorte dorado, sumergido
    t = np.linspace(0, 1, 700)
    vueltas = 6.5
    a = TAU * vueltas * t + .6
    R = 104
    helice = np.stack([cx + R * np.sin(a), 640 + 372 * t + .15 * R * np.cos(a), R * np.cos(a)], 1)
    tubos(L, [(helice, 12)], 'oro-claro', 2.8, (4, 10, 8, .4), .30, .22)
    velo = Zona(L, Q.z.x0, Q.z.y0, Q.z.m)
    L.pon(velo, '#f09a34', .20)
    Q.superficie()
    Q.animos(9, 8, 26, 6, '#fff6cc')
    corcho_adentro(V, cx, 262, 50, 40, 'cobre')
    V.canto()
    V.ventana(590, 930, -1, 14, 40)
    V.ventana(960, 1010, -1, 16, 28, .6)
    V.ventana(600, 980, 1, 12, 11, .55)
    V.contorno(6)
    # aros de cobre
    cincho(L, cx, 488, r + 2, 48, remaches=7)
    cincho(L, cx, 1022, r + 2, 52, remaches=7)
    cincho(L, cx, eje_y - 15, r + 2, 30, remaches=0, gordo=5, tinta=3.4)
    # botón de donde sale la llave
    L.forma(poligono([(cx + r - 34, eje_y - 44), (cx + r + 22, eje_y - 36), (cx + r + 22, eje_y + 36), (cx + r - 34, eje_y + 44)], 12),
            'cobre',
            vol='placa',
            bisel=12,
            tinta=4,
            sombra=(3, 7, 6, .5))
    for y in (-25, 25):
        remache(L, cx + r - 16, eje_y + y, 7)
    # tapón de rosca con su engrane
    for k, y in enumerate((300, 272, 244)):
        torneado(L, Torno(cx, curva([(78, y), (88, y + 7), (88, y + 20), (78, y + 27)], n=8), .15), 'cobre', tinta=3.6, sombra=(0, 6, 5, .4))
    torneado(L, Torno(cx, [(60, 216), (76, 224), (78, 244)], .15), 'cobre', tinta=3.6, sombra=None)
    engrane(L, cx, 196, 104, 13, 26, .22, hueco=.40)
    K = Torno(cx, [(74, 340), (76, 400)], .15)
    for y in (362, 376):
        vuelta_de_cordel(L, K, y, 14)
    c = K.punto(K.en(369), 18)
    dije(L, c, c[0] + 10, c[1] + 176, 'corazon', 44)
    lazada(L, c, 104, 14, giro=4, semilla=4)
    return L.encuadra(.04)


ORO_ROSADO = ['#8a3040', '#cf5f5c', '#f58f68', '#ffb878', '#ffdca4', '#fff6e2']


def moneda_acostada(L, x, y, r, k=.36, giro=0, sombra=(2, 5, 4, .45)):
    """Moneda lisa echada: su canto acordonado, su cara con el borde realzado y su luz."""
    alto = r * .24
    f = lambda p: gira(p, giro, (x, y))
    cara, abajo = elipse(x, y, r, r * k), elipse(x, y + alto, r, r * k)
    puente = np.array([[x - r, y], [x + r, y], [x + r, y + alto], [x - r, y + alto]], float)
    z = L.mancha(f(abajo), f(puente), f(cara))
    if sombra:
        L.sombra(z, *sombra)
    X = z.xy[0]
    c = np.cos(np.radians(giro))
    s = np.clip((X - x) / (r * max(c, .3)), -.98, .98)
    L.pinta(z, np.dstack([s, np.full_like(s, .22), np.sqrt(1 - s * s)]).astype(np.float32), 'oro', -.02)
    for g in np.linspace(-80, 80, 19):
        b = np.array([[x + r * np.sin(np.radians(g)), y + r * k * np.cos(np.radians(g))]])
        L.tinta(f(np.vstack([b + [0, 2], b + [0, alto]])), 1.5, materia('oro').tinta, punta=None, dentro=z, opaco=.5)
    borde(L, z, 3.6, materia('oro').tinta)
    zc = L.mancha(f(cara))
    N = L.placa(zc, r * .13, .9)
    L.pinta(zc, (N + np.array([0, .10, 0], np.float32)).astype(np.float32), 'oro-claro', -.09)
    L.tinta(f(cara), 2.4, materia('oro').tinta, cerrada=True, vivo=.2)
    d = elipse(x, y, r * .72, r * .72 * k)
    L.tinta(f(d), 2.2, materia('oro').tinta, cerrada=True, vivo=0, opaco=.75)
    L.tinta(f(elipse(x, y + 2, r * .70, r * .70 * k, de=20, a=150)), 2, '#fffbe0', opaco=.8)
    L.pon(
        L.mancha(
            f(
                curva([(x - r * .46, y - r * k * .02), (x - r * .12, y - r * k * .50), (x + r * .06, y - r * k * .42),
                       (x - r * .32, y + r * k * .16)], True, 6))), '#ffffff', .7)


def huevo(cx, y0, y1, ancho, n=160):
    """Silueta de huevo: más gordo de abajo."""
    t = np.linspace(0, TAU, n, endpoint=False)
    y = (y0 + y1) / 2 - (y1 - y0) / 2 * np.cos(t)
    s = (y - y0) / (y1 - y0)
    return np.stack([cx + ancho * np.sin(t) * (.80 + .36 * s - .16 * s * s), y], 1)


def facetas(L, V, cx, y0, y1, ancho, filas=7, semilla=4):
    """Tallado del cristal: rombos que siguen la curva del huevo, cada cara con su luz."""
    r = np.random.default_rng(semilla)
    lados = 12

    def p(i, j):
        s = np.clip(i / filas, 0, 1)
        a = np.pi * (.06 + .90 * s)
        g = np.radians(-90 + 180 * (j + .5 * (i % 2)) / (lados / 2))
        y = (y0 + y1) / 2 - (y1 - y0) / 2 * np.cos(a)
        q = (y - y0) / (y1 - y0)
        R = ancho * np.sin(a) * (.80 + .36 * q - .16 * q * q)
        return np.array([cx + R * np.sin(np.clip(g, -np.pi / 2, np.pi / 2)), y + .10 * R * np.cos(np.clip(g, -np.pi / 2, np.pi / 2))])

    caras = []
    for i in range(filas):
        for j in range(-1, lados // 2 + 1):
            if i % 2 == 0:
                caras += [[p(i, j), p(i, j + 1), p(i + 1, j)], [p(i + 1, j - 1), p(i + 1, j), p(i, j)]]
            else:
                caras += [[p(i, j), p(i, j + 1), p(i + 1, j + 1)], [p(i + 1, j), p(i + 1, j + 1), p(i, j)]]
    caras = [np.array(q) for q in caras if abs(vuelta(np.array(q))) > 40]
    c = np.array([cx, (y0 + y1) / 2])
    for q in caras:
        d = (q.mean(0) - c) / [ancho, (y1 - y0) / 2]
        luz = -(d[0] * .60 + d[1] * .74) + r.uniform(-.36, .36)
        z = L.mancha(q, margen=2)
        L.pon(z, '#fff4f4' if luz > 0 else '#5a1f7a', min(.05 + .40 * luz, .46) if luz > 0 else min(.03 - .20 * luz, .20), dentro=V.hueco)
    for q in caras:
        L.tinta(np.vstack([q, q[:1]]), 2, '#f1e8ff', punta=None, dentro=V.hueco, opaco=.42)


def nido(px=1000):
    """Nido de Monedas: huevo de cristal tallado sobre un nido de monedas lisas, abrazado por una cola de dragón."""
    L = Lamina(1100, 1300, px, semilla=41)
    cx, y0, y1, ancho = 550, 410, 1050, 262
    r = np.random.default_rng(12)
    fila = lambda R, y, k, n, a, b, talla: [(cx + R * np.sin(np.radians(g)) + r.normal(0, 6), y + k * R * np.cos(np.radians(g)) + r.normal(0, 5),
                                             talla * r.uniform(.94, 1.06), r.uniform(-13, 13)) for g in np.linspace(a, b, n)]
    # el nido por detrás: tres vueltas de monedas, cada una sobre la de abajo
    for R, y, n, talla in ((330, 1040, 9, 78), (306, 1000, 8, 74), (282, 962, 7, 70)):
        for x, y_, t, g in sorted(fila(R, y, .22, n, 100, 260, talla), key=lambda q: q[1]):
            moneda_acostada(L, x, y_, t, giro=g)
    # la cola nace detrás del huevo y le da la vuelta por delante
    cola = curva([(600, 760), (760, 742), (886, 792), (938, 890), (900, 984), (800, 1040), (650, 1066), (480, 1058), (320, 1012), (206, 920),
                  (164, 800), (176, 684), (212, 590)],
                 n=26)
    corte = int(np.argmin(np.linalg.norm(cola - [938, 890], axis=1)))
    gordo = np.interp(np.linspace(0, 1, len(cola)), [0, .25, .55, .85, 1], [104, 100, 88, 56, 26])
    cola_de_dragon(L, cola[:corte + 30], gordo[:corte + 30], punta=False)
    # huevo de cristal
    fuera = huevo(cx, y0, y1, ancho)
    V = Vidrio(L, fuera, 'morado', 24)
    V.cuerpo(sombra=(3, 10, 10, .5))
    Q = Liquido(V, 640, ORO_ROSADO, k=.13)
    Q.cuerpo(.34, (-.10, .40))
    Q.remolinos([([(-.80, .40), (-.40, .62), (.10, .40), (.50, .22), (.84, .40)], 70, '#fff0c8', .6),
                 ([(-.60, .78), (-.05, .70), (.50, .60)], 54, '#ff9fb4', .45)])
    Q.superficie()
    Q.animos(10, 9, 40, 6, '#fff3d0', (5, 13))
    L.pon(Zona(L, V.z.x0, V.z.y0, (V.hueco.m * .10).astype(np.float32)), '#8a5ce0')
    facetas(L, V, cx, y0, y1, ancho - 6)
    V.canto()
    V.ventana(500, 800, -1, 10, 34, .7)
    V.ventana(620, 860, 1, 12, 12, .5)
    V.contorno(6)
    L.destello(cx - 128, 560, 34, '#ffffff')
    # cuello, tapón de garra y cadenita de plata
    cuello = curva([(66, 268), (64, 350), (70, 392), (98, 428), (124, 446)], n=12)
    T, z = cuello_de_vidrio(L, cx, cuello, 'morado')
    boca_de_frasco(L, cx, 262, 68, 'morado', 34, 15)
    garra_en(L, cx, 268)
    # el nido por delante, abrazando la base
    for R, y, n, talla in ((262, 962, 7, 66), (292, 1000, 8, 72), (322, 1040, 9, 76)):
        for x, y_, t, g in sorted(fila(R, y, .26, n, -84, 84, talla), key=lambda q: q[1]):
            moneda_acostada(L, x, y_, t, giro=g)
    for x, y, t, g in ((262, 1150, 58, -16), (846, 1146, 60, 14), (930, 1112, 50, -8)):
        moneda_acostada(L, x, y, t, giro=g)
    cola_de_dragon(L, cola[corte - 30:], gordo[corte - 30:], punta=True, nace=.05)
    lista = collar(cx, 352, 72, largo=24, ancho=16) + [(p + [0, 0, 8], g) for p, g in collar(cx, 378, 78, largo=24, ancho=16)]
    lista += cadena(curva([(604, 392), (618, 420), (628, 456)], n=12), 90, largo=22, ancho=15)
    tubos(L, lista, 'plata', 2.2, (3, 7, 5, .5), .25)
    dije(L, (629, 462), 632, 536, 'moneda', 46, 'plata', 'plata')
    for x, y, q in ((180, 560, 18), (900, 620, 20), (820, 420, 14), (300, 400, 13), (960, 1010, 16), (250, 1090, 14)):
        L.destello(x, y, q, '#ffe9a0')
    return L.encuadra(.035)


def garra(L, cx):
    """Cuatro dedos de piedra con nudillos y uña, y el cristal que aprietan. Se posa en y = 342 con cx = 500."""
    lados = lambda p, lado: np.array(p, float) if lado > 0 else espejo(np.array(p, float), cx)
    base = Torno(cx, curva([(66, 286), (92, 292), (100, 310), (96, 330), (82, 342)], n=12), .13)

    def dedo(puntos, ancho, atras=False, s=0):
        eje = curva(puntos, n=16)
        z = corteza(L, eje, ancho, 'garra', 4, None if atras else (4, 7, 6, .5), vetas=0, sube=-.12 if atras else 0, nace=0 if atras else .26)
        n = normales(z.eje)
        for a in (.30, .44, .58, .72):
            i = int(a * (len(z.eje) - 1))
            w = z.w[i]
            t = np.array([n[i][1], -n[i][0]])
            q = curva([z.eje[i] - n[i] * w * .98, z.eje[i] + t * w * .42, z.eje[i] + n[i] * w * .98], n=8)
            L.tinta(q + t * 2.4, 2.4, de_tabla('garra', .85), dentro=z, opaco=.5, punta=(.2, .2))
            L.tinta(q, 2.8, materia('garra').tinta, dentro=z, punta=(.1, .1))
        return z

    for lado in (-1, 1):
        dedo(lados([(530, 300), (560, 250), (562, 190), (536, 132)], lado), [40, 44, 34, 6], True)
    # cristal
    p = np.array([(500, 88), (548, 142), (560, 214), (540, 286), (460, 286), (440, 214), (452, 142)], float)
    zc = L.mancha(p)
    tabla = rampa(GEMAS['amatista'])
    caras = [([(500, 88), (452, 142), (484, 160)], .88), ([(500, 88), (484, 160), (524, 152)], .74), ([(500, 88), (524, 152), (548, 142)], .42),
             ([(452, 142), (440, 214), (474, 236), (484, 160)], .70), ([(484, 160), (474, 236), (526, 244), (524, 152)], .55),
             ([(524, 152), (526, 244), (560, 214), (548, 142)], .30), ([(440, 214), (460, 286), (474, 236)], .46),
             ([(474, 236), (460, 286), (540, 286), (526, 244)], .66), ([(526, 244), (540, 286), (560, 214)], .22)]
    for q, t in caras:
        f = L.mancha(np.array(q, float))
        y = f.xy[1]
        L.pon(f, tabla[(np.clip(t + .10 * np.sin((y - 88) / 34), 0, 1) * 511).astype(int)])
    for q, _ in caras:
        L.tinta(np.array(q + q[:1], float), 1.8, tabla[470], punta=None, dentro=zc, opaco=.75)
    L.pon(L.mancha(np.array([(462, 150), (474, 160), (466, 214), (454, 200)], float)), '#ffffff', .75, dentro=zc)
    L.tinta(densa(p, True), 4.4, '#2a1830', cerrada=True, vivo=.45)
    torneado(L, base, 'garra', tinta=4.6, sombra=(0, 8, 6, .5), aros=[base.en(326)])
    dedo(lados([(566, 316), (606, 262), (604, 186), (556, 120)], -1), [42, 50, 40, 5])
    dedo(lados([(566, 316), (606, 262), (604, 186), (556, 120)], 1), [42, 50, 40, 5])
    dedo([(500, 334), (503, 290), (502, 246), (498, 190)], [44, 48, 36, 5])


def garra_en(L, cx, y, k=.84):
    """La garra de piedra, a la medida de la boca de un frasco."""
    capa = L.capa()
    garra(capa, 500)
    dx, dy = cx - 500 * k, y - 342 * k
    e = L.e
    capa.c = cv2.warpAffine(capa.c, np.float32([[k, 0, dx * e], [0, k, dy * e]]), (L.W, L.H), flags=cv2.INTER_AREA)
    capa.caja = (0, 0, L.W, L.H)
    L.pega(capa)


def cola_de_dragon(L, eje, ancho, punta=True, nace=0.0):
    """Cola con lomo de escamas, panza de anillos, púas de oro y remate de pica."""
    eje = np.asarray(eje, float)
    n = normales(eje)
    lomo = np.sign(np.mean(np.sum(n * (eje - eje.mean(0)), 1))) or 1                                                                         # hacia afuera de la vuelta
    largo = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(eje, axis=0), axis=1))])
    if punta:                                                                                                                                # la pica, unida al último tramo
        t = eje[-1] - eje[-8]
        t /= np.linalg.norm(t)
        m = np.array([-t[1], t[0]])
        g = lambda p: np.array([eje[-1] + t * a + m * b for a, b in p])
        pica = curva(g([(-14, 8), (14, 16), (-2, 62), (40, 54), (84, 28), (132, 0), (84, -28), (40, -54), (-2, -62), (14, -16), (-14, -8)]),
                     True,
                     12,
                     picos=(1, 2, 5, 8, 9))
        zp = L.forma(pica, 'panza', tinta=4.4, sombra=(3, 7, 6, .45), sube=-.08)
        L.tinta(g([(6, 0), (50, 0), (110, 0)]), 3, materia('panza').tinta, punta=(.1, .6), dentro=zp, opaco=.7)
        for b in (-1, 1):
            L.tinta(curva(g([(30, b * 4), (34, b * 24), (24, b * 44)]), n=8), 2.4, materia('panza').tinta, punta=(.1, .6), dentro=zp, opaco=.6)
    paso_, d = 46, 18.0
    while d < largo[-1] - 14:                                                                                                                # púas a lo largo del lomo
        i = int(np.argmin(np.abs(largo - d)))
        w = ancho[i]
        t = np.gradient(eje, axis=0)[i]
        t /= np.linalg.norm(t)
        b = eje[i] + n[i] * lomo * w * .40
        h = w * .46 + 6
        q = curva([
            b - t * h * .62, b + n[i] * lomo * h * .55 - t * h * .05, b + n[i] * lomo * h * 1.02 + t * h * .52,
            b + n[i] * lomo * h * .30 + t * h * .52, b + t * h * .62
        ],
                  True,
                  8,
                  picos=(0, 2, 4))
        L.forma(q, 'oro-claro', tinta=3, sombra=(2, 5, 4, .4), filo=(4, .12, .16))
        d += paso_ * (.45 + .55 * w / 100)
    z = L.cinta(eje, ancho, 'dragon', 4.8, (4, 10, 9, .5), filo=(6, .10, .16), nace=nace, tapas=(True, True))
                                                                                                                                             # panza: la mitad de adentro, en anillos
    lado = lambda f: eje - n * lomo * (ancho * f)[:, None]
    zb = L.mancha(np.concatenate([lado(.16), lado(.56)[::-1]]))
    N, _, _ = L.tubo(zb, eje, ancho)
    L.pinta(zb, N, 'panza', -.02, dentro=z)
    L.tinta(lado(.16), 3, materia('dragon').tinta, punta=(.1, .1), dentro=z, opaco=.85)
    d = 10.0
    while d < largo[-1]:
        i = int(np.argmin(np.abs(largo - d)))
        j = min(i + 5, len(eje) - 1)
        L.tinta(curva([lado(.16)[i], lado(.36)[j], lado(.54)[i]], n=8), 2.4, materia('panza').tinta, punta=(.1, .3), dentro=zb, opaco=.75)
        d += max(ancho[i] * .30, 11)
                                                                                                                                             # escamas del lomo
    d, fila_ = 16.0, 0
    while d < largo[-1] - 8:
        i = int(np.argmin(np.abs(largo - d)))
        w = ancho[i]
        t = np.gradient(eje, axis=0)[i]
        t /= np.linalg.norm(t)
        for f in ((.02, .27) if fila_ % 2 else (.145, .37)):
            c = eje[i] + n[i] * lomo * w * f
            a = np.degrees(np.arctan2(t[1], t[0]))
            q = elipse(*c, w * .115, w * .105, giro=a, de=-88, a=88, n=20)
            L.tinta(q + [1.5, 2], 2.4, de_tabla('dragon', .86), punta=(.3, .3), dentro=z, opaco=.55)
            L.tinta(q, 2.4, materia('dragon').tinta, punta=(.3, .3), dentro=z, opaco=.75)
        d += w * .17
        fila_ += 1
    return z
