"""Los secretos escondidos en los mapas: Cempasúchil, Draco, Dulce, Héroes y Oasis."""
import numpy as np

import materiales  # noqa: F401 (registra telas, dulces, metales y piedras)
from adornos import corazon, pan_de_muerto, vela
from cielos import gota, lucecitas
from dulceria import baston, chispitas, horneado
from flores import cempasuchil, florecita
from hallazgos_cercanos import CONSTELACION, TRAZOS
from lamina import MATERIAS, Lamina, Materia, Zona, caja, curva, densa, elipse, gira, materia, paso
from naturaleza import Hoja, corteza, hoja, pasto, piedra
from orfebre import estrella, perla
from plumas import follaje
from premios import huella
from rincones import luna_menguante, ondas, terron

MATERIAS.update({
    'azucar-hueso': Materia(['#b8a8c8', '#d8cce2', '#efe8f4', '#faf6fc', '#ffffff', '#ffffff'], brillo=.25, fino=18, rebote='#ffd0b0', tinta='#4a2c5a', escalones=.3, agua=.03),
    'papel-picado': Materia(['#8a1c6a', '#b82c88', '#dc4aa6', '#f27cc4', '#ffb6e0', '#ffe8f6'], rebote='#ffd06a', tinta='#560e40', escalones=.2, agua=.04),
    'escama': Materia(['#0c4a4e', '#13706c', '#20a08e', '#4cccae', '#96eed0', '#eafff6'], brillo=.6, fino=20, rebote='#ffe06a', tinta='#08302f', escalones=.3, agua=.04),
    'estandarte': Materia(['#4a1c6a', '#66308e', '#8648b4', '#a870d4', '#ceA4f0'.lower(), '#f4e6ff'], brillo=.15, fino=16, rebote='#ffb0a0', tinta='#2c0e42', escalones=.3, agua=.05),
    'losa': Materia(['#8088a4', '#a0a8c0', '#c0c8da', '#dce2ee', '#f2f5fa', '#ffffff'], rebote='#ffd8c0', tinta='#3a4258', escalones=.35, agua=.07),
    'duna-noche': Materia(['#7a5a8a', '#a47a96', '#cf9c96', '#eec09c', '#ffe0b4', '#fff6e0'], rebote='#a0a8ff', tinta='#4a2c50', escalones=.3, agua=.05),
})


# ---------- Pueblo Cempasúchil ----------


def cempasuchil_1(px=1024):
    """Pétalos que señalan: un camino de pétalos hasta una vela que nadie prendió."""
    L = Lamina(1000, 1000, px, semilla=801)
    L.forma(elipse(500, 776, 450, 160), 'terracota', tinta=9, sombra=(3, 16, 16, .28), sube=-.1)
    suelo = L.forma(elipse(500, 742, 450, 160), 'arenita', vol='placa', bisel=16, tinta=9, sombra=None)
    L.halo(L.mancha(elipse(520, 300, 130, 150)), 70, '#ffdc80', 1)
    eje = curva([(250, 806), (400, 846), (600, 846), (716, 796), (640, 742), (480, 722), (420, 686), (516, 640)], n=30)
    r = np.random.default_rng(3)
    ancho = np.linspace(54, 26, len(eje))
    puntos = []
    for i in range(96):
        u = r.uniform(0, 1)
        j = int(u * (len(eje) - 1))
        t = eje[min(j + 1, len(eje) - 1)] - eje[max(j - 1, 0)]
        n = np.array([-t[1], t[0]]) / max(np.linalg.norm(t), 1e-6)
        puntos.append((*(eje[j] + n * ancho[j] * r.uniform(-1, 1) * [1, .62]), 1 - .55 * u, r.uniform(0, 360), i))
    L.tinta(eje, [104, 50], '#d8763a', opaco=.30, punta=None, dentro=suelo)
    for x, y, k, g, i in sorted(puntos, key=lambda p: p[1]):
        q = curva(np.array([(0, 21), (-17, 4), (-19, -11), (-9, -19), (0, -14), (9, -19), (19, -11), (17, 4)], float) * k * 1.35, True, 7, picos=(0, ))
        L.forma(gira(q, g) * [1, .72] + [x, y], ('cempasuchil-naranja', 'sol', 'estrella-naranja')[i % 3], tinta=3.8 * k + .8, sombra=(1, 4, 3, .3))
        L.tinta(gira(np.array([(0, 16), (0, -5)], float) * k * 1.35, g) * [1, .72] + [x, y], 3 * k, '#b04a10', opaco=.7, punta=(.1, .5))
    z = L.forma(curva([(380, 590), (520, 566), (660, 590), (640, 634), (520, 652), (400, 634)], True, 14), 'terracota', tinta=8, sombra=(2, 12, 11, .34))
    L.tinta(curva([(400, 600), (520, 582), (640, 600)]), 6, '#ffe0c0', dentro=z, opaco=.7, punta=(.3, .3))
    vela(L, 520, 610, 260, 46, 'azucar', 1.0, 3, platito=False)
    for x, y, t, s in ((330, 624, 70, 1), (716, 618, 78, 2), (240, 690, 54, 3)):
        cempasuchil(L, x, y, t, semilla=s, tinta=5)
    pan_de_muerto(L, 806, 736, 92, .30, 5)
    for x, h in ((762, 90), (806, 116), (852, 92)):                                                                    # huele a pan recién hecho
        y = 620
        L.tinta(curva([(x, y), (x - 18, y - h * .32), (x + 14, y - h * .64), (x - 4, y - h)]), 10, '#d89a5a', punta=(.3, .5), opaco=.8)
    lucecitas(L, ((250, 330, 32), (780, 300, 28), (386, 190, 20), (660, 170, 24)))
    return L.encuadra(crece=(.9, 1.04))


def cempasuchil_2(px=1024):
    """La calaverita sonriente: de azúcar, con un listón para tu nombre y un guiño."""
    L = Lamina(1000, 1000, px, semilla=802)
    c = curva([(500, 116), (690, 146), (820, 280), (840, 450), (780, 590), (716, 640), (704, 760), (640, 826), (500, 844), (360, 826), (296, 760), (284, 640), (220, 590), (160, 450), (180, 280), (310, 146)], True, 16)
    z = L.forma(c, 'azucar-hueso', tinta=11, sombra=(5, 20, 20, .32), redondo=.85)
    r = np.random.default_rng(5)
    for _ in range(90):                                                                                               # el grano del azúcar
        L.pon(L.mancha(elipse(r.uniform(180, 820), r.uniform(140, 830), r.uniform(1.6, 3.4))), '#ffffff' if r.random() < .6 else '#c8b4dc', .8, dentro=z)
    # ojos de flor: uno abierto y el otro guiñando
    a = np.array([356., 478.])
    for i in range(10):
        L.forma(gira(elipse(0, -96, 30, 28), i * 36) + a, 'cempasuchil-naranja', tinta=5.5, sombra=(1, 4, 4, .25))
    o = L.forma(elipse(*a, 86, 90), 'noche', vol=(0, .2, 1), tinta=6, sombra=None)
    L.pon(L.mancha(elipse(a[0], a[1] + 30, 50, 38)), '#6a4ac8', .7, dentro=o)
    L.pon(L.mancha(elipse(a[0] - 24, a[1] - 28, 26, 28)), '#ffffff')
    L.pon(L.mancha(elipse(a[0] + 28, a[1] + 26, 12, 13)), '#ffffff', .9)
    b = np.array([648., 482.])
    for i in range(10):
        L.forma(gira(elipse(0, -96, 30, 28), i * 36) + b, 'algodon-rosa', tinta=5.5, sombra=(1, 4, 4, .25))
    L.forma(elipse(*b, 88, 88), 'azucar-hueso', tinta=6, sombra=None)
    L.tinta(curva([b + [-58, 10], b + [-30, -30], b + [4, -40], b + [36, -28], b + [60, 12]]), 19, '#3a1c4c', punta=(.12, .12))
    for g in (-24, 0, 24):
        L.tinta(gira(np.array([(0, -46), (0, -70)], float), g) + b + [0, 6], 9, '#3a1c4c', punta=(.05, .5))
    L.forma(corazon(500, 594, 40)[::-1] * [1, -1] + [0, 1186], 'huella-lila', vol=(0, .1, 1), tinta=6, sombra=None, sube=-.45)     # nariz
    for s in (-1, 1):
        L.pon(L.mancha(elipse(500 + s * 226, 604, 44, 28)), '#ff9ac0', .75, dentro=z)
    # sonrisa cosida
    boca = curva([(344, 676), (420, 734), (500, 752), (580, 734), (656, 676)], n=18)
    L.tinta(boca, 13, '#3a1c4c', dentro=z, punta=(.06, .06))
    for i in np.linspace(6, len(boca) - 7, 9).astype(int):
        t = boca[i + 1] - boca[i - 1]
        n = np.array([-t[1], t[0]]) / np.linalg.norm(t)
        L.tinta(np.array([boca[i] - n * 25, boca[i] + n * 25]), 9, '#3a1c4c', dentro=z, punta=(.15, .15))
    # adornos de betún
    florecita(L, 500, 208, 50, 'algodon-azul', 5.5)
    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [500, 0]
        for q, col in (([(76, 216), (130, 176), (188, 196), (184, 244), (142, 246), (142, 214)], '#e8489a'), ([(70, 794), (130, 812), (182, 780), (176, 742), (140, 748)], '#2ca89a')):
            L.tinta(f(curva(q, n=14)), 13, col, dentro=z, punta=(.12, .12))
            L.tinta(f(curva(q, n=14)) + [-2, -3], 4.5, '#ffffff', dentro=z, punta=(.12, .12), opaco=.7)
        for x, y, t, m in ((252, 260, 15, 'sol'), (288, 330, 13, 'mar-verde'), (308, 410, 12, 'sol'), (296, 500, 12, 'mar-verde'), (112, 158, 11, 'sol')):
            perla(L, *f([(x, y)])[0], t, m, 4.5, (1, 3, 3, .3))
    q = curva([(330, 280), (420, 262), (500, 258), (580, 262), (670, 280), (664, 330), (580, 316), (500, 312), (420, 316), (336, 330)], True, 12, picos=(0, 4, 5, 9))
    for s in (-1, 1):
        L.forma(densa(np.array([(500 + s * 150, 288), (500 + s * 218, 290), (500 + s * 196, 320), (500 + s * 216, 346), (500 + s * 148, 336)], float), True), 'corazon', tinta=5.5, sombra=None, sube=-.12)
    L.forma(q, 'corazon', tinta=6.5, sombra=(1, 7, 6, .3))
    lucecitas(L, ((112, 190, 32), (892, 200, 34), (96, 660, 22), (900, 680, 24)))
    return L.encuadra(crece=(.9, 1.04))


def cempasuchil_3(px=1024):
    """Papel picado con historia: un árbol, una semilla y nueve tierras alrededor."""
    L = Lamina(1000, 1000, px, semilla=803)
    ondita = np.concatenate([np.stack([np.linspace(x + 78, x, 14), 838 + 46 * np.sin(np.linspace(0, np.pi, 14))], 1) for x in np.arange(812, 109, -78)])
    hoja_ = np.concatenate([[(110, 180), (890, 180), (890, 838)], ondita, [(110, 838)]])
    huecos = []
    # copa hecha de hojas caladas, tronco con raíces y la semilla abajo
    for i, (n, rr, h0) in enumerate(((5, 56, -60), (9, 110, -80), (13, 164, -88))):
        for g in np.linspace(h0, -h0, n):
            p = gira([(0, -rr)], g)[0] + [500, 466]
            q = curva(np.array([(0, -28), (15, -6), (0, 24), (-15, -6)], float) * (1, .92)[i == 0], True, 8, picos=(0, 2))
            huecos.append(gira(q, g) + p)
    huecos.append(curva([(480, 490), (520, 490), (518, 570), (566, 632), (528, 620), (500, 638), (472, 620), (434, 632), (482, 570)], True, 8, picos=(0, 1, 3, 5, 7)))
    huecos.append(curva([(500, 662), (532, 706), (500, 754), (468, 706)], True, 10, picos=(0, )))                             # la semilla
    for s in (-1, 1):
        huecos.append(curva([(500 + s * 54, 684), (500 + s * 92, 664), (500 + s * 112, 692), (500 + s * 84, 724), (500 + s * 60, 714)], True, 8, picos=(0, )))
    for g in np.linspace(-104, 104, 9):                                                                                 # nueve tierras
        p = gira([(0, -276)], g)[0] * [1.18, .94] + [500, 516]
        huecos += [elipse(*p, 25)]
    for x in np.arange(158, 860, 52.6):
        huecos.append(densa(gira(np.array([(-13, -13), (13, -13), (13, 13), (-13, 13)], float), 45) + [x, 802], True))
        huecos.append(elipse(x, 218, 8))
    for s in (-1, 1):                                                                                                 # flores de las esquinas
        for g in range(0, 360, 60):
            huecos.append(gira(elipse(0, -31, 11, 17), g) + [500 + s * 306, 706])
        huecos.append(elipse(500 + s * 306, 706, 8))
    z = L.forma(hoja_, 'papel-picado', vol=(0, -.05, 1), tinta=7, sombra=(6, 18, 16, .26), menos=tuple(huecos), filo=(3, .12, .12))
    X, Y = z.xy
    L.pon(Zona(L, z.x0, z.y0, (z.m * (.5 + .5 * np.sin(X * .017 + .6))**3).astype(np.float32)), '#ffffff', .20)
    L.pon(Zona(L, z.x0, z.y0, (z.m * paso(700, 880, Y)).astype(np.float32)), '#6a1a8a', .28)
    L.forma(caja(102, 150, 796, 46, 10), 'papel-picado', vol='placa', bisel=8, tinta=7, sombra=(2, 9, 8, .3))
    cuerda = curva([(26, 116), (240, 158), (500, 170), (760, 158), (974, 116)], n=20)
    L.cinta(cuerda, [15, 15], 'cordel', tinta=5.5, sombra=(1, 6, 5, .3))
    for x, m in ((190, 'cempasuchil-naranja'), (500, 'sol'), (810, 'cempasuchil-naranja')):
        cempasuchil(L, x, 156, 44, semilla=int(x), tinta=4.6, hojas=())
        del m
    lucecitas(L, ((70, 330, 26), (934, 350, 28), (60, 720, 20), (944, 740, 20)))
    return L.encuadra(crece=(.9, 1.04))


# ---------- Isla Draco ----------


def draco_1(px=1024):
    """Escama de dragón: tibia y brillante, con un ronroneo adentro."""
    L = Lamina(1000, 1000, px, semilla=811)
    L.halo(L.mancha(elipse(500, 520, 260, 300)), 70, '#a8f4d8', 1)
    ondas(L, 500, 520, (366, 418, 464), -30, 30, '#2cb89a', 15)
    ondas(L, 500, 520, (366, 418, 464), 150, 210, '#2cb89a', 15)
    q = curva([(500, 104), (640, 170), (742, 330), (766, 520), (700, 720), (500, 906), (300, 720), (234, 520), (258, 330), (360, 170)], True, 16, picos=(5, ))
    L.forma(q, 'escama', vol='placa', bisel=30, tinta=11, sombra=(6, 20, 20, .34), sube=-.10)
    c = np.array([500, 500])
    L.tinta((q - c) * .925 + c, 9, '#ffd75a', cerrada=True, vivo=0)
    d = (q - c) * .86 + c
    z = L.forma(d, 'escama', tinta=8, sombra=None, redondo=.9)
    X, Y = z.xy
    for cx, cy, a, col, o in ((380, 330, 170, '#c8a0ff', .5), (640, 680, 190, '#ffe06a', .5), (620, 340, 150, '#8ce8ff', .5)):   # tornasol
        L.pon(Zona(L, z.x0, z.y0, (z.m * np.exp(-(((X - cx) / a)**2 + ((Y - cy) / a)**2))).astype(np.float32)), col, o)
    for i in range(1, 7):                                                                                             # anillos de crecimiento
        k = 1 - i * .135
        e = (d - [500, 770]) * k + [500, 770]
        L.tinta(e, 6.5 - i * .4, '#0c5a54', dentro=z, cerrada=True, vivo=0, opaco=.42)
        L.tinta(e + [0, 5], 3, '#eafff6', dentro=z, cerrada=True, vivo=0, opaco=.55)
    L.tinta(np.array([(500, 160), (500, 800)], float), 9, '#0c5a54', dentro=z, opaco=.45, punta=(.1, .5))
    L.tinta(curva([(330, 260), (290, 380), (286, 500)]), 26, '#ffffff', dentro=z, opaco=.82, punta=(.25, .35))
    L.pon(L.mancha(elipse(392, 204, 21, 14, -34)), '#ffffff', .85, dentro=z)
    L.tinta(curva([(690, 560), (650, 690), (560, 780)]), 12, '#fff6c0', dentro=z, opaco=.7, punta=(.4, .4))
    for x, y, s in ((206, 836, 1), (806, 832, -1)):                                                                      # el ronroneo
        L.tinta(curva([(x - 64, y), (x - 40, y - 26), (x - 16, y), (x + 8, y + 26), (x + 32, y), (x + 56, y - 26), (x + 78, y)]) + [0, 8 * s], 12, '#e8b83c', punta=(.25, .25))
    lucecitas(L, ((190, 200, 36), (812, 190, 40), (640, 96, 20), (120, 420, 18), (886, 430, 20)))
    return L.encuadra(crece=(.9, 1.04))


def draco_2(px=1024):
    """Huevo de piedra: parece una roca, pero tiene grietas doradas."""
    L = Lamina(1000, 1000, px, semilla=812)
    terron(L, 800, 440, 110, 'loma', 'madera-clara')
    L.halo(L.mancha(elipse(500, 500, 220, 270)), 60, '#ffdf80', .85)
    for i, (x, y, r) in enumerate(((238, 742, 74), (336, 712, 60), (664, 710, 62), (768, 744, 76))):
        piedra(L, x, y, r, tinta=7.5, semilla=i + 2)
    q = curva([(500, 116), (610, 176), (708, 330), (744, 500), (712, 670), (610, 776), (500, 800), (390, 776), (288, 670), (256, 500), (292, 330), (390, 176)], True, 16)
    z = L.forma(q, 'piedra', tinta=11, sombra=(6, 20, 20, .36), redondo=1)
    r = np.random.default_rng(6)
    for _ in range(26):
        x, y, t = r.uniform(290, 710), r.uniform(190, 760), r.uniform(6, 17)
        L.pon(L.mancha(elipse(x, y, t, t * .72)), '#6b6a78', .30, dentro=z)
        L.tinta(elipse(x, y, t, t * .72, de=20, a=150), 3, '#ffffff', dentro=z, opaco=.5)
    grietas = ([(420, 150), (452, 236), (416, 312), (474, 392), (440, 470), (508, 548), (486, 640)], [(474, 392), (566, 404), (606, 470), (690, 482)], [(440, 470), (356, 500), (320, 580), (270, 590)], [(508, 548), (586, 600), (600, 690), (664, 716)], [(452, 236), (536, 262), (574, 226)], [(356, 500), (330, 420), (286, 402)])
    for g in grietas:
        L.brillo(np.concatenate([np.array(g, float) + [0, 9], np.array(g, float)[::-1] - [0, 9]]), 14, '#ffd75a', .75)
    for g in grietas:
        e = np.array(g, float)
        L.tinta(e, 26, '#4a3a30', dentro=z, punta=(.1, .5), vivo=.2)
        L.tinta(e, 16, '#f8a81c', dentro=z, punta=(.1, .5), vivo=.2)
        L.tinta(e, 7, '#fff4b0', dentro=z, punta=(.1, .5), vivo=.2)
    L.tinta(curva([(352, 268), (314, 380), (306, 470)]), 22, '#ffffff', dentro=z, opaco=.6, punta=(.3, .4))
    L.tinta(q, 11, materia('piedra').tinta, cerrada=True, vivo=.4)
    for i, (x, y, r_) in enumerate(((400, 814, 62), (520, 830, 54), (632, 808, 58), (302, 838, 44), (724, 836, 46))):
        piedra(L, x, y, r_, tinta=7.5, semilla=i + 9)
    for x, y, k in ((206, 850, 1), (812, 852, 2), (460, 886, 3)):
        pasto(L, x, y, 52, 6, 40, 13, tinta=5.5, semilla=k)
    lucecitas(L, ((186, 260, 34), (814, 240, 38), (640, 130, 20), (150, 520, 20), (862, 540, 24)))
    return L.encuadra(crece=(.9, 1.04))


def _estandarte(px, semilla, lado):
    """El estandarte del árbol bordado, partido en dos: ``lado`` -1 es la mitad de Draco y 1 la de los Héroes. Juntas, embonan."""
    L = Lamina(1000, 1000, px, semilla=semilla, origen=(195 * lado, 0))
    r = np.random.default_rng(21)
    y = np.linspace(196, 812, 26)
    x = 500 + 21 * np.sin(y * .043) + r.uniform(-13, 13, 26)
    rasgon = densa(np.stack([x, y], 1), cada=3)
    L.cinta(np.array([(500 - lado * 14, 168), (500 + lado * 376, 168)]), [36, 36], 'madera-oscura', tinta=8.5, sombra=(3, 11, 10, .32))
    perla(L, 500 + lado * 392, 168, 34, 'oro-vivo', 8, (2, 8, 7, .32))
    orilla = curva([(500 + lado * 316, 196), (500 + lado * 326, 420), (500 + lado * 312, 640), (500 + lado * 330, 828)], n=20)
    pie = densa(np.array([(500 + lado * 330, 828), (500 + lado * 236, 916), (500 + lado * 158, 836), (500 + lado * 78, 908), rasgon[-1]], float))
    tela = np.concatenate([rasgon, pie[::-1], orilla[::-1]])
    z = L.forma(tela, 'estandarte', tinta=10, sombra=(5, 18, 18, .3), redondo=.4)
    X, Y = z.xy
    pliegue = np.sin((X - 500) * .030 + .5 * np.sin(Y * .008))
    L.pon(Zona(L, z.x0, z.y0, (z.m * np.clip(pliegue, 0, 1)**2).astype(np.float32)), '#e8ccff', .26)
    L.pon(Zona(L, z.x0, z.y0, (z.m * np.clip(-pliegue, 0, 1)**2).astype(np.float32)), '#2c0e42', .26)
    banda = [(500 + lado * a, b) for a, b in ((282, 214), (290, 420), (278, 640), (292, 806), (238, 866), (160, 794), (80, 862), (0, 806))]
    L.tinta(densa(np.array(banda, float)), 13, '#a8660a', dentro=z, punta=None, vivo=0)
    L.tinta(densa(np.array(banda, float)), 8, '#ffd75a', dentro=z, punta=None, vivo=0)
    # el árbol bordado: cada mitad lleva el suyo hasta el rasgón
    dentro = z
    for s in (-1, 1):
        L.cinta(curva([(500, 640), (500 + s * 70, 690), (500 + s * 176, 700)]), [40, 26, 10], 'oro-vivo', tinta=6.5, sombra=(1, 5, 5, .3), dentro=dentro)
        L.cinta(curva([(500, 520), (500 + s * 66, 450), (500 + s * 128, 400)]), [34, 26, 14], 'oro-vivo', tinta=6.5, sombra=(1, 5, 5, .3), dentro=dentro)
    L.cinta(curva([(500, 706), (496, 600), (504, 500), (500, 400)]), [92, 62, 56, 44], 'oro-vivo', tinta=6.5, sombra=(1, 5, 5, .3), dentro=dentro)
    q = np.random.default_rng(9)
    hojas = [(500 + a * 208, 366 + b * 128) for a, b in ((-1, .2), (-.8, -.32), (-.55, -.74), (-.24, -1), (.1, -1.04), (.42, -.86), (.72, -.52), (.94, -.02), (-.72, .32), (-.42, .06), (-.14, -.28), (.18, -.4), (.46, -.12), (.72, .28), (.08, .16), (-.34, -.42), (-.02, -.66), (.3, .34), (-.2, .44))]
    for hx, hy in hojas:
        g = np.degrees(np.arctan2(hy - 470, hx - 500)) + q.uniform(-18, 18)
        u = gira([(1, 0)], g)[0]
        e = Hoja(np.array([hx, hy]) - u * 38, np.array([hx, hy]) + u * 40, 50, comba=.08, nervios=3)
        if lado * (hx - 500) > -30:
            capa = L.capa()
            hoja(capa, e, 'oro-claro', tinta=5, sombra=None)
            L.pega(capa, dentro=dentro)
    for i in range(0, len(rasgon) - 8, 9):                                                                            # hilos sueltos
        a = rasgon[i]
        d = q.uniform(16, 40)
        L.tinta(curva([a, a + [-lado * d * .5, q.uniform(-4, 10)], a + [-lado * d, q.uniform(4, 22)]]), 4.6, '#8648b4', punta=(.05, .5))
    L.tinta(rasgon, 9, materia('estandarte').tinta, punta=None, vivo=.3)
    for k in (60, 180, 300):                                                                                          # presillas
        L.forma(caja(500 + lado * k - 25, 134, 50, 84, 12), 'estandarte', vol='placa', bisel=10, tinta=7.5, sombra=(2, 7, 6, .3), sube=.05)
        estrella(L, 500 + lado * k, 176, 17, 'oro-claro', 3.6, sombra=None)
    for a, b, t in ((330, 838, 1), (236, 926, 1), (78, 918, 1)):                                                         # borlas
        p = np.array([500 + lado * a, b], float)
        for dx in (-9, 0, 9):
            L.cinta(np.array([p + [dx * .5, 12], p + [dx * 1.3, 46]]), [9, 8], 'oro-vivo', tinta=4, sombra=None)
        perla(L, *p, 15 * t, 'oro-vivo', 5.5, (1, 4, 3, .3))
    lucecitas(L, ((500 + lado * 420, 330, 28), (500 - lado * 110, 300, 30), (500 - lado * 90, 640, 22), (500 + lado * 410, 640, 20)))
    return L.encuadra(crece=(.9, 1.04))


def draco_3(px=1024):
    """El estandarte roto: la mitad que se quedó en Isla Draco."""
    return _estandarte(px, 813, -1)


def heroes_2(px=1024):
    """La otra mitad del estandarte: la que guardó la Ciudad de los Héroes."""
    return _estandarte(px, 832, 1)


# ---------- Villa Dulce ----------


def dulce_1(px=1024):
    """Chicle de cristal: tan viejo que se volvió gema, en su envoltura de siempre."""
    L = Lamina(1000, 1000, px, semilla=821)
    L.halo(L.mancha(elipse(500, 470, 260, 240)), 70, '#ffc8e4', 1)
    papel = curva([(110, 640), (230, 560), (330, 610), (500, 566), (670, 612), (772, 556), (892, 640), (820, 742), (880, 850), (700, 856), (580, 916), (430, 880), (290, 912), (240, 826), (110, 812), (176, 726)], True, 6)
    z = L.forma(papel, 'papel-crema', vol='placa', bisel=26, tinta=9.5, sombra=(5, 18, 18, .3))
    for i, x in enumerate(np.arange(60, 960, 74)):                                                                     # rayitas de la envoltura
        L.tinta(np.array([(x, 940), (x + 190, 540)], float), 24, '#ff8ab8', dentro=z, opaco=.55, punta=None)
        del i
    for q in ([(230, 570), (300, 680), (270, 780)], [(772, 566), (706, 690), (738, 790)], [(430, 872), (470, 800), (440, 760)], [(820, 742), (740, 736)], [(176, 726), (256, 720)]):
        L.tinta(curva(q, n=12) + [4, 3], 5, '#ffffff', dentro=z, opaco=.8, punta=(.1, .5))
        L.tinta(curva(q, n=12), 5.5, materia('papel-crema').tinta, dentro=z, opaco=.5, punta=(.1, .5))
    L.sombra(L.mancha(elipse(500, 716, 236, 60)), 0, 10, 16, .4)
    bloque = densa(np.array([(286, 330), (400, 210), (610, 196), (736, 318), (752, 536), (640, 700), (396, 716), (262, 560)], float), True, cada=8)
    MATERIAS.setdefault('chicle-cristal', Materia(['#a81c6a', '#d43c90', '#f56cb4', '#ffa0d0', '#ffd0e8', '#ffffff'], brillo=.6, fino=26, rebote='#ffe0a0', tinta='#6a0e42', escalones=.3, agua=.02))
    ext = np.array([(286, 330), (400, 210), (610, 196), (736, 318), (752, 536), (640, 700), (396, 716), (262, 560)], float)
    inte = (ext - [506, 456]) * .56 + [496, 436]
    b = L.forma(bloque, 'chicle-cristal', vol=(0, 0, 1), tinta=11, sombra=None)
    for i in range(8):                                                                                               # caras talladas
        j = (i + 1) % 8
        cara = np.array([ext[i], ext[j], inte[j], inte[i]])
        m = cara.mean(0) - [506, 456]
        n = m / np.linalg.norm(m)
        L.forma(cara, 'chicle-cristal', vol=(n[0] * .75, n[1] * .75, .75), tinta=5, sombra=None, dentro=b, vivo=0)
        medio = (ext[i] + ext[j]) / 2
        L.pon(L.mancha(np.array([medio, inte[j], inte[i]])), '#ffffff', .16, dentro=b)
    mesa = L.forma(inte, 'chicle-cristal', vol=(.1, .15, 1), tinta=5.5, sombra=None, vivo=0, sube=-.12)
    L.pon(L.mancha(np.array([inte[0], inte[1], (inte[1] + inte[2]) / 2, (inte[0] + inte[7]) / 2])), '#ffffff', .45, dentro=mesa)
    L.pon(L.mancha(np.array([inte[4] - [30, 0], inte[4], inte[5], inte[5] - [30, 0]])), '#ffffff', .30, dentro=mesa)
    L.forma(corazon(500, 440, 46), 'corazon', tinta=5.5, sombra=(1, 4, 4, .3))                                             # adentro, su sabor a fresa
    for x, y in ((484, 426), (512, 422), (498, 448), (520, 444), (482, 446)):
        L.pon(L.mancha(elipse(x, y, 3.4, 5)), '#ffe9a0')
    L.tinta(bloque, 11, '#6a0e42', cerrada=True, vivo=.3)
    for x, y, r in ((660, 262, 44), (330, 270, 34), (706, 470, 26)):
        L.destello(x, y, r, '#ffffff', .95)
    lucecitas(L, ((170, 260, 34), (832, 230, 38), (150, 460, 20), (864, 450, 22), (500, 110, 24)), '#d8489a', '#ffe0f2')
    return L.encuadra(crece=(.9, 1.04))


def dulce_2(px=1024):
    """Receta secreta: escrita con chispas de chocolate, y una pizca de risa."""
    L = Lamina(1000, 1000, px, semilla=822)
    hoja_ = curva([(196, 96), (480, 82), (790, 104), (806, 380), (790, 640), (812, 880), (640, 896), (420, 884), (188, 902), (204, 620), (186, 360)], True, 12, picos=(0, 2, 5, 8))
    hoja_ = gira(hoja_, -3, (500, 500))
    z = L.forma(hoja_, 'papel-crema', vol='placa', bisel=18, tinta=10, sombra=(6, 20, 20, .32))
    X, Y = z.xy
    d = np.minimum(np.minimum(X - 190, 806 - X), np.minimum(Y - 96, 890 - Y))
    L.pon(Zona(L, z.x0, z.y0, (z.m * (1 - paso(0, 90, d))).astype(np.float32)), '#e8b47c', .4)
    g = lambda p: gira(np.asarray(p, float), -3, (500, 500))
    r = np.random.default_rng(7)

    def chispa_(x, y, k=1.0, giro=0):
        q = curva(np.array([(-13, 6), (-6, -4), (0, -15), (6, -4), (13, 6), (0, 11)], float) * k, True, 7, picos=(2, ))
        L.forma(gira(q, giro) + g([(x, y)])[0], 'chocolate', tinta=3.4, sombra=(1, 4, 3, .32))

    # el pastel del encabezado
    c = g([(500, 236)])[0]
    L.forma(gira(curva([(-104, 0), (0, 14), (104, 0), (98, 62), (0, 80), (-98, 62)], True, 10, picos=(0, 2, 3, 5)), -3) + c, 'galleta', tinta=7, sombra=(2, 8, 7, .3))
    L.forma(gira(curva([(-108, 4), (-92, -34), (0, -46), (92, -34), (108, 4), (84, 30), (58, 8), (30, 34), (0, 12), (-30, 34), (-58, 8), (-84, 30)], True, 9), -3) + c, 'algodon-rosa', tinta=7, sombra=(1, 5, 4, .3))
    L.forma(gira(corazon(0, -66, 34), -3) + c, 'corazon', tinta=6, sombra=(1, 5, 4, .3))
    for s in (-1, 1):
        estrella(L, *g([(500 + s * 186, 226)])[0], 34, 'oro-claro', 5, giro=s * 10, sombra=(1, 4, 3, .3))
    # ingredientes: dibujito y renglón de chispas
    for i, y in enumerate((400, 484, 568)):
        x0 = 268
        if i == 0:
            L.forma(gira(elipse(0, 0, 21, 27), 8) + g([(x0, y)])[0], 'azucar', tinta=5.5, sombra=(1, 5, 4, .3))
        elif i == 1:
            L.forma(g(curva([(x0 - 20, y - 26), (x0 + 20, y - 26), (x0 + 22, y + 26), (x0 - 22, y + 26)], True, 6, picos=(0, 1, 2, 3))), 'algodon-azul', vol='placa', bisel=7, tinta=5.5, sombra=(1, 5, 4, .3))
            L.forma(g(corazon(x0, y + 2, 13)), 'corazon', tinta=3.4, sombra=None)
        else:
            L.forma(g(curva([(x0, y + 26), (x0 - 26, y - 4), (x0 - 14, y - 24), (x0, y - 18), (x0 + 14, y - 24), (x0 + 26, y - 4)], True, 9)), 'corazon', tinta=5.5, sombra=(1, 5, 4, .3))
            hoja(L, Hoja(g([(x0, y - 18)])[0], g([(x0 + 26, y - 40)])[0], 18, comba=.1, nervios=2), 'olivo', tinta=4, sombra=None)
        fin = (720, 650, 700)[i]
        for x in np.arange(330, fin, 31):
            chispa_(x, y + 5 * np.sin(x * .05 + i), r.uniform(.72, .92), r.uniform(-50, 50))
    L.tinta(g(curva([(262, 634), (500, 626), (738, 634)])), 5, '#c88a4c', dentro=z, opaco=.8, punta=(.2, .2))
    # «y una pizca de risa»: la carita hecha de chispas
    for a in np.linspace(24, 156, 9):
        chispa_(500 + 96 * np.cos(np.radians(a)), 700 + 86 * np.sin(np.radians(a)), .95, a - 90)
    for s in (-1, 1):
        for a in np.linspace(200, 340, 5):
            chispa_(500 + s * 62 + 28 * np.cos(np.radians(a)), 706 + 26 * np.sin(np.radians(a)), .62, a + 90)
        L.pon(L.mancha(g(elipse(500 + s * 142, 752, 30, 19))), '#ff9ab8', .75, dentro=z)
    # cuchara de madera y harina
    cu = lambda p: gira(np.asarray(p, float), 21) + [836, 716]
    L.cinta(cu([(0, -40), (0, -330)]), [32, 26], 'madera-clara', tinta=8, sombra=(4, 12, 11, .34))
    L.forma(cu(elipse(0, 50, 66, 96)), 'madera-clara', tinta=9, sombra=(4, 13, 12, .34))
    h = L.forma(cu(elipse(0, 52, 45, 70)), 'chocolate', tinta=6, sombra=None)
    L.tinta(cu(elipse(0, 52, 30, 52, de=190, a=280)), 11, '#ffe0c0', dentro=h, opaco=.8, punta=(.3, .3))
    for x, y in ((150, 850), (196, 898), (118, 800), (242, 930)):
        q = curva(np.array([(-13, 6), (-6, -4), (0, -15), (6, -4), (13, 6), (0, 11)], float) * 1.5, True, 7, picos=(2, ))
        L.forma(gira(q, x) + [x, y], 'chocolate', tinta=5, sombra=(1, 6, 5, .32))
    cintita = gira(np.array([(-78, -24), (-66, -12), (-78, 0), (-66, 12), (-78, 24), (78, 24), (66, 12), (78, 0), (66, -12), (78, -24)], float), 4) + [506, 92]
    w = L.forma(cintita, 'algodon-rosa', vol='placa', bisel=6, tinta=6, sombra=(1, 6, 5, .25))
    for x in (-44, -15, 15, 44):
        L.pon(L.mancha(gira(corazon(x, 0, 10), 4) + [506, 92]), '#ffffff', .95, dentro=w)
    lucecitas(L, ((112, 240, 30), (894, 250, 34), (104, 560, 20), (890, 470, 18)))
    return L.encuadra(crece=(.9, 1.04))


def dulce_3(px=1024):
    """Puerta de galleta: en una pared de caramelo, y del otro lado alguien hornea."""
    L = Lamina(1000, 1000, px, semilla=823)
    muro = curva([(120, 210), (300, 130), (500, 108), (700, 130), (880, 210), (900, 500), (890, 850), (500, 876), (110, 850), (100, 500)], True, 14, picos=(6, 8))
    MATERIAS.setdefault('muro-caramelo', Materia(['#b85a1c', '#dc8232', '#f5a94e', '#ffca7e', '#ffe4b4', '#fff8e4'], brillo=.35, fino=16, rebote='#ff9ab8', tinta='#70300c', escalones=.3, agua=.05))
    z = L.forma(muro, 'muro-caramelo', vol='placa', bisel=34, tinta=11, sombra=(6, 20, 20, .32))
    for j, y in enumerate(range(206, 850, 86)):                                                                         # ladrillos de caramelo
        L.tinta(np.array([(100, y), (900, y)], float), 6, '#c8702c', dentro=z, punta=None, opaco=.55)
        L.tinta(np.array([(100, y + 5), (900, y + 5)], float), 4, '#fff0c8', dentro=z, punta=None, opaco=.7)
        for x in range(150 + 70 * (j % 2), 900, 140):
            L.tinta(np.array([(x, y + 4), (x, y + 84)], float), 6, '#c8702c', dentro=z, punta=None, opaco=.55)
    arco = lambda r, y0, y1: np.concatenate([elipse(500, y0, r, r, de=180, a=360, n=60), densa(np.array([(500 + r, y0), (500 + r, y1), (500 - r, y1), (500 - r, y0)], float), cada=8)])
    for s in (-1, 1):
        baston(L, np.array([(500 + s * 246, 846), (500 + s * 246, 440)], float), 48, tinta=7)
    baston(L, elipse(500, 440, 246, 236, de=180, a=360, n=70), 48, tinta=7)
    q = arco(212, 446, 852)
    p = L.forma(q, 'galleta', vol='placa', bisel=22, tinta=9.5, sombra=(2, 8, 8, .4))
    horneado(L, p, riego_ := [(500 + a * 180, 520 + b * 280) for a, b in np.random.default_rng(2).uniform(-1, 1, (70, 2))], 3)
    del riego_
    e = arco(178, 446, 822)                                                                                          # orilla de betún
    L.tinta(e, 25, '#c86a94', cerrada=True, vivo=0, dentro=p)
    L.tinta(e - [0, 2], 20, '#fff4fa', cerrada=True, vivo=0, dentro=p)
    v = np.array([500., 424.])
    L.halo(L.mancha(elipse(*v, 10)), 1, '#ffffff', 0)
    L.forma(corazon(*v, 96), 'algodon-rosa', tinta=8, sombra=(1, 7, 6, .35))
    w = L.forma(corazon(v[0], v[1] - 2, 70), 'sol', vol=(0, 0, 1), tinta=6, sombra=None)
    L.brillo(elipse(v[0], v[1] + 6, 36), 20, '#fffbe0', .9)
    L.tinta(np.array([v + [0, -60], v + [0, 80]]), 10, '#c86a94', dentro=w, punta=None)
    L.tinta(np.array([v + [-80, -8], v + [80, -8]]), 10, '#c86a94', dentro=w, punta=None)
    for y, m in ((592, 'gomita-verde'), (680, 'gomita-amarilla'), (768, 'gomita-lila')):                                    # botones de gomita
        L.forma(elipse(500, y, 34, 31), m, tinta=6.5, sombra=(1, 7, 6, .35))
        L.pon(L.mancha(elipse(488, y - 12, 12, 7, -20)), '#ffffff', .9)
    for s in (-1, 1):
        chispitas(L, p, [(500 + s * x, y) for x, y in ((100, 560), (124, 620), (92, 680), (128, 740), (104, 790), (112, 340))], 24, 4 + s)
    L.forma(elipse(632, 640, 29), 'corazon', tinta=7.5, sombra=(2, 8, 7, .4))                                              # la perilla
    L.pon(L.mancha(elipse(622, 630, 9, 7)), '#ffffff', .95)
    L.forma(curva([(236, 850), (500, 832), (764, 850), (790, 900), (500, 922), (210, 900)], True, 10, picos=(0, 2, 3, 5)), 'chocolate', tinta=9, sombra=(3, 12, 11, .35))
    betun = [(x, 206 - 74 * np.cos((x - 500) / 400 * 1.35) - 10) for x in np.linspace(118, 882, 12)]                           # nieve de azúcar encima
    borde_ = []
    for i, (x, y) in enumerate(np.array(betun)[::-1]):
        borde_.append((x, y + 46 + (30 if i % 2 else 0)))
    L.forma(curva([(100, 214), *[(x, y - 34) for x, y in betun], (900, 214), *borde_], True, 9), 'merengue', tinta=8.5, sombra=(1, 10, 9, .32), redondo=.7)
    for x, y, m in ((250, 152, 'gomita-roja'), (500, 92, 'gomita-verde'), (750, 152, 'gomita-azul'), (376, 108, 'gomita-amarilla'), (624, 108, 'gomita-naranja')):
        L.forma(elipse(x, y, 25, 23), m, tinta=6, sombra=(1, 6, 5, .32))
        L.pon(L.mancha(elipse(x - 8, y - 9, 8, 5, -20)), '#ffffff', .9)
    for x, h in ((196, 92), (804, 92)):
        L.tinta(curva([(x, 96), (x - 20, 96 - h * .3), (x + 16, 96 - h * .6), (x - 4, 96 - h)]), 12, '#ffb88a', punta=(.3, .5))
    lucecitas(L, ((64, 330, 30), (940, 340, 30), (56, 640, 20), (946, 650, 20)))
    return L.encuadra(crece=(.88, 1.04))


# ---------- Ciudad de los Héroes ----------


def heroes_1(px=1024):
    """La medalla sin dueño: un árbol grabado y las gracias, sin decir a quién."""
    L = Lamina(1000, 1000, px, semilla=831)
    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [500, 0]
        t = f([(196, 60), (66, 60), (-46, 380), (60, 420)])
        L.forma(densa(t, True), 'tela-marina', vol=(s * .2, -.05, 1), tinta=9, sombra=(3, 11, 10, .3))
        z = L.mancha(densa(t, True))
        L.tinta(f([(131, 40), (6, 420)]), 36, '#fff4dc', dentro=z, punta=None)
        L.tinta(f([(131, 40), (6, 420)]), 16, '#d8433e', dentro=z, punta=None)
        L.tinta(densa(t, True), 9, materia('tela-marina').tinta, cerrada=True, vivo=.3)
    L.forma(caja(286, 34, 428, 52, 18), 'oro-vivo', vol='placa', bisel=13, tinta=9, sombra=(3, 12, 11, .34))
    L.forma(elipse(500, 402, 46), 'oro-vivo', tinta=8, sombra=(2, 9, 8, .34), menos=(elipse(500, 402, 22), ))
    c = np.array([500., 668.])
    puntas = np.concatenate([gira([(0, -266), (32, -236)], g) for g in range(0, 360, 20)]) + c
    L.forma(curva(puntas, True, 5), 'oro-vivo', vol='placa', bisel=22, tinta=11, sombra=(6, 19, 18, .36))
    L.forma(elipse(*c, 212), 'oro-claro', vol='placa', bisel=14, tinta=7, sombra=(1, 5, 5, .3))
    m = L.forma(elipse(*c, 176), 'oro-vivo', vol=(-.1, -.2, 1), tinta=6, sombra=None, sube=-.10)
    for i in range(36):
        perla(L, *(gira([(0, -194)], i * 10)[0] + c), 7, 'oro-claro', 3, None)
    # el árbol grabado, en relieve
    for s in (-1, 1):
        corteza(L, curva([c + [s * 4, 66], c + [s * 34, 96], c + [s * 88, 102]]), [24, 17, 8], 'oro-claro', 5.5, vetas=1, semilla=2 + s, sombra=(1, 4, 3, .4))
        corteza(L, curva([c + [0, -10], c + [s * 34, -44], c + [s * 66, -60]]), [18, 14, 9], 'oro-claro', 5.5, vetas=1, semilla=6 + s, sombra=(1, 4, 3, .4))
    corteza(L, curva([c + [0, 104], c + [-3, 50], c + [3, -20]]), [50, 34, 30], 'oro-claro', 5.5, vetas=2, semilla=4, sombra=(1, 4, 3, .4))
    follaje(L, [(c[0], c[1] - 70, 104, 54), (c[0] - 62, c[1] - 42, 52, 34), (c[0] + 62, c[1] - 42, 52, 34)], ('#c8820e', '#f0b428', '#ffdf70', '#fff8cc'), n=130, largo=30, ancho=16, semilla=4, tinta=3.6, color_tinta='#6e420a')
    # la cinta de las gracias: un corazón, sin nombre
    cin = curva([c + [-196, 118], c + [-90, 142], c + [0, 148], c + [90, 142], c + [196, 118], c + [204, 176], c + [92, 202], c + [0, 208], c + [-92, 202], c + [-204, 176]], True, 10, picos=(0, 4, 5, 9))
    for s in (-1, 1):
        L.forma(densa(np.array([c + [s * 160, 142], c + [s * 262, 118], c + [s * 236, 152], c + [s * 268, 184], c + [s * 160, 196]]), True), 'corazon', tinta=7.5, sombra=(2, 8, 7, .3), sube=-.12)
    L.forma(cin, 'corazon', tinta=8, sombra=(2, 9, 8, .36))
    L.forma(corazon(c[0], c[1] + 172, 25), 'azucar', tinta=5, sombra=None)
    for s in (-1, 1):
        for x in (54, 88, 122):
            L.pon(L.mancha(elipse(c[0] + s * x, c[1] + 172 - x * x * .0009, 7.5)), '#fff4e8')
    L.tinta(elipse(*c, 236, de=205, a=250), 14, '#ffffff', opaco=.75, punta=(.3, .3))
    del m
    lucecitas(L, ((170, 420, 36), (838, 400, 40), (150, 800, 22), (862, 820, 24), (700, 250, 20)))
    return L.encuadra(crece=(.9, 1.04))


def heroes_3(px=1024):
    """Huellas de capa: avanzan, se detienen de golpe y alguien sale volando."""
    L = Lamina(1000, 1000, px, semilla=833)
    losa = densa(np.array([(70, 780), (330, 600), (860, 620), (936, 800), (560, 930), (150, 920)], float), True)
    L.forma(losa + [0, 34], 'losa', vol=(0, .5, 1), tinta=9, sombra=(4, 16, 16, .3), sube=-.25)
    z = L.forma(losa, 'losa', vol='placa', bisel=12, tinta=9, sombra=None)
    for a, b in (((200, 690), (640, 902)), ((420, 604), (800, 850)), ((640, 612), (910, 730)), ((110, 846), (560, 606)), ((330, 926), (760, 616)), ((560, 930), (900, 690))):
        L.tinta(np.array([a, b], float), 6, '#8088a4', dentro=z, punta=None, opaco=.6)
        L.tinta(np.array([a, b], float) + [2, 5], 4, '#ffffff', dentro=z, punta=None, opaco=.8)
    for i, (x, y, k) in enumerate(((186, 850, 46), (300, 800, 43), (330, 872, 44), (440, 790, 41), (494, 846, 42))):
        capa = L.capa()
        huella(capa, lambda p, x=x, y=y: gira(p, 62) * [1, .72] + [x, y], k, 'noche', 4, None)
        L.pega(capa, opaco=.9)
        del i
    # donde se detienen, el polvo del despegue
    for x, y, r in ((560, 812, 34), (774, 806, 36), (604, 840, 40), (730, 838, 42), (666, 850, 48), (700, 806, 28), (630, 804, 28)):
        L.forma(elipse(x, y, r, r * .78), 'azucar', tinta=7, sombra=(1, 7, 6, .25))
    for x, y, r in ((604, 836, 32), (666, 846, 40), (730, 834, 34)):
        L.pon(L.mancha(elipse(x, y + 4, r, r * .7)), '#ffffff')
    # la estela y la capa que ya va arriba
    for d, g, c in ((-58, 13, '#ffc93c'), (0, 20, '#ff8a6a'), (56, 13, '#ffc93c')):
        L.tinta(curva([(666 + d * .7, 770), (640 + d, 640), (592 + d, 520), (580 + d * .8, 452)]), g, c, punta=(.35, .1), opaco=.9)
    p = np.array([560., 250.])
    vuela = lambda q: gira(np.asarray(q, float), 17, p)
    capa_ = vuela(curva([p + [-74, -112], p + [0, -86], p + [82, -118], p + [128, -20], p + [150, 96], p + [196, 206], p + [104, 176], p + [40, 222], p + [-24, 172], p + [-98, 212], p + [-196, 176], p + [-134, 82], p + [-104, -20]], True, 12, picos=(0, 2, 5, 6, 7, 8, 9, 10)))
    m = L.forma(capa_, 'corazon', tinta=11, sombra=(4, 16, 15, .3), redondo=.6)
    for q in ([p + [-52, -84], p + [-78, 30], p + [-118, 164]], [p + [-10, -66], p + [-18, 50], p + [-26, 150]], [p + [40, -82], p + [52, 40], p + [44, 190]], [p + [76, -96], p + [108, 30], p + [150, 166]]):
        L.tinta(vuela(curva(q, n=14)), 9, materia('corazon').tinta, dentro=m, opaco=.5, punta=(.15, .55))
    L.tinta(vuela(curva([p + [-84, -40], p + [-106, 40], p + [-140, 110]])), 13, '#ffffff', dentro=m, opaco=.6, punta=(.3, .4))
    estrella(L, *vuela([p + [6, 50]])[0], 64, 'oro-claro', 7, giro=11, sombra=(2, 7, 6, .35))
    L.cinta(vuela(curva([p + [-78, -112], p + [0, -78], p + [86, -118]])), [32, 34, 32], 'oro-vivo', tinta=7.5, sombra=(2, 8, 7, .35))
    perla(L, *vuela([p + [4, -86]])[0], 24, 'mar-azul', 7, (1, 6, 5, .35))
    lucecitas(L, ((270, 260, 32), (840, 240, 36), (330, 480, 20), (800, 520, 24), (150, 660, 20)))
    return L.encuadra(crece=(.9, 1.04))


# ---------- Oasis Espejismo ----------


def oasis_1(px=1024):
    """El espejismo amable: el lago no existe, pero deja una gota de agua fresca."""
    L = Lamina(1000, 1000, px, semilla=841)
    terron(L, 560, 440, 150, 'duna', 'arenita')
    lago = L.forma(curva([(180, 548), (320, 508), (500, 498), (690, 508), (830, 548), (690, 590), (500, 602), (310, 590)], True, 14), 'agua-viva', vol=(0, -.3, 1), tinta=7, sombra=None)
    for a, b, y in ((280, 430, 540), (520, 720, 532), (400, 600, 570)):
        L.tinta(np.array([(a, y), (b, y)], float), 8, '#ffffff', dentro=lago, opaco=.85, punta=(.4, .4))
    for x, k, s in ((250, 1, -1), (762, 1.06, 1)):                                                                       # dos palmeras que tiemblan con el calor
        t = curva([(x, 540), (x + s * 14 * k, 460), (x + s * 4, 390), (x + s * 26 * k, 310)], n=14)
        L.cinta(t, [36 * k, 28 * k, 24 * k], 'madera-clara', tinta=7, sombra=(2, 8, 7, .28))
        for i in range(2, len(t) - 3, 6):
            L.tinta(curva([t[i] + [-12, 2], t[i] + [0, 9], t[i] + [12, 2]]), 4.6, '#7a4418', punta=(.2, .2))
        c = t[-1]
        for g, l in ((-164, 116), (-128, 122), (-88, 108), (-50, 122), (-14, 116), (24, 92), (156, 92)):
            u = gira([(1, 0)], g)[0]
            hoja(L, Hoja(c, c + u * l * k + [0, 16], 44 * k, comba=.18 if u[0] > 0 else -.18, nervios=6), 'olivo', tinta=6, sombra=(1, 6, 5, .25))
        for dx, dy in ((-12, 8), (12, 8), (0, 18)):
            perla(L, c[0] + dx, c[1] + dy, 11, 'madera-oscura', 4.4, None)
    for y in (418, 454, 490):                                                                                         # el aire que tiembla
        x = np.linspace(330, 680, 90)
        L.tinta(np.stack([x, y + 9 * np.sin(x * .052 + y)], 1), 9, '#8ad4f0', opaco=.75, punta=(.2, .2))
    # la patita que recibe la gota
    brazo = curva([(330, 960), (352, 860), (420, 800), (520, 782), (622, 792), (694, 838), (704, 900), (676, 962)], True, 14, picos=(0, 7))
    for x, y, r in ((410, 800, 46), (478, 772, 48), (556, 770, 48), (628, 794, 46)):
        L.forma(elipse(x, y, r, r * .98), 'huella-miel', tinta=8, sombra=(2, 9, 8, .3))
    z = L.forma(brazo, 'huella-miel', tinta=10, sombra=(4, 14, 13, .32), redondo=.8)
    corte = L.mancha(np.array([(280, 880), (760, 880), (760, 990), (280, 990)], float))                                   # el brazo se desvanece abajo
    corte.m = corte.m * paso(890, 962, corte.xy[1])
    v = L.c[corte.y0:corte.y0 + corte.alto, corte.x0:corte.x0 + corte.ancho]
    v *= (1 - corte.m)[..., None]
    L.forma(curva([(446, 868), (520, 832), (596, 868), (580, 914), (520, 902), (462, 914)], True, 12), 'algodon-rosa', tinta=6, sombra=None, dentro=z)
    for x, y in ((420, 806), (484, 786), (554, 784), (616, 806)):
        L.forma(elipse(x, y, 20, 18), 'algodon-rosa', tinta=5, sombra=None)
    L.halo(L.mancha(elipse(520, 690, 80, 100)), 1, '#ffffff', 0)
    L.brillo(elipse(520, 706, 70, 86), 36, '#c8f2ff', .85)
    gota(L, 520, 690, 72, tinta=8.5)
    lucecitas(L, ((360, 690, 26), (680, 676, 30), (130, 320, 26), (880, 300, 24), (500, 340, 26)))
    return L.encuadra(crece=(.9, 1.04))


def oasis_2(px=1024):
    """Reloj de arena al revés: la arena sube, como el tiempo de los sueños."""
    L = Lamina(1000, 1000, px, semilla=842)
    L.halo(L.mancha(elipse(500, 500, 230, 330)), 70, '#e0ccff', 1)
    for s in (-1, 1):
        L.cinta(np.array([(500 + s * 212, 180), (500 + s * 212, 822)]), [32, 32], 'oro-vivo', tinta=8, sombra=(3, 11, 10, .3))
    vidrio = np.concatenate([curva([(330, 190), (326, 300), (390, 410), (472, 486), (474, 516), (390, 592), (326, 704), (330, 812)], n=16), curva([(670, 812), (674, 704), (610, 592), (526, 516), (528, 486), (610, 410), (674, 300), (670, 190)], n=16)])
    z = L.mancha(vidrio)
    L.sombra(z, 4, 14, 14, .26)
    L.pon(z, '#eaf4ff', .92)
    N = L.infla(z, .8)
    L.pon(Zona(L, z.x0, z.y0, (z.m * paso(.5, .05, N[..., 2])).astype(np.float32)), '#9a8cf0', .7)
    arriba = np.concatenate([[(320, 180), (680, 180)], curva([(682, 330), (600, 344), (540, 392), (500, 350), (460, 392), (400, 344), (318, 330)], n=12)])        # la arena se junta en el techo
    L.forma(densa(arriba, True), 'sol', tinta=6, sombra=None, dentro=z, redondo=.7)
    abajo = np.concatenate([[(320, 826)], curva([(318, 770), (410, 758), (500, 716), (590, 758), (682, 770)], n=12), [(680, 826)]])
    L.forma(densa(abajo, True), 'sol', tinta=6, sombra=None, dentro=z, redondo=.7)
    L.tinta(curva([(500, 724), (497, 560), (503, 440), (500, 356)]), [30, 15, 15, 40], '#f0a81c', dentro=z, punta=None)
    L.tinta(curva([(496, 724), (494, 560), (499, 440), (496, 356)]), 5, '#fff2b8', dentro=z, punta=None)
    r = np.random.default_rng(3)
    for _ in range(34):
        y = r.uniform(380, 720)
        w = 12 + abs(y - 500) * .28
        L.pon(L.mancha(elipse(500 + r.uniform(-w, w), y, r.uniform(2.6, 5))), '#f0a81c', dentro=z)
    for x0 in (352, 648):
        s = 1 if x0 < 500 else -1
        L.tinta(curva([(x0, 226), (x0 + s * 2, 300), (x0 + s * 50, 384)]), 15 if s > 0 else 8, '#ffffff', dentro=z, opaco=.85, punta=(.2, .4))
        L.tinta(curva([(x0 + s * 48, 616), (x0 + s * 4, 700), (x0 + s * 2, 750)]), 15 if s > 0 else 8, '#ffffff', dentro=z, opaco=.85, punta=(.4, .2))
    L.tinta(vidrio, 9.5, '#3a2470', cerrada=True, vivo=.35)
    L.forma(caja(462, 482, 76, 38, 14), 'oro-vivo', vol='placa', bisel=10, tinta=7, sombra=(1, 6, 5, .3))
    for y0, d in ((104, 1), (812, -1)):                                                                               # tapas labradas
        L.forma(caja(248, y0, 504, 84, 26), 'madera-oscura', vol='placa', bisel=18, tinta=10, sombra=(4, 14, 13, .34))
        L.forma(caja(272, y0 + (60 if d > 0 else -4), 456, 28, 10), 'oro-vivo', vol='placa', bisel=8, tinta=7, sombra=None)
        estrella(L, 500, y0 + 38 + 6 * -d, 27, 'oro-claro', 5, sombra=(1, 4, 3, .3))
        for s in (-1, 1):
            q = elipse(500 + s * 110, y0 + 36, 20, n=60)
            L.forma(q, 'oro-claro', tinta=4.6, sombra=None, menos=(elipse(500 + s * 110 + 9, y0 + 32, 15), ))
            perla(L, 500 + s * 180, y0 + 36, 10, 'oro-vivo', 4, None)
    for s in (-1, 1):                                                                                                # hacia arriba
        x = 500 + s * 330
        L.cinta(curva([(x, 640), (x + s * 14, 540), (x, 430)]), [16, 24], 'cinta-lila', tinta=6.5, sombra=(2, 7, 6, .28), tapas=(True, True))
        L.forma(densa(np.array([(x - 40, 436), (x, 362), (x + 40, 436)], float), True), 'cinta-lila', vol='placa', bisel=10, tinta=6.5, sombra=(2, 7, 6, .28))
    lucecitas(L, ((130, 240, 34), (872, 232, 34), (120, 760, 22), (884, 770, 24)))
    return L.encuadra(crece=(.9, 1.04))


def oasis_3(px=1024):
    """Constelación en la duna: las mismas estrellas que hay bajo el hielo de Aurora."""
    L = Lamina(1000, 1000, px, semilla=843)
    L.forma(luna_menguante(780, 216, 92, .50, -30), 'sol', tinta=8, sombra=None)
    for x, y, r in ((600, 150, 24), (690, 300, 16), (250, 190, 22), (420, 220, 15), (120, 300, 16)):
        estrella(L, x, y, r, 'oro-claro', 4.6, giro=x % 17, sombra=None)
    L.forma(curva([(520, 470), (650, 366), (770, 330), (880, 396), (952, 520), (940, 640), (560, 640)], True, 14, picos=(0, 5, 6)), 'duna-noche', tinta=9, sombra=None, sube=-.14)
    L.forma(curva([(48, 560), (150, 440), (270, 390), (400, 450), (520, 540), (480, 660), (90, 660)], True, 14, picos=(0, 5, 6)), 'duna-noche', tinta=9, sombra=None, sube=-.08)
    duna = curva([(50, 700), (140, 556), (300, 478), (480, 460), (660, 500), (830, 590), (950, 720), (930, 830), (720, 896), (440, 910), (180, 884), (70, 810)], True, 16)
    z = L.forma(duna, 'duna', tinta=10, sombra=(5, 18, 18, .3), redondo=.6)
    for i, y in enumerate((540, 600, 812, 856)):                                                                         # ondas del viento
        x = np.linspace(110, 900, 160)
        L.tinta(np.stack([x, y + 16 * np.sin(x * .013 + i) + ((x - 500) / 420)**2 * 60], 1), 6, '#c8924c', dentro=z, opaco=.5, punta=(.2, .2))
    pts = [np.array([500 + a * 1.14, 688 + b * .80 + 6]) for a, b in CONSTELACION]
    for i, j in TRAZOS:
        a, b = pts[i], pts[j]
        L.tinta(np.array([a, b]) + [2, 5], 13, '#fff6dc', dentro=z, punta=(.04, .04), opaco=.9)
        L.tinta(np.array([a, b]), 11, '#a8682c', dentro=z, punta=(.04, .04))
    for i, p in enumerate(pts):                                                                                       # estrellas hundidas en la arena
        r = 41 if i in (2, 3) else 33
        q = np.concatenate([gira([(0, -r), (r * .32, -r * .42)], g + (i * 13) % 30 - 12) for g in range(0, 360, 72)])
        q = curva(q, True, 3, picos=tuple(range(10))) * [1, .84] + p
        L.pon(L.mancha(q + [2, 6]), '#fff6dc', dentro=z)
        L.pon(L.mancha(q), '#b8783a', dentro=z)
        L.brillo(elipse(*p, r * .34), 9, '#ffe88a', .9)
        L.tinta(q, 6, '#7a4418', cerrada=True, vivo=.2, dentro=z)
        L.destello(p[0], p[1], r * .62, '#fff6c0', .95)
    for x, y, s in ((880, 742, 1), ):                                                                                  # cactus con su flor
        L.cinta(np.array([(x, y + 70), (x, y - 86)], float), [62, 58], 'verde', tinta=8.5, sombra=(3, 12, 11, .3))
        L.cinta(curva([(x - 20, y + 6), (x - 62, y - 2), (x - 64, y - 48)]), [32, 30], 'verde', tinta=8, sombra=(2, 8, 7, .3))
        L.cinta(curva([(x + 20, y + 26), (x + 58, y + 18), (x + 60, y - 20)]), [30, 28], 'verde', tinta=8, sombra=(2, 8, 7, .3))
        for dx, dy in ((-12, -60), (12, -40), (-10, -16), (12, 10), (-10, 36), (-62, -30), (60, -6)):
            L.tinta(np.array([(x + dx - 5, y + dy - 5), (x + dx + 5, y + dy + 5)], float), 4, '#f6ffd8')
        florecita(L, x + 4, y - 112, 28 * s, 'algodon-rosa', 5)
    piedra(L, 158, 842, 40, tinta=7)
    piedra(L, 222, 866, 26, tinta=6.5, semilla=5)
    lucecitas(L, ((370, 360, 22), (560, 330, 20), (930, 330, 20)))
    return L.encuadra(crece=(.9, 1.04))
