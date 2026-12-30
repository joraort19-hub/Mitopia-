"""Lo que crece con el cariño: los seis niveles del vínculo, los cinco de la fama en una tierra y las tres etapas de un Mitpet."""
import numpy as np

import materiales  # noqa: F401 (registra felpas, telas y metales)
from adornos import corazon, monyo
from lamina import MATERIAS, Lamina, Materia, caja, curva, elipse, gira, materia
from naturaleza import Hoja, corteza, hoja, pasto, piedra
from orfebre import estrella, perla
from plumas import alita, follaje
from premios import huella
from rincones import terron

GRUESO = 14                                                    # contorno de los iconos que se ven a 24 puntos
MATERIAS.update({
    'camino': Materia(['#a87c48', '#c89c64', '#e2bc86', '#f2d6a8', '#fcebcc', '#fffaf0'], rebote='#ffd0a0', tinta='#6b4420', escalones=.35, agua=.06),
    'nido': Materia(['#7a4a1c', '#a87034', '#d09a52', '#eac07c', '#fbe0ac', '#fff6de'], brillo=.12, tinta='#4c2a0e', escalones=.35, agua=.05),
    'cascaron': Materia(['#c09a78', '#dcbc98', '#f2dabc', '#fdeed8', '#fffaf0', '#ffffff'], brillo=.35, fino=18, rebote='#ffc4d8', tinta='#6e452a', escalones=.3, agua=.04),
})


def _lustre(L, z, x, y, r, giro=-38, opaco=.85):
    L.pon(L.mancha(elipse(x, y, r, r * .52, giro)), '#ffffff', opaco, dentro=z)
    L.pon(L.mancha(elipse(*(gira([(x - r * 1.35, y + r * .55)], 0)[0]), r * .24)), '#ffffff', opaco, dentro=z)


def _corazon(L, x, y, r, mat='corazon', giro=0, tinta=GRUESO, sombra=(4, 16, 14, .32)):
    f = lambda p: gira(p, giro, (x, y))
    z = L.forma(f(corazon(x, y, r)), mat, tinta=tinta, sombra=sombra, redondo=.9)
    _lustre(L, z, *f([(x - r * .46, y - r * .42)])[0], r * .20, -38 + giro)
    L.tinta(f(curva([(x + r * .74, y - r * .02), (x + r * .52, y + r * .36), (x + r * .16, y + r * .68)])), r * .05, '#ffffff', dentro=z, opaco=.4, punta=(.4, .5))
    return z


# ---------- el vínculo ----------


def _dos_huellas(L, a, b, giros, k=186):
    for (x, y), g, mat in zip((a, b), giros, ('huella-miel', 'huella-lila')):
        huella(L, lambda p, x=x, y=y, g=g: gira(p, g) + [x, y], k, mat, GRUESO, (4, 16, 14, .32))


def vin_0(px=1024):
    """Recién llegados: dos huellitas, cada una por su lado."""
    L = Lamina(1000, 1000, px, semilla=321)
    _dos_huellas(L, (238, 686), (762, 300), (-16, 16), 182)
    for x, y in ((448, 548), (500, 510), (552, 472)):
        L.forma(elipse(x, y, 17), 'camino', tinta=8, sombra=None)
    return L.encuadra()


def vin_1(px=1024):
    """Conocidos: las dos huellitas, ya juntas."""
    L = Lamina(1000, 1000, px, semilla=322)
    _dos_huellas(L, (306, 540), (694, 540), (-8, 8))
    _corazon(L, 500, 330, 70, tinta=11, sombra=(2, 8, 8, .3))
    return L.encuadra()


def vin_2(px=1024):
    """Amigos: un corazón con su huellita."""
    L = Lamina(1000, 1000, px, semilla=323)
    z = _corazon(L, 500, 500, 330)
    huella(L, lambda p: np.asarray(p, float) + [500, 494], 118, 'azucar', 8, (2, 6, 5, .28), dentro=z)
    return L.encuadra()


def vin_3(px=1024):
    """Grandes amigos: un corazón envuelto en un listón con su moño."""
    L = Lamina(1000, 1000, px, semilla=324)
    z = _corazon(L, 500, 520, 350)
    for q in (curva([(120, 470), (300, 560), (500, 590), (700, 560), (880, 470)], n=20), ):
        L.cinta(q, 82, 'oro-vivo', tinta=10, sombra=(2, 10, 9, .35), dentro=z, redondas=False)
        L.tinta(q + [0, -22], 5, '#fff6cc', dentro=z, opaco=.85, punta=None)
        L.tinta(q + [0, 22], 5, '#a8660a', dentro=z, opaco=.6, punta=None)
    monyo(L, (500, 588), 2.5, 'sol', colas=.92, tinta=12)
    return L.encuadra()


def vin_4(px=1024):
    """Mejores amigos: dos corazones entrelazados."""
    L = Lamina(1000, 1000, px, semilla=325)

    def aro(x, y, r, giro, grueso=.36):
        return gira(corazon(x, y, r), giro, (x, y)), gira(corazon(x, y - r * .02, r * (1 - grueso)), giro, (x, y))

    datos = ((aro(352, 500, 290, -12), 'corazon'), (aro(648, 500, 290, 12), 'huella-lila'))

    def pinta(cual, dentro=None):
        (fuera, hueco), mat = datos[cual]
        z = L.mancha(fuera, menos=(hueco, ))
        L.sombra(z, 3, 14, 12, .32, dentro=dentro)
        L.pinta(z, L.infla(z), mat, filo=(7, .14, .14), dentro=dentro)
        for q in (fuera, hueco):
            L.tinta(q, GRUESO, materia(mat).tinta, cerrada=True, vivo=.4, dentro=dentro)
        medio = lambda de, a: np.array([(fuera[int(u * len(fuera))] + hueco[int(u * len(hueco))]) / 2 for u in np.linspace(de, a, 24)])
        L.tinta(medio(.80, .93), 15, '#ffffff', dentro=dentro or z, opaco=.8, punta=(.4, .4))
        L.tinta(medio(.17, .27), 11, '#ffffff', dentro=dentro or z, opaco=.4, punta=(.4, .4))

    pinta(0)
    pinta(1)
    pinta(0, L.mancha(caja(300, 480, 400, 520)))              # abajo el primero pasa por delante: así quedan eslabonados
    for x, y, r in ((500, 190, 46), (120, 230, 30), (884, 236, 30)):
        L.destello(x, y, r, '#fff3b8')
    return L.encuadra()


def vin_5(px=1024):
    """Almas gemelas: un corazón con alas y un halo de estrellas."""
    L = Lamina(1000, 1000, px, semilla=326)
    halo = L.mancha(elipse(500, 520, 300, 300))
    L.halo(halo, 70, '#ffe48a', .55)
    for i, g in enumerate(np.linspace(-66, 66, 7)):
        x, y = 500 + 392 * np.sin(np.radians(g)), 520 - 392 * np.cos(np.radians(g))
        estrella(L, x, y, 66 if i % 2 else 46, 'herradura', 9, hondo=.55, giro=g * .5, sombra=(2, 6, 5, .28))
    for s in (1, -1):
        alita(L, 500 + s * 176, 600, 1.28, ('plumon', 'algodon-crema', 'plumon'), desde=-62, hasta=26, espejo=s, tinta=GRUESO * .72, hombro=False)
    _corazon(L, 500, 560, 250)
    L.destello(500, 516, 74, '#ffffff', .9)
    return L.encuadra()


# ---------- la fama ----------


def _loma(L, y=742, ancho=430, hondo=128, semilla=1, camino=True):
    """El pedazo de tierra donde pasa todo: loma de pasto con su orilla de tierra."""
    x0, x1 = 500 - ancho, 500 + ancho
    z = terron(L, y, ancho, hondo)
    r = np.random.default_rng(semilla)
    for _ in range(16):
        x, v = r.uniform(x0 + 60, x1 - 60), r.uniform(y - 40, y + 34)
        L.tinta(curva([(x - 9, v - 16), (x - 2, v), (x + 5, v - 20)]), 4.5, '#2c6a2c', dentro=z, opaco=.55, punta=(.4, .4))
    for x, v, t, k in ((x0 + 54, y + 70, 24, 1), (500 + ancho * .62, y + 92, 28, 2), (500 - ancho * .24, y + 112, 22, 3)):
        piedra(L, x, v, t, tinta=6, semilla=k)
    if camino:
        q = curva([(500 - 74, y + 74), (500 - 96, y + 22), (500 - 20, y - 14), (500 - 44, y - 52), (500 - 24, y - 72), (500 + 26, y - 72), (500 + 22, y - 48), (500 + 74, y - 8), (500 + 20, y + 28), (500 + 78, y + 78)], True, 12)
        L.forma(q, 'camino', tinta=6, sombra=None, redondo=.4, dentro=z)
    return z


def _flor(L, x, y, r, mat='azucar', tallo=60, tinta=5):
    L.cinta(curva([(x, y + tallo), (x + r * .2, y + tallo * .5), (x, y)]), 8, 'olivo', tinta=tinta * .8, sombra=None)
    hoja(L, Hoja((x + 1, y + tallo * .72), (x + r * 1.5, y + tallo * .34), r * .8, comba=.1, nervios=2), 'olivo', tinta=tinta * .8, sombra=None)
    for i in range(5):
        L.forma(gira(elipse(x, y - r * .72, r * .46, r * .60), i * 72, (x, y)), mat, tinta=tinta, sombra=(1, 4, 3, .3))
    perla(L, x, y, r * .40, 'oro-claro', tinta * .8)


def fama_0(px=1024):
    """Visitante: un caminito con sus huellas y el letrero de madera que da la bienvenida."""
    L = Lamina(1000, 1000, px, semilla=331)
    _loma(L, 736, hondo=140, camino=False)
    q = curva([(196, 792), (300, 716), (470, 726), (590, 692), (640, 668), (706, 676), (676, 726), (590, 770), (470, 800), (384, 826), (300, 836)], True, 14)
    L.forma(q, 'camino', tinta=7, sombra=(0, 4, 4, .25), redondo=.4)
    for x, y, k, g in ((292, 782, 40, 62), (400, 756, 35, 66), (500, 756, 31, 72), (580, 722, 26, 60), (644, 700, 21, 60)): # pasos que llegan
        huella(L, lambda p, x=x, y=y, g=g: gira(p, g) * [1, .62] + [x, y], k, 'chocolate', 3.5, None)
    L.cinta(np.array([(512, 704), (504, 470), (500, 232)]), [58, 50, 46], 'madera-oscura', tinta=10, sombra=(6, 14, 12, .3))
    L.forma(elipse(500, 226, 40, 24), 'madera-clara', vol=(-.1, -.4, .9), tinta=8, sombra=None)
    tabla = curva([(200, 288), (330, 274), (500, 280), (700, 268), (764, 276), (858, 388), (768, 504), (640, 512), (480, 504), (300, 516), (196, 502), (212, 398)], True, 10, picos=(0, 4, 5, 6, 10))
    z = L.forma(tabla, 'madera-clara', vol='placa', bisel=15, tinta=11, sombra=(5, 18, 14, .36))
    for v in ([(220, 340), (420, 326), (640, 336), (800, 330)], [(214, 452), (400, 462), (600, 446), (790, 456)], [(236, 398), (330, 404)], [(690, 392), (820, 396)]):
        L.tinta(curva(v), 5, materia('madera-clara').tinta, dentro=z, opaco=.38, punta=(.3, .5))
    huella(L, lambda p: np.asarray(p, float) + [500, 388], 86, 'chocolate', 6, (1, 4, 3, .25), dentro=z)
    for x in (246, 744):
        perla(L, x, 392, 14, 'oro-vivo', 6)
    hoja(L, Hoja((214, 298), (128, 214), 84, comba=.12, nervios=4), 'olivo', tinta=8, sombra=(2, 8, 7, .3))
    hoja(L, Hoja((224, 292), (258, 184), 70, comba=-.12, nervios=4), 'olivo', tinta=8, sombra=(2, 8, 7, .3))
    pasto(L, 548, 712, 70, semilla=3, ancho=12, tinta=5)
    pasto(L, 470, 708, 54, semilla=6, ancho=11, tinta=5)
    _flor(L, 800, 666, 30, 'papel-rosa')
    _flor(L, 176, 684, 26, 'algodon-crema', 50)
    return L.encuadra()


def fama_1(px=1024):
    """Conocido: un banderín pequeño, plantado en la loma."""
    L = Lamina(1000, 1000, px, semilla=332)
    _loma(L)
    tela = np.array([(414, 178), (520, 156), (640, 196), (790, 170), (716, 292), (800, 412), (640, 436), (520, 398), (414, 420)], float)
    z = L.forma(curva(tela, True, 12, picos=(0, 3, 4, 5, 8)), 'tela-roja', tinta=9, sombra=(5, 16, 14, .34), redondo=.5)
    for a, b in (((520, 166), (522, 392)), ((646, 202), (642, 428))):                                               # dobleces del aire
        L.tinta(curva([a, (a[0] + 12, (a[1] + b[1]) / 2), b]), 13, '#5c0c18', dentro=z, opaco=.26, punta=(.2, .5))
    huella(L, lambda p: gira(p, 2) + [570, 292], 72, 'tela-crema', 6, (1, 4, 3, .3), dentro=z)
    L.cinta(np.array([(400, 734), (400, 150)]), [30, 26], 'madera-clara', tinta=9, sombra=(4, 12, 10, .3))
    for y in (196, 398):
        L.forma(caja(382, y - 13, 40, 26, 9), 'oro-vivo', vol='placa', bisel=6, tinta=6, sombra=(1, 4, 3, .35))
    perla(L, 400, 130, 30, 'oro-vivo', 8)
    pasto(L, 400, 744, 60, semilla=3, ancho=11, tinta=5)
    _flor(L, 246, 652, 28, 'papel-naranja')
    _flor(L, 716, 668, 24, 'algodon-crema', 48)
    return L.encuadra()


def fama_2(px=1024):
    """Vecino: una casita con su chimenea encendida."""
    L = Lamina(1000, 1000, px, semilla=333)
    _loma(L, 770)
    for x, y, r in ((716, 160, 34), (752, 112, 44), (806, 66, 52)):                                                  # el humo, detrás
        L.forma(elipse(x, y, r * 1.1, r), 'azucar', tinta=7, sombra=None)
    L.forma(caja(664, 206, 92, 190, 8), 'ladrillo-dulce', vol='placa', bisel=8, tinta=8, sombra=(3, 10, 9, .3))
    for j, y in enumerate(range(246, 370, 32)):
        L.tinta(np.array([(668, y), (752, y)]), 4, '#3e1c0a', punta=None, opaco=.6)
        L.tinta(np.array([(700 + 22 * (j % 2), y), (700 + 22 * (j % 2), y + 32)]), 4, '#3e1c0a', punta=None, opaco=.6)
    L.forma(caja(652, 190, 116, 34, 10), 'piedra-tibia', vol='placa', bisel=8, tinta=8, sombra=(1, 6, 5, .35))
    muro = np.array([(276, 420), (500, 236), (724, 420), (724, 742), (276, 742)], float)
    z = L.forma(muro, 'papel-crema', vol='placa', bisel=9, tinta=9, sombra=(4, 14, 12, .3))
    for x in (276, 684):
        L.forma(caja(x, 420, 40, 322, 6), 'madera-clara', vol='placa', bisel=7, tinta=6, sombra=None, dentro=z)
    L.forma(caja(268, 706, 464, 48, 10), 'piedra-tibia', vol='placa', bisel=8, tinta=8, sombra=(0, 6, 6, .3))
    puerta = np.concatenate([[(560, 728)], elipse(500, 552, 60, 60, de=0, a=-180, n=30), [(440, 728)]])
    L.forma(np.concatenate([[(576, 736)], elipse(500, 550, 76, 78, de=0, a=-180, n=30), [(424, 736)]]), 'madera-clara', vol='placa', bisel=8, tinta=7, sombra=(1, 6, 5, .3))
    p = L.forma(puerta, 'pintado-verde', vol='placa', bisel=8, tinta=7, sombra=None)
    for x in (470, 500, 530):
        L.tinta(np.array([(x, 490), (x, 730)]), 4, '#0c3424', dentro=p, punta=None, opaco=.6)
    L.forma(corazon(500, 566, 22), 'sol', tinta=5, sombra=None)
    perla(L, 544, 636, 9, 'oro-claro', 4)
    for x in (366, 634):                                                                                             # ventanas encendidas y su macetero
        L.forma(caja(x - 40, 502, 80, 92, 14), 'madera-clara', vol='placa', bisel=7, tinta=6, sombra=(1, 5, 5, .3))
        v = L.forma(caja(x - 29, 513, 58, 70, 8), 'sol', vol=(-.2, -.2, .9), tinta=5, sombra=None, sube=.08)
        L.tinta(np.array([(x, 510), (x, 586)]), 7, '#8a4e20', dentro=v, punta=None)
        L.tinta(np.array([(x - 32, 548), (x + 32, 548)]), 7, '#8a4e20', dentro=v, punta=None)
        for i in (-26, 0, 26):
            hoja(L, Hoja((x + i, 604), (x + i * 1.5, 580), 18, nervios=2), 'olivo', tinta=3.5, sombra=None)
            perla(L, x + i, 592, 10, 'cereza', 3.5)
        L.forma(caja(x - 46, 600, 92, 28, 8), 'terracota', vol='placa', bisel=6, tinta=6, sombra=(1, 5, 5, .3))
    for s in (1, -1):                                                                                                # el techo, con sus tejas
        f = lambda q: np.asarray(q, float) * [s, 1] + [500, 0]
        ala = f([(0, 182), (272, 402), (246, 446), (0, 246)])
        t = L.forma(ala, 'teja-morada', vol='placa', bisel=9, tinta=9, sombra=(2, 12, 10, .36))
        for i in range(1, 7):
            a, b = f([(272 * i / 7, 182 + 220 * i / 7)])[0], f([(246 * i / 7, 246 + 200 * i / 7)])[0]
            L.tinta(np.array([a, b]), 5, '#2c1458', dentro=t, punta=None, opaco=.6)
    L.forma(elipse(500, 190, 30, 26), 'oro-vivo', tinta=7, sombra=(1, 5, 5, .35))
    r = L.forma(elipse(500, 366, 40), 'madera-clara', vol='placa', bisel=8, tinta=6, sombra=(1, 5, 5, .3))
    L.forma(elipse(500, 366, 27), 'sol', vol=(-.2, -.2, .9), tinta=5, sombra=None, dentro=r, sube=.08)
    _flor(L, 210, 706, 27, 'papel-rosa')
    _flor(L, 800, 712, 25, 'papel-naranja', 50)
    return L.encuadra()


def fama_3(px=1024):
    """Querido: un corazón con su moño, rodeado de flores."""
    L = Lamina(1000, 1000, px, semilla=334)
    for g, t in ((-172, .9), (-152, 1), (-28, 1), (-8, .9), (152, 1), (124, 1), (28, 1), (56, 1)):
        u = np.array([np.cos(np.radians(g)), np.sin(np.radians(g))])
        a = np.array([500, 560]) + u * 230
        hoja(L, Hoja(a, a + u * 190 * t, 92 * t, comba=.08, nervios=5), 'olivo', tinta=8, sombra=(3, 10, 8, .3))
    _corazon(L, 500, 560, 310, 'gomita-rosa', tinta=11)
    for x, y, r, mat in ((214, 740, 60, 'algodon-crema'), (786, 740, 60, 'algodon-crema'), (318, 838, 48, 'algodon-amarillo'), (682, 838, 48, 'algodon-amarillo')):
        for i in range(5):
            L.forma(gira(elipse(x, y - r * .68, r * .48, r * .60), i * 72 + 10, (x, y)), mat, tinta=7, sombra=(1, 6, 5, .3))
        perla(L, x, y, r * .40, 'oro-claro', 6)
    monyo(L, (500, 344), 2.3, 'tela-celeste', colas=.8, tinta=10)
    for x, y, r in ((226, 300, 44), (786, 290, 38)):
        L.destello(x, y, r, '#fff3b8')
    return L.encuadra()


def fama_4(px=1024):
    """Leyenda: una estrella con corona, abrazada por laureles."""
    L = Lamina(1000, 1000, px, semilla=335)
    for s in (-1, 1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [500, 0]
        eje = curva(f([(16, 872), (168, 844), (300, 752), (378, 610), (392, 450), (350, 306)]), n=18)
        for i in np.linspace(.10, .96, 8):
            j = int(i * (len(eje) - 1))
            d = np.gradient(eje, axis=0)[j]
            d = d / np.linalg.norm(d)
            for lado in (1, -1):
                u = gira([d], lado * 38)[0]
                hoja(L, Hoja(eje[j], eje[j] + u * 124, 56, comba=.10 * lado, nervios=4), 'olivo', tinta=7, sombra=(2, 7, 6, .3))
        L.cinta(eje, [20, 18, 14, 9], 'madera-clara', tinta=6, sombra=(1, 5, 5, .3))
    monyo(L, (500, 872), 1.7, 'tela-roja', colas=.8, tinta=8)
    estrella(L, 500, 566, 300, 'herradura', 12, hondo=.56, sombra=(4, 16, 14, .35))
    for s in (-1, 1):                                                                                                # carita feliz
        L.pon(L.mancha(elipse(500 + s * 62, 566, 17, 24)), '#4a2410')
        L.pon(L.mancha(elipse(500 + s * 62 - 5, 556, 6, 8)), '#ffffff')
        L.pon(L.mancha(elipse(500 + s * 104, 610, 26, 16)), '#ff8a6a', .55)
    L.tinta(curva([(470, 600), (486, 618), (500, 621), (514, 618), (530, 600)]), 11, '#4a2410', punta=(.3, .3))
    base, alto = 306, 176                                                                                            # la corona, sentada en la punta
    c = np.array([(-118, 0), (-136, -alto), (-66, -84), (0, -alto - 26), (66, -84), (136, -alto), (118, 0), (0, 20)], float) + [500, base]
    L.forma(curva(c, True, 10, picos=(0, 1, 2, 3, 4, 5, 6)), 'oro-claro', vol='placa', bisel=12, tinta=10, sombra=(2, 10, 9, .38))
    aro = np.concatenate([curva([(382, base - 28), (500, base - 8), (618, base - 28)]), curva([(622, base + 10), (500, base + 32), (378, base + 10)])])
    L.forma(aro, 'corazon', vol='placa', bisel=7, tinta=9, sombra=(1, 6, 5, .35))
    for x, y in ((364, base - alto), (500, base - alto - 26), (636, base - alto)):
        perla(L, x, y, 21, 'cereza', 7)
    for x, y in ((432, base - 4), (500, base + 8), (568, base - 4)):
        perla(L, x, y, 11, 'oro-claro', 5)
    return L.encuadra()


# ---------- las etapas ----------


def _ojito(L, x, y, r, dentro=None):
    L.pon(L.mancha(elipse(x, y, r, r * 1.22)), '#3a1f14', dentro=dentro)
    L.pon(L.mancha(elipse(x - r * .30, y - r * .44, r * .38, r * .44)), '#ffffff', dentro=dentro)
    L.pon(L.mancha(elipse(x + r * .30, y + r * .46, r * .20)), '#ffffff', .85, dentro=dentro)


def _nido(L, y0, a, b, giros):
    """Un arco del nido: varitas encimadas que siguen la vuelta. De 180 a 360 grados es la orilla de enfrente."""
    for i, g in enumerate(giros):
        t = np.radians(g)
        for j in range(2):
            x, y = 500 + a * np.cos(t), y0 - b * np.sin(t) + (18 * j - 9) + 7 * np.sin(i * 2.3 + j)
            d = np.array([-a * np.sin(t), -b * np.cos(t)])
            d = d / np.linalg.norm(d) * 66
            n = np.array([-d[1], d[0]]) * .22 * np.sin(i * 1.9 + j * 2)
            L.cinta(curva([(x, y) - d + n, (x, y), (x, y) + d - n]), [8, 19, 8], 'nido', tinta=5.5, sombra=(1, 5, 5, .3))


def crece_bebe(px=1024):
    """Bebé: un huevito con el cascarón abierto arriba y unos ojitos que asoman."""
    L = Lamina(1000, 1000, px, semilla=341)
    _nido(L, 806, 340, 46, range(200, -21, -9))
    borde = [(250, 494), (306, 432), (352, 492), (418, 420), (470, 486), (536, 418), (592, 488), (652, 426), (704, 486), (750, 470)]
    huevo = np.concatenate([np.array(borde, float), curva([(750, 470), (792, 620), (742, 790), (616, 880), (500, 896), (384, 880), (258, 790), (208, 620), (250, 494)], n=16)[1:-1]])
    hueco = np.concatenate([elipse(500, 470, 252, 92, n=80)])
    L.forma(hueco, 'cascaron', vol=(0, .3, .8), tinta=9, sombra=None, sube=-.28)
    cabeza = curva([(286, 640), (290, 470), (330, 344), (420, 268), (500, 250), (580, 268), (670, 344), (710, 470), (714, 640)], True, 14)
    z = L.forma(cabeza, 'felpa-pan', tinta=9, sombra=(2, 8, 8, .3))
    for s in (-1, 1):
        o = np.array([(s * 96, -2), (s * 168, -118), (s * 206, 44), (s * 176, 92)], float) + [500, 330]
        q = L.forma(curva(o, True, 12, picos=(1, )), 'felpa-pan', tinta=9, sombra=(1, 6, 6, .28))
        L.forma(curva((o - o.mean(0)) * .54 + o.mean(0) + [0, 8], True, 10, picos=(1, )), 'rosa', tinta=0, sombra=None, dentro=q)
    z = L.forma(cabeza, 'felpa-pan', tinta=0, sombra=None, filo=None)
    L.tinta(cabeza, 9, materia('felpa-pan').tinta, cerrada=True, vivo=.4, dentro=L.mancha(caja(200, 200, 600, 118)))
    for x, y in ((468, 262), (500, 244), (534, 264)):                                                                # copete
        L.forma(curva([(x - 22, y + 34), (x - 14 + (x - 500) * .5, y - 34), (x + 8 + (x - 500) * .8, y - 58), (x + 24, y + 30)], True, 10, picos=(2, )), 'felpa-hueso', tinta=7, sombra=None)
    for s in (-1, 1):
        _ojito(L, 500 + s * 92, 424, 31, z)
        L.pon(L.mancha(elipse(500 + s * 146, 470, 34, 20)), '#ff8f8a', .5, dentro=z)
    L.forma(curva([(486, 456), (514, 456), (500, 472)], True, 8), 'chocolate', tinta=0, sombra=None)
    del borde
    z = L.forma(huevo, 'cascaron', tinta=10, sombra=(0, -10, 12, .30), filo=(8, .16, .14))
    for x, y, r in ((330, 640, 34), (430, 760, 44), (612, 640, 42), (690, 750, 28), (500, 604, 22), (330, 780, 20), (590, 816, 24)):
        L.pon(L.mancha(elipse(x, y, r, r * .88)), '#8fd0ff', .85, dentro=z)
        L.tinta(elipse(x, y, r, r * .88), 4, '#4f8fc4', cerrada=True, dentro=z, vivo=.3, opaco=.8)
    for q in ([(352, 492), (366, 552), (342, 590)], [(592, 488), (582, 540), (612, 574), (600, 604)]):
        L.tinta(np.array(q, float), 6, '#6e452a', dentro=z, punta=(0, .5))
    for s in (-1, 1):                                                                                                # patitas en la orilla
        q = L.forma(elipse(500 + s * 150, 474, 46, 36, s * 10), 'felpa-pan', tinta=8, sombra=(1, 7, 6, .32))
        for d in (-14, 12):
            L.tinta(curva([(500 + s * 150 + d, 484), (500 + s * 150 + d + 2, 506)]), 6, materia('felpa-pan').tinta, dentro=q, punta=(.3, 0))
    _nido(L, 812, 344, 78, range(180, 361, 6))
    for x, y, g in ((236, 870, -30), (742, 878, 34)):                                                                # pedacitos del cascarón, sobre el nido
        L.forma(gira(np.array([(x - 52, y + 24), (x - 20, y - 36), (x + 6, y - 6), (x + 38, y - 32), (x + 48, y + 26)]), g * .5, (x, y)), 'cascaron', tinta=7, sombra=(2, 8, 6, .35))
    return L.encuadra()


def crece_joven(px=1024):
    """Joven: un brote de dos hojas en su macetita de tierra, con una estrella encima."""
    L = Lamina(1000, 1000, px, semilla=342)
    _loma(L, 770, ancho=360, hondo=120, camino=False)
    monte = curva([(330, 772), (370, 706), (440, 676), (500, 668), (560, 676), (630, 706), (670, 772), (500, 800)], True, 14)
    z = L.forma(monte, 'chocolate', tinta=8, sombra=(0, 8, 8, .3))
    for x, y, r in ((420, 730, 11), (500, 746, 13), (572, 724, 10), (470, 700, 8), (610, 756, 8)):
        L.pon(L.mancha(elipse(x, y, r, r * .8)), '#b8805a', .8, dentro=z)
    eje = curva([(500, 720), (492, 620), (506, 520), (500, 440)], n=16)
    for s, punta, ancho in ((-1, (176, 372), 190), (1, (824, 330), 204)):
        hoja(L, Hoja((500 + s * 2, 470), punta, ancho, comba=-.16 * s, nervios=6), 'olivo', tinta=9, sombra=(3, 14, 12, .32), relieve=.2)
    L.cinta(eje, [44, 36, 32, 28], 'olivo', tinta=9, sombra=(3, 10, 9, .3))
    hoja(L, Hoja((500, 456), (506, 330), 62, comba=.06, nervios=4), 'olivo', tinta=8, sombra=(1, 6, 6, .3))
    estrella(L, 500, 218, 104, 'herradura', 10, hondo=.56, giro=8, sombra=None)
    for x, y, r in ((340, 230, 30), (668, 196, 34), (250, 520, 24)):
        L.destello(x, y, r, '#fff3b8')
    pasto(L, 268, 748, 58, semilla=5, ancho=11, tinta=5)
    _flor(L, 744, 684, 24, 'papel-rosa', 50)
    return L.encuadra()


def crece_adulta(px=1024):
    """Adulta: un arbolito de copa redonda con hojas y flores."""
    L = Lamina(1000, 1000, px, semilla=343)
    _loma(L, 810, ancho=380, hondo=104, camino=False)
    for s in (-1, 1):                                                                                                # ramas y raíces nacen del tronco, que las tapa
        corteza(L, curva([(500, 660), (500 + s * 76, 580), (500 + s * 150, 500)], n=14), [58, 46, 32], 'raiz', 8, vetas=2, semilla=9 + s)
        corteza(L, curva([(500 + s * 10, 742), (500 + s * 62, 798), (500 + s * 122, 822), (500 + s * 186, 834)], n=14), [80, 62, 38, 10], 'raiz', 8, vetas=2, semilla=6 + s)
    tronco = curva([(436, 852), (446, 780), (442, 690), (420, 560), (580, 560), (560, 690), (556, 780), (566, 852), (500, 866)], True, 14)
    z = L.forma(tronco, 'raiz', tinta=8, sombra=(3, 10, 9, .35))
    for q in ([(470, 850), (478, 760), (466, 660), (458, 590)], [(500, 858), (510, 790), (506, 740)], [(536, 850), (528, 760), (536, 650), (546, 590)]):
        L.tinta(curva(q), 6, materia('raiz').tinta, dentro=z, opaco=.7, punta=(.4, .5))
    L.pon(L.mancha(elipse(500, 690, 25, 33)), '#2c170d')
    L.tinta(elipse(500, 690, 29, 38), 9, '#ae7d52', cerrada=True)
    L.tinta(elipse(500, 690, 35, 44), 5, materia('raiz').tinta, cerrada=True)
    for x, h, k in ((400, 54, 3), (606, 60, 4), (500, 44, 5)):
        pasto(L, x, 866, h, semilla=k, ancho=11, tinta=5)
    copa = ((500, 330, 300, 214), (290, 420, 170, 138), (710, 420, 170, 138), (396, 250, 170, 140), (612, 246, 170, 140), (500, 460, 220, 120))
    fondo = L.mancha(*[elipse(x, y, a * .92, b * .92) for x, y, a, b in copa])
    L.pon(fondo, '#2c6a2c')
    follaje(L, copa, ('#2c6a2c', '#4a9440', '#74bc58', '#a6dc78'), n=620, largo=58, ancho=27, semilla=3, tinta=5, color_tinta='#1c4a20')
    for x, y, r, mat in ((330, 300, 44, 'algodon-crema'), (520, 196, 40, 'papel-rosa'), (676, 306, 46, 'algodon-crema'), (478, 366, 48, 'papel-rosa'), (250, 440, 38, 'papel-rosa'), (606, 470, 42, 'algodon-crema'), (770, 440, 38, 'papel-rosa'), (386, 500, 36, 'algodon-crema')):
        for i in range(5):
            L.forma(gira(elipse(x, y - r * .66, r * .46, r * .58), i * 72 + x % 70, (x, y)), mat, tinta=5.5, sombra=(1, 5, 4, .3))
        perla(L, x, y, r * .36, 'oro-claro', 4.5)
    return L.encuadra()
