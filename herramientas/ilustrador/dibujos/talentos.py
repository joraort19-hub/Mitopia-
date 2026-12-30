"""Los seis iconos de talento, en la familia de los iconos de JROV: contorno grueso, volumen suave y un solo objeto que se entiende a 18 píxeles."""
import numpy as np

import materiales  # noqa: F401 (registra plumas, aletas y metales)
from adornos import corazon
from lamina import Lamina, caja, curva, densa, elipse, gira
from orfebre import estrella

TRAZO, FINO = 18, 11
LINEA = '#3a2748'

def _icono(px, semilla):
    return Lamina(1000, 1000, px, semilla=semilla)


def alas(px=1024):
    """Alas: un par abierto, con un lucero que las une."""
    L = _icono(px, 81)
    pluma = [(0, -.20), (.40, -.50), (.84, -.46), (1, 0), (.84, .46), (.40, .50), (0, .20)]
    for s in (1, -1):
        f = lambda p: np.asarray(p, float) * [s, 1] + [500, 0]
        for mat, tinta, lista in (('pluma', TRAZO, ((52, 40, 640, 270, 118), (30, 60, 600, 320, 126), (8, 84, 552, 356, 132), (-14, 120, 496, 374, 134), (-37, 160, 436, 376, 132))),
                                  ('plumon', 14, ((40, 50, 590, 190, 104), (14, 80, 536, 226, 110), (-12, 116, 476, 240, 110)))):
            for giro, x, y, largo, ancho in lista:
                q = gira(np.array(pluma) * [largo, ancho] + [x, y], giro, (x, y))
                z = L.forma(f(curva(q, True, 10)), mat, tinta=tinta, sombra=(0, 9, 7, .40))
                L.tinta(f(gira(np.array([(largo * .52, 0), (largo * .84, 0)]) + [x, y], giro, (x, y))), 8, '#ffffff' if mat == 'pluma' else '#a9cdef', dentro=z, vivo=0, opaco=.7, punta=(.4, .3))
        brazo = [(6, 690), (18, 560), (74, 430), (160, 320), (262, 262), (338, 280), (352, 350), (292, 420), (214, 500), (150, 600), (84, 690), (36, 724)]
        z = L.forma(f(curva(brazo, True, 12)), 'plumon', tinta=TRAZO, sombra=(0, 9, 7, .40))
        L.tinta(f(curva([(70, 560), (122, 440), (214, 342)])), 16, '#a9cdef', dentro=z, vivo=0, opaco=.8, punta=(.4, .5))
    estrella(L, 500, 676, 124, 'herradura', TRAZO, hondo=.56)
    return L.encuadra()


def aletas(px=1024):
    """Aletas: una cola de pez que se sumerge y la ola que levanta."""
    L = _icono(px, 82)
    lado = [(150, 800), (128, 660), (78, 540), (46, 440), (120, 400), (250, 392), (372, 322), (424, 214), (404, 176), (350, 200), (318, 158), (268, 186), (222, 140), (166, 184), (112, 170), (62, 222), (24, 262), (0, 330)]
    cola = np.array([(500 + x, y) for x, y in lado] + [(500 - x, y) for x, y in lado[-2::-1]], float)
    n = len(lado)
    z = L.forma(curva(cola, True, 9, picos=(8, 10, 12, 14, n - 1, 2 * n - 16, 2 * n - 14, 2 * n - 12, 2 * n - 10)), 'aleta', tinta=TRAZO, sombra=(4, 14, 12, .3), redondo=.8)
    for s in (-1, 1):                                                                       # varillas de la aleta
        for q in ([(28, 418), (70, 330), (90, 236)], [(48, 412), (130, 326), (184, 226)], [(70, 408), (190, 340), (276, 236)], [(96, 408), (240, 366), (352, 264)]):
            L.tinta(curva([(500 + s * x, y) for x, y in q]), FINO, '#07565e', dentro=z, punta=(.2, .5), vivo=0, opaco=.75)
    for j, y in enumerate(range(486, 800, 50)):                                             # escamas
        for x in np.arange(-180, 181, 60) + (30 if j % 2 else 0):
            L.tinta(elipse(500 + x, y, 30, 34, de=12, a=168), FINO, '#07565e', dentro=z, punta=(.25, .25), vivo=0, opaco=.75)
    L.tinta(curva([(436, 470), (400, 590), (380, 700)]), 18, '#ffffff', dentro=z, opaco=.75, punta=(.4, .5), vivo=0)
    ola = curva([(70, 800), (112, 700), (206, 650), (296, 682), (346, 758), (420, 722), (500, 704), (580, 722), (654, 758), (704, 682), (794, 650), (888, 700), (930, 800), (880, 890), (720, 934), (500, 946), (280, 934), (120, 890)], True, 12, picos=(4, 8))
    z = L.forma(ola, 'ola', tinta=TRAZO, sombra=(0, -8, 10, .25))
    for q in ([(120, 790), (176, 716), (240, 716), (288, 764), (262, 804), (214, 790)], [(880, 790), (824, 716), (760, 716), (712, 764), (738, 804), (786, 790)]):
        L.tinta(curva(q, n=14), 20, '#ffffff', dentro=z, punta=(.3, .4), vivo=0, opaco=.95)
    for q in ([(320, 868), (420, 838), (500, 860), (590, 838), (680, 868)], [(420, 910), (500, 896), (590, 910)]):
        L.tinta(curva(q), 14, '#ffffff', dentro=z, punta=(.4, .4), vivo=0, opaco=.75)
    for x, y, k in ((262, 556, 36), (742, 548, 40), (812, 462, 24), (190, 474, 22)):
        L.forma(curva([(x, y - k * 1.5), (x + k * .85, y + k * .1), (x + k * .5, y + k * .85), (x, y + k), (x - k * .5, y + k * .85), (x - k * .85, y + k * .1)], True, 10, picos=(0,)), 'ola', tinta=12, sombra=None)
    return L.encuadra()


def zancada(px=1024):
    """Zancada: una patita que va dejando su estela."""
    L = _icono(px, 83)
    for y0, y1, x, w in ((330, 300, 90, 96), (520, 520, 30, 124), (724, 760, 110, 96)):    # la estela, de adelante hacia atrás
        L.forma(curva([(x, y1), (250, (y0 + y1) / 2 - w * .34), (560, y0 - w * .5), (600, y0), (560, y0 + w * .5), (250, (y0 + y1) / 2 + w * .34)], True, 12, picos=(0,)), 'estela', tinta=TRAZO, sombra=None)
    f = lambda p: gira(np.asarray(p, float), 14, (640, 520))
    dedos = ((452, 446, 84, 106, -20), (566, 282, 86, 112, -6), (714, 282, 86, 112, 6), (828, 446, 84, 106, 20))
    palma = curva([(640, 456), (756, 500), (858, 612), (882, 736), (812, 846), (716, 858), (640, 842), (564, 858), (468, 846), (398, 736), (422, 612), (524, 500)], True, 12)
    for x, y, a, b, g in dedos:
        L.forma(f(elipse(x, y, a, b, g)), 'zancada', tinta=TRAZO, sombra=(6, 14, 12, .3))
    L.forma(f(palma), 'zancada', tinta=TRAZO, sombra=(6, 14, 12, .3))
    for x, y, a, b, g in dedos:
        L.forma(f(elipse(x, y + 4, a * .56, b * .60, g)), 'carta', tinta=FINO, sombra=None)
    L.forma(f(curva([(640, 552), (722, 590), (786, 676), (776, 762), (712, 790), (640, 772), (568, 790), (504, 762), (494, 676), (558, 590)], True, 12)), 'carta', tinta=FINO, sombra=None)
    return L.encuadra()


def fuerza(px=1024):
    """Fuerza: una pesa de discos, con su lucero."""
    L = _icono(px, 84)
    f = lambda p: gira(np.asarray(p, float), -24, (500, 500))
    z = L.forma(f(caja(200, 448, 600, 104, 40)), 'plata', tinta=TRAZO, sombra=(4, 14, 10, .3))
    for x in range(410, 600, 26):
        L.tinta(f([(x, 452), (x - 16, 548)]), 9, '#6a7690', dentro=z, vivo=0, punta=None, opaco=.8)
    for s in (-1, 1):
        g = lambda p: f(np.asarray(p, float) * [s, 1] + [500, 500])
        for x, w, h in ((362, 62, 118), (274, 116, 262), (142, 146, 386)):                    # tope, disco chico y disco grande
            z = L.forma(g(caja(x, -h / 2, w, h, min(w, h) * .40)), 'plata' if w < 70 else 'pesa', tinta=TRAZO, sombra=(4, 14, 10, .35))
            if w > 70:
                L.tinta(g([(x + w * .30, -h * .33), (x + w * .30, h * .08)]), 21, '#ffffff', dentro=z, punta=(.3, .4), vivo=0, opaco=.75)
    estrella(L, *f([(500, 500)])[0], 118, 'herradura', TRAZO, hondo=.56, giro=-12)
    return L.encuadra()


def suerte(px=1024):
    """Suerte: trébol de cuatro hojas en una herradura."""
    L = _icono(px, 85)
    eje = curva([(196, 176), (150, 330), (156, 520), (240, 700), (384, 806), (500, 830), (616, 806), (760, 700), (844, 520), (850, 330), (804, 176)], n=16)
    z = L.cinta(densa(eje, cada=5), [122, 150, 158, 150, 122], 'herradura', tinta=TRAZO, sombra=(4, 14, 12, .3), redondas=True)
    for i in np.linspace(.07, .93, 8):
        x, y = eje[int(i * (len(eje) - 1))]
        L.pon(L.mancha(elipse(x, y, 19)), LINEA, dentro=z)
    L.cinta(curva([(500, 440), (520, 560), (580, 660)]), [40, 34], 'trebol', tinta=TRAZO * .9, sombra=(3, 10, 8, .35))
    for g in (45, 135, 225, 315):
        c = (500, 412)
        q = gira(corazon(c[0], c[1] - 146, 146), g, c)
        z = L.forma(q, 'trebol', tinta=TRAZO, sombra=(3, 10, 8, .35))
        L.tinta(gira(np.array([(0, -40), (0, -190)]) + c, g, c), 15, '#d6ffca', dentro=z, punta=(.1, .6), vivo=0, opaco=.9)
    L.destello(812, 126, 78, '#ffffff')
    return L.encuadra()


def memoria(px=1024):
    """Memoria: dos cartas, una de frente y otra de reverso."""
    L = _icono(px, 86)
    f = lambda p: gira(np.asarray(p, float) + [630, 480], 15, (630, 480))
    z = L.forma(f(caja(-208, -300, 416, 600, 62)), 'reves', vol='placa', bisel=16, tinta=TRAZO, sombra=(4, 14, 12, .3))
    L.tinta(f(caja(-160, -252, 320, 504, 40)), 13, '#e9deff', cerrada=True, dentro=z, vivo=0)
    for x in (-90, 0, 90):
        for y in (-180, -60, 60, 180):
            L.pon(L.mancha(f([(x, y - 30), (x + 22, y), (x, y + 30), (x - 22, y)])), '#e9deff', dentro=z)
    f = lambda p: gira(np.asarray(p, float) + [370, 530], -11, (370, 530))
    z = L.forma(f(caja(-218, -314, 436, 628, 64)), 'carta', vol='placa', bisel=16, tinta=TRAZO, sombra=(8, 14, 14, .4))
    L.tinta(f(caja(-168, -264, 336, 528, 42)), 12, '#9775fa', cerrada=True, dentro=z, vivo=0)
    estrella(L, *f([(0, 6)])[0], 156, 'reves', TRAZO, hondo=.56, giro=-11)
    for s in (-1, 1):
        L.pon(L.mancha(f(elipse(s * 112, s * 208, 24))), '#9775fa', dentro=z)
    return L.encuadra()
