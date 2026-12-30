"""Tesoros de Pueblo Cempasúchil, Villa Dulce y Oasis Dorado: la Maceta del Visitante, el Pastelito de la Bisabuela y la Puertita del Espejismo."""
import numpy as np

from adornos import monyo
import frascos_de_ofrenda  # noqa: F401 (registra la calabaza)
import sorpresas  # noqa: F401 (registra el moño)
from flores import cempasuchil
from lamina import Lamina, MATERIAS, Materia, TAU, Zona, caja, curva, densa, elipse, gira, normales, plano, rampa
from naturaleza import Hoja, hoja
from orfebre import Torno, borde, torneado

MATERIAS.update({
    'maceta': Materia(['#5a2413', '#8f4222', '#b9643a', '#db8a58', '#f3b487', '#ffe2c6'], brillo=.18, fino=14, rebote='#f0a07a', fuerza_rebote=.3, tinta='#45190c', escalones=.35, agua=.06),
    'paja': Materia(['#8a5a1c', '#b98430', '#dcaa4c', '#f2cd76', '#fde7a8', '#fff8da'], brillo=.15, fino=14, tinta='#5c3810', escalones=.3, agua=.05),
    'betun-rosa': Materia(['#a63368', '#d45a8e', '#f286b0', '#ffa9c8', '#ffcfe0', '#fff2f7'], brillo=.55, fino=26, rebote='#ffd0a8', tinta='#6e1c45', escalones=.3, agua=.02),
    'merengue': Materia(['#b89a84', '#dcc4ae', '#f2e2d0', '#fff3e2', '#fffaf2', '#ffffff'], brillo=.35, fino=20, rebote='#ffc4dc', tinta='#6b4436', escalones=.3, agua=.02),
    'bizcocho': Materia(['#6e3714', '#9c5626', '#c8743e', '#e29a5e', '#f5c48e', '#ffe9c8'], tinta='#4c220c', escalones=.3, agua=.08),
    'porcelana': Materia(['#9aa6c8', '#c3cde6', '#e2e9f6', '#f5f8ff', '#ffffff', '#ffffff'], brillo=.5, fino=26, rebote='#ffd0e2', tinta='#46507c', escalones=.3, agua=.01),
    'menta': Materia(['#2c7a63', '#4fa488', '#7ecab0', '#a9e5d0', '#d2f7ea', '#f6fffb'], brillo=.3, fino=20, tinta='#1d5544', agua=.02),
    'cielo': Materia(['#2c5a9c', '#4a83c8', '#74abe6', '#a3cdf8', '#d0e8ff', '#f6fbff'], brillo=.3, fino=20, tinta='#1f3f74', agua=.02),
    'lila': Materia(['#5b3a94', '#8259bd', '#a884dc', '#c9adf2', '#e4d4ff', '#faf5ff'], brillo=.3, fino=20, tinta='#402670', agua=.02),
    'sol': Materia(['#a8660a', '#d9921a', '#f7bb34', '#ffd766', '#ffeba6', '#fffae0'], brillo=.3, fino=20, tinta='#6e420a', agua=.02),
    'arena-dura': Materia(['#8a5a2a', '#b98044', '#dba765', '#edc684', '#f9deaa', '#fff3d6'], contraste=1.05, rebote='#f49a6a', fuerza_rebote=.3, tinta='#5e3a18', escalones=.35, agua=.07),
})


# --- la maceta de Pueblo Cempasúchil ---


def _greca(L, T, z, altura, alto, n, color, claro):
    """Greca escalonada pintada a mano alrededor de la maceta."""
    p = lambda g, w: T.punto(T.en(altura + w * alto), g)
    ancho = 180 / n
    for i in range(-n, n + 1):
        g0 = i * ancho
        q = [(0, 1), (0, .10), (.62, .10), (.62, .66), (.30, .66), (.30, .42)]
        if abs(g0 + ancho / 2) < 88:
            pts = np.concatenate([np.array([p(np.clip(g0 + (a0 + (a1 - a0) * t) * ancho, -89, 89), b0 + (b1 - b0) * t) for t in np.linspace(0, 1, 6)]) for (a0, b0), (a1, b1) in zip(q, q[1:])])
            c = max(np.cos(np.radians(g0 + ancho / 2)), .25)
            L.tinta(pts, 10 * c**.5, color, dentro=z, vivo=.08, punta=(.02, .05))
            L.tinta(pts + [-1.4, -1.8], 2.6 * c**.5, claro, dentro=z, vivo=0, opaco=.6, punta=(.05, .2))


def _sombrerito(L, x, y, k, giro):
    """Sombrerito de paja: ala trenzada, copa y su cinta."""
    f = lambda p: gira(np.asarray(p, float) * k + [x, y], giro, (x, y))
    ala = L.forma(f(elipse(0, 0, 118, 44)), 'paja', vol=(-.1, -.55, .8), tinta=4.2, sombra=(4, 9, 8, .5))
    for r in (.92, .80, .68):
        L.tinta(f(elipse(0, 0, 118 * r, 44 * r)), 2.6, '#a8742a', cerrada=True, dentro=ala, vivo=0, opaco=.8)
    for a in np.linspace(0, TAU, 57)[:-1]:
        for r0, r1, d in ((.70, .79, .05), (.82, .91, -.05), (.94, 1.0, .05)):
            L.tinta(f([(118 * r0 * np.cos(a), 44 * r0 * np.sin(a)), (118 * r1 * np.cos(a + d), 44 * r1 * np.sin(a + d))]), 2.0, '#b98430', dentro=ala, vivo=0, punta=None, opaco=.75)
    copa = curva([(-62, 2), (-60, -44), (-44, -78), (0, -90), (44, -78), (60, -44), (62, 2), (36, 16), (0, 21), (-36, 16)], True, 12, picos=(0, 6))
    z = L.forma(f(copa), 'paja', tinta=4.0, sombra=(3, 6, 5, .4), sube=.02)
    for h in np.arange(-78, -18, 12):
        w = 62 * np.sqrt(np.clip(1 - (h / 92)**2, 0, 1))
        for i, u in enumerate(np.arange(-w, w, 13)):
            L.tinta(f([(u, h + 6 + 14 * np.sqrt(max(0, 1 - (u / 64)**2))), (u + 9, h - 1 + 14 * np.sqrt(max(0, 1 - ((u + 9) / 64)**2)))]), 2.4, '#a8742a', dentro=z, vivo=0, punta=(.2, .2), opaco=.7)
    cinta = curva([(-63, -24), (-36, -8), (0, -3), (36, -8), (63, -24), (63, 2), (36, 16), (0, 21), (-36, 16), (-63, 2)], True, 10, picos=(0, 4, 5, 9))
    L.forma(f(cinta), 'moño', tinta=3.2, sombra=None, dentro=z)


def maceta(px=1024):
    """La Maceta del Visitante: cempasúchil enorme en barro despostillado, con su sombrerito de paja recargado."""
    L = Lamina(1000, 1300, px, semilla=71, origen=(0, -40))
    cx = 500
    M = Torno(cx, curva([(228, 772), (232, 800), (222, 832), (196, 846), (192, 872), (176, 980), (150, 1078), (142, 1104), (150, 1130), (146, 1146)], n=14, picos=(3,)), .17)
    # plato, y dentro de la boca, la tierra
    P = Torno(cx, curva([(206, 1122), (222, 1136), (216, 1158), (176, 1172)], n=10), .17)
    torneado(L, P, 'maceta', 4.6, (4, 12, 12, .45))
    z = torneado(L, M, 'maceta', 5.2, (4, 12, 10, .45), aros=[M.en(846)])
    L.forma(elipse(cx, 772, 228, 228 * .17), 'maceta', vol=(.0, -.5, .85), tinta=4.6, sombra=None, sube=.05)
    hoyo = L.forma(elipse(cx, 776, 202, 202 * .165), 'tierra', vol=(0, .3, .9), tinta=3.6, sombra=None, sube=-.12)
    r = np.random.default_rng(6)
    for _ in range(70):
        a, q = r.uniform(0, TAU), r.uniform(0, 1)**.5
        x, y, t = cx + 196 * q * np.cos(a), 780 + 30 * q * np.sin(a), r.uniform(4, 9)
        L.forma(elipse(x, y, t, t * .66), 'tierra', tinta=1.4, sombra=None, dentro=hoyo, sube=r.uniform(-.05, .3))
    # grecas a mano: rosa en el borde y azul en la panza, con puntitos
    for g in np.arange(-84, 85, 14):
        q = M.punto(M.en(806), g)
        c = max(np.cos(np.radians(g)), .2)
        L.pon(L.mancha(elipse(*q, 9 * c**.6, 9)), '#e0559a', dentro=z)
        L.pon(L.mancha(elipse(q[0] - 2, q[1] - 3, 3.4 * c, 3)), '#ffc4e0', dentro=z)
    for h, c, w in ((878, '#e0559a', 7), (888, '#ffcf3f', 4), (1000, '#ffcf3f', 4), (1010, '#e0559a', 7), (1084, '#3a66b8', 6)):
        L.tinta(np.array([M.punto(M.en(h), g) for g in np.linspace(-89, 89, 70)]), w, c, dentro=z, vivo=.10, punta=None)
    _greca(L, M, z, 906, 78, 10, '#3a66b8', '#9cc0f2')
    for g in np.arange(-80, 81, 20):
        q = M.punto(M.en(1046), g)
        for a in range(5):
            u = np.array([np.cos(a * TAU / 5 - 1.57) * max(np.cos(np.radians(g)), .25), np.sin(a * TAU / 5 - 1.57)]) * 11
            L.pon(L.mancha(elipse(*(q + u), 7.5 * max(np.cos(np.radians(g)), .3), 7.5)), '#e0559a', dentro=z)
        L.pon(L.mancha(elipse(*q, 5.5)), '#ffcf3f', dentro=z)
    # despostillada: le falta un cachito al borde y una grieta baja
    ch = np.array([M.punto(0, 34), M.punto(M.en(790), 37), M.punto(M.en(812), 42), M.punto(M.en(800), 48), M.punto(M.en(816), 53), M.punto(M.en(786), 58), M.punto(0, 62), M.punto(0, 48)])
    L.forma(ch, 'maceta', vol=(.3, -.2, .9), tinta=3.6, sombra=None, sube=.24)
    L.tinta(np.array([M.punto(M.en(h), g) for h, g in ((814, 53), (838, 50), (862, 55), (884, 51), (900, 54))]), 3.2, '#45190c', dentro=z, vivo=.2, punta=(.02, .7))
    # tallos, hojas y dos botones por abrir
    for eje, w in (([(498, 782), (506, 690), (494, 590), (500, 470)], 22), ([(474, 784), (440, 716), (372, 672), (286, 640)], 14), ([(530, 784), (578, 700), (660, 640), (736, 566)], 14)):
        L.cinta(curva(eje, n=16), [w, w * .84], 'verde', tinta=4.2, sombra=(3, 8, 7, .4))
    for a, b, w in (((452, 734), (300, 756), 44), ((420, 690), (330, 560), 42), ((604, 690), (724, 722), 44), ((640, 654), (620, 560), 38), ((500, 700), (392, 640), 40), ((504, 670), (606, 624), 40)):
        hoja(L, Hoja(a, b, w, comba=.12, dientes=.10, nervios=7), 'verde', tinta=3.4, sombra=(3, 8, 7, .4))
    for (x, y), giro in (((280, 636), -52), ((742, 558), 34)):
        f = lambda p: gira(np.asarray(p, float) + [x, y], giro, (x, y))
        for q in ([(-26, -40), (-34, -84), (-16, -100), (-4, -62)], [(26, -40), (34, -84), (16, -100), (4, -62)], [(-18, -40), (-14, -92), (0, -112), (14, -92), (18, -40)]):
            L.forma(f(curva(q, True, 10)), 'calabaza', tinta=3.4, sombra=(2, 5, 4, .4))
        z_ = L.forma(f(curva([(0, 8), (-24, -8), (-38, -44), (-30, -66), (-16, -50), (0, -70), (16, -50), (30, -66), (38, -44), (24, -8)], True, 10, picos=(3, 5, 7))), 'verde', tinta=3.8, sombra=(2, 6, 5, .4))
        for u in (-14, 0, 14):
            L.tinta(f([(u * .4, 2), (u, -46)]), 2.6, '#1f5a34', dentro=z_, vivo=0, opaco=.7)
    # la flor enorme
    L.brillo(elipse(500, 300, 262, 256), 44, '#ffcf3f', .30)
    cempasuchil(L, 500, 300, 262, giro=8, semilla=4, hojas=(), aplasta=.97, tinta=4.2)
    # el sombrerito, recargado en el tallo
    _sombrerito(L, 612, 754, 1.0, 13)
    return L.encuadra()


# --- el pastelito de Villa Dulce ---


def dulce(px=1024):
    """El Pastelito de la Bisabuela: dos pisos, ocho moñitos y una rebanada que ya se está volviendo a formar."""
    L = Lamina(1160, 1160, px, semilla=72, origen=(-80, -20))
    cx, k = 500, .30
    d0, d1 = -20, 42                                                                      # la rebanada que falta, en grados: 0 es el frente
    P = lambda r, y, g: np.array([cx + r * np.sin(np.radians(g)), y + k * r * np.cos(np.radians(g))])
    arco = lambda r, y, a, b, n=60: np.array([P(r, y, g) for g in np.linspace(a, b, n)])
    # platito con orilla de encaje
    yp, rp = 902, 436
    ang = np.linspace(0, 360, 28 * 12 + 1)[:-1]
    onda = 1 + .035 * np.abs(np.sin(np.radians(ang * 14)))
    encaje = np.array([P(rp * o, yp, g) for g, o in zip(ang, onda)])
    pie = Torno(cx, curva([(210, yp + 34), (226, yp + 60), (232, yp + 82)], n=8), k)
    torneado(L, pie, 'porcelana', 4.6, (4, 14, 14, .4))
    L.forma(encaje + [0, 14], 'porcelana', vol=(.1, .5, .8), tinta=5, sombra=(4, 12, 12, .35), sube=-.25)
    hoyos = [np.array([P(rp * .93 + 15 * np.cos(a) * .8, yp, g) + [11 * np.sin(a) * np.cos(np.radians(g)), 0] for a in np.linspace(0, TAU, 14)[:-1]]) for g in np.arange(0, 360, 360 / 28) + 360 / 56]
    zp = L.forma(encaje, 'porcelana', vol=(-.05, -.25, 1), tinta=4.6, sombra=None, filo=(5, .10, .10))
    for h in hoyos:
        L.pon(L.mancha(h), '#8f9ac4', .9, dentro=zp)
        L.tinta(h, 2.4, '#46507c', cerrada=True, vivo=0, opaco=.8)
    for r, w, c in ((.855, 4, '#ff9fc4'), (.83, 2.4, '#ffcf66')):
        L.tinta(arco(rp * r, yp, 0, 360, 180), w, c, cerrada=True, dentro=zp, vivo=0)
    L.tinta(arco(rp * .80, yp, 0, 360, 180), 3, '#a9b4d8', cerrada=True, dentro=zp, vivo=0, opaco=.8)
    L.brillo(elipse(cx + 10, yp + 6, 380, 112), 16, '#6a5a94', .40)
    pisos = ((334, 716, 176), (208, 548, 168))                                            # radio, altura de arriba y alto de cada piso

    def corte(r, y, h, g, lado):
        """Una cara de la rebanada que falta: capas de bizcocho, crema y mermelada."""
        a, b = P(0, y, 0), P(r, y, g)
        cara = lambda u, v: a + (b - a) * u + np.array([0, h * v])
        q = np.array([cara(0, 0), cara(1, 0), cara(1, 1), cara(0, 1)])
        z = L.forma(q, 'bizcocho', vol=(-.45 * lado, .05, .85), tinta=4.2, sombra=None, sube=-.02 if lado > 0 else -.14)
        for v0, v1, c in ((.0, .10, '#ffa9c8'), (.30, .40, '#fff3e2'), (.40, .45, '#e0486a'), (.68, .78, '#fff3e2'), (.78, .83, '#e0486a')):
            t = np.linspace(0, 1, 16)
            w = .010 * np.sin(t * 23 + v0 * 40)
            L.pon(L.mancha(np.concatenate([[cara(u, v0 + e) for u, e in zip(t, w)], [cara(u, v1 + e) for u, e in zip(t[::-1], w[::-1])]])), c, .96 if lado > 0 else .86, dentro=z)
        r_ = np.random.default_rng(int(r + g + 90))
        for _ in range(int(r * .30)):                                                     # miga
            u, v = r_.uniform(.03, .97), r_.choice([.20, .56, .92]) + r_.uniform(-.07, .06)
            L.pon(L.mancha(elipse(*cara(u, v), r_.uniform(1.6, 4.2), r_.uniform(1.6, 3.4))), '#8a4a20' if r_.random() < .65 else '#f8cf9c', .6, dentro=z)
        L.tinta(np.concatenate([q, q[:1]]), 4.2, '#4c220c', vivo=0, punta=None)

    def piso(r, y, h, semilla):
        r_ = np.random.default_rng(semilla)
        if r < 300:
            L.brillo(arco(r * 1.06, y + h + 4, 0, 360, 80), 12, '#a63368', .45)
        corte(r, y, h, d1, 1)
        corte(r, y, h, d0, -1)
        for a, b in ((-90, d0), (d1, 90)):                                                # la pared de crema, a cada lado del hueco
            q = np.concatenate([arco(r, y, a, b), arco(r, y + h, b, a)])
            z = L.mancha(q)
            g = np.clip((z.xy[0] - cx) / r, -1, 1)
            N = np.dstack([g, np.full_like(g, -.05), np.sqrt(np.clip(1 - g * g, 0, 1)) + .15])
            L.pinta(z, (N / np.linalg.norm(N, axis=2, keepdims=True)).astype(np.float32), 'merengue')
            borde(L, z, 4.6, '#6b4436')
        tapa = np.concatenate([[P(0, y, 0)], arco(r, y, d1, 360 + d0, 120)])
        # betún que escurre por la orilla y tapa el piso
        for a, b in ((-90, d0), (d1, 90)):
            n = max(3, int(abs(b - a) / 15 * (r / 300)**.5))
            g = np.linspace(a, b, 2 * n + 1)
            cae = np.where(np.arange(2 * n + 1) % 2 == 1, r_.uniform(.30, .56, 2 * n + 1), .15) * h
            cae[[0, -1]] = .20 * h
            gotas = curva([P(r + 5, y + c, v) for v, c in zip(g, cae)], n=9)
            q = np.concatenate([arco(r + 5, y - 2, a, b), gotas[::-1]])
            z = L.forma(q, 'betun-rosa', tinta=4.4, sombra=(1, 8, 6, .40), filo=(4, .12, .12), sube=-.02)
            for v, c in zip(g[1::2], cae[1::2]):
                if abs(v) < 80:
                    p_ = P(r + 5, y + c * .62, v)
                    L.tinta(np.array([p_ + [-6 * np.cos(np.radians(v)), -14], p_ + [-7 * np.cos(np.radians(v)), 12]]), 6, '#ffffff', dentro=z, opaco=.8, punta=(.4, .4), vivo=0)
        z = L.forma(tapa, 'betun-rosa', vol=(-.1, -.45, .9), tinta=4.4, sombra=None)
        L.tinta(arco(r * .90, y, 196, 262, 30), 9, '#ffffff', dentro=z, opaco=.75, punta=(.35, .35))
        L.tinta(arco(r * .96, y, d1 + 2, 358 + d0, 120), 3, '#d45a8e', dentro=z, opaco=.5, vivo=0)
        for _ in range(int(r * .16)):                                                     # granillo de azúcar
            g, q = r_.uniform(d1 + 8, 352 + d0), r_.uniform(.20, .88) if r < 300 else r_.uniform(.70, .92)
            c, u = P(r * q, y, g), gira(np.array([[-7, 0], [7, 0]]), r_.uniform(0, 180), (0, 0)) * [1, .6]
            L.tinta(c + u, 6.4, '#6e1c45', dentro=z, vivo=0, punta=None, opaco=.45)
            L.tinta(c + u, 4.6, ('#fff3e2', '#a9e5d0', '#ffd766', '#9cc8f8', '#c9adf2')[r_.integers(5)], dentro=z, vivo=0, punta=None)

    def rosetas(r, y, paso_, t):
        """Copetes de crema alrededor del pie del piso."""
        for g in sorted([g for g in np.arange(-90 + paso_ / 2, 91, paso_) if not d0 - 4 < g < d1 + 4], key=lambda g: -abs(g)):
            x, y_ = P(r, y, g)
            L.forma(curva([(x - t, y_ + t * .30), (x - t * .74, y_ - t * .50), (x - t * .10, y_ - t * 1.10), (x + t * .30, y_ - t * .66), (x + t * .88, y_ - t * .34), (x + t, y_ + t * .30), (x + t * .5, y_ + t * .62), (x - t * .5, y_ + t * .62)], True, 9, picos=(2,)), 'merengue',
                    tinta=3.4, sombra=(1, 5, 4, .35))
            L.tinta(curva([(x - t * .62, y_ + t * .10), (x + t * .05, y_ + t * .24), (x + t * .62, y_ - t * .02)]), 2.6, '#c7a892', opaco=.8)
            L.tinta(curva([(x - t * .42, y_ - t * .36), (x + t * .08, y_ - t * .22), (x + t * .42, y_ - t * .36)]), 2.4, '#c7a892', opaco=.8)

    piso(*pisos[0], 3)
    rosetas(342, 716 + 176, 13, 25)
    piso(*pisos[1], 8)
    rosetas(214, 548 + 168, 17, 20)
    colores = ('cielo', 'sol', 'moño', 'menta', 'lila')
    for i, (r, y, g) in enumerate(((334, 826, -72), (334, 826, -50), (334, 826, -30), (334, 826, 55), (334, 826, 77), (208, 648, -66), (208, 648, -36), (208, 648, 64))):      # los ocho moñitos
        c = max(np.cos(np.radians(g)), .30)
        monyo(L, P(r + 6, y, g), .46 * c**.35, colores[(i * 2) % 5], g * .10, .8, 2.9)
    # la rebanada que vuelve: nace desde abajo, de puro brillo
    for r, y, h in pisos:
        q = np.concatenate([arco(r, y, d0, d1, 30), arco(r, y + h, d1, d0, 30)])
        z = L.mancha(q)
        v = np.clip((z.xy[1] - 560) / (900 - 560), 0, 1)
        z.m = (z.m * (.10 + .52 * v**1.6)).astype(np.float32)
        L.pon(z, '#ffd3e6')
    for r, y in ((334, 716), (208, 548), (334, 892)):
        a = arco(r, y, d0, d1, 25)
        for i in range(0, 24, 2):
            L.tinta(a[i:i + 2], 5, '#ffffff', vivo=0, punta=(.2, .2), opaco=.95)
    for g in (d0, d1):
        for r, y, h in pisos:
            for v in np.arange(.04, 1, .16):
                L.tinta(np.array([P(r, y + h * v, g), P(r, y + h * (v + .08), g)]), 5, '#ffffff', vivo=0, punta=(.2, .2), opaco=.9)
    r_ = np.random.default_rng(12)
    for _ in range(46):
        g, y = r_.uniform(d0 + 3, d1 - 3), 890 - 330 * r_.uniform(0, 1)**1.5
        c = P(334 if y > 730 else 208, y, g)
        L.pon(L.mancha(elipse(*c, r_.uniform(2.4, 5.6))), ('#ffffff', '#fff0a8', '#ff9fc4')[r_.integers(3)], .95)
    for g, y, t in ((-6, 852, 30), (20, 806, 34), (34, 866, 22), (4, 742, 24), (28, 742, 18), (8, 640, 24), (28, 606, 16)):
        c = P(334 if y > 730 else 208, y, g)
        L.brillo(elipse(*c, t * .5), 10, '#fff0a8', .8)
        L.destello(*c, t, '#ffffff')
    # la cereza, en su copete de crema
    x, y = cx - 34, 506
    for dx, dy, t in ((-46, 14, 30), (44, 16, 30), (0, 26, 36)):
        L.forma(elipse(x + dx, y + dy, t, t * .74), 'merengue', tinta=3.6, sombra=(1, 5, 5, .35))
    L.tinta(curva([(x + 6, y - 50), (x + 14, y - 104), (x + 54, y - 146)]), 9, '#3f2a10', punta=(.02, .02), vivo=0)
    L.tinta(curva([(x + 6, y - 50), (x + 14, y - 104), (x + 54, y - 146)]), 4.4, '#7fae3c', punta=(.02, .02), vivo=0)
    hoja(L, Hoja((x + 50, y - 142), (x + 122, y - 120), 30, comba=.1, nervios=5), 'verde', tinta=3, sombra=(2, 5, 4, .35))
    z = L.forma(curva([(x, y - 44), (x + 30, y - 56), (x + 54, y - 30), (x + 46, y + 10), (x + 4, y + 30), (x - 40, y + 10), (x - 50, y - 28), (x - 28, y - 56)], True, 10), 'rojo', tinta=4.6, sombra=(3, 8, 6, .45))
    L.tinta(curva([(x - 34, y - 16), (x - 30, y - 34), (x - 16, y - 42)]), 9, '#ffffff', dentro=z, opaco=.9, punta=(.3, .4), vivo=0)
    return L.encuadra()


# --- la puerta de Oasis Dorado ---


def _puerta(cx, ancho, base, hombro, punta, n=26):
    """Arco en punta: de la base izquierda a la derecha, pasando por la punta."""
    izq = curva([(cx - ancho, hombro), (cx - ancho * .94, hombro - (hombro - punta) * .42), (cx - ancho * .56, hombro - (hombro - punta) * .78), (cx, punta)], n=n)
    izq = np.concatenate([np.linspace([cx - ancho, base], [cx - ancho, hombro], n)[:-1], izq])
    return np.concatenate([izq, (izq * [-1, 1] + [2 * cx, 0])[::-1][1:]])


def _torre(L, x, y, w, h, dentro, tipo, tibio):
    """Torre blanca de la otra ciudad: cuerpo, cornisa, ventanitas prendidas y su remate."""
    z = L.mancha(caja(x - w / 2, y - h, w, h + 40, 0))
    t = np.clip((z.xy[0] - x + w / 2) / w, 0, 1)
    L.pon(z, rampa(['#fffdf6', '#fff1dc', '#f2d0bd', '#c79fb4'])[(t**1.2 * 511).astype(int)], dentro=dentro)
    L.tinta(np.array([(x - w / 2, y + 40), (x - w / 2, y - h), (x + w / 2, y - h), (x + w / 2, y + 40)]), 2.6, '#6e4a6e', dentro=dentro, vivo=0, punta=None)
    q = caja(x - w * .62, y - h - w * .10, w * 1.24, w * .18, 2)
    L.pon(L.mancha(q), '#fff6e6', dentro=dentro)
    L.tinta(q, 2.4, '#6e4a6e', cerrada=True, dentro=dentro, vivo=0)
    if tipo == 'cupula':
        c = curva([(x - w * .44, y - h - w * .08), (x - w * .52, y - h - w * .36), (x - w * .22, y - h - w * .66), (x, y - h - w * .98), (x + w * .22, y - h - w * .66), (x + w * .52, y - h - w * .36), (x + w * .44, y - h - w * .08)], n=8)
        zc = L.mancha(c)
        L.pon(zc, rampa(['#8ff0e4', '#3fc4bc', '#1f8f98', '#1a5f78'])[(np.clip((zc.xy[0] - x + w * .5) / w, 0, 1) * 511).astype(int)], dentro=dentro)
        L.tinta(c, 2.6, '#1b4a62', cerrada=True, dentro=dentro, vivo=0)
        L.pon(L.mancha(elipse(x, y - h - w * 1.04, 4.6)), '#ffd866', dentro=dentro)
    else:
        for i in (-1, 0, 1):
            L.pon(L.mancha(caja(x + i * w * .44 - w * .12, y - h - w * .30, w * .24, w * .22, 1)), '#fff6e6', dentro=dentro)
            L.tinta(caja(x + i * w * .44 - w * .12, y - h - w * .30, w * .24, w * .22, 1), 2, '#6e4a6e', cerrada=True, dentro=dentro, vivo=0)
    for i in range(int(h // 46)):
        a, b = x - w * .10, y - h + 30 + i * 44
        v = curva([(a - 5, b + 11), (a - 5, b), (a, b - 8), (a + 5, b), (a + 5, b + 11)], n=4)
        L.brillo(elipse(a, b, 5, 8), 6, '#ffcf5a', .7)
        L.pon(L.mancha(v), tibio, dentro=dentro)
        L.tinta(v, 1.8, '#7a4a4e', cerrada=True, dentro=dentro, vivo=0)


def oasis(px=1024):
    """La Puertita del Espejismo: por el arco no se ve lo de atrás, se ve una ciudad blanca junto al agua, al atardecer."""
    L = Lamina(1000, 1180, px, semilla=73, origen=(0, 0))
    cx, base = 500, 1010
    r = np.random.default_rng(9)
    # el montoncito de arena donde se para
    monte = curva([(96, 1064), (150, 1010), (260, 978), (400, 962), (560, 960), (720, 974), (850, 1004), (908, 1058), (840, 1102), (660, 1124), (470, 1128), (280, 1116), (150, 1094)], True, 12)
    L.forma(monte, 'arena-dura', tinta=5, sombra=(4, 12, 14, .35), redondo=.5)
    # la puerta: canto a la derecha y frente labrado
    fuera = _puerta(cx, 306, base, 520, 92)
    vano = _puerta(cx, 178, base, 580, 268)
    for i in range(7, 0, -1):
        L.pon(L.mancha(fuera + [6 * i, -2 * i]), '#a8713a' if i > 1 else '#b98044')
    canto = L.mancha(fuera, fuera + [42, -14], *[fuera + [6 * i, -2 * i] for i in range(7)])
    L.sombra(canto, 6, 8, 12, .4)
    L.pinta(canto, plano(canto, (.75, .05, .5)), 'arena-dura', -.16)
    borde(L, canto, 5.4, '#5e3a18')
    z = L.forma(np.concatenate([fuera, vano[::-1]]), 'arena-dura', vol=(-.18, -.16, 1), tinta=5.2, sombra=None, filo=(8, .14, .14))
    for _ in range(420):                                                                  # grano de la arena
        x, y, t = r.uniform(190, 812), r.uniform(100, 1010), r.uniform(1.2, 3.0)
        L.pon(L.mancha(elipse(x, y, t)), '#fff3d6' if r.random() < .5 else '#a8713a', r.uniform(.4, .8), dentro=z)
    # adentro: el otro lugar
    zv = L.mancha(vano)
    X, Y = zv.xy
    agua = 812
    L.pon(zv, rampa(['#4a5cb8', '#7f7fd0', '#d58fc0', '#f7a07c', '#ffd08a', '#fff0b8'])[(np.clip((Y - 268) / (agua - 268), 0, 1) * 511).astype(int)])
    for a, b, q in ((430, 420, 8), (560, 470, 7), (500, 350, 9), (460, 520, 5), (590, 560, 6), (400, 560, 5)):
        L.destello(a, b, q, '#fff6d8')
    L.brillo(elipse(560, 742, 60), 26, '#fff3b0', .75)
    L.pon(L.mancha(elipse(560, 742, 44)), '#fff8d2', dentro=zv)
    for pts, c in (([(300, 760), (380, 724), (460, 752), (560, 734), (640, 756), (700, 730)], '#c98ab4'), ([(300, 790), (400, 768), (520, 782), (620, 764), (700, 780)], '#9a6a9e')):
        L.pon(L.mancha(np.concatenate([curva(pts, n=10), [(700, 900), (300, 900)]])), c, dentro=zv)
    for x, w, h, t in ((352, 46, 230, 'almena'), (640, 44, 200, 'cupula'), (398, 56, 300, 'cupula'), (604, 50, 146, 'almena'), (458, 62, 196, 'almena'), (546, 40, 118, 'cupula'), (500, 44, 150, 'cupula')):
        _torre(L, x, agua, w, h, zv, t, '#ffe07a')
    muro = np.array([(300, agua + 4), (300, agua - 48), (700, agua - 48), (700, agua + 4)], float)
    zm = L.mancha(muro)
    L.pon(zm, rampa(['#fffaf0', '#f0cdbb'])[(np.clip((zm.xy[1] - agua + 48) / 52, 0, 1) * 511).astype(int)], dentro=zv)
    L.tinta(muro[1:3], 2.6, '#6e4a6e', dentro=zv, vivo=0, punta=None)
    for x in range(336, 680, 37):
        v = curva([(x - 9, agua + 2), (x - 9, agua - 18), (x, agua - 30), (x + 9, agua - 18), (x + 9, agua + 2)], n=5)
        L.pon(L.mancha(v), '#b06a78', dentro=zv)
        L.tinta(v, 2, '#6e4a6e', dentro=zv, vivo=0, punta=None)
    # el agua y el reflejo de lo prendido
    za = L.mancha(np.array([(300, agua), (700, agua), (700, 1020), (300, 1020)], float))
    L.pon(za, rampa(['#ffc79a', '#b78fd0', '#6c86d9', '#3f63b8', '#2f4a98'])[(np.clip((za.xy[1] - agua) / 190, 0, 1) * 511).astype(int)], dentro=zv)
    for x, w, h in ((352, 40, 80), (398, 48, 110), (458, 54, 74), (500, 38, 60), (604, 44, 56), (640, 38, 76)):
        for j in range(int(h // 9)):
            y = agua + 6 + j * 9
            L.tinta(np.array([(x - w / 2 + r.uniform(-5, 5), y), (x + w / 2 + r.uniform(-5, 5), y)]), 4.4, '#fff0dc', dentro=zv, vivo=0, opaco=.62 * (1 - j * 9 / h) + .10, punta=(.2, .2))
    for j in range(16):
        y = agua + 8 + j * 11
        w = 50 - j * 1.6 + r.uniform(-9, 9)
        L.tinta(np.array([(560 - w, y), (560 + w, y)]), 4.6, '#fff3b0', dentro=zv, vivo=0, opaco=.85 - j * .035, punta=(.3, .3))
    for _ in range(26):
        x, y, w = r.uniform(330, 670), r.uniform(agua + 14, 1000), r.uniform(12, 34)
        L.tinta(np.array([(x - w, y), (x + w, y)]), 2.6, '#cfe0ff', dentro=zv, vivo=0, opaco=.55, punta=(.4, .4))
    # el muelle con faroles
    piso_ = np.array([(300, 1020), (300, 952), (420, 940), (470, 1020)], float)
    L.forma(piso_, 'arena-dura', vol=(-.1, -.4, .9), tinta=3.6, sombra=None, dentro=zv)
    for x, y, h in ((372, 948, 150), (430, 966, 118)):
        L.tinta(np.array([(x, y), (x, y - h)]), 6, '#4a2a3e', dentro=zv, vivo=0, punta=None)
        L.brillo(elipse(x, y - h - 16, 18), 18, '#ffc24a', .95)
        L.pon(L.mancha(curva([(x - 11, y - h - 2), (x - 14, y - h - 18), (x, y - h - 36), (x + 14, y - h - 18), (x + 11, y - h - 2)], n=6)), '#fff0a8', dentro=zv)
        L.tinta(curva([(x - 11, y - h - 2), (x - 14, y - h - 18), (x, y - h - 36), (x + 14, y - h - 18), (x + 11, y - h - 2)], n=6), 3, '#4a2a3e', cerrada=True, dentro=zv, vivo=0)
    # el grueso del arco por dentro, a la izquierda, y la sombra que da sobre el otro lugar
    zi = Zona(L, zv.x0, zv.y0, zv.m * (1 - L.cruce(zv, L.mancha(vano + [30, 10]))))
    L.pinta(zi, plano(zi, (.7, .1, .6)), 'arena-dura', -.10)
    L.tinta(vano + [30, 10], 3.6, '#5e3a18', dentro=zv, vivo=0)
    L.tinta(vano, 4.6, '#5e3a18', vivo=.2, punta=None)
    # azulejitos turquesa que siguen la orilla
    e = densa(vano, cada=2)
    n = normales(e)
    n = n * np.sign(np.sum(n * (e - [cx, 640])))
    largo = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))])
    m = 47
    cortes = [int(np.searchsorted(largo, v)) for v in np.linspace(0, largo[-1] - 1, m + 1)]
    tonos = (['#0c5560', '#14808a', '#2fb7b0', '#6fdccf', '#c0f7ec', '#ffffff'], ['#1c3f7a', '#2c62a8', '#4b8bd0', '#86b9ec', '#cfe6ff', '#ffffff'], ['#a8660a', '#d9921a', '#f7bb34', '#ffd766', '#ffeba6', '#fffae0'])
    for i, (a, b) in enumerate(zip(cortes, cortes[1:])):
        a, b = a + 2, b - 2
        q = np.concatenate([(e + n * 13)[a:b:4], (e + n * 46)[a:b:4][::-1]])
        nombre = 'azulejo-%d' % (2 if i % 6 == 3 else i % 2)
        if nombre not in MATERIAS:
            MATERIAS[nombre] = Materia(tonos[int(nombre[-1])], brillo=.6, fino=26, tinta='#123a4a', escalones=.3, agua=.03)
        zq = L.forma(q, nombre, vol='placa', bisel=4, tinta=3, sombra=(1, 3, 2, .4))
        c = q.mean(0)
        u = n[(a + b) // 2]
        t = np.array([u[1], -u[0]])
        if i % 6 != 3:
            for g in range(4):
                w = np.cos(g * TAU / 4) * u + np.sin(g * TAU / 4) * t
                L.tinta(np.array([c + w * 2, c + w * 10]), 4, '#f2fffb', dentro=zq, vivo=0, punta=(.1, .6), opaco=.9)
    # labrado: una cinta en relieve y tres rosetones de estrella
    for d, w in ((62, 7), (112, 6)):
        q = e + n * d
        dentro_ = L.mancha(np.concatenate([fuera, vano[::-1]]))
        L.tinta(q, w, '#a8713a', dentro=dentro_, vivo=0, punta=None, opaco=.75)
        L.tinta(q + [1.5, 3], w * .5, '#fff3d6', dentro=dentro_, vivo=0, punta=None, opaco=.8)
    i_ = np.linspace(0, len(e) - 1, 31).astype(int)
    for j, i in enumerate(i_):                                                            # cenefa entre las dos cintas
        c = e[i] + n[i] * 87
        if not 96 < c[1] < 990:
            continue
        g = np.degrees(np.arctan2(n[i][1], n[i][0]))
        q = gira(np.array([(14, 0), (0, 10), (-14, 0), (0, -10)], float) + c, g, c)
        L.forma(q, 'arena-dura', vol='placa', bisel=4, tinta=2.4, sombra=(1, 2, 2, .35), dentro=z, sube=.06)
    # granitos que se escapan
    for x0, y0, x1, y1, n_ in ((330, 996, 236, 1096, 26), (672, 990, 780, 1088, 24)):
        for _ in range(n_):
            t = r.uniform(0, 1)
            x, y = x0 + (x1 - x0) * t + r.normal(0, 16), y0 + (y1 - y0) * t**1.6 + r.normal(0, 5)
            w = r.uniform(3, 6.4)
            L.forma(elipse(x, y, w, w * .8), 'sol' if r.random() < .3 else 'arena-dura', tinta=1.6, sombra=None, filo=None)
    for x, y, w in ((846, 420, 6), (870, 350, 4.6), (856, 290, 3.6), (884, 470, 4), (840, 520, 5), (900, 400, 3.4), (872, 560, 3.6)):   # polvito dorado que se lleva el aire
        L.forma(elipse(x, y, w), 'sol', tinta=1.8, sombra=None, filo=None)
    for x, y, q in ((250, 300, 22), (770, 230, 18), (226, 640, 14)):
        L.destello(x, y, q, '#fffbe6')
    return L.encuadra()
