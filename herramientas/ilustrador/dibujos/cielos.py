"""El cielo de hoy: los quince climas que faltaban, la estrella fugaz de las noches especiales y el destello que se esconde en los mapas."""
import cv2
import numpy as np

import materiales  # noqa: F401 (registra telas, dulces y piedras)
from invierno import copo, une
from lamina import MATERIAS, Lamina, Materia, Zona, caja, curva, densa, elipse, espiral, gira, hexa, materia, paso
from mar import burbuja, pez
from mecanica import chispas, cuarzo
from naturaleza import Hoja, hoja
from orfebre import Torno, estrella, perla, torneado
from vidrio import espuma

TINTA_NUBE = '#4a3a70'
MATERIAS.update({
    'nube': Materia(['#8c8fd0', '#b0b4ea', '#d2d6fb', '#eaedff', '#fbfbff', '#ffffff'], [0, .14, .32, .54, .78, 1], brillo=.18, fino=14, rebote='#ffc4e4', fuerza_rebote=.5, tinta=TINTA_NUBE, escalones=.3, agua=.03),
    'nube-tibia': Materia(['#a48cc8', '#cbb0e2', '#e8cdf0', '#f8e2f4', '#fff4fa', '#ffffff'], [0, .14, .32, .54, .78, 1], brillo=.18, fino=14, rebote='#ffd8a8', fuerza_rebote=.5, tinta='#5a3a6a', escalones=.3, agua=.03),
    'nube-oscura': Materia(['#2e2c62', '#45448a', '#6365b2', '#8588d2', '#aeb2ee', '#dfe2ff'], [0, .14, .32, .54, .78, 1], brillo=.16, fino=14, rebote='#c48cf0', fuerza_rebote=.5, tinta='#22204a', escalones=.3, agua=.04),
    'viento': Materia(['#5a9cd8', '#82bdea', '#aad8f7', '#cdecff', '#e9f8ff', '#ffffff'], brillo=.25, fino=16, rebote='#c9b0ff', tinta='#3a6aa4', escalones=.3, agua=.03),
    'agua-viva': Materia(['#1c6cb0', '#3492d8', '#5cb8f2', '#8cd6ff', '#c2eeff', '#f4fdff'], brillo=.55, fino=24, rebote='#9ff0e0', tinta='#164a86', escalones=.3, agua=.03),
    'sol-vivo': Materia(['#d87a10', '#f2a020', '#ffc53a', '#ffdc68', '#ffeea6', '#fffbe4'], brillo=.35, fino=18, rebote='#ff9e6a', tinta='#8a4a0c', escalones=.3, agua=.02),
    'sol-frio': Materia(['#dca24a', '#f0c468', '#fddd8c', '#ffeeb4', '#fff8d8', '#ffffff'], brillo=.35, fino=18, rebote='#9fd8ff', tinta='#8a6428', escalones=.3, agua=.02),
    'rayo': Materia(['#e08a08', '#f7b51c', '#ffd640', '#ffea80', '#fff7c4', '#fffef0'], brillo=.3, tinta='#7a4a08', escalones=.3, agua=.01),
    'copo-claro': Materia(['#7ab8ea', '#a4d4f8', '#c8e8ff', '#e6f6ff', '#fbfeff', '#ffffff'], brillo=.5, fino=24, rebote='#d8c4ff', tinta='#4a86c8', escalones=.3, agua=.02),
    'duna': Materia(['#b8782c', '#d89a46', '#f0bc6c', '#fcd898', '#ffecc4', '#fffaea'], brillo=.08, rebote='#ff9ec4', tinta='#6e4214', escalones=.35, agua=.05),
})


# ---------- lo que se repite ----------


def mezcla(L, z, manchas):
    """Color que cambia suave de un punto a otro: cada mancha es (x, y, alcance, color)."""
    X, Y = z.xy
    peso = suma = 0
    for x, y, r, color in manchas:
        w = np.exp(-((X - x)**2 + (Y - y)**2) / (2 * r * r))[..., None] + 1e-7
        peso, suma = peso + w, suma + w * hexa(color)
    L.pon(z, suma / peso)


def carita(L, x, y, k=1.0, gesto='feliz', color='#33244f', mejillas='#ff8fa8', dentro=None):
    """Carita de las nubes y los soles de JROV: ojos en arco (`feliz`), cerrados (`calma`), abiertos (`viva`) o de apuro (`uy`)."""
    for s in (-1, 1):
        ex = x + s * 62 * k
        if gesto in ('feliz', 'calma'):
            m = -1 if gesto == 'feliz' else 1
            L.tinta(curva([(ex - 25 * k, y - m * 7 * k), (ex - 13 * k, y + m * 9 * k), (ex, y + m * 14 * k), (ex + 13 * k, y + m * 9 * k), (ex + 25 * k, y - m * 7 * k)]), 11 * k, color, punta=(.25, .25), dentro=dentro, minimo=.5)
        elif gesto == 'uy':
            L.tinta(np.array([(ex - s * 20 * k, y - 14 * k), (ex + s * 16 * k, y), (ex - s * 20 * k, y + 14 * k)]), 10 * k, color, punta=(.2, .2), dentro=dentro, minimo=.5)
        else:
            L.pon(L.mancha(elipse(ex, y, 15 * k, 20 * k)), color, dentro=dentro)
            L.pon(L.mancha(elipse(ex - 5 * k, y - 8 * k, 6 * k, 7 * k)), '#ffffff', dentro=dentro)
        z = L.mancha(elipse(ex + s * 38 * k, y + 32 * k, 28 * k, 17 * k), margen=30 * L.e)
        L.pon(z, mejillas, .55, dentro=dentro)
    q = {'uy': [(-15, 40), (-7, 32), (0, 40), (7, 32), (15, 40)]}.get(gesto, [(-20, 24), (-10, 36), (0, 39), (10, 36), (20, 24)])
    L.tinta(curva(np.array(q, float) * k + [x, y]), 9 * k, color, punta=(.25, .25), dentro=dentro, minimo=.5)


NUBE = ((0, -72, 158), (-150, -14, 112), (150, -10, 116), (-250, 50, 82), (252, 52, 82), (-120, 74, 92), (0, 84, 104), (124, 76, 92))


def nube(L, x, y, k=1.0, mat='nube', bultos=NUBE, tinta=9, sombra=(4, 16, 16, .22), rizos=True, tonos=('#ffc9e6', '#cdbcff', '#a9d6ff')):
    """Nube gordita de un solo contorno, con sus bultos adentro, sus rizos y los tonos pastel de las de JROV."""
    c = [(x + a * k, y + b * k, r * k) for a, b, r in bultos]
    q = une(*[elipse(a, b, r, r * .94) for a, b, r in c], fino=5)
    q = q[0] if isinstance(q, list) else q
    z = L.mancha(q)
    if sombra:
        L.sombra(z, *sombra)
    X, Y = z.xy
    H = np.full(X.shape, -1e3, np.float32)                                                                          # cada bulto es una bola; adelante manda la más alta
    Nx, Ny = np.zeros_like(X), np.zeros_like(X)
    for a, b, r in c:
        u, v = (X - a) / (r * 1.12), (Y - b) / (r * 1.06)
        h = r * np.sqrt(np.maximum(1 - u * u - v * v, 0)) + (b - y) * .16
        gana = (u * u + v * v < 1) & (h > H)
        H, Nx, Ny = np.where(gana, h, H), np.where(gana, u, Nx), np.where(gana, v, Ny)
    Nx, Ny = [cv2.GaussianBlur(n, (0, 0), 20 * k * L.e) for n in (Nx, Ny)]
    N = np.dstack([Nx, Ny, np.sqrt(np.maximum(1 - Nx * Nx - Ny * Ny, .05))]) * [.8, .8, 1] + L.infla(z, .5) * .5
    N /= np.linalg.norm(N, axis=2, keepdims=True)
    L.pinta(z, N.astype(np.float32), mat, filo=(8, .10, .12))
    if tonos:
        capa = L.capa()
        mezcla(capa, z, ((x - 260 * k, y - 60 * k, 260 * k, tonos[0]), (x + 10 * k, y + 60 * k, 240 * k, tonos[1]), (x + 280 * k, y + 10 * k, 260 * k, tonos[2]), (x, y - 220 * k, 170 * k, '#ffffff')))
        L.c[..., :3] = np.where(capa.c[..., 3:] > 0, L.c[..., :3] * (1 - .62 * (1 - capa.c[..., :3] / np.maximum(capa.c[..., 3:], 1e-6))), L.c[..., :3])
    color = materia(mat).tinta
    for i, (a, b, r) in enumerate(c):                                                                               # arcos de luz en los bultos de arriba
        if b < y + 10 * k:
            L.tinta(elipse(a, b, r * .80, r * .76, de=205, a=275, n=30), 9 * k, '#ffffff', dentro=z, opaco=.8, punta=(.4, .4))
    if rizos:
        for s, a, b in ((1, -196, 44), (-1, 196, 40)):
            e = np.array([[x + a * k, y + b * k]]) + espiral(0, 0, 7 * k, 40 * k, 20, 1.15, 40) * [s, 1]
            L.tinta(e[::-1], 6.5 * k, color, dentro=z, opaco=.75, punta=(.35, .2))
    L.tinta(q, tinta, color, cerrada=True, vivo=.45)
    return z


def sol(L, x, y, r, mat='sol-vivo', rayos=12, largo=.46, tinta=9, giro=0, redondos=False):
    """Sol con sus rayos: dos tamaños alternados que nacen detrás de la cara."""
    for i in range(rayos):
        t = 1.0 if i % 2 == 0 else .68
        g = giro + i * 360 / rayos
        a = np.pi * r / rayos * .84
        q = [(-a, -r * .90), (-a * .72, -r * (1.06 + largo * t * .4)), (0, -r * (1.06 + largo * t)), (a * .72, -r * (1.06 + largo * t * .4)), (a, -r * .90)]
        L.forma(gira(curva(q, True, 9, picos=() if redondos else (2, )) + [x, y], g, (x, y)), mat, tinta=tinta, sombra=(2, 8, 7, .25))
    z = L.forma(elipse(x, y, r), mat, tinta=tinta, sombra=(2, 10, 9, .3))
    L.pon(L.mancha(elipse(x - r * .46, y - r * .54, r * .20, r * .11, -38)), '#ffffff', .85, dentro=z)
    L.pon(L.mancha(elipse(x - r * .70, y - r * .24, r * .055)), '#ffffff', .85, dentro=z)
    return z


def racha(L, eje, ancho, mat='viento', tinta=8, hilos=2, sombra=(3, 10, 9, .22)):
    """Racha de viento o de agua: cinta que nace delgada y acaba en rizo, con sus hilos de luz."""
    e = np.asarray(eje, float) if len(eje) > 40 else curva(eje, n=18)
    e = densa(e, cada=4)
    z = L.cinta(e, ancho, mat, tinta=tinta, sombra=sombra, filo=(6, .12, .12))
    w = np.interp(np.linspace(0, 1, len(e)), np.linspace(0, 1, np.size(ancho)), ancho)
    d = np.gradient(e, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6)
    for i in range(hilos):
        u = (i + 1) / (hilos + 1) - .5
        a, b = int(len(e) * (.10 + .08 * i)), int(len(e) * (.86 - .08 * i))
        L.tinta((e + n * (w * u)[:, None])[a:b], 5, '#ffffff' if i % 2 == 0 else materia(mat).tinta, dentro=z, opaco=.75 if i % 2 == 0 else .35, punta=(.3, .4))
    return z


def con_rizo(puntos, r, lado=1, vueltas=1.1, r1=.16):
    """La misma línea, que al llegar al final se enrosca hacia un ``lado`` sin quebrarse."""
    e = curva(puntos, n=18)
    d = e[-1] - e[-4]
    d = d / np.linalg.norm(d)
    n = np.array([-d[1], d[0]]) * lado
    t = np.linspace(0, 1, 60)[1:]
    a = np.arctan2(-n[1], -n[0]) + lado * 2 * np.pi * vueltas * t
    q = r * (1 - (1 - r1) * t**.8)
    c = e[-1] + n * r
    return np.concatenate([e, c + (q * np.stack([np.cos(a), np.sin(a)])).T])


def gota(L, x, y, r, mat='agua-viva', giro=0, tinta=6):
    f = lambda p: gira(np.asarray(p, float) + [x, y], giro, (x, y))
    z = L.forma(f(curva([(0, -r * 1.7), (r * .62, -r * .42), (r * .86, r * .30), (0, r * .96), (-r * .86, r * .30), (-r * .62, -r * .42)], True, 10, picos=(0, ))), mat, tinta=tinta, sombra=None)
    L.pon(L.mancha(f(elipse(-r * .36, r * .02, r * .17, r * .30, 14))), '#ffffff', .9, dentro=z)


def lucecitas(L, lista, tinta='#d8922a', claro='#fff0a8'):
    """Destellos de cuatro puntas con su orilla, como los que JROV riega alrededor."""
    for x, y, r in lista:
        a = np.arange(8) * np.pi / 4
        q = np.where(np.arange(8) % 2 == 0, r, r * .30)
        p = np.stack([x + q * np.sin(a), y - q * np.cos(a)], 1)
        borde = []
        for i in range(0, 8, 2):
            u = np.linspace(0, 1, 9)[:, None]
            borde.append((1 - u)**2 * p[i] + 2 * u * (1 - u) * p[i + 1] + u * u * p[(i + 2) % 8])
        borde = np.concatenate(borde)
        L.pon(L.mancha(borde), claro)
        L.pon(L.mancha(elipse(x, y, r * .16)), '#ffffff')
        L.tinta(densa(borde, True, 2), max(r * .09, 2.6), tinta, cerrada=True, vivo=0)


# ---------- los climas ----------


def calma(px=512):
    """Calma en la mina: una lámpara encendida, quieta sobre la roca."""
    L = Lamina(1000, 1000, px, semilla=401)
    L.halo(L.mancha(elipse(500, 430, 190, 210)), 90, '#ffd46a', .75)
    for x, y, h, w, g, m in ((214, 800, 210, 86, -16, 'amatista-clara'), (290, 812, 140, 66, -4, 'cristal-rosa'), (792, 806, 190, 80, 15, 'amatista-clara'), (716, 816, 120, 60, 4, 'cristal-rosa')):
        cuarzo(L, x, y, h, w, g, m, tinta=7)
    roca = curva([(130, 850), (168, 786), (270, 764), (380, 776), (500, 766), (620, 776), (730, 764), (836, 788), (872, 850), (800, 904), (640, 926), (500, 932), (350, 926), (200, 904)], True, 12)
    z = L.forma(roca, 'roca-noche', tinta=9, sombra=(0, 8, 8, .3), redondo=.7)
    for q in ([(300, 780), (326, 830), (306, 880)], [(660, 786), (640, 836), (668, 890)], [(470, 850), (500, 868), (548, 858)]):
        L.tinta(curva(q), 6, materia('roca-noche').tinta, dentro=z, opaco=.6, punta=(.2, .5))
    k = .20
    for s in (-1, 1):                                                                                                # el asa, detrás
        L.cinta(curva([(500 + s * 132, 300), (500 + s * 150, 210), (500 + s * 96, 116), (500, 84)]), [16, 16, 16], 'laton-vivo', tinta=7, sombra=None)
    T = Torno(500, [(136, 684), (150, 700), (152, 756), (164, 770), (164, 792), (150, 800)], k)
    torneado(L, T, 'laton-vivo', 8, sombra=(2, 12, 10, .4), aros=(T.en(766), ))
    V = Torno(500, curva([(118, 330), (142, 400), (150, 510), (142, 620), (122, 684)], n=12), k)
    z = V.zona(L)
    X, Y = z.xy
    t = np.clip(1.1 - np.hypot((X - 500) / 190, (Y - 560) / 260), 0, 1)
    L.pon(z, np.clip(hexa('#ffb347') * (1 - t[..., None]) + hexa('#fff6cc') * t[..., None], 0, 1))
    L.forma(curva([(500, 440), (546, 540), (548, 606), (500, 646), (452, 606), (454, 540)], True, 12, picos=(0, )), 'fuego-naranja', tinta=6, sombra=None, dentro=z)
    L.forma(curva([(502, 524), (526, 580), (522, 614), (500, 632), (478, 614), (476, 580)], True, 12, picos=(0, )), 'rayo', tinta=0, sombra=None, dentro=z)
    L.cinta(np.array([(500, 690), (500, 630)]), [30, 22], 'laton-vivo', tinta=5, sombra=None, dentro=z)
    L.tinta(V.punto(np.linspace(.06, .94, 20), -62), 16, '#ffffff', dentro=z, opaco=.85, punta=(.3, .3))
    for g in (-90, -34, 34, 90):
        L.cinta(V.punto(np.linspace(0, 1, 24), g) + [np.sign(g) * 4, 0], [14, 14], 'laton-vivo', tinta=6, sombra=None)
    C = Torno(500, [(60, 212), (74, 220), (78, 246), (132, 288), (150, 300), (150, 326), (138, 338)], k)
    torneado(L, C, 'laton-vivo', 8, sombra=(2, 10, 9, .35), aros=(C.en(250), C.en(302)))
    A = Torno(500, [(30, 156), (44, 166), (44, 206), (34, 216)], k)
    torneado(L, A, 'laton-vivo', 7, sombra=(1, 8, 7, .35))
    L.forma(np.concatenate([elipse(500, 92, 40, 40)]), 'laton-vivo', tinta=7, sombra=None, menos=(elipse(500, 92, 21, 21), ))
    lucecitas(L, ((212, 300, 40), (790, 250, 46), (838, 470, 28), (170, 520, 26)))
    return L.encuadra()


def calor(px=512):
    """Calor de mediodía: un sol fuerte y, abajo, el aire que ondea."""
    L = Lamina(1000, 1000, px, semilla=402)
    z = sol(L, 500, 392, 214, 'sol-vivo', 14, .50, 9)
    carita(L, 500, 388, 1.35, 'uy', '#7a3208', '#ff6a4a', z)
    gota(L, 634, 300, 30, 'agua-viva', -20, 7)
    for x, y0, k in ((250, 742, .92), (418, 726, 1.05), (586, 726, 1.05), (754, 742, .92)):
        t = np.linspace(0, 1, 60)
        eje = np.stack([x + 26 * k * np.sin(t * 3 * np.pi), y0 + k * (190 - 226 * t)], 1)
        L.cinta(eje, [16, 34, 36, 28, 8], 'fuego-naranja', tinta=8, sombra=(2, 8, 7, .22))
    lucecitas(L, ((130, 220, 34), (878, 246, 38), (150, 610, 26), (858, 620, 28)))
    return L.encuadra()


def lluvia_de_chispas(px=512):
    """Lluvia de chispas: saltan de una roca de lava y caen haciendo arco."""
    L = Lamina(1000, 1000, px, semilla=403)
    L.halo(L.mancha(elipse(500, 620, 210, 130)), 90, '#ffa04a', .75)
    roca = curva([(170, 880), (214, 770), (330, 690), (420, 646), (580, 646), (672, 690), (790, 770), (836, 880), (700, 936), (500, 950), (300, 936)], True, 12)
    z = L.forma(roca, 'roca-volcan', tinta=9, sombra=(0, 8, 8, .3), redondo=.7)
    for q, w in (([(436, 672), (404, 752), (440, 822), (398, 916)], (34, 26, 24, 10)), ([(566, 672), (610, 742), (584, 806), (640, 880)], (34, 24, 20, 8)), ([(500, 676), (504, 746), (486, 800)], (30, 22, 8))):
        L.cinta(curva(q), w, 'cristal-magma', tinta=6, sombra=None, dentro=z)
    L.forma(elipse(500, 660, 104, 34), 'cristal-magma', vol=(-.1, -.4, .9), tinta=8, sombra=None)
    L.pon(L.mancha(elipse(494, 656, 64, 16)), '#fff3c0', .9)
    arcos = (((470, 640), (372, 330), (196, 372), 34), ((530, 640), (640, 300), (806, 352), 36), ((486, 640), (430, 210), (330, 170), 40), ((514, 640), (560, 190), (676, 160), 38), ((500, 640), (506, 340), (500, 96), 46), ((456, 646), (270, 480), (138, 576), 28), ((544, 646), (736, 470), (866, 566), 30))
    for a, m, b, r in arcos:
        u = np.linspace(0, 1, 40)[:, None]
        e = (1 - u)**2 * np.array(a) + 2 * u * (1 - u) * np.array(m) + u * u * np.array(b)
        L.tinta(e[6:], np.linspace(3, r * .46, 34), '#ff8c2c', punta=(.5, .02))
        L.tinta(e[14:], np.linspace(2, r * .22, 26), '#ffe28a', punta=(.5, .02))
        estrella(L, *b, r * 1.25, 'rayo', 6, hondo=.48, giro=a[0] % 30, sombra=None)
    chispas(L, ((300, 520, 20), (700, 500, 22), (420, 420, 15), (590, 420, 15), (250, 260, 15), (770, 230, 17)))
    return L.encuadra()


def agua_clara(px=512):
    """Agua clara: una ola transparente y el pececito que nada dentro."""
    L = Lamina(1000, 1000, px, semilla=404)
    ola = curva([(70, 800), (120, 640), (214, 470), (350, 310), (520, 214), (690, 206), (820, 286), (866, 400), (820, 500), (736, 520), (676, 470), (690, 400), (744, 390), (700, 330), (612, 350), (560, 440), (566, 560), (650, 660), (780, 706), (936, 700), (940, 826), (800, 894), (500, 918), (200, 890)], True, 14, picos=(16, 18))
    z = L.mancha(ola)
    X, Y = z.xy
    t = paso(180, 920, Y + (X - 500) * .15)
    capa = L.capa()
    capa.pon(z, (hexa('#bff4ff') * (1 - t[..., None]) + hexa('#3aa2ea') * t[..., None]).astype(np.float32))
    for i, (q, w) in enumerate((([(130, 760), (250, 540), (400, 380), (560, 280), (700, 280)], 60), ([(230, 800), (340, 600), (450, 450), (540, 380)], 46), ([(420, 820), (460, 700), (520, 600)], 34))):
        capa.tinta(curva(q), w, '#ffffff', dentro=z, opaco=.34 - .06 * i, punta=(.3, .5))
    L.pega(capa, opaco=.80)
    pez(L, 388, 660, 1.35, lado=1, giro=-10, tinta=6)
    for x, y, r in ((560, 600, 22), (600, 548, 15), (246, 720, 17), (520, 760, 14)):
        burbuja(L, x, y, r)
    for q in ([(610, 760), (720, 790), (860, 772)], [(150, 836), (280, 862), (420, 852)], [(640, 850), (760, 846), (880, 806)]):
        L.tinta(curva(q), 11, '#ffffff', dentro=z, opaco=.8, punta=(.4, .4))
    L.tinta(curva([(214, 520), (330, 370), (480, 272), (640, 244)]), 15, '#ffffff', dentro=z, opaco=.9, punta=(.4, .5))
    L.tinta(ola, 10, '#164a86', cerrada=True, vivo=.45)
    espuma(L, ((700, 250, 40), (790, 300, 42), (812, 380, 34), (474, 246, 26), (524, 224, 40), (598, 196, 52), (690, 182, 64), (778, 214, 56), (846, 284, 58), (884, 372, 46), (876, 446, 40), (842, 498, 26)), tinta=8)
    for x, y, r in ((430, 176, 22), (900, 520, 20), (780, 566, 16), (340, 232, 16)):
        gota(L, x, y, r, tinta=5)
    lucecitas(L, ((180, 330, 36), (130, 470, 22), (900, 180, 32)))
    return L.encuadra()


def corriente(px=512):
    """Corriente suave: dos corrientes que giran y señalan hacia dónde van."""
    L = Lamina(1000, 1000, px, semilla=405)

    def flecha(de, a, ancho):
        eje = elipse(500, 508, 344, 322, de=de, a=a, n=80)
        racha(L, eje, ancho, 'agua-viva', 9, 2)
        d = eje[-1] - eje[-3]
        giro = np.degrees(np.arctan2(d[1], d[0])) + 90
        punta = eje[-1] + d / np.linalg.norm(d) * 18
        q = curva([(0, -150), (60, -76), (118, 2), (104, 26), (0, 6), (-104, 26), (-118, 2), (-60, -76)], True, 9, picos=(0, 4))
        z = L.forma(gira(q, giro) + punta, 'agua-viva', tinta=9, sombra=(2, 9, 8, .25))
        L.tinta(gira(curva([(-66, -30), (-30, -78), (-2, -112)]), giro) + punta, 9, '#ffffff', dentro=z, opaco=.8, punta=(.4, .4))

    flecha(178, 318, (14, 48, 78, 90, 88, 80))
    flecha(-2, 138, (14, 48, 78, 90, 88, 80))
    e = espiral(500, 510, 8, 128, 40, 1.35, 60)[::-1]
    racha(L, e, (12, 34, 42, 38, 28, 12), 'agua-viva', 8, 1)
    for x, y, r in ((330, 420, 26), (676, 600, 28), (300, 520, 16), (706, 500, 15), (500, 96, 20), (520, 922, 18)):
        burbuja(L, x, y, r)
    lucecitas(L, ((132, 196, 36), (876, 830, 36), (880, 200, 26), (120, 836, 26)), '#3a86c4', '#e8fbff')
    return L.encuadra()


def despejado(px=512):
    """Frío y despejado: el sol claro sobre los picos nevados."""
    L = Lamina(1000, 1000, px, semilla=406)
    z = sol(L, 500, 400, 196, 'sol-frio', 12, .44, 9)
    carita(L, 500, 370, 1.2, 'feliz', '#6e4a1c', '#ff9f8a', z)
    picos = ((276, 580, 190, 1), (738, 596, 184, 2), (506, 500, 270, 3))
    for x, y, a, s in picos:
        m = np.array([(x - a, 880), (x - a * .52, y + 160), (x - a * .30, y + 120), (x, y), (x + a * .24, y + 96), (x + a * .55, y + 190), (x + a, 880)], float)
        z = L.forma(densa(m, True), 'peña', vol='placa', bisel=26, tinta=9, sombra=(3, 12, 12, .28))
        L.pon(L.mancha(np.array([(x, y), (x + a * .24, y + 96), (x + a * .55, y + 190), (x + a, 880), (x + a * .16, 880), (x + a * .10, y + 170), (x + a * .02, y + 90)])), '#3d4766', .42, dentro=z)
        nieve = np.array([(x - a * .40, y + 142), (x - a * .30, y + 116), (x, y), (x + a * .24, y + 94), (x + a * .42, y + 146), (x + a * .30, y + 132), (x + a * .22, y + 186), (x + a * .10, y + 138), (x - a * .02, y + 200), (x - a * .14, y + 140), (x - a * .26, y + 176)], float)
        n = L.forma(curva(nieve, True, 7, picos=(2, 6, 8, 10)), 'nieve-blanda', tinta=8, sombra=(1, 7, 6, .3), dentro=z)
        L.tinta(curva([(x - a * .24, y + 100), (x - a * .06, y + 34)]), 9, '#ffffff', dentro=n, opaco=.9, punta=(.4, .4))
    suelo = curva([(60, 860), (160, 800), (300, 822), (440, 796), (600, 826), (760, 798), (880, 812), (946, 866), (860, 928), (500, 946), (140, 928)], True, 14)
    L.forma(suelo, 'nieve-blanda', tinta=9, sombra=(0, -4, 8, .2), redondo=.6)
    for x, y, r, g in ((176, 300, 46, 0), (830, 268, 52, 14), (128, 470, 28, 20), (886, 452, 30, 6)):
        copo(L, x, y, r, 'copo-claro', tinta=4, giro=g, sombra=None)
    return L.encuadra()


def _palmera(L, x, y, k, lado, tinta=8):
    e = curva([(x, y), (x + lado * 24 * k, y - 120 * k), (x + lado * 10 * k, y - 250 * k), (x + lado * 58 * k, y - 360 * k)], n=16)
    z = L.cinta(e, [58 * k, 44 * k, 38 * k, 34 * k], 'madera-clara', tinta=tinta, sombra=(3, 10, 9, .28))
    for i in np.linspace(.08, .92, 9):
        p = e[int(i * (len(e) - 1))]
        L.tinta(curva([p + [-30 * k, -6 * k], p + [0, 9 * k], p + [30 * k, -6 * k]]), 6, materia('madera-clara').tinta, dentro=z, punta=(.2, .2), opaco=.7)
    c = e[-1]
    for g, l in ((160, 236), (20, 236), (196, 216), (-16, 216), (236, 184), (-56, 184), (124, 190), (56, 190)):
        u = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        hoja(L, Hoja(c - u * 6, c + u * l * k + [0, 46 * k], 58 * k, comba=.20 if u[0] > 0 else -.20, nervios=9, cadera=.34), 'olivo', tinta=tinta * .8, sombra=(2, 8, 7, .28))
    for dx, dy in ((-20, 14), (18, 18), (0, 30)):
        perla(L, c[0] + dx * k, c[1] + dy * k, 19 * k, 'chocolate', tinta * .7)


def espejismo(px=512):
    """Espejismos: un oasis que tiembla con el calor."""
    L = Lamina(1000, 1000, px, semilla=407)
    duna = curva([(70, 610), (190, 520), (330, 552), (470, 500), (640, 540), (800, 496), (930, 600), (900, 660), (500, 690), (100, 660)], True, 14)
    capa = L.capa()
    capa.forma(duna, 'duna', tinta=9, sombra=None, redondo=.6)
    _palmera(capa, 352, 570, .98, -1)
    _palmera(capa, 640, 566, 1.12, 1)
    lago = capa.forma(curva([(230, 628), (330, 586), (500, 572), (690, 584), (790, 624), (700, 664), (500, 678), (310, 666)], True, 14), 'agua-viva', vol=(-.1, -.4, .9), tinta=8, sombra=(0, -4, 6, .3))
    for q in ([(330, 624), (440, 610), (540, 622)], [(520, 652), (620, 640), (704, 648)]):
        capa.tinta(curva(q), 9, '#ffffff', dentro=lago, opaco=.85, punta=(.4, .4))
    for x, y, g in ((244, 616, -20), (780, 612, 20), (262, 640, -40)):
        hoja(capa, Hoja((x, y + 14), (x + g * 1.2, y - 58), 18, nervios=2), 'olivo', tinta=6, sombra=None)
    a = capa.c                                                                                                        # el aire caliente corre cada renglón
    h, w = a.shape[:2]
    y = np.arange(h) / L.e
    corre = 11 * np.sin(y / 26) * paso(120, 420, y)
    X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    L.c = cv2.remap(a, X + (corre * L.e).astype(np.float32)[:, None], Y, cv2.INTER_LINEAR)
    L.caja = capa.caja
    corte = int(668 * L.e)                                                                                            # y abajo su reflejo, que se deshace
    r = cv2.remap(L.c[:corte][::-1].copy(), X[:corte] + (15 * np.sin(np.arange(corte) / L.e / 15) * L.e).astype(np.float32)[:, None], Y[:corte], cv2.INTER_LINEAR)
    alto = min(int(290 * L.e), h - corte)
    r = cv2.resize(r, (w, int(corte * .62)), interpolation=cv2.INTER_AREA)[:alto]
    v = np.linspace(.62, 0, alto, dtype=np.float32)[:, None, None]
    renglon = (.72 + .28 * np.sin(np.arange(alto) / L.e / 5))[:, None, None].astype(np.float32)
    b = r * v * renglon
    fondo = L.c[corte:corte + alto]
    L.c[corte:corte + alto] = fondo + b * (1 - fondo[..., 3:])
    L.pon(Zona(L, 0, corte, np.zeros((alto, w), np.float32)), '#ffffff')
    for q in ([(120, 742), (190, 728), (260, 742), (330, 728)], [(680, 772), (750, 758), (820, 772), (890, 758)], [(380, 860), (450, 846), (520, 860), (590, 846)]):
        L.tinta(curva(q), 9, '#5cb8f2', opaco=.8, punta=(.3, .3))
    lucecitas(L, ((150, 330, 36), (884, 350, 40), (500, 128, 28)))
    return L.encuadra()


def dia_de_desfile(px=512):
    """Día de desfile: banderines, confeti y un tronador que acaba de sonar."""
    L = Lamina(1000, 1000, px, semilla=408)
    r = np.random.default_rng(8)
    papeles = ('papel-rosa', 'sol', 'tela-celeste', 'papel-verde', 'papel-naranja', 'reves')
    for i in range(34):
        g, d = np.radians(r.uniform(-86, -12)), r.uniform(240, 640)
        x, y = 250 + d * np.cos(g), 800 + d * np.sin(g)
        q = caja(-19, -10, 38, 20, 5) if i % 3 else elipse(0, 0, 13)
        L.forma(gira(q, r.uniform(0, 180)) + [x, y], papeles[i % 6], vol='placa', bisel=5, tinta=5, sombra=None)
    for q, m in (([(330, 700), (420, 610), (400, 520), (500, 470), (480, 390)], 'papel-rosa'), ([(370, 740), (500, 720), (560, 640), (660, 660), (720, 580)], 'tela-celeste'), ([(300, 680), (300, 580), (360, 500), (320, 420)], 'papel-verde')):
        L.cinta(curva(q, n=16), [20, 24, 22, 12], m, tinta=6, sombra=(1, 6, 5, .25))
    f = lambda p: gira(np.asarray(p, float), 45, (0, 0)) + [250, 800]
    cono = f([(-104, -84), (104, -84), (20, 164), (-20, 164)])
    z = L.forma(cono, 'papel-naranja', tinta=9, sombra=(4, 12, 10, .3))
    for v in (-20, 48, 112):
        w = 104 - (v + 84) * .34
        L.forma(f(np.concatenate([curva([(-w - 8, v - 22), (0, v - 4), (w + 8, v - 22)]), curva([(w + 2, v + 8), (0, v + 26), (-w - 2, v + 8)])])), 'sol', tinta=5, sombra=None, dentro=z)
    L.forma(f(elipse(0, -84, 106, 34)), 'papel-crema', vol=(-.1, -.4, .9), tinta=9, sombra=None)
    L.pon(L.mancha(f(elipse(0, -80, 84, 22))), '#8a3a10', .85)
    for y0, cuelga, colores in ((120, 150, 0), (270, 120, 3)):
        e = curva([(60, y0), (280, y0 + cuelga * .75), (500, y0 + cuelga), (720, y0 + cuelga * .75), (940, y0)], n=24)
        for j, u in enumerate(np.linspace(.08, .92, 7)):
            i = int(u * (len(e) - 1))
            d = e[min(i + 4, len(e) - 1)] - e[i - 4]
            g = np.degrees(np.arctan2(d[1], d[0]))
            q = gira(curva([(-50, 0), (50, 0), (34, 44), (0, 112), (-34, 44)], True, 8, picos=(0, 1, 3)), g) + e[i]
            z = L.forma(q, papeles[(j + colores) % 6], tinta=8, sombra=(2, 9, 8, .28), redondo=.5)
            L.pon(L.mancha(gira(elipse(0, 38, 13), g) + e[i]), '#ffffff', .85, dentro=z)
        L.cinta(e, [11, 11], 'cordel' if 'cordel' in MATERIAS else 'papel-crema', tinta=6, sombra=(1, 5, 4, .3))
        for p in (e[0], e[-1]):
            perla(L, *p, 18, 'sol', 7)
    lucecitas(L, ((860, 520, 34), (880, 800, 40), (560, 860, 28)))
    return L.encuadra()


def fresco(px=512):
    """Fresco de otoño: una hoja naranja que salió con su bufanda."""
    L = Lamina(1000, 1000, px, semilla=409)
    for a, b, w, m, c in (((160, 300), (74, 196), 78, 'papel-naranja', .1), ((846, 300), (930, 216), 74, 'sol', -.1), ((830, 700), (930, 762), 66, 'tela-roja', .1), ((190, 706), (84, 770), 60, 'sol', -.1)):
        hoja(L, Hoja(a, b, w, comba=c, nervios=4), m, tinta=7, sombra=None)
    L.cinta(curva([(500, 930), (520, 870), (500, 790)]), [26, 34, 40], 'madera-oscura', tinta=9, sombra=None)
    lado = [(500, 90), (552, 190), (600, 236), (668, 176), (676, 290), (780, 300), (760, 396), (866, 452), (770, 520), (806, 636), (690, 640), (668, 736), (572, 700), (500, 810)]
    q = np.array(lado + [(1000 - x, y) for x, y in lado[-2:0:-1]], float)
    n = len(lado)
    picos = tuple(i for i in range(len(q)) if (i if i < n else len(q) - i) in (0, 3, 5, 7, 9, 11))
    z = L.forma(curva(q, True, 9, picos=picos), 'estrella-naranja', tinta=11, sombra=(4, 16, 14, .3), redondo=.7)
    c = (500, 640)
    for p in ((500, 130), (668, 210), (332, 210), (820, 452), (180, 452), (770, 610), (230, 610)):
        L.tinta(curva([c, ((c[0] + p[0]) / 2, (c[1] + p[1]) / 2 - 8), p]), 9, '#b04a0c', dentro=z, opaco=.55, punta=(.05, .6))
    carita(L, 500, 430, 1.5, 'feliz', '#5a1f08', '#ff5a4a', z)
    b = curva([(270, 588), (380, 640), (500, 656), (620, 640), (730, 588), (748, 668), (630, 728), (500, 744), (370, 728), (252, 668)], True, 12)
    fleco = curva([(566, 690), (664, 700), (700, 800), (690, 916), (590, 926), (598, 810)], True, 10, picos=(3, 4))
    k = L.forma(fleco, 'tela-roja', tinta=9, sombra=(4, 12, 10, .32))
    for y in (770, 840):
        L.tinta(curva([(580, y), (640, y + 8), (708, y - 4)]), 20, '#fff0d8', dentro=k, punta=None, opaco=.95)
    for i in range(6):
        x = 598 + i * 17
        L.cinta(np.array([(x, 912), (x - 3 + i, 956)]), [13, 8], 'tela-roja', tinta=5, sombra=None)
    k = L.forma(b, 'tela-roja', tinta=10, sombra=(2, 12, 10, .34))
    for x in (318, 424, 534, 640, 716):
        L.tinta(curva([(x, 580), (x - 6 + (x - 500) * -.06, 660), (x + (x - 500) * -.08, 760)]), 22, '#fff0d8', dentro=k, punta=None, opaco=.95)
    L.tinta(b, 10, materia('tela-roja').tinta, cerrada=True, vivo=.4)
    L.forma(curva([(556, 640), (640, 628), (668, 690), (648, 744), (566, 742), (544, 692)], True, 10), 'tela-roja', tinta=9, sombra=(2, 8, 7, .32))
    return L.encuadra()


def lluvia(px=512):
    """Lluvia tibia: una nube contenta que riega gotas."""
    L = Lamina(1000, 1000, px, semilla=410)
    for x, y, r in ((236, 660, 34), (366, 730, 40), (500, 694, 36), (634, 734, 40), (764, 660, 34), (300, 850, 28), (440, 880, 32), (576, 872, 30), (704, 856, 28)):
        gota(L, x, y, r, tinta=7)
    z = nube(L, 500, 390, 1.18)
    carita(L, 500, 416, 1.35, 'feliz', dentro=z)
    lucecitas(L, ((120, 220, 34), (884, 206, 38), (138, 560, 24), (880, 560, 26)))
    return L.encuadra()


def sol_de_caramelo(px=512):
    """Sol de caramelo: cara de paleta en espiral y rayos de gomita."""
    L = Lamina(1000, 1000, px, semilla=411)
    mats = ('gomita-naranja', 'gomita-amarilla', 'gomita-rosa')
    for i in range(12):
        g = i * 30
        t = 1 if i % 2 == 0 else .8
        q = curva([(-50, -236), (-46, -300 * t - 30), (0, -368 * t - 20), (46, -300 * t - 30), (50, -236)], True, 10) + [500, 500]
        z = L.forma(gira(q, g, (500, 500)), mats[i % 3], tinta=9, sombra=(2, 9, 8, .26))
        L.tinta(gira(np.array([(-18, -280), (-14, -318 * t)]) + [500, 500], g, (500, 500)), 11, '#ffffff', dentro=z, opaco=.75, punta=(.4, .4))
    z = L.forma(elipse(500, 500, 252), 'sol-vivo', tinta=10, sombra=(3, 12, 10, .3))
    X, Y = z.xy
    d = np.hypot(X - 500, Y - 500)
    a = np.arctan2(Y - 500, X - 500)
    franja = Zona(L, z.x0, z.y0, (paso(.30, .36, np.sin(a * 6 + d / 34)) * paso(252, 244, d) * paso(150, 172, d)).astype(np.float32))
    L.pon(franja, '#ff9a4a', .85, dentro=z)
    c = L.forma(elipse(500, 500, 172), 'sol-vivo', tinta=0, sombra=None, sube=.06)
    carita(L, 500, 480, 1.5, 'feliz', '#7a3208', '#ff7a5a', c)
    L.pon(L.mancha(elipse(368, 342, 46, 24, -42)), '#ffffff', .85, dentro=z)
    L.tinta(elipse(500, 500, 252), 10, materia('sol-vivo').tinta, cerrada=True, vivo=.4)
    lucecitas(L, ((110, 180, 36), (892, 190, 32), (112, 830, 30), (890, 826, 38)))
    return L.encuadra()


def tormenta(px=512):
    """Tormenta lejana: nubarrón con su relámpago y una nubecita que se asoma."""
    L = Lamina(1000, 1000, px, semilla=412)
    rayo = np.array([(540, 520), (400, 742), (494, 736), (430, 934), (664, 676), (560, 684), (646, 520)], float)
    L.halo(L.mancha(rayo), 46, '#ffe27a', .8)
    L.forma(densa(rayo, True), 'rayo', vol='placa', bisel=16, tinta=11, sombra=(2, 8, 7, .25))
    for x, y, r in ((250, 700, 26), (330, 800, 24), (742, 690, 26), (690, 836, 24), (820, 780, 20)):
        gota(L, x, y, r, giro=14, tinta=6)
    nube(L, 716, 300, .74, 'nube', tinta=9)
    z = nube(L, 470, 410, 1.16, 'nube-oscura', tinta=10, tonos=('#e2b8f4', '#c0b0f0', '#a8c4f4'))
    carita(L, 470, 432, 1.3, 'calma', '#1c1840', '#ff7ab0', z)
    lucecitas(L, ((112, 230, 32), (900, 470, 28), (330, 150, 24)))
    return L.encuadra()


def vapor(px=512):
    """Vapor tibio: una tetera que suelta nubecitas."""
    L = Lamina(1000, 1000, px, semilla=413)
    pico = curva([(660, 716), (756, 690), (800, 604), (846, 548), (900, 552), (892, 588), (846, 650), (812, 744), (700, 806)], True, 12)
    L.forma(pico, 'porcelana-azul', tinta=9, sombra=(3, 12, 10, .3))
    L.cinta(curva([(330, 612), (226, 566), (158, 640), (176, 746), (270, 800), (352, 790)]), [36, 42, 44, 42, 34], 'porcelana-azul', tinta=9, sombra=(3, 12, 10, .3))
    T = Torno(500, curva([(150, 560), (206, 604), (232, 690), (214, 780), (150, 846), (120, 862)], n=14), .22)
    z = torneado(L, T, 'porcelana-azul', 10, sombra=(3, 14, 12, .3))
    for g, y in ((-46, 690), (0, 706), (46, 690)):                                                                    # florecitas pintadas
        x, v = T.punto(T.en(y), g)
        for i in range(5):
            L.pon(L.mancha(gira(elipse(x, v - 24, 15, 19), i * 72, (x, v))), '#4a80cc', dentro=z)
        L.pon(L.mancha(elipse(x, v, 11)), '#ffd047', dentro=z)
        for s in (-1, 1):
            L.tinta(curva([(x + s * 26, v + 26), (x + s * 48, v + 36), (x + s * 66, v + 22)]), 8, '#4a80cc', dentro=z, punta=(.2, .5))
    L.tinta(T.aro(T.en(594)), 8, '#4a80cc', dentro=z, punta=(.05, .05))
    C = Torno(500, curva([(24, 486), (90, 506), (140, 540), (158, 566)], n=10), .22)
    torneado(L, C, 'porcelana-azul', 9, sombra=(1, 8, 7, .3))
    L.tinta(C.aro(.62), 7, '#4a80cc', punta=(.05, .05))
    perla(L, 500, 470, 30, 'sol', 8)
    t = np.linspace(0, 1, 60)
    racha(L, np.stack([876 + 30 * np.sin(t * 2.4 * np.pi) * t**.5 - 40 * t, 540 - 230 * t], 1), (14, 30, 40, 34, 14), 'viento', 7, 1)
    nube(L, 760, 226, .46, 'nube-tibia', tinta=8, rizos=False)
    nube(L, 520, 288, .40, 'nube-tibia', tinta=8, rizos=False)
    nube(L, 588, 118, .30, 'nube-tibia', tinta=7, rizos=False)
    lucecitas(L, ((250, 420, 34), (330, 250, 26), (130, 480, 22)))
    return L.encuadra()


def luz_de_velas(px=512):
    """Luz de velas: tres velitas y sus pétalos."""
    L = Lamina(1000, 1000, px, semilla=414)
    for x, y in ((268, 420), (500, 268), (732, 420)):
        L.halo(L.mancha(elipse(x, y, 92, 104)), 70, '#ffc85a', .8)
    plato = elipse(500, 846, 390, 96)
    L.forma(np.concatenate([elipse(500, 856, 392, 100)]), 'terracota', tinta=10, sombra=(0, 8, 8, .3))
    L.forma(plato, 'terracota', vol=(-.1, -.5, .85), tinta=8, sombra=None, sube=.08)
    for x, y0, y1, r, m in ((268, 800, 540, 74, 'papel-rosa'), (732, 800, 540, 74, 'papel-rosa'), (500, 846, 392, 86, 'algodon-crema')):
        T = Torno(x, [(r - 5, y1), (r, y1 + 8), (r, y0 - 6), (r - 4, y0)], .24)
        z = torneado(L, T, m, 9, sombra=(4, 12, 10, .32))
        L.forma(elipse(x, y1, r - 4, (r - 4) * .26), m, vol=(-.1, -.5, .85), tinta=7, sombra=None, sube=.08)
        for g, h in ((-58, 64), (-14, 104), (34, 56)):                                                                # cera que escurrió
            a, b = T.punto(T.en(y1 + 4), g), T.punto(T.en(y1 + h), g)
            L.cinta(np.array([a, b]), [24, 30], m, tinta=6, sombra=(1, 5, 4, .28), dentro=None)
        L.tinta(np.array([(x, y1 + 2), (x + 3, y1 - 40)]), 10, '#3a2014', punta=None)
        f = np.array([(0, -150), (46, -62), (40, -14), (0, 8), (-40, -14), (-46, -62)], float) * (r / 86) + [x + 2, y1 - 26]
        L.forma(curva(f, True, 12, picos=(0, )), 'fuego-naranja', tinta=8, sombra=None)
        L.forma(curva((f - f.mean(0)) * .56 + f.mean(0) + [0, 16], True, 12, picos=(0, )), 'rayo', tinta=0, sombra=None)
        del z
    r = np.random.default_rng(3)
    for i in range(18):
        x = 160 + i * 40 + r.uniform(-10, 10)
        y = 866 + 58 * np.sqrt(max(1 - ((x - 500) / 370)**2, 0)) - 18 + r.uniform(-10, 8)
        L.forma(gira(curva([(-24, 0), (0, -14), (26, -4), (22, 12), (-4, 14)], True, 8), r.uniform(-60, 60)) + [x, y], 'papel-naranja' if i % 3 else 'sol', tinta=5, sombra=(1, 5, 4, .3))
    lucecitas(L, ((112, 330, 34), (890, 330, 34), (330, 200, 24), (676, 196, 26)))
    return L.encuadra()


def ventisca(px=512):
    """Ventisca: el viento barre los copos en diagonal."""
    L = Lamina(1000, 1000, px, semilla=415)
    racha(L, con_rizo([(96, 640), (226, 500), (380, 420), (470, 330)], 70, -1), (10, 40, 58, 60, 52, 38, 26, 12), 'viento', 8, 2)
    racha(L, con_rizo([(130, 880), (300, 710), (520, 600), (720, 470), (790, 380)], 92, -1), (10, 40, 66, 84, 78, 60, 42, 26, 12), 'viento', 9, 2)
    racha(L, con_rizo([(340, 940), (500, 820), (700, 760), (830, 690)], 66, -1), (10, 40, 56, 60, 50, 36, 24, 12), 'viento', 8, 2)
    for x, y, r, g in ((190, 300, 76, 10), (640, 690, 50, 25), (330, 580, 44, 0), (872, 170, 62, 18), (640, 900, 46, 8), (90, 520, 34, 12), (610, 130, 48, 22), (916, 470, 34, 4), (890, 850, 44, 15), (240, 880, 40, 5)):
        copo(L, x, y, r * 1.1, 'copo-claro', tinta=4, giro=g, sombra=(1, 7, 6, .22))
    for x, y, r in ((330, 440, 10), (700, 620, 11), (470, 480, 9), (180, 590, 9), (760, 130, 10), (440, 720, 10), (720, 860, 9)):
        L.forma(elipse(x, y, r), 'nieve-blanda', tinta=4, sombra=None)
    return L.encuadra()


# ---------- lo que se toca en los mapas ----------


def estrella_fugaz(px=512):
    """La estrella de los deseos, con su cola de luz."""
    L = Lamina(1000, 1000, px, semilla=416)
    colas = (((640, 330), (420, 520), (96, 900), 120, '#ffd23f'), ((700, 420), (520, 640), (290, 930), 84, '#ff9ec4'), ((560, 270), (340, 390), (70, 640), 84, '#8fd6ff'))
    for a, m, b, w, c in colas:
        u = np.linspace(0, 1, 50)[:, None]
        e = (1 - u)**2 * np.array(a) + 2 * u * (1 - u) * np.array(m) + u * u * np.array(b)
        L.tinta(e, np.linspace(w, 4, 50), '#7a4a08', punta=(.02, .5))
        L.tinta(e, np.linspace(w - 20, 1, 50), c, punta=(.02, .5))
        L.tinta(e[:36] + [-w * .12, -w * .10], np.linspace(w * .30, 1, 36), '#ffffff', punta=(.1, .7), opaco=.75)
    estrella(L, 666, 336, 270, 'sol-vivo', 12, hondo=.56, giro=14, sombra=(3, 14, 12, .3))
    carita(L, 662, 350, 1.25, 'feliz', '#7a3208', '#ff7a5a')
    lucecitas(L, ((286, 250, 44), (820, 700, 40), (470, 800, 34), (150, 440, 26), (640, 880, 24)))
    return L.encuadra()


def destello_del_mapa(px=1024):
    """El brillito que se esconde en los mapas: una estrella de cuatro puntas con sus rayos."""
    L = Lamina(1000, 1000, px, semilla=417)
    L.halo(L.mancha(elipse(500, 500, 230)), 120, '#ffe27a', .85)
    for i in range(16):                                                                                               # rayos
        g = i * 22.5 + 11.25
        t = 1 if i % 2 == 0 else .74
        q = gira(np.array([(-13, -210), (0, -430 * t), (13, -210)], float) + [500, 500], g, (500, 500))
        L.pon(L.mancha(q), '#ffe9a0', .8)
    r, h = 372, 98
    a = np.arange(8) * np.pi / 4
    p = np.stack([500 + np.where(np.arange(8) % 2 == 0, r, h) * np.sin(a), 500 - np.where(np.arange(8) % 2 == 0, r, h) * np.cos(a)], 1)
    borde = []
    for i in range(0, 8, 2):
        u = np.linspace(0, 1, 40)[:, None]
        borde.append((1 - u)**2 * p[i] + 2 * u * (1 - u) * p[i + 1] + u * u * p[(i + 2) % 8])
    borde = densa(np.concatenate(borde), True)
    z = L.forma(borde, 'rayo', tinta=11, sombra=(2, 10, 9, .25))
    for i in range(0, 8, 2):                                                                                          # caras talladas
        L.pon(L.mancha(np.array([p[i], p[i + 1] * .55 + np.array([225, 225]), (500, 500)])), '#ffffff', .45, dentro=z)
        L.tinta(np.array([(500, 500), p[i]]), 5, '#e0921c', dentro=z, opaco=.6, punta=(.05, .6))
    perla(L, 500, 500, 62, 'perla-miel', 8)
    lucecitas(L, ((214, 232, 58), (790, 250, 46), (236, 784, 42), (784, 770, 62)))
    return L.encuadra()
