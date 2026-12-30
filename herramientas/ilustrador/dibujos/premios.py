"""Lo que se gana en el Salón de la fama y en la Gran Colección: tres copas, la corona, la escarapela, el podio y los cuatro pedestales."""
import numpy as np

import materiales  # noqa: F401 (registra metales, telas y maderas)
from lamina import MATERIAS, Lamina, Materia, caja, curva, elipse, gira, materia
from naturaleza import Hoja, hoja
from orfebre import GEMAS, Torno, boca, borde, cristal, estrella, gallones, gema, perla, torneado

K = .16
GEMAS.setdefault('diamante', ['#0f5f9c', '#2f90cc', '#62bdee', '#9ce0ff', '#d2f4ff', '#ffffff'])
GEMAS.setdefault('rubi', ['#5a0416', '#9a0f2c', '#dc2c4a', '#ff6478', '#ffb0b4', '#fff0ee'])
MATERIAS.setdefault('pintado-verde', Materia(['#14523a', '#1f7450', '#2f9a68', '#52bb84', '#8edcae', '#e0ffe8'], brillo=.14, rebote='#ffe08a', tinta='#0c3424', escalones=.35, agua=.05))
MATERIAS.setdefault('pintado-celeste', Materia(['#23659c', '#3688c4', '#58aae2', '#84c8f6', '#b8e2ff', '#f0faff'], brillo=.14, rebote='#ffe08a', tinta='#173f66', escalones=.35, agua=.05))
MATERIAS.setdefault('plata-clara', Materia(['#565d7e', '#8088a8', '#a9b1cc', '#ced5e6', '#ecf0f9', '#ffffff'], metal=.42, brillo=.6, fino=28, rebote='#c9b0ff', tinta='#2a2c48', escalones=.22, agua=0))
ESMALTES = {
    'oro-vivo': Materia(['#0c4a34', '#13694a', '#1f8f62', '#3cb57e', '#86dcae', '#e6fff0'], brillo=.6, fino=26, rebote='#ffe08a', tinta='#08301f', escalones=.25),
    'plata-clara': Materia(['#1c2f7e', '#2b48ac', '#4169d8', '#6f97f4', '#aecbff', '#f0f6ff'], brillo=.6, fino=26, rebote='#c9b0ff', tinta='#121e54', escalones=.25),
    'bronce': Materia(['#6a1626', '#94233a', '#c23c50', '#e3666c', '#f8a69a', '#ffece2'], brillo=.6, fino=26, rebote='#ffd08a', tinta='#480c1a', escalones=.25),
}
CLARO = {'oro-vivo': 'oro-claro', 'plata-clara': 'plata-clara', 'bronce': 'bronce'}


def en_el_torno(T, altura, giro, puntos):
    """Lleva una figura plana (medidas del dibujo, alrededor de 0, 0) a la vuelta de una pieza torneada."""
    p = np.asarray(puntos, float)
    r = np.interp(T.en(altura), np.linspace(0, 1, len(T.R)), T.R)
    v = np.array([T.en(altura + y) for y in p[:, 1]])
    return T.punto(v, giro + np.degrees(p[:, 0] / r))


def huella(L, f, k, mat, tinta=4.0, sombra=(1, 4, 3, .3), dentro=None):
    """Huellita de cuatro dedos y palma. `f` la pone en su lugar; mide unas dos `k`."""
    for x, y, a, b, g in ((-.74, -.10, .24, .32, -24), (-.28, -.62, .25, .35, -7), (.28, -.62, .25, .35, 7), (.74, -.10, .24, .32, 24)):
        L.forma(f(elipse(x * k, y * k, a * k, b * k, g)), mat, tinta=tinta, sombra=sombra, dentro=dentro)
    palma = np.array([(0, .02), (.36, .16), (.62, .52), (.60, .86), (.30, .94), (0, .86), (-.30, .94), (-.60, .86), (-.62, .52), (-.36, .16)]) * k
    L.forma(f(curva(palma, True, 10)), mat, tinta=tinta, sombra=sombra, dentro=dentro)


# ---------- copas ----------


def _asa(L, lado, mat, tinta):
    """El asa es una rama con hojas: sale del labio, da la vuelta y vuelve a entrar en la panza."""
    f = lambda p: np.asarray(p, float) * [lado, 1] + [500, 0]
    for rabo, punta, ancho, comba in (((286, 268), (452, 170), 96, -.14), ((342, 372), (470, 392), 82, .16), ((264, 474), (366, 566), 74, .16)):
        h = Hoja(f([rabo])[0], f([punta])[0], ancho, comba=comba * lado, nervios=5)
        hoja(L, h, mat, tinta=tinta * .8, sombra=(2, 8, 7, .35), relieve=.22)
    eje = curva(f([(168, 268), (238, 236), (310, 262), (342, 336), (322, 420), (254, 486), (150, 506)]), n=18)
    L.cinta(eje, [30, 36, 38, 38, 36, 32, 28], mat, tinta=tinta, sombra=(3, 10, 8, .35), filo=(5, .12, .14))
    perla(L, *f([(338, 322)])[0], 19, CLARO[mat], tinta * .7)
    perla(L, *f([(300, 452)])[0], 17, CLARO[mat], tinta * .7)


def _copa(px, mat, semilla, tinta=5.6):
    L = Lamina(1000, 1000, px, semilla=semilla)
    esmalte, claro = ESMALTES[mat], CLARO[mat]
    for lado in (-1, 1):
        _asa(L, lado, mat, tinta)
    P = Torno(500, [(168, 838), (178, 850), (178, 902), (186, 912), (186, 928), (172, 936)], K)                    # peana de madera
    z = torneado(L, P, 'madera-oscura', tinta, sombra=(4, 12, 10, .3), aros=(P.en(852), P.en(906)))
    placa = L.forma(en_el_torno(P, 878, 0, caja(-62, -17, 124, 34, 12)), claro, vol='placa', bisel=6, tinta=tinta * .6, sombra=(1, 4, 3, .4), dentro=z)
    for x in (-48, 48):
        L.pon(L.mancha(en_el_torno(P, 878, 0, elipse(x, 0, 4.5))), materia(claro).tinta, .8, dentro=placa)
    pie = Torno(500, np.concatenate([[(30, 596), (52, 610), (60, 628), (52, 646), (28, 660)],
                                     curva([(26, 668), (32, 716), (58, 762), (108, 796), (146, 812)], n=14), [(152, 818), (152, 836), (140, 842)]]), K)
    torneado(L, pie, mat, tinta, sombra=(3, 10, 8, .4), aros=(pie.en(664), pie.en(816)))
    for g in np.linspace(-66, 66, 7):                                                                                # gajos del nudo
        L.tinta(pie.punto(np.linspace(pie.en(612), pie.en(645), 12), g), tinta * .5, materia(mat).tinta, opaco=.6, punta=(.3, .3))
    T = Torno(500, np.concatenate([[(212, 214), (216, 222), (216, 244), (204, 252)],
                                   curva([(200, 262), (196, 330), (184, 412), (148, 498), (92, 556), (34, 588)], n=18), [(26, 598)]]), K)
    z = torneado(L, T, mat, tinta, sombra=(2, 12, 10, .4), aros=(T.en(252),))
    gallones(L, T, z, mat, T.en(486), T.en(584), n=9, tinta=tinta * .6)
    for g in np.linspace(-84, 84, 25):
        x, y = T.punto(T.en(480), g)
        perla(L, x, y, 6.5 * max(np.cos(np.radians(g)), .45), claro, tinta * .35, None)
    for s in (-1, 1):                                                                                               # laurel labrado que abraza el medallón
        tallo = np.array([(s * x, y) for x, y in ((62, 88), (100, 68), (128, 26), (138, -24), (128, -74))], float)
        L.tinta(en_el_torno(T, 366, 0, curva(tallo)), tinta * .9, materia(mat).tinta, dentro=z, punta=(.2, .4), opaco=.75)
        for x, y, g, t in ((70, 86, 0, 38), (106, 60, -28, 42), (130, 20, -56, 46), (138, -26, -80, 46), (128, -68, -104, 44)):
            for lado, abre in ((1, 24), (-1, -40)):
                h = Hoja((0, 0), gira([(t, 0)], g + abre)[0], t * .44, comba=.10 * lado, nervios=3)
                q = L.forma(en_el_torno(T, 366, 0, (h.orilla + [x, y]) * [s, 1]), claro, tinta=tinta * .42, sombra=(1, 3, 2, .35), dentro=z, sube=.06)
                L.tinta(en_el_torno(T, 366, 0, (h.eje[6:76] + [x, y]) * [s, 1]), tinta * .3, materia(mat).tinta, dentro=q, punta=(.1, .7), opaco=.8)
    m = L.forma(en_el_torno(T, 366, 0, elipse(0, 0, 92)), claro, vol='placa', bisel=9, tinta=tinta * .8, sombra=(2, 7, 6, .4))
    L.forma(en_el_torno(T, 366, 0, elipse(0, 0, 74)), esmalte, vol='placa', bisel=8, tinta=tinta * .6, sombra=None, dentro=m)
    estrella(L, 500, 398, 66, claro, tinta * .75, hondo=.54, sombra=(2, 6, 5, .45))
    boca(L, 500, 214, 212, 17, K, mat_aro=claro, mat_dentro=mat, tinta=tinta * .8, hondo=.75)
    L.tinta(elipse(500, 214, 212, 212 * K, de=180, a=360), tinta, materia(mat).tinta, punta=(.02, .02))
    L.brillo(np.array([T.punto(v, -52) for v in np.linspace(.12, .56, 14)]), 13, '#ffffff', .55)
    for x, y, r in ((286, 236, 34), (690, 566, 22), (596, 900, 16)):
        L.destello(x, y, r, '#ffffff')
    return L.encuadra(fijo=(.945, 500, 524))


def copa_oro(px=1024):
    """Primer lugar: copa dorada con asas de rama, hojas y una estrella sobre esmalte verde."""
    return _copa(px, 'oro-vivo', 301)


def copa_plata(px=1024):
    """Segundo lugar: la misma copa en plata, con esmalte azul."""
    return _copa(px, 'plata-clara', 302)


def copa_bronce(px=1024):
    """Tercer lugar: la misma copa en bronce, con esmalte granate."""
    return _copa(px, 'bronce', 303)


# ---------- la corona y la escarapela ----------


def corona_campeon(px=1024):
    """Corona pequeña de cinco puntas: hojas en el aro, un rubí al frente y una estrella en la punta de en medio."""
    L = Lamina(1000, 1000, px, semilla=304)
    cx, r, y0, y1, k, mat, tinta = 500, 292, 668, 566, .20, 'oro-vivo', 7
    puntas = np.arange(0, 360, 40)

    def alto(g):
        d = np.abs((np.asarray(g, float) + 20) % 40 - 20) / 20
        return 52 + 178 * (1 - d)**1.7

    def pared(g, h):
        """De la vuelta y la altura al dibujo: la corona se abre un poco hacia arriba."""
        g, h = np.radians(np.asarray(g, float)), np.asarray(h, float)
        q = r + h * .16
        return np.stack([cx + q * np.sin(g), y1 - h + k * q * np.cos(g)], -1)

    g = np.linspace(90, 270, 361)
    atras = np.concatenate([pared(g, alto(g)), pared(g[::-1], -90)])
    L.forma(atras, mat, vol=(0, .25, 1), tinta=tinta, sombra=None, sube=-.24)
    for c in puntas[(puntas > 100) & (puntas < 260)]:
        perla(L, *pared(c, 232), 15, 'oro-claro', tinta * .6)
    g = np.linspace(-90, 90, 361)
    frente = np.concatenate([pared(g, alto(g)), pared(g[::-1], np.full(361, -4.0))])
    z = L.mancha(frente)
    L.sombra(z, 2, 10, 10, .45)
    X, Y = z.xy
    s = np.clip((X - cx) / (r + 22), -1, 1)
    N = L.placa(z, 13, .8) * [.8, .8, .6] + np.dstack([s, np.full_like(s, -.12), np.sqrt(1 - s * s * .96)])
    L.pinta(z, (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32), mat, filo=(6, .16, .14))
    L.tinta(frente, tinta, materia(mat).tinta, cerrada=True, vivo=.45)
    borde_ = np.linspace(-86, 86, 340)
    L.tinta(pared(borde_, alto(borde_) - 24), 4, materia(mat).tinta, dentro=z, opaco=.55, punta=(.03, .03))
    L.tinta(pared(borde_, alto(borde_) - 29), 3, '#fffbe0', dentro=z, opaco=.75, punta=(.03, .03))
    T = Torno(cx, [(r + 4, y1 - 4), (r + 10, y1 + 4), (r + 10, y0 - 12), (r + 4, y0), (r - 6, y0 + 4)], k)               # el aro
    z = T.zona(L)
    z.m = L.cruce(z, L.mancha(np.concatenate([T.aro(0), T.aro(1)[::-1]])))
    L.sombra(z, 1, 10, 8, .45)
    L.pinta(z, z.N, mat, filo=(6, .10, .12))
    for v in (T.en(y1 + 12), T.en(y0 - 18)):
        L.tinta(T.aro(v), tinta * .7, materia(mat).tinta, dentro=z, punta=(.1, .1))
    borde(L, z, tinta, materia(mat).tinta)
    medio = (y0 + y1) / 2 - 2
    for a in (-60, 60):
        s = np.sign(a)
        for t, d in ((1, -9), (-1, 9)):
            h = Hoja((0, 0), (46 * s * t, -6), 34, comba=.1 * s * t, nervios=3)
            q = L.forma(en_el_torno(T, medio + 3, a + d * s, h.orilla), 'olivo', tinta=3.2, sombra=(1, 4, 3, .4), dentro=z)
            L.tinta(en_el_torno(T, medio + 3, a + d * s, h.eje[4:80]), 2.4, materia('olivo').tinta, dentro=q, punta=(.1, .7))
    for a, t in ((-27, 21), (27, 21)):
        x, y = T.punto(T.en(medio), a)
        L.forma(elipse(x, y, t + 7), 'oro-claro', tinta=3.6, sombra=(1, 5, 4, .4))
        gema(L, elipse(x, y, t, n=8), 'zafiro', 3)
    x, y = T.punto(T.en(medio), 0)
    L.forma(elipse(x, y, 45, 40), 'oro-claro', tinta=4.4, sombra=(1, 6, 5, .45))
    gema(L, elipse(x, y, 34, 30, n=10), 'rubi', 3.6)
    for a in (-80, -40, 40, 80):
        perla(L, *pared(a, 242), 19, 'oro-claro', tinta * .65)
    x, y = pared(0, 236)
    estrella(L, x, y - 26, 70, 'oro-claro', tinta * .8, hondo=.55)
    for a in (-40, 0, 40):
        q = pared(a, 78)
        gema(L, np.array([(0, -30), (13, 0), (0, 24), (-13, 0)]) + q, 'esmeralda' if a else 'ambar', 3)
    L.destello(302, 330, 40, '#ffffff')
    L.destello(742, 412, 26, '#ffffff')
    return L.encuadra()


def _plisado(L, cx, cy, r0, r1, n, mat, tinta, sombra, sube=0.0):
    """Listón plisado en rueda: cada pliegue tiene su lado de luz y su lado de sombra."""
    a = np.linspace(0, 360, n * 8, endpoint=False)
    onda = np.abs(np.sin(np.radians(a) * n / 2))**.6
    fuera = np.stack([cx + (r1 - 13 + 13 * onda) * np.sin(np.radians(a)), cy - (r1 - 13 + 13 * onda) * np.cos(np.radians(a))], 1)
    z = L.mancha(fuera)
    L.sombra(z, *sombra)
    X, Y = z.xy
    ang = np.arctan2(X - cx, -(Y - cy))
    d = np.sin(ang * n)
    sale = np.stack([np.cos(ang), np.sin(ang)], -1) * d[..., None]
    N = np.dstack([sale[..., 0] * .75, sale[..., 1] * .75, np.full_like(X, .9)])
    N /= np.linalg.norm(N, axis=2, keepdims=True)
    L.pinta(z, N.astype(np.float32), mat, sube, filo=(5, .14, .14))
    for i in range(n):
        g = np.radians(i * 360 / n)
        u = np.array([np.sin(g), -np.cos(g)])
        L.tinta(np.array([[cx, cy] + u * r0, [cx, cy] + u * (r1 - 15)]), tinta * .6, materia(mat).tinta, dentro=z, punta=(.05, .5), opaco=.8)
    L.tinta(elipse(cx, cy, r1 - 26), 5, '#ffffff', cerrada=True, dentro=z, opaco=.5, vivo=0)
    L.tinta(fuera, tinta, materia(mat).tinta, cerrada=True, vivo=.4)
    return z


def liston_participa(px=1024):
    """Escarapela de listón plisado con una huellita al centro y dos colas."""
    L = Lamina(1000, 1000, px, semilla=305)
    tinta, cx, cy = 6.5, 500, 392
    for s, mat in ((-1, 'tela-celeste'), (1, 'tela-celeste')):
        f = lambda p: np.asarray(p, float) * [s, 1] + [cx, cy]
        q = curva(f([(-20, 120), (110, 90), (150, 240), (196, 380), (232, 520), (156, 476), (106, 556), (70, 420), (30, 280)]), True, 12, picos=(0, 1, 4, 5, 6))
        z = L.forma(q, mat, tinta=tinta, sombra=(3, 12, 10, .35), redondo=.5)
        for a, b in (((112, 150), (206, 494)), ((22, 200), (96, 520))):
            L.tinta(curva(f([a, ((a[0] + b[0]) / 2 - 2, (a[1] + b[1]) / 2 + 4), b])), 9, '#fff6d8', dentro=z, punta=None, opaco=.95)
            L.tinta(curva(f([a, ((a[0] + b[0]) / 2 - 2, (a[1] + b[1]) / 2 + 4), b])) + [5, 0], 2.4, materia(mat).tinta, dentro=z, punta=None, opaco=.6)
        L.tinta(curva(f([(70, 220), (104, 330), (120, 440)])), 7, materia(mat).tinta, dentro=z, opaco=.28, punta=(.3, .7))
    _plisado(L, cx, cy, 120, 300, 26, 'tela-celeste', tinta, (4, 14, 12, .4))
    _plisado(L, cx, cy, 120, 226, 22, 'tela-crema', tinta * .85, (2, 9, 8, .4))
    L.forma(elipse(cx, cy, 166), 'oro-vivo', vol='placa', bisel=15, tinta=tinta * .9, sombra=(2, 9, 8, .4))
    for i in range(28):
        g = np.radians(i * 360 / 28)
        perla(L, cx + 151 * np.sin(g), cy - 151 * np.cos(g), 6, 'oro-claro', 2, None)
    z = L.forma(elipse(cx, cy, 134), 'tela-crema', vol='placa', bisel=8, tinta=tinta * .7, sombra=(1, 4, 4, .35))
    L.tinta(elipse(cx, cy, 118), 3, '#e0a83c', cerrada=True, dentro=z, vivo=0, opaco=.9)
    huella(L, lambda p: np.asarray(p, float) + [cx, cy - 8], 78, 'tela-celeste', 5)
    L.destello(300, 214, 36, '#ffffff')
    L.destello(716, 560, 24, '#ffffff')
    return L.encuadra()


# ---------- podio y pedestales ----------


def podio(px=1600):
    """Podio de madera pintada, de tres escalones y sin números: el sitio los escribe en cada escudo."""
    L = Lamina(1600, 900, px, semilla=306)
    tinta, piso, fondo, ancho = 7, 850, 74, 456
    for cx, alto, mat, orla in ((1268, 270, 'pintado-celeste', 'tela-crema'), (332, 370, 'pintado-celeste', 'tela-crema'), (800, 560, 'pintado-verde', 'oro-vivo')):
        x0, x1, y0 = cx - ancho / 2, cx + ancho / 2, piso - alto
        frente = L.forma(caja(x0, y0, ancho, alto, 14), mat, vol='placa', bisel=10, tinta=tinta, sombra=(0, 14, 14, .34))
        n = 5                                                                                                       # tablas de pie, con su veta
        for i in range(n):
            a = x0 + i * ancho / n
            if i:
                L.tinta(np.array([(a, y0 + 8), (a, piso - 6)]), 4.6, materia(mat).tinta, dentro=frente, punta=None, opaco=.7)
                L.tinta(np.array([(a + 4, y0 + 8), (a + 4, piso - 6)]), 2.6, '#ffffff', dentro=frente, punta=None, opaco=.35)
            for j, d in enumerate((.3, .62)):
                y = y0 + 80 + (i * 67 + j * 113) % max(alto - 170, 40)
                L.tinta(curva([(a + ancho / n * d, y), (a + ancho / n * d + 5, y + 34), (a + ancho / n * d - 2, y + 76)]), 3, materia(mat).tinta, dentro=frente, opaco=.32, punta=(.4, .5))
        for y, h in ((piso - 46, 50), (y0 + 34, 40)):                                                               # zócalo y friso
            f = L.forma(caja(x0 - 8, y, ancho + 16, h, 8), orla, vol='placa', bisel=8, tinta=tinta * .8, sombra=(0, 6, 6, .35))
            for x in np.arange(x0 + 26, x1 - 10, (ancho - 52) / 8):
                m = (y + h / 2)
                L.pon(L.mancha(np.array([(x, m - 9), (x + 12, m), (x, m + 9), (x - 12, m)])), materia(mat).tabla[260], .95, dentro=f)
        tapa = np.array([(x0 - 10, y0), (x1 + 10, y0), (x1 - 12, y0 - fondo), (x0 + 12, y0 - fondo)])
        t = L.forma(tapa, 'madera-clara', vol=(-.05, -.42, .9), tinta=tinta, sombra=None, sube=.10)
        for q in np.linspace(0, 1, 8)[1:-1]:                                                                        # tablas que van al fondo
            L.tinta(np.array([tapa[0] + (tapa[1] - tapa[0]) * q, tapa[3] + (tapa[2] - tapa[3]) * q]), 3.2, materia('madera-clara').tinta, dentro=t, punta=None, opaco=.55)
        tope = L.forma(caja(x0 - 12, y0 - 6, ancho + 24, 44, 12), 'madera-clara', vol='placa', bisel=10, tinta=tinta, sombra=(0, 9, 8, .4))
        for i in range(6):
            x, y = x0 + 6 + i * ancho / 6, y0 + 8 + (i * 7) % 16
            L.tinta(curva([(x, y), (x + 32, y - 2), (x + 62, y + 2)]), 2.6, materia('madera-clara').tinta, dentro=tope, punta=(.4, .5), opaco=.45)
        k = {560: 1.3, 370: 1.08, 270: .84}[alto]
        ex, ey = cx, (y0 + 74 + piso - 46) / 2 + 4 * k
        f = lambda p: np.asarray(p, float) * k + [ex, ey]
        escudo = curva(np.array([(-78, -76), (0, -92), (78, -76), (76, 8), (46, 58), (0, 88), (-46, 58), (-76, 8)]), True, 12, picos=(0, 2, 5))
        L.forma(f(escudo), 'oro-vivo', vol='placa', bisel=11, tinta=tinta * .85, sombra=(2, 8, 7, .42))
        L.forma(f(escudo * .80), 'tela-crema', vol='placa', bisel=7, tinta=tinta * .55, sombra=None)
        for s in (-1, 1):
            for g, r in ((32, 1.0), (4, 1.12), (-26, 1.0)):
                a = f([(s * 82, 22)])[0]
                h = Hoja(a, a + np.array([s * np.cos(np.radians(g)), np.sin(np.radians(g))]) * 84 * k * r, 40 * k, comba=-.12 * s, nervios=4)
                hoja(L, h, 'olivo', tinta=tinta * .6, sombra=(2, 6, 5, .35))
            perla(L, *f([(s * 86, 22)])[0], 15 * k, 'cereza', tinta * .55)
    return L.encuadra(crece=(.86, 1.06))


def _pedestal(px, mat, semilla, motivo, tinta=6):
    L = Lamina(1000, 1000, px, semilla=semilla)
    k, claro = .24, CLARO.get(mat, mat)
    B = Torno(500, [(330, 716), (340, 728), (340, 780), (332, 790), (356, 798), (366, 812), (366, 850), (352, 862)], k)
    torneado(L, B, mat, tinta, sombra=None, aros=(B.en(791), B.en(845)))

    def cordon(y, r):
        T = Torno(500, [(r, y - 14), (r + 12, y - 6), (r + 14, y + 4), (r + 8, y + 14)], k)
        torneado(L, T, claro, tinta * .85, sombra=(0, 8, 7, .4))
        for g in np.linspace(-80, 80, 21):
            x, y_ = T.punto(.45, g)
            perla(L, x, y_, 9 * max(np.cos(np.radians(g)), .4), claro, tinta * .4, None)

    cordon(700, 290)
    F = Torno(500, curva([(290, 392), (256, 420), (240, 470), (238, 560), (246, 640), (264, 676), (276, 690)], n=12), k)
    z = torneado(L, F, mat, tinta, sombra=(0, 10, 10, .42))
    motivo(L, F, z, claro, tinta)
    cordon(404, 268)
    C = Torno(500, [(330, 296), (344, 304), (344, 346), (334, 356), (306, 372), (300, 384)], k)
    torneado(L, C, mat, tinta, sombra=(0, 14, 10, .45), aros=(C.en(347),))
    arriba = elipse(500, 296, 330, 330 * k)
    t = L.forma(arriba, mat, vol=(-.10, -.55, .8), tinta=tinta, sombra=None, sube=.10)
    L.tinta(elipse(500, 296, 286, 286 * k), tinta * .6, materia(mat).tinta, cerrada=True, dentro=t, opaco=.65, vivo=0)
    L.tinta(elipse(500, 299, 286, 286 * k), tinta * .5, '#ffffff', cerrada=True, dentro=t, opaco=.6, vivo=0)
    L.destello(292, 326, 34, '#ffffff')
    L.destello(706, 806, 24, '#ffffff')
    return L.encuadra(fijo=(.92, 500, 545))


def _con_hojas(L, T, z, claro, tinta):
    for g, t in ((-62, .92), (-31, 1), (0, 1.12), (31, 1), (62, .92)):
        for lado in (-1, 1):
            h = Hoja((0, 0), (lado * 50 * t, -92 * t), 52 * t, comba=.14 * lado, nervios=4)
            q = L.forma(en_el_torno(T, 640, g, h.orilla), claro, tinta=tinta * .6, sombra=(1, 5, 4, .4), dentro=z, sube=.05)
            L.tinta(en_el_torno(T, 640, g, h.eje[4:80]), tinta * .45, materia(claro).tinta, dentro=q, punta=(.1, .7))
        h = Hoja((0, 6), (0, -158 * t), 62 * t, comba=0, nervios=5)
        q = L.forma(en_el_torno(T, 640, g, h.orilla), claro, tinta=tinta * .7, sombra=(1, 6, 5, .45), dentro=z, sube=.08)
        L.tinta(en_el_torno(T, 640, g, h.eje[2:84]), tinta * .55, materia(claro).tinta, dentro=q, punta=(.1, .7))
        for i in range(1, 5):
            for lado in (1, -1):
                L.tinta(en_el_torno(T, 640, g, h.nervio(i, lado)), tinta * .32, materia(claro).tinta, dentro=q, punta=(.1, .6), opaco=.7)


def _con_lunas(L, T, z, claro, tinta):
    for g, t in ((-64, .8), (-32, .92), (0, 1.12), (32, .92), (64, .8)):
        luna = np.concatenate([elipse(0, 0, 58 * t, de=42, a=318, n=60), elipse(24 * t, 0, 45 * t, de=298, a=62, n=50)])
        L.forma(en_el_torno(T, 556, g, gira(luna, -16)), claro, tinta=tinta * .65, sombra=(1, 6, 5, .42), dentro=z, sube=.12)
        x, y = en_el_torno(T, 556, g, [(22 * t, -2)])[0]
        if abs(g) < 50:
            estrella(L, x, y, 24 * t, claro, tinta * .5, hondo=.5, sombra=(1, 3, 3, .35))
    for g in (-48, -16, 16, 48):
        for y in (466, 634):
            x, y_ = T.punto(T.en(y), g)
            perla(L, x, y_, 9, claro, tinta * .45, (1, 3, 2, .35))


def _con_flores(L, T, z, claro, tinta):
    for g, t in ((-64, .82), (-32, .94), (0, 1.14), (32, .94), (64, .82)):
        for lado in (-1, 1):
            for y in (74, 18):
                h = Hoja((0, y), (lado * 46 * t, y - 26), 27 * t, comba=.14 * lado, nervios=3)
                L.forma(en_el_torno(T, 560, g, h.orilla), 'oro-claro', tinta=tinta * .5, sombra=(1, 4, 3, .4), dentro=z)
        L.tinta(en_el_torno(T, 560, g, [(0, -20), (0, 40), (0, 98)]), tinta * 1.1, materia('oro-vivo').tinta, dentro=z, punta=(0, .4))
        for i in range(6):
            q = gira(elipse(0, -33 * t, 19 * t, 25 * t), i * 60)
            L.forma(en_el_torno(T, 526, g, q), 'oro-claro', tinta=tinta * .6, sombra=(1, 5, 4, .4), dentro=z, sube=.05)
        x, y = en_el_torno(T, 526, g, [(0, 0)])[0]
        perla(L, x, y, 17 * t * max(np.cos(np.radians(g)), .7), 'cereza', tinta * .55)


def pedestal_bronce(px=1024):
    """Pedestal de bronce, con un friso de hojas de acanto."""
    return _pedestal(px, 'bronce', 311, _con_hojas)


def pedestal_plata(px=1024):
    """Pedestal de plata, con lunas y luceros."""
    return _pedestal(px, 'plata-clara', 312, _con_lunas)


def pedestal_oro(px=1024):
    """Pedestal de oro, con flores de seis pétalos y su botón rojo."""
    return _pedestal(px, 'oro-vivo', 313, _con_flores)


def pedestal_diamante(px=1024):
    """Pedestal de diamante: tres cuerpos tallados en caras, con la luz por dentro."""
    L = Lamina(1000, 1000, px, semilla=314)
    k, tinta = .24, 6
    mesa = Materia(GEMAS['diamante'], brillo=.7, fino=30, rebote='#c9b0ff', tinta='#0b3f6e', escalones=.3, agua=0)
    cristal(L, Torno(500, [(316, 706), (350, 740), (362, 800), (344, 852)], k), 'diamante', vueltas=11, pisos=(0, .34, .74, 1), tinta=tinta, semilla=3, sombra=None)
    L.forma(elipse(500, 706, 316, 316 * k), mesa, vol=(-.10, -.55, .8), tinta=tinta * .8, sombra=None, sube=.12)
    cristal(L, Torno(500, [(262, 392), (232, 470), (232, 610), (272, 700)], k), 'diamante', vueltas=9, pisos=(0, .26, .70, 1), tinta=tinta, semilla=8, sombra=(0, 12, 12, .35))
    cristal(L, Torno(500, [(330, 296), (350, 318), (328, 356), (262, 402)], k), 'diamante', vueltas=12, pisos=(0, .24, .55, 1), tinta=tinta, semilla=5, sombra=(0, 14, 12, .4))
    t = L.forma(elipse(500, 296, 330, 330 * k), mesa, vol=(-.10, -.55, .8), tinta=tinta, sombra=None, sube=.14)
    n = 12                                                                                                          # la mesa de arriba, tallada como un brillante
    dentro = [(500 + 236 * np.sin(np.radians(i * 360 / n)), 296 - 236 * k * np.cos(np.radians(i * 360 / n))) for i in range(n)]
    for i in range(n):
        g = np.radians((i + .5) * 360 / n)
        fuera = (500 + 330 * np.sin(g), 296 - 330 * k * np.cos(g))
        for q in (dentro[i], dentro[(i + 1) % n]):
            L.tinta(np.array([fuera, q]), 2.6, '#2f90cc', dentro=t, punta=None, opaco=.6)
    L.tinta(np.array(dentro), 3, '#2f90cc', cerrada=True, dentro=t, opaco=.7, vivo=0)
    L.pon(L.mancha(curva([(360, 276), (470, 258), (520, 262), (420, 290), (352, 306)], True)), '#ffffff', .7, dentro=t)
    for x, y, r in ((214, 338, 52), (742, 456, 34), (330, 566, 30), (640, 640, 40), (766, 800, 46), (300, 808, 26)):
        L.destello(x, y, r, '#ffffff')
    return L.encuadra(fijo=(.92, 500, 545))
