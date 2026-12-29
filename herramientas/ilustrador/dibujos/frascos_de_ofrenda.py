"""Los frascos de Pueblo Cempasúchil que faltaban: Mesa de Ofrenda y Pásele, Marchante."""
import numpy as np

from lamina import Lamina, MATERIAS, Materia, curva, elipse, materia, normales, rampa
from naturaleza import Hoja, de_tabla, hoja
from orfebre import Torno, grabado, perla, torneado, tubos
from vidrio import Liquido, VIDRIOS, Vidrio, arco_de_abajo, boca_de_frasco, cuello_de_vidrio, silueta
from flores import cempasuchil
from adornos import AZUL, BARNIZ, amarre, dije, pan_de_muerto, talavera, vela

MATERIAS.update({
    'barro': Materia(['#4a1c10', '#7c3319', '#a85a2c', '#cb7c44', '#e6a56c', '#fbd9ad'],
                     contraste=1.05,
                     brillo=.16,
                     fino=14,
                     rebote='#d9825a',
                     fuerza_rebote=.3,
                     tinta='#3a170c',
                     escalones=.35,
                     agua=.06),
    'calabaza': Materia(['#7a2a08', '#b84c0c', '#e87a18', '#fb9f34', '#ffc868', '#ffefc0'],
                        contraste=1.05,
                        brillo=.45,
                        fino=22,
                        rebote='#ff8a5a',
                        fuerza_rebote=.3,
                        tinta='#4c1c08',
                        escalones=.35,
                        agua=.03),
    'rosa-mexicano': Materia(['#5c0c3a', '#961a5c', '#cc2f7c', '#ee5c9c', '#ff9cc2', '#ffe0ec'],
                             brillo=.25,
                             fino=18,
                             rebote='#ff9a7a',
                             fuerza_rebote=.25,
                             tinta='#3f0a2a',
                             escalones=.35,
                             agua=.03),
})
# el líquido de cada piso, de abajo arriba: cada vez con más luz
PISOS = (['#7a2606', '#c24e0c', '#f07a1a', '#ff9f38', '#ffc870',
          '#fff0c8'], ['#8a3206', '#d8660e', '#fb922a', '#ffb74c', '#ffd98a',
                       '#fff6d8'], ['#a4480a', '#ee8a1c', '#ffb43c', '#ffd25e', '#ffe89a', '#fffbe4'])


def ofrenda(px=1000):
    """Mesa de Ofrenda: tres pisos de vidrio con su luz, velitas en cada uno y un pan de muerto por tapa."""
    L = Lamina(1000, 1300, px, semilla=31)
    cx, k = 500, .17
    medidas = ((332, 966, 1200), (236, 746, 960), (150, 540, 740))
    atras = (((-70, 74), (70, 74)), ((-72, 66), (72, 66)))
    L.brillo(elipse(cx, 760, 330, 420), 70, '#ffb347', .30)
    for i, ((r, y0, y1), colores) in enumerate(zip(medidas, PISOS)):
        # cada piso: cilindro de vidrio con la tapa a la vista
        perfil = np.concatenate([[(0.1, y0 - k * r)], [(r * np.sin(a), y0 - k * r * np.cos(a)) for a in np.linspace(.02, np.pi / 2, 30)],
                                 [(r + 1, y0 + 20), (r, y1)],
                                 arco_de_abajo(r, y1, k)])
        V = Vidrio(L, silueta(cx, perfil), 'naranja', 20)
        V.cuerpo(sombra=(3, 12, 9, .45))
        Q = Liquido(V, y0 + 78, colores, k=k)
        Q.cuerpo(.36, (-.12, .45))
        Q.remolinos([([(-.85, .60), (-.35, .80), (.15, .52), (.85, .62)], 52, '#fff0b0', .5)], 3 + i)
        Q.superficie(ondas=False)
        Q.base(.70, 16)
        Q.animos(7, 5, 22, 5 + i, '#fff6cc', (5, 12))
        # tapa del piso
        tapa = L.mancha(elipse(cx, y0, r - 4, (r - 4) * k))
        tabla, linea = rampa(VIDRIOS['naranja'][0]), VIDRIOS['naranja'][1]
        X, Y = tapa.xy
        a, b = (X - cx) / r, (Y - y0) / (r * k)
        L.pon(tapa, tabla[(np.clip(.80 - .16 * a - .10 * b + .10 * np.exp(-((a + .5)**2 + (b + .1)**2) / .10), 0, 1) * 511).astype(int)], .94)
        L.tinta(elipse(cx, y0, r - 14, (r - 14) * k), 3, '#ffffff', cerrada=True, vivo=0, dentro=tapa, opaco=.55)
        L.tinta(elipse(cx, y0, r - 2, (r - 2) * k, de=0, a=180), 4, linea, punta=(.1, .1), opaco=.75)
        L.tinta(elipse(cx, y0 + 6, r - 2, (r - 2) * k, de=20, a=160), 4, '#fff6dc', punta=(.3, .3), dentro=V.z, opaco=.85)
        V.canto(.35)
        V.ventana(y0 + 96, y1 - 12, -1, 10, 24, .75)
        V.ventana(y0 + 100, y1 - 30, 1, 10, 9, .5)
        V.contorno(5.6)
        C = Torno(cx, [(r, y0), (r, y1 + 10)], k)
        talavera(L, C, y0 + 14, 54 - 4 * i, 9 - 2 * i)
        if i < 2: # velitas de atrás: las tapa el piso que sigue
            for n, (g, h) in enumerate(atras[i]):
                q = np.radians(g)
                R = (r + medidas[i + 1][0]) / 2 + 6
                vela(L, cx + R * np.sin(q), y0 + k * R * np.cos(q), h, 15 - i, semilla=n + 3 * i)
    y2 = medidas[2][1]
                  # cuello, corcho y pan
    T, z = cuello_de_vidrio(L, cx, curva([(64, 400), (62, 462), (70, 500), (92, 528), (104, 536)], n=12), 'naranja', k)
    boca_de_frasco(L, cx, 372, 66, 'naranja', 32, 14, k)
    pan_de_muerto(L, cx, 366, 136)
                  # velitas de adelante
    for i, lista in enumerate((((-36, 58), (36, 58)), ((-38, 50), (38, 50)))):
        r, y0 = medidas[i][0], medidas[i][1]
        for n, (g, h) in enumerate(lista):
            q = np.radians(g)
            R = (r + medidas[i + 1][0]) / 2 + 4
            vela(L, cx + R * np.sin(q), y0 + k * R * np.cos(q), h, 14 - i, semilla=n + 9 + 3 * i)
    for s in (-1, 1):
        vela(L, cx + s * 124, y2 + 6, 44, 12, semilla=20 + s)
    c = amarre(L, cx, 446, 64, 13, 'cordel', cabos=False)
    dije(L, c, c[0] + 18, c[1] + 118, 'corazon', 38)
    cempasuchil(L, cx - 46, 466, 50, semilla=5)
    for x, y, q in ((150, 640, 16), (850, 620, 18), (240, 420, 13), (776, 400, 15), (92, 900, 13), (910, 880, 13)):
        L.destello(x, y, q, '#ffe9a0')
    return L.encuadra(.035)


CARAMELO = ['#1f0a06', '#3f160a', '#6b2b0f', '#a0501a', '#dc9038', '#ffdc96']


def calabacita(L, cx, y, r, k=.78):
    """Calabaza de gajos con su rabito, una hoja y su zarcillo."""
    alto = r * k
    gajos = [(-.86, .52), (.86, .52), (-.52, .64), (.52, .64), (0, .60)]
    todo = L.mancha(*[elipse(cx + a * r * .62, y - alto * .50, r * w * .80, alto * (.56 - .05 * abs(a))) for a, w in gajos])
    L.sombra(todo, 2, 9, 8, .5)
    for a, w in gajos:
        L.forma(elipse(cx + a * r * .62, y - alto * .50 + abs(a) * alto * .02, r * w * .80, alto * (.56 - .05 * abs(a))),
                'calabaza',
                tinta=3.6,
                sombra=(2, 3, 5, .3) if abs(a) < .8 else None,
                filo=(5, .10, .16),
                sube=-.03 * abs(a))
    L.tinta(elipse(cx - r * .30, y - alto * .56, r * .13, alto * .30, giro=8, de=150, a=250), 7, '#fff3cf', punta=(.4, .4), opaco=.8)
    top = np.array([cx, y - alto * .98])
    for g in (-62, -24, 24, 62):                                                                                                     # los surcos se juntan en el rabo
        q = curva([top + [0, 4], top + [np.sin(np.radians(g)) * r * .22, 10], top + [np.sin(np.radians(g)) * r * .42, 26]], n=8)
        L.tinta(q, 2.6, materia('calabaza').tinta, punta=(.05, .8), opaco=.7)
    h = Hoja(top + [4, -2], top + [r * .92, -r * .18], r * .52, nervios=5)
    hoja(L, h, 'verde', tinta=3, sombra=(2, 7, 5, .45))
    L.cinta(curva([top + [4, 2], top + [-r * .06, -r * .24], top + [-r * .30, -r * .40]], n=14), [r * .24, r * .15, r * .19],
            'verde',
            3.4, (2, 5, 4, .45),
            filo=(3, .12, .14))
    zarcillo = curva([
        top + [0, 6], top + [-r * .24, -r * .02], top + [-r * .46, r * .06], top + [-r * .58, -r * .10], top + [-r * .44, -r * .20],
        top + [-r * .34, -r * .06], top + [-r * .52, r * .10], top + [-r * .80, r * .02], top + [-r * .92, -r * .16]
    ],
                     n=16)
    L.cinta(zarcillo, [r * .075, r * .065, r * .055, r * .03], 'brote', 2.2, (2, 5, 4, .4), filo=None)


def monedero(L, x, y, s, mat='rosa-mexicano'):
    """Monedero de broche: armazón de latón con sus dos bolitas y una flor bordada. Cuelga de su argolla, en (x − .3 s, y − .7 s)."""
    f = lambda p: np.array(p, float) * s + [x, y]
    bolsa = curva(f([(-.66, -.42), (-.94, .10), (-.86, .62), (-.44, .92), (0, .98), (.44, .92), (.86, .62), (.94, .10), (.66, -.42), (0, -.50)]),
                  True,
                  14,
                  picos=(0, 8))
    z = L.forma(bolsa, mat, tinta=4.4, sombra=(4, 9, 8, .5), filo=(6, .10, .18), redondo=.95)
    for u, l in ((-.46, .52), (-.24, .36), (.24, .36), (.46, .52)):                           # pliegues que nacen del broche
        L.tinta(curva(f([(u, -.40), (u * 1.30, -.40 + l * .5), (u * 1.42, -.40 + l)]), n=10),
                3,
                materia(mat).tinta,
                punta=(.05, .8),
                dentro=z,
                opaco=.6)
    c = f([(0, .34)])[0]                                                                      # flor bordada
    for k in range(6):
        g = k * 60 + 30
        q = c + np.array([np.cos(np.radians(g)), np.sin(np.radians(g))]) * s * .22
        L.forma(elipse(*q, s * .16, s * .115, giro=g), 'cera', tinta=2.2, sombra=None, filo=None, dentro=z)
        L.tinta(np.array([c, q + (q - c) * .35]), 1.6, '#d9a45a', punta=(.1, .6), opaco=.8)
    L.forma(elipse(*c, s * .105), 'oro-claro', tinta=2.2, sombra=None, filo=None)
    for lado in (-1, 1):
        q = curva(f([(lado * .22, .62), (lado * .46, .70), (lado * .66, .52)]), n=10)
        L.tinta(q, 5, '#1f7a4c', punta=(.2, .4), dentro=z)
        L.tinta(q - [0, 1], 2.4, '#7fd08a', punta=(.2, .4), dentro=z)
    marco = curva(f([(-.76, -.30), (-.60, -.54), (0, -.64), (.60, -.54), (.76, -.30)]), n=16)
    L.cinta(marco, np.array([.15, .17, .18, .17, .15]) * s, 'laton', 3.4, (2, 6, 5, .5), filo=(3, .1, .14))
    L.tinta(marco + [0, s * .01], 1.8, materia('laton').tinta, punta=(.05, .05), opaco=.8)
    for lado in (-1, 1):
        L.cinta(np.array([f([(lado * .05, -.66)])[0], f([(-lado * .07, -.82)])[0]]), .08 * s, 'laton', 2.2, None, filo=None)
        perla(L, *f([(-lado * .09, -.88)])[0], s * .115, 'oro-claro', 2.6, (2, 4, 3, .4))
        perla(L, *f([(lado * .76, -.29)])[0], s * .07, 'oro-claro', 2.2, (2, 3, 3, .4))
    aro_ = elipse(*f([(-.30, -.70)])[0], s * .10, n=50)
    tubos(L, [(np.column_stack([aro_, np.zeros(50)]), 3.2)], 'oro-claro', 2.0, (2, 4, 3, .4))


def marchante(px=1000):
    """Pásele, Marchante: cantarito de barro con su ventana de vidrio, el monedero colgado y una calabacita por tapón."""
    L = Lamina(1100, 1260, px, semilla=51)
    cx, k = 540, .16
    cuerpo = np.concatenate([
        curva([(96, 392), (92, 452), (120, 502), (214, 566), (304, 668), (330, 790), (306, 920), (240, 1030), (176, 1084)], n=18),
        curva([(176, 1084), (190, 1096), (194, 1118), (184, 1132)], n=8)
    ])
    T = Torno(cx, cuerpo, k)
    # asa: nace del labio y vuelve a la panza
    asa = curva([(cx + 86, 404), (cx + 190, 380), (cx + 286, 424), (cx + 330, 520), (cx + 316, 620), (cx + 270, 690)], n=20)
    za = L.cinta(asa, [52, 46, 46, 48, 52, 66], 'barro', 5, (3, 8, 7, .4), filo=(6, .10, .16))
    for f in (-.18, .18):
        n = normales(za.eje)
        grabado(L, (za.eje + n * (za.w * 2 * f)[:, None])[14:-14], 2.4, 'barro', za, punta=(.1, .1))
    z = torneado(L, T, 'barro', tinta=5.6, sombra=(4, 10, 10, .45), aros=(T.en(1086), ))
    r = np.random.default_rng(3)
    for y in np.linspace(560, 1060, 15):                                                               # huella del torno
        a = r.uniform(-78, -10)
        L.tinta(T.aro(T.en(y), a, a + r.uniform(40, 90)), 2.2, de_tabla('barro', .22), punta=(.4, .4), dentro=z, opaco=.30)
    for _ in range(70):
        c = T.punto(r.uniform(.12, .95), r.uniform(-80, 80))
        L.pon(L.mancha(elipse(*c, r.uniform(1.2, 3), n=10)), de_tabla('barro', r.choice([.16, .86])), .5, dentro=z)
                                                                                                       # bandas de talavera
    talavera(L, T, 546, 50, 7, dentro=z)
    talavera(L, T, 1000, 52, 7, dentro=z)
                                                                                                       # ventana de vidrio con el caramelo
    vx, vy, rx, ry = cx, 806, 206, 158
    marco = elipse(vx, vy, rx + 26, ry + 26)
    L.forma(marco, 'barro', vol='placa', bisel=14, tinta=4.6, sombra=(2, 7, 6, .45), menos=[elipse(vx, vy, rx - 2, ry - 2)], sube=.10)
    for g in range(0, 360, 15):
        u = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        c = np.array([vx, vy]) + u * [rx + 12, ry + 12]
        L.pon(L.mancha(elipse(*c, 5, n=16)), AZUL if g % 30 else BARNIZ, 1)
        L.tinta(elipse(*c, 5, n=16), 1.6, materia('barro').tinta, cerrada=True, vivo=0, opaco=.8)
    V = Vidrio(L, elipse(vx, vy, rx, ry), 'naranja', 16)
    V.cuerpo()
    Q = Liquido(V, 774, CARAMELO, k=.10)
    Q.cuerpo(.26, (-.14, .36))
    Q.remolinos([([(-.80, .30), (-.40, .55), (.10, .38), (.55, .22), (.86, .36)], 56, '#ffcf74', .55),
                 ([(-.55, .72), (0, .80), (.50, .62)], 40, '#e88a2c', .5)])
    Q.superficie(claro=.70)
                                                                                                       # hilo de caramelo que cae y se dobla al llegar
    hilo = curva([(vx + 74, vy - ry + 6), (vx + 76, 700), (vx + 72, 748), (vx + 74, 776)], n=16)
    L.sombra(L.linea(hilo, 26), 4, 5, 5, .4, dentro=V.hueco)
    zh = L.linea(hilo, np.array([40, 24, 20, 22, 30]), punta=None)
    N, _, _ = L.tubo(zh, hilo, np.array([40, 24, 20, 22, 30]))
    miel = Materia(CARAMELO, brillo=.8, fino=30, tinta='#2a0f08', escalones=.3, agua=0)
    L.pinta(zh, N, miel, .10, dentro=V.hueco)
    L.tinta(hilo + [-5, 0], 4, '#ffe9b4', punta=(.2, .2), dentro=V.hueco, opaco=.8)
    for w in (44, 30, 16):
        L.tinta(elipse(vx + 74, 778, w, w * .24), 5, Q.tono(.86), cerrada=True, vivo=0, dentro=V.hueco, opaco=.9)
        L.tinta(elipse(vx + 74, 781, w, w * .24, de=10, a=170), 2.4, Q.tono(.12), dentro=V.hueco, opaco=.6)
    Q.animos(9, 4, 14, 8, '#fff0c0', (6, 13))
    V.canto()
    V.ventana(700, 850, -1, 16, 38, .85)
    V.ventana(740, 900, 1, 14, 12, .55)
    V.contorno(4.6)
                                                                                                       # labio, calabacita y lo que cuelga del cuello
    labio = Torno(cx, curva([(98, 352), (126, 358), (134, 374), (126, 392), (98, 402)], n=12), k)
    torneado(L, labio, 'barro', tinta=5, sombra=(2, 9, 7, .5), filo=(5, .12, .16))
    L.tinta(labio.aro(.30, -64, -24), 6, '#ffe6c4', punta=(.3, .3), opaco=.8)
    L.pon(L.mancha(elipse(cx, 354, 92, 92 * k)), '#3a170c')
    calabacita(L, cx, 362, 118)
    c = amarre(L, cx, 452, 92, 14, 'cordel', nudo=46, cabos=False)
    nudo, argolla = np.array([cx - 84, 462]), np.array([365, 607])
    for s in (-1, 1):
        q = curva([nudo + [s * 3, 0], (nudo + argolla) / 2 + [s * 5, -6], argolla + [s * 2, 0]], n=14)
        L.tinta(q + [2, 4], 7, '#2a1420', opaco=.22, modo='sobre')
        L.tinta(q, 7.4, materia('cordel').tinta, punta=None)
        L.tinta(q - [.6, .4], 4, de_tabla('cordel', .72), punta=None)
    monedero(L, 394, 684, 96)
    dije(L, c, c[0] + 26, c[1] + 128, 'moneda', 44)
    cempasuchil(L, cx - 34, 474, 56, semilla=7, hojas=((-150, 1.7), (-20, 1.55), (100, 1.6)))
    return L.encuadra(.035)
