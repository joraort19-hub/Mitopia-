"""Las tres copas del Gran Árbol: raíz, rama y estrella. Misma postura y mismo tamaño; cada una crece un poco más que la anterior."""
import numpy as np

from lamina import Lamina, Zona, curva, densa, elipse, espejo, gira, materia, plano
from naturaleza import Hoja, corteza, hoja, musgo, pasto, piedra, ramita
from orfebre import (
    Torno,
    boca,
    borde,
    cordon,
    cristal,
    estrella,
    filigrana,
    gallones,
    gema,
    grabado,
    perla,
    torneado,
    trenza,
    vetas,
)

K = .155
FAMILIA = (.945, 500, 518) # las tres salen juntas en la vitrina: misma escala y mismo centro
CUERPO = np.concatenate([curva([(200, 352), (198, 410), (182, 480), (146, 545), (96, 590), (58, 612)], n=20)])


def aro_de_oro(L, y0=296, y1=350, r=206, hojas=9, adentro='raiz'):
    """El aro de la boca, grabado con hojitas."""
    T = Torno(500, [(r, y0), (r + 1, y0 + 6), (r + 1, y1 - 10), (r + 5, y1 - 7), (r + 5, y1), (r - 4, y1 + 5)], K)
    z = T.zona(L)
    L.sombra(z, 3, 13, 9, .6)
    L.pinta(z, z.N, 'oro', filo=(4, .08, .12))
    a, b = T.en(y0 + 11), T.en(y1 - 15)
    for v in (a, b, T.en(y1 - 8.5)):
        grabado(L, T.aro(v, -89, 89), 2.2, 'oro', z, punta=(.04, .04))
    m = (a + b) / 2
    alto = (b - a) * .40
    for g in np.linspace(-78, 78, hojas):
        t = np.linspace(0, 1, 16)
        ancho = 7.2
        arriba, abajo = T.punto(m - alto * np.sin(np.pi * t)**.8, g - ancho + 2 * ancho * t), T.punto(m + alto * np.sin(np.pi * t)**.8,
                                                                                                      g - ancho + 2 * ancho * t)
        forma = np.concatenate([arriba, abajo[::-1]])
        h = L.mancha(forma)
        L.pon(h, '#7a4a1c', .28, dentro=z)
        grabado(L, forma, 1.9, 'oro', z, cerrada=True)
        grabado(L, T.punto(np.full(9, m), np.linspace(g - ancho * 1.15, g + ancho * .7, 9)), 1.5, 'oro', z)
        if g < 78:
            c = T.punto(m, g + 156 / (hojas - 1) / 2)
            perla(L, *c, 3.1 * max(np.cos(np.radians(g + 9)), .35) + .6, 'oro', 1.3, None)
    borde(L, z, 3.6, materia('oro').tinta)
    boca(L, 500, y0, r, 15, K, mat_dentro=adentro)
    L.tinta(elipse(500, y0, r, r * K, de=182, a=358), 3.4, materia('oro').tinta, punta=(.02, .02))
    return T


def copa_raiz(px=1000):
    L = Lamina(1000, 1000, px, semilla=11)
    for lado in (-1, 1):

        def m(p, n=16):
            return curva(np.array(p, float) if lado > 0 else espejo(p), n=n)

        # brotes y puntas primero: nacen debajo de la raíz que los sostiene
        ramita(L,
               m([(852, 330), (872, 290), (884, 238), (884, 180)]),
               13, [(.50, 58 * lado, 1.0), (.62, -52 * lado, .9), (.99, -6 * lado, 1.25)],
               largo=62,
               ancho_hoja=44,
               tinta=3)
        corteza(L,
                m([(800, 344), (822, 300), (828, 254), (806, 222), (776, 228), (772, 254), (790, 262)]), [30, 25, 20, 15, 11, 8, 5],
                'raiz',
                3.2,
                None,
                vetas=2,
                semilla=3)
        corteza(L,
                m([(820, 470), (866, 500), (902, 542), (898, 584), (868, 592), (858, 568)]), [26, 21, 16, 12, 8, 5],
                'raiz',
                3.2,
                None,
                vetas=2,
                semilla=4)
        trenza(L,
               m([(630, 372), (724, 338), (800, 336), (850, 392), (846, 474), (780, 548), (690, 596), (540, 640)], 20),
               60,
               'raiz',
               vueltas=2.5,
               tinta=3.4,
               grueso=.62)
    # corazón del tallo, detrás de las raíces, para que no quede hueco
    N = Torno(500, curva([(66, 590), (52, 640), (46, 700), (58, 770), (96, 840)], n=20), K)
    torneado(L, N, materia('raiz'), tinta=0, sombra=None, sube=-.22, contorno=False)
    # montículo
    tierra = curva([(262, 872), (290, 832), (370, 806), (500, 796), (630, 806), (710, 832), (738, 872), (704, 908), (606, 930), (500, 936),
                    (394, 930), (296, 908)], True, 16)
    L.forma(tierra, 'tierra', tinta=3.8, redondo=.55)
    # vaso
    T = Torno(500, CUERPO, K)
    z = torneado(L, T, 'nogal', tinta=3.8, sombra=(0, 14, 10, .5))
    vetas(L, T, z, 'nogal', .0, 1, n=22, grueso=2.4, onda=1.6)
    # raíces: nacen anchas en la tierra, suben torcidas y agarran el vaso con la punta
    corteza(L,
            curva([(352, 906), (398, 858), (434, 806), (456, 744), (520, 690), (576, 650), (630, 594), (668, 526), (688, 446)], n=16),
            [6, 30, 46, 48, 46, 42, 36, 24, 6],
            'raiz',
            3.4,
            vetas=3,
            semilla=31)
    corteza(L,
            curva([(648, 906), (606, 858), (568, 806), (548, 744), (484, 690), (424, 650), (370, 594), (332, 526), (312, 446)], n=16),
            [6, 30, 46, 48, 46, 42, 36, 24, 6],
            'raiz',
            3.4,
            vetas=3,
            semilla=32)
    for lado in (-1, 1):

        def m(p, n=16):
            return curva(np.array(p, float) if lado > 0 else espejo(p), n=n)

        corteza(L, m([(516, 700), (556, 776), (612, 822), (664, 852), (706, 892)]), [36, 46, 40, 28, 6], 'raiz', 3.4, vetas=3, semilla=33, nace=.25)
    corteza(L,
            curva([(512, 930), (516, 880), (512, 820), (494, 752), (482, 690), (486, 634), (500, 578), (501, 506)], n=16),
            [10, 36, 54, 54, 48, 38, 20, 7],
            'raiz',
            3.6,
            vetas=4,
            nudos=1,
            semilla=8)
    for x, y, r, s in ((330, 884, 24, 1), (366, 902, 15, 2), (664, 902, 21, 3), (632, 914, 13, 5), (452, 916, 14, 4)):
        piedra(L, x, y, r, semilla=s, dentro=None)
    for x, y, h, s in ((296, 884, 40, 1), (420, 908, 32, 2), (572, 914, 34, 3), (704, 886, 42, 4)):
        pasto(L, x, y, h, semilla=s)
    aro_de_oro(L)
    musgo(L, curva([(300, 356), (340, 366), (392, 374)]), gota=.75, semilla=4)
    musgo(L, curva([(640, 368), (680, 358)]), gota=.5, semilla=6)
    # hoja de oro incrustada
    hoja(L, Hoja((500, 506), (500, 398), 62, comba=0, nervios=5, cadera=.42), 'oro', tinta=3, sombra=(2, 3, 3, .5))
    return L.encuadra(fijo=FAMILIA)


def asa_de_rama(L, lado, mat, mat_hoja, hojas_arriba, tinta=3.2, gruesos=(40, 38, 34, 32, 30)):
    """Asa que nace del cuello de la copa, da la vuelta y vuelve a entrar bajo el aro; de su codo sale el ramo."""

    def m(p, n=18):
        return curva(np.array(p, float) if lado > 0 else espejo(p), n=n)

    ramita(L, m([(846, 420), (876, 356), (884, 276), (862, 184)]), 17, hojas_arriba(lado), mat, mat_hoja, tinta=3, largo=70, ancho_hoja=48)
    ramita(L,
           m([(838, 474), (874, 500), (902, 502)]),
           12, [(.5, 48 * lado, .8), (.99, -8 * lado, .95)],
           mat,
           mat_hoja,
           tinta=3,
           largo=66,
           ancho_hoja=44)
    ramita(L, m([(720, 600), (756, 640), (766, 676)]), 11, [(.55, -56 * lado, .75), (.99, 0, .9)], mat, mat_hoja, tinta=3, largo=62, ancho_hoja=42)
    corteza(L,
            m([(806, 346), (828, 300), (826, 262), (796, 244), (776, 262), (788, 280)], 12), [22, 22, 16, 12, 8, 5],
            mat,
            tinta * .95,
            None,
            vetas=1,
            semilla=44 + lado)
    corteza(L,
            m([(520, 640), (640, 628), (752, 580), (836, 494), (850, 404), (800, 344), (726, 336), (640, 362)]),
            gruesos,
            mat,
            tinta, (4, 7, 6, .45),
            vetas=3,
            semilla=40 + lado)


def copa_rama(px=1000):
    L = Lamina(1000, 1000, px, semilla=21)
    for lado in (-1, 1):
        asa_de_rama(L, lado, 'rama', 'verde', lambda s: [(.24, 62 * s, 1.0), (.62, 56 * s, 1.1), (.78, -48 * s, .95), (.99, -4 * s, 1.25)])
    # pie: tronco cortado con sus raíces
    tronco = Torno(500, np.concatenate([[(196, 800)], curva([(200, 806), (196, 846), (206, 884), (232, 908)], n=20)]), K)
    for lado in (-1, 1):

        def m(p, n=14):
            return curva(np.array(p, float) if lado > 0 else espejo(p), n=n)

        corteza(L, m([(610, 850), (676, 872), (726, 896), (768, 912)]), [76, 60, 36, 8], 'raiz', 3.4, None, vetas=3, semilla=50)
    z = torneado(L, tronco, 'raiz', tinta=3.8)
    vetas(L, tronco, z, 'raiz', .02, 1, n=22, grueso=3.4, onda=3, semilla=9)
    for p, a in (([(556, 836),
                   (582, 880), (596, 914), (628, 944)], (50, 54, 38, 7)), ([(436, 836), (414, 882), (396, 916),
                                                                            (358, 944)], (50, 58, 40, 7)), ([(500, 846), (494, 894), (500, 930),
                                                                                                             (520, 962)], (46, 50, 36, 7))):
        corteza(L, curva(p, n=16), a, 'raiz', 3.4, (4, 3, 4, .4), vetas=3, nace=.42)
    tapa = elipse(500, 800, 196, 196 * K)
    zt = L.mancha(tapa)
    L.pinta(zt, plano(zt, (-.1, -.55, .8)), 'miel', filo=(5, .14, .1))
    for r in (168, 140, 118, 92):
        L.tinta(elipse(500 + (r % 3) * 2, 800, r, r * K), 2.2, materia('miel').tinta, cerrada=True, vivo=0, dentro=zt, opaco=.55)
    L.tinta(tapa, 3.4, materia('raiz').tinta, cerrada=True, vivo=.3)
    # tallo torneado
    N = Torno(
        500,
        np.concatenate([
            curva([(58, 596), (44, 634), (36, 668)], n=16), [(38, 672), (62, 678), (68, 690), (62, 702), (38, 708)],
            curva([(34, 712), (38, 744), (62, 778), (112, 806), (118, 816)], n=16)
        ]), K)
    torneado(L, N, 'miel', tinta=3.4, sombra=(6, 6, 9, .5), sube=-.08)
    aro = Torno(500, curva([(40, 670), (64, 676), (70, 690), (64, 704), (40, 710)], n=12), K)
    torneado(L, aro, 'oro', tinta=3, sombra=(0, 6, 4, .5))
    # vaso
    T = Torno(500, CUERPO, K)
    z = torneado(L, T, 'miel', tinta=3.8, sombra=(0, 12, 9, .5))
    vetas(L, T, z, 'miel', 0, 1, n=13, grueso=1.8, onda=5, semilla=14, opaco=.45)
    # enredadera tallada que sale del cuello y sostiene la gema
    for lado in (-1, 1):

        def m(p, n=16):
            return curva(np.array(p, float) if lado > 0 else espejo(p), n=n)

        filigrana(L, m([(606, 520), (644, 496), (662, 452), (648, 414), (624, 420), (628, 436)]), [9, 8, 7, 6, 5, 4], 'oro', 2.2, bola=5)
        filigrana(L,
                  m([(506, 588), (560, 566), (606, 520), (618, 462), (590, 424), (556, 436), (562, 462)]), [13, 11, 10, 9, 8, 7, 5],
                  'oro',
                  2.4,
                  bola=6)
        for a, b, w in (((572, 556), (600, 580), 17), ((617, 474), (646, 470), 16)):
            hoja(L, Hoja(*(np.array([a, b]) if lado > 0 else espejo([a, b])), w, nervios=3), 'oro', tinta=1.9, sombra=(1.5, 3, 2.5, .4))
    perla(L, 500, 588, 12, 'oro', 2.4)
    for g in np.arange(0, 360, 45):
        d = np.array([np.sin(np.radians(g)), -np.cos(np.radians(g))])
        c = np.array([500, 470])
        a, b = c + d * [46, 58], c + d * [74, 90]
        hoja(L, Hoja(a, b, 30, comba=0, nervios=3), 'oro', tinta=2.2, sombra=(2, 3, 3, .45))
    cordon(L, elipse(500, 470, 52, 64), 14, 'oro', 2.2)
    gema(L, elipse(500, 470, 45, 57, n=12, giro=0), 'esmeralda', 2.6)
    L.destello(478, 440, 15)
    aro_de_oro(L)
    return L.encuadra(fijo=FAMILIA)


def copa_estrella(px=1000):
    L = Lamina(1000, 1000, px, semilla=31)
    for lado in (-1, 1):
        asa_de_rama(L, lado, 'oro-claro', 'oro-claro', lambda s: [(.24, 62 * s, .95), (.62, 56 * s, 1.0), (.78, -48 * s, .9), (.99, -4 * s, 1.15)])
    # pie de cristal azul noche entre dos aros de oro
    torneado(L, Torno(500, [(196, 884), (212, 888), (214, 902), (206, 914), (190, 918)], K), 'oro-claro', tinta=3.6)
    P = Torno(500, curva([(84, 772), (130, 786), (172, 822), (192, 868), (196, 892)], n=20), K)
    cristal(L, P, 'zafiro', vueltas=7, pisos=(0, .42, 1), estrellas=10)
    N = Torno(
        500,
        np.concatenate([
            curva([(58, 596), (44, 634), (36, 668)], n=16), [(38, 672), (62, 678), (68, 690), (62, 702), (38, 708)],
            curva([(34, 712), (38, 734), (56, 758), (94, 772), (100, 784)], n=16)
        ]), K)
    z = torneado(L, N, 'oro-claro', tinta=3.4, sombra=(5, 6, 8, .5), aros=[N.en(672), N.en(708), N.en(766)])
    T = Torno(500, CUERPO, K)
    z = torneado(L, T, 'oro-claro', tinta=3.8, sombra=(0, 12, 9, .5), sube=-.04)
    gallones(L, T, z, 'oro-claro', T.en(516), 1.0, n=9)
    # luna y estrellitas grabadas
    luna = np.concatenate(
        [gira(elipse(500, 436, 42, de=55, a=305, n=60), -20, (500, 436)),
         gira(elipse(518, 436, 33, de=298, a=62, n=50), -20, (500, 436))])
    L.pon(L.mancha(luna), '#7a4a1c', .30, dentro=z)
    grabado(L, luna, 3.0, 'oro', z, cerrada=True)
    for x, y, r in ((526, 430, 15), (420, 420, 13), (584, 420, 13), (384, 456, 9), (620, 456, 9), (446, 470, 8), (560, 472, 8)):
        q = np.array([[x + (r if i % 2 == 0 else r * .36) * np.sin(i * np.pi / 4), y - (r if i % 2 == 0 else r * .36) * np.cos(i * np.pi / 4)]
                      for i in range(8)])
        L.pon(L.mancha(q), '#7a4a1c', .30, dentro=z)
        grabado(L, densa(q, True, 2), 2.0, 'oro', z, cerrada=True)
    aro_de_oro(L, adentro='oro')
    # la estrella nace del fondo: el aro de enfrente le tapa los pies
    frente = L.mancha(np.concatenate([elipse(500, 299, 191, 191 * K, de=180, a=0, n=80), [[691, 40], [309, 40]]]))
    E_ = L.capa()
    for lado in (-1, 1):
        for a, b, w in (((520, 312), (606, 236), 52), ((534, 318), (640, 286), 44)):
            hoja(E_, Hoja(*(np.array([a, b]) if lado > 0 else espejo([a, b])), w, comba=.12 * lado, nervios=5), 'oro-claro', tinta=3)
    estrella(E_, 500, 196, 128, tinta=4.2)
    L.halo(L.mancha(elipse(500, 196, 120)), 46, '#ffd873', .75)
    L.pega(E_, parte=Zona(L, frente.x0, frente.y0, frente.m))
    for x, y, r in ((462, 128, 20), (640, 120, 22), (356, 150, 15), (668, 208, 12), (330, 236, 11)):
        L.destello(x, y, r)
    return L.encuadra(fijo=FAMILIA)
