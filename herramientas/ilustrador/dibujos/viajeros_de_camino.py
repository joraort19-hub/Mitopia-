"""Los viajeros que cargan con su puesto: Burbu y su bolsa de cartero, Nebulo y su telescopio, Pompón y su mesita de panecillos, Mono y su máquina
de regalos. Cada criatura es el dibujo de JROV, tomado de su ficha; lo suyo descansa en el mismo suelo, a su lado."""
import numpy as np

import adornos  # noqa: F401  (trae la materia del pan)
from invierno import une
from lamina import caja, curva, elipse, gira
from mar import burbuja
from mecanica import engranaje
from orfebre import perla
from personaje import chispa, coloca
from viajeros_de_mano import GRUESO, TINTA, lienzo, rollo, suelo


def _sobre(L, x, y, ancho, giro=0, sello='corazon', tinta=GRUESO * .7, dentro=None, sombra=(2, 6, 5, .32)):
    """Una carta cerrada, con su sello de lacre."""
    w, h = ancho / 2, ancho * .34
    g = lambda q: gira(np.array(q, float), giro) + [x, y]
    L.forma(g(caja(-w, -h, 2 * w, 2 * h, 7)), 'papel-crema', vol='placa', bisel=8, tinta=tinta, sombra=sombra, filo=(4, .2, .12), dentro=dentro)
    for s in (-1, 1):
        L.tinta(g([(s * (w - 6), h - 6), (s * w * .16, h * .04)]), tinta * .7, '#a8845a', dentro=dentro)
    L.forma(g(curva([(-w + 3, -h + 4), (0, h * .30), (w - 3, -h + 4)], n=2)), 'papel-crema', vol='placa', bisel=6, tinta=tinta * .8, sombra=(1, 4, 4, .28), dentro=dentro)
    L.forma(g(elipse(0, h * .16, h * .30)), sello, tinta=tinta * .7, sombra=(1, 3, 2, .3), dentro=dentro)


def burbu(fig, px=2048):
    """Burbu, el cartero de burbujas: su bolsa viene llena y las cartas suben solas, cada una en su burbuja."""
    L = lienzo(px, -20, 330, 1660, 911)
    suelo(L, (1000, 1690, 520, 52), (330, 1842, 300, 44))
    coloca(L, fig, sombra=(3, 9, 9, .22))
    # correa en el suelo y cartas que se asoman
    L.cinta(curva([(130, 1560), (46, 1640), (54, 1780), (170, 1868), (320, 1880), (380, 1830)], n=14), [30, 30], 'cuero', GRUESO, (4, 10, 9, .34), filo=(5, .2, .14))
    for x, y, a, g, m in ((220, 1470, 220, -14, 'corazon'), (440, 1462, 220, 16, 'mar-azul'), (330, 1440, 236, 2, 'mar-verde')):
        _sobre(L, x, y, a, g, m)
    cuerpo = curva([(118, 1520), (108, 1700), (150, 1834), (330, 1862), (510, 1834), (552, 1700), (542, 1520), (330, 1546)], True, 11, picos=(0, 6))
    z = L.forma(cuerpo, 'tela-marina', tinta=GRUESO, sombra=(8, 18, 16, .38), filo=(11, .2, .14))
    L.tinta((cuerpo - [330, 1690]) * [.92, .90] + [330, 1692], 5, '#a9ccf5', dentro=z, cerrada=True, opaco=.6, vivo=0)
    for x in (188, 472):                                                                                      # correas con su hebilla
        L.cinta(np.array([(x, 1540), (x, 1786)]), 34, 'cuero', GRUESO * .8, (2, 7, 6, .34), filo=(5, .2, .14))
    solapa = curva([(100, 1500), (96, 1600), (180, 1690), (330, 1722), (480, 1690), (564, 1600), (560, 1500), (330, 1528)], True, 11, picos=(0, 6))
    z = L.forma(solapa, 'tela-celeste', tinta=GRUESO, sombra=(4, 14, 12, .42), filo=(10, .2, .14))
    L.tinta((solapa - [330, 1600]) * [.92, .86] + [330, 1602], 5, '#2f78ac', dentro=z, cerrada=True, opaco=.55, vivo=0)
    ola = [curva([(248, 1622), (262, 1580), (306, 1560), (346, 1574), (352, 1606), (330, 1620), (316, 1606), (326, 1594)], n=12), curva([(332, 1634), (356, 1640), (392, 1628), (414, 1608)], n=10), curva([(250, 1640), (290, 1656), (340, 1660), (396, 1650)], n=10)]
    for o in ola:
        L.tinta(o, 17, '#ffffff', dentro=z, punta=(.2, .3), vivo=0)
    for x in (188, 472):
        L.cinta(np.array([(x, 1656), (x, 1766)]), 34, 'cuero', GRUESO * .8, (2, 7, 6, .34), filo=(5, .2, .14))
        L.forma(caja(x - 27, 1690, 54, 44, 9), 'laton-vivo', tinta=GRUESO * .7, sombra=(2, 6, 5, .34), menos=(caja(x - 14, 1702, 28, 20, 4), ), filo=(4, .22, .14))
        L.tinta(np.array([(x, 1700), (x, 1726)]), 6, '#8a5a10', punta=None)
    L.cinta(curva([(96, 1504), (210, 1522), (330, 1530), (450, 1522), (564, 1504)], n=12), 24, 'tela-celeste', GRUESO * .8, (2, 6, 5, .34), filo=(5, .2, .14))
    # las que ya van de camino, con su burbuja
    for x, y, r, g, m in ((146, 1198, 132, -10, 'corazon'), (116, 932, 96, 12, 'gomita-lila'), (196, 740, 62, -6, 'mar-verde'), (1064, 846, 118, 8, 'gomita-naranja')):
        _sobre(L, x, y, r * 1.18, g, m, tinta=GRUESO * .6, sombra=None)
        burbuja(L, x, y, r)
    for x, y, r in ((308, 1296, 26), (232, 1040, 17), (92, 790, 18), (1150, 700, 24), (1000, 690, 16)):
        burbuja(L, x, y, r)
    return L


def nebulo(fig, px=2048):
    """Nebulo, el astrónomo: trae su telescopio en un tripié y un mapa de estrellas enrollado para apuntar lo que ve."""
    L = lienzo(px, -300, 180, 1960, 912)
    suelo(L, (900, 1756, 600, 56), (90, 1890, 300, 40), (740, 1922, 230, 26))
    coloca(L, fig, sombra=(3, 9, 9, .22))
    centro, g = np.array([92., 1196.]), 38
    T = lambda q: gira(np.array(q, float), g) + centro
    # tripié: las patas salen de la misma cabeza
    cabeza = np.array([110., 1300.])
    for x, y in ((250, 1846), (-96, 1850), (96, 1912)):
        pie = np.array([x, y], float)
        L.cinta(np.array([cabeza + [(x - 96) * .10, 40], pie]), [40, 24], 'madera-oscura', GRUESO, (4, 12, 10, .36), filo=(6, .2, .14))
        m = cabeza + (pie - cabeza) * .56
        L.cinta(np.array([m - (pie - cabeza) * .035, m + (pie - cabeza) * .035]), 45, 'laton-vivo', GRUESO * .8, (2, 6, 5, .34), filo=(5, .22, .14), redondas=False)
        L.forma(elipse(*pie, 21, 13), 'laton-vivo', tinta=GRUESO * .8, sombra=(2, 6, 6, .36))
    L.forma(curva([(38, 1300), (54, 1262), (110, 1246), (166, 1262), (182, 1300), (160, 1356), (110, 1372), (60, 1356)], True, 10), 'laton-vivo', tinta=GRUESO, sombra=(4, 12, 10, .38), filo=(8, .22, .14))
    perla(L, 110, 1316, 17, 'gomita-lila', GRUESO * .6)
    # tubos: del ocular (junto a su mejilla) al lente (hacia el cielo)
    for x0, x1, r0, r1, m in ((150, 344, 40, 36, 'laton-vivo'), (-70, 196, 64, 58, 'esmalte-morado'), (-330, -44, 88, 80, 'esmalte-morado')):
        L.forma(T(np.concatenate([[(x0, -r0)], [(x1, -r1)], elipse(x1, 0, r1 * .30, r1, de=-90, a=90), [(x1, r1), (x0, r0)], elipse(x0, 0, r0 * .30, r0, de=90, a=270)])), m, tinta=GRUESO, sombra=(6, 18, 16, .36), filo=(10, .22, .14))
    for x, r, w in ((-318, 92, 40), (-60, 84, 34), (166, 62, 30), (336, 42, 34)):
        L.forma(T(np.concatenate([elipse(x - w / 2, 0, r * .30, r, de=90, a=270), elipse(x + w / 2, 0, r * .30, r, de=-90, a=90)])), 'laton-vivo', tinta=GRUESO * .9, sombra=(3, 9, 8, .34), filo=(6, .22, .14))
    for x, y, r in ((-250, -26, 13), (-196, 22, 9), (-140, -34, 10), (-104, 18, 13), (20, -20, 10), (86, 16, 12)):   # estrellas grabadas
        q = np.stack([np.where(np.arange(8) % 2, .36, 1) * r * np.sin(np.arange(8) * np.pi / 4), -np.where(np.arange(8) % 2, .36, 1) * r * np.cos(np.arange(8) * np.pi / 4)], 1)
        L.pon(L.mancha(T(q + [x, y])), '#ffe08a', 1)
    boca = T(elipse(-338, 0, 27, 86))
    L.forma(boca, 'laton-vivo', vol=(-.4, -.3, .85), tinta=GRUESO, sombra=None)
    v = L.forma(T(elipse(-341, 0, 20, 70)), 'bosque-noche', vol=(-.3, -.3, .9), tinta=GRUESO * .7, sombra=None)
    L.tinta(T(elipse(-341, 0, 12, 50, de=190, a=262)), 9, '#cfe0ff', dentro=v, vivo=0)
    L.forma(T(np.concatenate([elipse(352, 0, 12, 40, de=90, a=270), elipse(392, 0, 14, 48, de=-90, a=90)])), 'carbon', tinta=GRUESO * .9, sombra=(3, 9, 8, .34), filo=(6, .3, .14))
    # rueditas de enfoque
    for x in (24, 92):
        engranaje(L, *T([(x, 74)])[0], 25, 9, 'laton-vivo', 10, 'cobre-vivo', radios=0, tinta=GRUESO * .6, sombra=(2, 7, 6, .34))
    rollo(L, (560, 1902), (900, 1868), 84, 'pliego', cinta='gomita-lila')
    # las estrellas que está contando
    for x, y, r in ((-212, 672, 46), (-70, 520, 28), (-252, 470, 20), (60, 330, 34), (-160, 330, 18)):
        chispa(L, x, y, r)
    return L


def _panecillo(L, x, y, r, semilla, cual):
    """Panecillo de los suyos: concha, bollito con azúcar o de chispas."""
    bola = curva([(x - r, y + r * .10), (x - r * .90, y - r * .52), (x - r * .36, y - r * .92), (x + r * .36, y - r * .92), (x + r * .90, y - r * .52), (x + r, y + r * .10), (x + r * .72, y + r * .44), (x, y + r * .52), (x - r * .72, y + r * .44)], True, 9)
    z = L.forma(bola, 'pan', tinta=GRUESO, sombra=(4, 10, 9, .40), filo=(8, .22, .14))
    if cual == 0:                                                                                              # concha rosa: costra en gajos
        costra = curva([(x - r * .90, y - r * .14), (x - r * .80, y - r * .58), (x - r * .32, y - r * .90), (x + r * .32, y - r * .90), (x + r * .80, y - r * .58), (x + r * .90, y - r * .14), (x + r * .40, y + r * .02), (x, y - r * .04), (x - r * .44, y + r * .04)], True, 9)
        c = L.forma(costra, 'algodon-rosa', tinta=GRUESO * .7, sombra=(1, 5, 4, .3), filo=(6, .22, .14), dentro=z)
        for k in (-.62, -.22, .20, .60):
            L.tinta(curva([(x + r * k * .35, y - r * .90), (x + r * k * .92, y - r * .50), (x + r * k * 1.25, y + r * .02)], n=10), 7, '#c8508c', dentro=c, vivo=0)
    elif cual == 1:                                                                                            # glaseado con chispas
        glas = curva([(x - r * .84, y - r * .30), (x - r * .66, y - r * .70), (x, y - r * .95), (x + r * .66, y - r * .70), (x + r * .84, y - r * .30), (x + r * .56, y - r * .08), (x + r * .28, y - r * .26), (x, y + r * .02), (x - r * .30, y - r * .24), (x - r * .56, y - r * .04)], True, 9)
        c = L.forma(glas, 'merengue', tinta=GRUESO * .7, sombra=(1, 5, 4, .3), filo=(6, .22, .14), dentro=z)
        a = np.random.default_rng(semilla)
        for i in range(12):
            q = gira(caja(-9, -3.4, 18, 6.8, 3.4), a.uniform(0, 180)) + [x + r * a.uniform(-.56, .56), y - r * a.uniform(.34, .82)]
            L.pon(L.mancha(q), ('#f4465a', '#54b8f0', '#fcc82c', '#7ccc4c', '#aa82ea')[i % 5], 1, c)
    else:                                                                                                      # bollito con cortes y azúcar
        for k in (-.42, 0, .42):
            L.tinta(curva([(x + r * (k - .18), y - r * .74), (x + r * (k + .02), y - r * .42), (x + r * (k + .06), y - r * .10)], n=8), 13, '#fff0c8', dentro=z, vivo=0)
        a = np.random.default_rng(semilla)
        for i in range(16):
            L.pon(L.mancha(elipse(x + r * a.uniform(-.75, .75), y - r * a.uniform(.05, .8), 3.8)), '#ffffff', .95, z)


def pompon(fig, px=2048):
    """Pompón, el repostero ambulante: su mesita plegable, con mantel de cuadros y la charola recién salida del horno."""
    L = lienzo(px, -350, 150, 2060, 913)
    suelo(L, (960, 1846, 720, 62), (26, 2020, 380, 46))
    coloca(L, fig, sombra=(3, 9, 9, .22))
    # patas en tijera y travesaño
    for a, b in (((-226, 1660), (214, 2010)), ((282, 1660), (-160, 2010))):
        L.cinta(np.array([a, b], float), 40, 'madera-clara', GRUESO, (5, 13, 11, .36), filo=(6, .2, .14))
    perla(L, 27, 1836, 15, 'laton-vivo', GRUESO * .6)
    L.forma(caja(-300, 1612, 652, 46, 16), 'madera-clara', vol='placa', bisel=12, tinta=GRUESO, sombra=(6, 16, 14, .38), filo=(7, .2, .14))
    # mantel: cae al frente en ondas, con sus cuadros
    pico = np.concatenate([[(-268, 1596)], [(320, 1596)], curva([(330, 1740), (286, 1772), (240, 1742), (190, 1776), (136, 1744), (82, 1778), (28, 1746), (-28, 1778), (-82, 1744), (-136, 1776), (-188, 1742), (-236, 1770), (-278, 1738)], n=8)])
    z = L.forma(pico, 'tela-crema', vol='placa', bisel=10, tinta=GRUESO, sombra=(4, 13, 12, .38), filo=(6, .2, .12))
    for i in range(-7, 9):
        L.pon(L.mancha(caja(26 + i * 46 - 11, 1590, 23, 200)), '#e8505c', .52, z)
    for j in range(5):
        L.pon(L.mancha(caja(-300, 1606 + j * 42, 660, 21)), '#e8505c', .52, z)
    for x in (240, 136, 28, -82, -188):                                                                        # sombra de cada pliegue
        L.tinta(curva([(x, 1610), (x + 5, 1680), (x, 1746)], n=8), 9, '#8a4a50', dentro=z, opaco=.34, punta=(.8, .1), vivo=0)
    L.tinta(pico, GRUESO, TINTA, cerrada=True, vivo=.3)
    # charola con asas
    for s in (-1, 1):
        L.cinta(curva([(26 + s * 280, 1546), (26 + s * 334, 1536), (26 + s * 340, 1580), (26 + s * 282, 1590)], n=10), 19, 'hierro-lila', GRUESO * .8, (3, 8, 7, .34), filo=(4, .24, .14))
    L.forma(elipse(26, 1546, 290, 40), 'hierro-lila', vol=(0, .2, .97), tinta=GRUESO, sombra=(4, 10, 9, .34), sube=-.14)
    for x, y, r, c in ((-150, 1500, 92, 2), (30, 1488, 98, 0), (208, 1500, 92, 1)):
        _panecillo(L, x, y, r, int(x) % 97, c)
    for x, y, r, c in ((-64, 1360, 88, 1), (118, 1358, 88, 2)):
        _panecillo(L, x, y, r, int(x) % 89, c)
    _panecillo(L, 28, 1236, 86, 5, 0)
    L.forma(np.concatenate([curva([(-264, 1540), (-150, 1552), (26, 1557), (202, 1552), (316, 1540)], n=12), curva([(296, 1596), (26, 1616), (-244, 1596)], n=12)]), 'hierro-lila', tinta=GRUESO, sombra=(4, 12, 10, .38), filo=(8, .26, .14))
    # el vaporcito
    for x, y, s, k in ((-120, 1270, 1, .9), (186, 1262, -1, 1.0), (40, 1110, 1, .8)):
        L.tinta(curva([(x, y), (x + 26 * s * k, y - 44 * k), (x - 10 * s * k, y - 92 * k), (x + 20 * s * k, y - 146 * k)], n=12), 17, '#ffffff', opaco=.82, punta=(.4, .5), vivo=0)
    return L


def mono(fig, px=2048):
    """Mono, el inventor de caminos: a su lado zumba la mochila máquina, que acaba de soltar un regalo."""
    L = lienzo(px, 90, 120, 1880, 914)
    suelo(L, (900, 1744, 720, 60), (1650, 1792, 280, 44))
    x0, y0, w, h = 1436, 1160, 410, 610
    cx = x0 + w / 2
    # correas de mochila, caldera y chimenea por detrás
    for s in (-1, 1):
        L.cinta(curva([(cx + s * 150, y0 + 40), (cx + s * 262, y0 + 120), (cx + s * 268, y0 + 380), (cx + s * 170, y0 + 520)], n=14), 36, 'cuero', GRUESO, (4, 11, 10, .34), filo=(6, .2, .14))
    L.cinta(np.array([(cx + 24, y0 + 20), (cx + 24, y0 - 70)], float), [52, 52], 'cobre-vivo', GRUESO, (4, 11, 10, .34), filo=(7, .24, .14), redondas=False)
    L.forma(caja(cx - 12, y0 - 96, 72, 36, 10), 'laton-vivo', tinta=GRUESO * .9, sombra=(3, 8, 7, .34), filo=(5, .22, .14))
    for x, y, r in ((cx + 20, y0 - 136, 24), (cx + 2, y0 - 192, 31), (cx + 30, y0 - 250, 21)):
        L.forma(une(elipse(x - r * .6, y + 4, r * .7), elipse(x + r * .6, y + 4, r * .7), elipse(x, y - r * .3, r * .85)), 'felpa-blanca', tinta=GRUESO * .7, sombra=None, filo=(5, .2, .14))
    # antena con su foco
    L.cinta(curva([(cx + 132, y0 + 16), (cx + 134, y0 - 90), (cx + 126, y0 - 150), (cx + 148, y0 - 196), (cx + 136, y0 - 262)], n=12), 15, 'hierro-lila', GRUESO * .8, (3, 8, 7, .34), filo=(3, .26, .14))
    L.halo(L.mancha(elipse(cx + 136, y0 - 290, 46)), 34, '#ffd94a', .75)
    for r in (72, 104):
        for a, b in ((-52, 18), (162, 232)):
            L.tinta(elipse(cx + 136, y0 - 290, r, r, de=a, a=b), 12, '#f7a81c', punta=(.3, .3), vivo=0)
    L.forma(elipse(cx + 136, y0 - 290, 42), 'gomita-roja', tinta=GRUESO, sombra=None, filo=(8, .24, .14))
    L.brillo(elipse(cx + 122, y0 - 306, 13, 9), 2, '#ffffff', .95)
    # cuerpo
    cuerpo = curva([(x0 + 8, y0 + 70), (x0 + 60, y0 + 14), (cx, y0), (x0 + w - 60, y0 + 14), (x0 + w - 8, y0 + 70), (x0 + w, y0 + h - 70), (x0 + w - 34, y0 + h - 10), (cx, y0 + h), (x0 + 34, y0 + h - 10), (x0, y0 + h - 70)], True, 10)
    L.forma(cuerpo, 'cobre-vivo', tinta=GRUESO, sombra=(10, 22, 20, .40), filo=(14, .24, .16))
    for y in (y0 + 74, y0 + 372):
        L.cinta(curva([(x0 - 4, y), (cx, y + 12), (x0 + w + 4, y)], n=12), 30, 'laton-vivo', GRUESO * .8, (2, 8, 7, .34), filo=(6, .22, .14), redondas=False)
        for x in np.linspace(x0 + 26, x0 + w - 26, 7):
            perla(L, x, y + 12 * (1 - ((x - cx) / (w / 2)) ** 2), 7, 'cobre-vivo', 3.4)
    # ventana con engranes
    c = np.array([cx - 82, y0 + 224])
    L.forma(elipse(*c, 104), 'laton-vivo', tinta=GRUESO, sombra=(4, 12, 10, .38), filo=(8, .22, .14))
    v = L.forma(elipse(*c, 80), 'mar-celeste', vol=(0, 0, 1), tinta=GRUESO * .8, sombra=None, sube=-.12)
    for dx, dy, r, d, m, g in ((-30, 24, 46, 10, 'laton-vivo', 0), (40, -26, 38, 9, 'cobre-vivo', 14), (46, 50, 26, 8, 'hierro-lila', 5)):
        P = L.capa()
        engranaje(P, *(c + [dx, dy]), r, d, m, g, 'cobre-vivo', radios=0, tinta=GRUESO * .5, sombra=(2, 6, 5, .34))
        L.pega(P, dentro=v)
    L.tinta(elipse(*c, 64, de=196, a=250), 12, '#ffffff', opaco=.8, vivo=0)
    # palanca, relojito y focos
    r0 = np.array([cx + 116, y0 + 180])
    L.forma(elipse(*r0, 58), 'laton-vivo', tinta=GRUESO * .9, sombra=(3, 9, 8, .36), filo=(6, .22, .14))
    q = L.forma(elipse(*r0, 42), 'papel-crema', vol='placa', bisel=6, tinta=GRUESO * .6, sombra=None)
    for a in range(-120, 121, 40):
        L.tinta(gira([(0, -38), (0, -27)], a) + r0, 5, '#7a4a24', dentro=q, punta=None)
    L.tinta(gira([(0, 8), (0, -30)], 46) + r0, 8, '#d42440', dentro=q, punta=(0, .6))
    perla(L, *r0, 7, 'laton-vivo', 3)
    for i, m in enumerate(('gomita-verde', 'gomita-amarilla', 'gomita-roja')):
        L.forma(elipse(cx + 66 + i * 50, y0 + 292, 18), m, tinta=GRUESO * .7, sombra=(2, 5, 4, .34), filo=(4, .24, .14))
    # boca por donde salen los regalos
    hueco = caja(cx - 122, y0 + 424, 244, 124, 26)
    L.forma((hueco - [cx, y0 + 486]) * [1.13, 1.26] + [cx, y0 + 486], 'laton-vivo', vol='placa', bisel=12, tinta=GRUESO, sombra=(3, 10, 9, .36), filo=(7, .22, .14))
    L.forma(hueco, 'carbon', vol=(0, 0, 1), tinta=GRUESO * .8, sombra=None, sube=-.14)
    coloca(L, fig, sombra=(6, 13, 12, .30))
    # el regalo, recién caído
    gx, gy = 1716, 1704
    L.forma(caja(gx - 84, gy - 92, 168, 160, 14), 'gomita-lila', vol='placa', bisel=14, tinta=GRUESO, sombra=(6, 15, 13, .38), filo=(8, .22, .14))
    L.forma(caja(gx - 18, gy - 92, 36, 160, 2), 'gomita-amarilla', vol='placa', bisel=6, tinta=GRUESO * .7, sombra=None)
    L.forma(caja(gx - 96, gy - 124, 192, 52, 13), 'gomita-lila', vol='placa', bisel=12, tinta=GRUESO, sombra=(3, 9, 8, .36), filo=(7, .22, .14))
    L.forma(caja(gx - 20, gy - 124, 40, 52, 3), 'gomita-amarilla', vol='placa', bisel=6, tinta=GRUESO * .7, sombra=None)
    for s in (-1, 1):
        lazo = curva([(0, 0), (30 * s, -42), (78 * s, -54), (92 * s, -22), (62 * s, 4)], True, 9, (0, ))
        L.forma(lazo + [gx, gy - 126], 'gomita-amarilla', tinta=GRUESO * .8, sombra=(2, 7, 6, .34), filo=(5, .22, .14), menos=(curva([(24 * s, -14), (46 * s, -32), (68 * s, -32), (60 * s, -12)], True, 7) + [gx, gy - 126], ))
    L.forma(elipse(gx, gy - 130, 21, 18), 'gomita-amarilla', tinta=GRUESO * .8, sombra=(2, 5, 4, .34), filo=(4, .22, .14))
    for x, y, r in ((gx - 130, gy - 176, 24), (gx + 128, gy - 150, 18), (gx + 60, gy - 220, 15)):
        chispa(L, x, y, r)
    return L
