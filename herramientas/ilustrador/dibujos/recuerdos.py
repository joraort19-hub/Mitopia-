"""Los recuerdos de viaje: una postal de cada tierra, con el dibujo de JROV a la hora que mejor le queda y algo del lugar en primer plano."""
import numpy as np

import materiales  # noqa: F401  registra maderas, papeles y dulces
from adornos import vela
from cielos import _palmera
from dulceria import baston, dona
from flores import cempasuchil as flor_de_muerto
from invierno import copo
from lamina import MATERIAS, Lamina, Materia, a_lab, caja, curva, de_lab, elipse, gira, hexa, materia
from mar import burbuja, caracola, coral, estrella_de_mar
from mecanica import cuarzo, engranaje, remaches
from naturaleza import piedra
from objetos_de_draco import _dirigible
from objetos_de_heroes import ramo_de_laurel
from objetos_de_ofrenda import _bandera
from orfebre import estrella
from panorama import a_la_hora, camino_de_luz, cielo, con_su_luz, cortina, estrellas, lomita, mar, nubarron, tierra, velo
from sorpresas import pino

ANCHO, ALTO = 1500, 1000
MARCO = 46                      # orilla blanca de la postal
HORIZONTE = 470


def tendido(a, b, cae, n, orilla=.0):
    """Hilo colgado de ``a`` a ``b``: su línea y ``n`` lugares parejos con su pendiente en grados."""
    t = np.linspace(0, 1, 80)
    a, b = np.array(a, float), np.array(b, float)
    hilo = a + (b - a) * t[:, None] + np.stack([0 * t, cae * 4 * t * (1 - t)], 1)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(hilo, axis=0), axis=1))]
    s /= s[-1]
    lugares = []
    for u in np.linspace(orilla, 1 - orilla, n) if orilla else (np.arange(n) + .5) / n:
        p, q = [np.array([np.interp(np.clip(v, 0, 1), s, hilo[:, i]) for i in (0, 1)]) for v in (u - .01, u + .01)]
        lugares.append(((p + q) / 2, float(np.degrees(np.arctan2(*(q - p)[::-1])))))
    return hilo, lugares


def hilo(L, linea, mat='cordel', grueso=6, tinta=2.6):
    L.cinta(linea, [grueso, grueso], mat, tinta, (1, 4, 3, .3))


def _postal(px, semilla, vista, colores, sitios, tonos=None, parejo=0.0, sol=None, horizonte=HORIZONTE):
    """La vista entera, sin orilla: ``_remata`` la recorta y le pone el papel."""
    L = Lamina(ANCHO, ALTO, px, semilla=semilla)
    cielo(L, colores, sitios, horizonte + 2, semilla)
    return L, lambda: mar(L, vista, horizonte, tonos, sol, parejo=parejo)


def _remata(L, tono, dibujo):
    """Papel de postal con orilla blanca, su filete, la estampilla dentada y el matasellos. ``dibujo(L, x, y, r)`` va en la estampilla."""
    vista = L.c.copy()
    L.c[...] = 0
    L.caja = None
    L.forma(caja(14, 12, ANCHO - 28, ALTO - 30, 26), 'pliego', vol=(0, 0, 1), tinta=5, sombra=None, filo=(4, .10, .10))
    hueco = L.mancha(caja(MARCO, MARCO - 2, ANCHO - 2 * MARCO, ALTO - 2 * MARCO - 2, 14))
    v = L.c[hueco.vista]
    m = hueco.m[..., None]
    v[...] = v * (1 - m) + vista[hueco.vista] * m
    L.tinta(caja(MARCO, MARCO - 2, ANCHO - 2 * MARCO, ALTO - 2 * MARCO - 2, 14), 4.4, tono, cerrada=True, vivo=0)
    L.tinta(caja(MARCO - 13, MARCO - 15, ANCHO - 2 * MARCO + 26, ALTO - 2 * MARCO + 24, 20), 2.4, tono, cerrada=True, vivo=0, opaco=.55)
    # estampilla, pegada con un poquito de giro
    x, y, w, h, g = ANCHO - 176, 172, 178, 208, 5
    f = lambda p: gira(np.asarray(p, float), g) + [x, y]
    borde = []
    for (a, b), (c, d), n in (((-w / 2, -h / 2), (w / 2, -h / 2), 9), ((w / 2, -h / 2), (w / 2, h / 2), 11), ((w / 2, h / 2), (-w / 2, h / 2), 9), ((-w / 2, h / 2), (-w / 2, -h / 2), 11)):
        u = np.array([c - a, d - b], float)
        largo = np.linalg.norm(u)
        u /= largo
        paso_ = largo / n
        for i in range(n):
            p = np.array([a, b]) + u * paso_ * i
            q = p + u * paso_ / 2
            nn = np.array([-u[1], u[0]])
            borde += [p + u * paso_ * .18, *[q + (-u * np.cos(t) + nn * np.sin(t)) * paso_ * .30 for t in np.linspace(0, np.pi, 7)], p + u * paso_ * .82]
    s = L.forma(f(np.array(borde)), 'papel-crema', vol=(0, 0, 1), tinta=3.6, sombra=(3, 8, 8, .38), filo=None)
    z = L.forma(f(caja(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 4)), tono_de(tono), vol=(-.1, -.2, 1), tinta=3.4, sombra=None, dentro=s, filo=None)
    dibujo(L, x, y, 58, g, z)
    # matasellos: aro doble y olas
    cx, cy = ANCHO - 330, 206
    for r, q in ((66, 4.2), (52, 2.8)):
        L.tinta(elipse(cx, cy, r), q, '#3a2f5a', cerrada=True, vivo=.2, opaco=.62)
    for i in range(12):
        a = np.radians(i * 30)
        L.pon(L.mancha(elipse(cx + 59 * np.cos(a), cy + 59 * np.sin(a), 2.6)), '#3a2f5a', .62)
    _huella(L, cx, cy + 4, 24, '#3a2f5a', .62)
    for i in range(4):
        x0 = np.linspace(cx + 74, ANCHO - MARCO - 14, 50)
        L.tinta(np.stack([x0, cy - 36 + i * 24 + 5 * np.sin((x0 - cx) / 11)], 1), 3.4, '#3a2f5a', opaco=.5, punta=(.05, .1))
    return L


def _huella(L, x, y, r, color, opaco):
    """La huella de Mitopía, de sello."""
    for a, b, u, v in ((0, .30, .58, .46), (-.66, -.24, .23, .30), (-.24, -.66, .22, .31), (.24, -.66, .22, .31), (.66, -.24, .23, .30)):
        L.pon(L.mancha(elipse(x + a * r, y + b * r, u * r, v * r)), color, opaco)


def tono_de(color):
    """Un material hecho de un solo color, para el fondo de la estampilla."""
    clave = 'estampilla' + color
    if clave not in MATERIAS:
        base = a_lab(hexa(color))
        escala = [np.clip(de_lab(base + np.array([d, 0, 0], np.float32)), 0, 1) for d in (-.22, -.08, .06, .16, .26, .36)]
        MATERIAS[clave] = Materia(['#%02x%02x%02x' % tuple(int(round(float(v) * 255)) for v in q) for q in escala], tinta=color, escalones=.2, agua=.05)
    return clave


# ---------- las nueve ----------


def isla(vista, suya, px=1500):
    """El Gran Árbol y su isla, vistos desde el muelle al atardecer."""
    L, agua = _postal(px, 721, vista, ['#5a4a9a', '#a86aa8', '#f0948a', '#ffc988', '#ffe9b8'], [0, .30, .58, .82, 1], ('#3a3a7a', '#7a5a9a', '#d8848a', '#ffc48a', '#fff2d0'), .3, 1180)
    velo(L, 1180, 452, 420, 130, '#ffe9a8', .7)
    nubarron(L, 300, 420, 620, 120, 4, '#ffd8c0', '#c87a9a', '#7a4a7a', 3)
    nubarron(L, 1180, 300, 420, 64, 7, '#ffe0c0', '#d88a94', '#8a507a', 3, .9)
    nubarron(L, 760, 236, 300, 44, 5, '#f8b8b0', '#b8709a', '#7a4a7a', 3, .85)
    agua()
    camino_de_luz(L, 1180, 474, 900, 240, '#fff0c0', 3)
    tierra(L, a_la_hora(suya, '#ffcfae', '#4a2a5a', .10, .6, .8), 730, 800, 1120, .34)

    def muelle(capa):
        for i in range(8):
            y0, y1 = 838 + i * 22 + i * i * 1.3, 838 + (i + 1) * 22 + (i + 1)**2 * 1.3
            a0, a1 = 250 + (y0 - 838) * .72, 250 + (y1 - 838) * .72
            z = capa.forma(np.array([(700 - a0, y0), (700 + a0, y0), (700 + a1, y1 - 3), (700 - a1, y1 - 3)]), 'madera-clara', vol=(0, -.45, .9), tinta=5, sombra=(0, 5, 4, .4))
            for d in (-.6, .1, .55):
                capa.tinta(curva([(700 + a0 * d, y0 + 9), (700 + a0 * d + 50, y0 + 12), (700 + a0 * d + 110, y0 + 8)]), 3, materia('madera-clara').tinta, dentro=z, opaco=.5, punta=(.4, .5))
        for s in (-1, 1):
            for x, y, h, r in ((236, 850, 70, 20), (330, 980, 132, 30)):
                capa.cinta(np.array([(700 + s * x, y + 40), (700 + s * x, y - h)], float), [2 * r, 2 * r], 'madera-oscura', 5.4, (4, 9, 8, .4), redondas=False)
                capa.forma(elipse(700 + s * x, y - h, r, r * .36), 'madera-clara', vol=(0, -.4, 1), tinta=5, sombra=None)
                for d in (0, 11):
                    capa.cinta(curva([(700 + s * x - r - 2, y - h * .5 + d), (700 + s * x, y - h * .5 + d + 9), (700 + s * x + r + 2, y - h * .5 + d)]), [10, 10], 'cordel', 2.8, (1, 4, 3, .34))
            capa.cinta(curva([(700 + s * 258, 814), (700 + s * 288, 884), (700 + s * 322, 906)]), [9, 11], 'cordel', 3, (2, 6, 5, .34))

    con_su_luz(L, muelle, '#ffc8a8', '#4a2a5a')
    return _remata(L, '#b8642a', lambda L, x, y, r, g, z: _sello_de_arbol(L, x, y, r, z))


def _sello_de_arbol(L, x, y, r, z):
    L.cinta(curva([(x - 2, y + r * 1.0), (x + 2, y + r * .4), (x, y)]), [26, 20], 'nogal', 3.4, (1, 4, 3, .3), dentro=z)
    for a, b, q in ((-.46, -.16, .50), (.46, -.14, .50), (0, -.52, .58), (0, -.04, .46)):
        L.forma(elipse(x + a * r, y + b * r, q * r, q * r * .92), 'pasto', tinta=3.4, sombra=(1, 4, 3, .3), dentro=z)
    for a, b in ((-.5, -.2), (.34, -.4), (.1, .02), (-.1, -.68), (.6, -.02)):
        L.pon(L.mancha(elipse(x + a * r, y + b * r, 4.4)), '#ffd23f', dentro=z)


def aurora(vista, suya, px=1500):
    """La aldea nevada bajo la aurora."""
    L, agua = _postal(px, 722, vista, ['#060c30', '#122058', '#1f4488', '#3f86b8', '#a8e4e4'], [0, .34, .64, .86, 1], ('#0a1a3a', '#1c3f74', '#3f7cae', '#8ed0e6', '#f2ffff'), 1.0)
    estrellas(L, 240, 440, 7, ((160, 110, 17), (470, 80, 14), (1010, 120, 15), (820, 250, 12), (240, 300, 12)))
    cortina(L, 330, 240, .4, '#7dffcf', '#a08cff', .85, 474)
    cortina(L, 420, 180, 2.4, '#b8ffd0', '#6fb4ff', .7, 474)
    agua()
    tierra(L, a_la_hora(suya, '#a4c6f4'), 750, 846, 1200, .36, '#8dffd8')

    def orilla(capa):
        lomita(capa, [(-40, 838), (180, 850), (420, 900), (760, 936), (1100, 912), (1320, 860), (1560, 836)], 'nieve-blanda', 5)
        for x, y, h, s in ((214, 896, 300, 5), (94, 930, 400, 3), (1300, 900, 280, 8), (1414, 936, 390, 6)):
            capa.pon(capa.mancha(elipse(x + 12, y - 3, h * .18, h * .034)), '#3a5a9a', .35)
            pino(capa, x, y, h, s, 5)

    con_su_luz(L, orilla, '#a8caf4')
    return _remata(L, '#2f6fae', lambda L, x, y, r, g, z: _sello_de_copo(L, x, y, r, g, z))


def _sello_de_copo(L, x, y, r, g, z):
    copo(L, x, y, r * .92, tinta=3.6, giro=g, dentro=z, sombra=None)


def caldera(vista, suya, px=1500):
    """La Caldera encendida, con su vía y su vagoneta al frente."""
    L, agua = _postal(px, 723, vista, ['#2a1430', '#5a2440', '#a8443c', '#ee8a44', '#ffd08a'], [0, .32, .60, .84, 1], ('#1c1230', '#4a2440', '#8f4440', '#e88a4c', '#ffe6b0'), .7, 760)
    velo(L, 760, 420, 560, 150, '#ffb45a', .6)
    nubarron(L, 250, 430, 560, 130, 4, '#c87a6a', '#6a3048', '#2f1430', 3)
    nubarron(L, 1230, 440, 560, 120, 6, '#d88a6a', '#6f3448', '#2f1430', 3)
    agua()
    camino_de_luz(L, 760, 474, 940, 330, '#ffd08a', 5, 200)
    tierra(L, a_la_hora(suya, '#e8b8a8', '#3a1430', .10, 1.0), 750, 832, 1180, .36, '#ff8a3a')

    def via(capa):
        lomita(capa, [(-40, 868), (300, 852), (700, 860), (1100, 848), (1560, 870)], 'roca-noche', 5)
        for x in np.arange(20, 1500, 78):
            capa.forma(caja(x, 912, 40, 46, 5), 'madera-oscura', vol=(0, -.35, 1), tinta=4, sombra=(2, 5, 4, .4))
        for y in (912, 946):
            capa.cinta(np.array([(-30, y), (1530, y)], float), [15, 15], 'cobre-vivo', 4.4, (0, 6, 5, .42), redondas=False)
        # vagoneta con cuarzos
        for x, h, w, g, m in ((250, 150, 56, -12, 'cristal-rosa'), (356, 168, 60, 10, 'amatista-clara'), (302, 196, 66, 0, 'cristal-rosa'), (212, 110, 44, -24, 'amatista-clara'), (398, 112, 44, 22, 'cristal-rosa')):
            cuarzo(capa, x, 782, h, w, g, m, 4.6)
        z = capa.forma(np.array([(170, 764), (436, 764), (398, 892), (208, 892)]), 'cobre-vivo', vol='placa', bisel=12, tinta=6, sombra=(4, 12, 11, .44))
        capa.forma(caja(156, 748, 294, 30, 10), 'laton-vivo', vol='placa', bisel=8, tinta=5.4, sombra=(1, 7, 6, .4))
        remaches(capa, [(196 + i * 42, 806) for i in range(6)], 7.4, 'laton-vivo', 2.8, z)
        engranaje(capa, 303, 846, 32, 9, 'laton-vivo', 0, 'cobre-vivo', 4, 4)
        for x in (240, 366):
            engranaje(capa, x, 904, 34, 12, 'fierro', 0, 'laton-vivo', 0, 4.6)

    con_su_luz(L, via, '#ffd4b8', '#3a1430')
    return _remata(L, '#a8442a', lambda L, x, y, r, g, z: engranaje(L, x, y, r * .94, 10, 'laton-vivo', g, 'cobre-vivo', 4, 3.8, None, dentro=z))


def coralina(vista, suya, px=1500):
    """La Torre Caracola y su arrecife, a pleno sol."""
    L, agua = _postal(px, 724, vista, ['#3a9ae0', '#6cc0f0', '#a8e2f4', '#dff6ee', '#fff6dc'], [0, .34, .62, .86, 1], ('#0f6a94', '#1f9ab4', '#52c8cc', '#a8f0e4', '#ffffff'), .8)
    nubarron(L, 280, 440, 600, 170, 4, '#ffffff', '#a8cfee', '#5a8ab8', 3)
    nubarron(L, 1250, 446, 500, 140, 9, '#ffffff', '#a8cfee', '#5a8ab8', 3)
    nubarron(L, 900, 200, 280, 50, 3, '#ffffff', '#b8dcf4', '#6a9ac4', 3, .9)
    agua()
    tierra(L, suya, 750, 850, 1240, .30)
    for x, y, h, g, s, m in ((104, 930, 320, 8, 3, 'coral-rosa'), (244, 930, 200, -6, 5, 'estrella-naranja'), (1400, 930, 310, -8, 7, 'mar-lila'), (1262, 930, 190, 6, 9, 'coral-rosa')):
        coral(L, x, y, h, g, s, m, 5)
    lomita(L, [(-40, 886), (240, 880), (560, 926), (900, 930), (1240, 882), (1560, 888)], 'arena-blanca', 5)
    caracola(L, 392, 872, .50, 'caracol-crema', 12, tinta=5)
    estrella_de_mar(L, 1096, 910, 42, 14, 'estrella-naranja', 5, .8)
    for x, y, r in ((150, 640, 20), (190, 580, 13), (1360, 640, 18), (1330, 590, 12), (1400, 560, 24)):
        burbuja(L, x, y, r)
    return _remata(L, '#1f8a9e', lambda L, x, y, r, g, z: caracola(L, x - 4, y + 6, .46, 'caracol-crema', g, tinta=3.6, sombra=None))


def cempasuchil(vista, suya, px=1500):
    """El pueblo de noche, entre papel picado y velas."""
    L, agua = _postal(px, 725, vista, ['#1a0f3e', '#3a1f6a', '#6a3a8e', '#c06a8a', '#ffb878'], [0, .34, .62, .86, 1], ('#170f3a', '#3a2468', '#6f4490', '#d88a80', '#ffe2a8'), .9)
    velo(L, 750, 470, 700, 110, '#ffb060', .5)
    estrellas(L, 170, 400, 4, ((190, 330, 15), (1240, 390, 14), (380, 400, 11)))
    agua()
    tierra(L, a_la_hora(suya, '#c8a4d8', '#1a0f3e', .10, 1.0), 750, 846, 1160, .36, '#ffa03a')
    for (a, b, cae, n, d) in (((-20, 60), (800, 40), 96, 6, 0), ((700, 40), (1520, 70), 96, 6, 2)):
        linea, lugares = tendido(a, b, cae, n)
        for i, (p, g) in enumerate(lugares):
            m, c = (('papel-rosa', '#ffd0ea'), ('papel-verde', '#c6f7dc'), ('papel-naranja', '#ffe0a8'), ('rebozo', '#dcc6ff'))[(i + d) % 4]
            _bandera(L, *p, 116, 132, np.tan(np.radians(g)), m, c, i)
        hilo(L, linea, grueso=7)

    def ofrenda(capa):
        lomita(capa, [(-40, 884), (300, 876), (750, 900), (1200, 878), (1560, 886)], 'madera-oscura', 5)
        for i, x in enumerate(np.linspace(20, 1480, 19)):
            f = 1 if 8 <= i <= 10 else 0
            flor_de_muerto(capa, x, 926 + 14 * (i % 2) + f * 8, 46 if i % 2 else 52, i * 27, i, ((-140, 1.4), (30, 1.4)), tinta=4)

    con_su_luz(L, ofrenda, '#ffd0c0', '#2a1240', .08, 1.0)
    for x, h, s, m in ((150, 170, 2, 'cera'), (236, 118, 3, 'papel-rosa'), (1236, 124, 4, 'cera'), (1326, 176, 5, 'papel-naranja'), (1404, 110, 6, 'cera')):
        vela(L, x, 900, h, 21, m, 1.0, s)
    return _remata(L, '#c8501a', lambda L, x, y, r, g, z: flor_de_muerto(L, x, y, r * .74, g, 3, tinta=3))


def draco(vista, suya, px=1500):
    """El Castillo Draco entre la bruma, con sus dirigibles."""
    L, agua = _postal(px, 726, vista, ['#4a4a9e', '#8478c4', '#c0a4d8', '#f0c8dc', '#fff0e0'], [0, .34, .62, .86, 1], ('#2a2f6a', '#4f5a9e', '#8a90c8', '#d0c8ea', '#ffffff'), .9)
    nubarron(L, 240, 440, 640, 170, 4, '#fbeaf6', '#a08cc8', '#5a4a8e', 3)
    nubarron(L, 1260, 448, 560, 150, 9, '#fbeaf6', '#a08cc8', '#5a4a8e', 3)
    nubarron(L, 760, 210, 300, 46, 3, '#fbeaf6', '#b8a4da', '#6a5a9e', 3, .85)
    agua()
    tierra(L, a_la_hora(suya, '#e6dcf8', '#4a3a7a', .06, .3, .85), 750, 862, 1220, .34)
    _dirigible(L, 250, 236, .92)
    _dirigible(L, 1010, 170, .58, -1)
    _dirigible(L, 520, 128, .40)
    for x, y, w, h, s in ((150, 1010, 700, 150, 5), (1360, 1012, 680, 150, 6), (760, 1040, 760, 110, 8)):
        nubarron(L, x, y, w, h, s, '#ffffff', '#b8a8dc', '#6a5a9e', 3.6, .96)
    return _remata(L, '#6a4ab0', lambda L, x, y, r, g, z: cuarzos(L, x, y, r, g, z))


def cuarzos(L, x, y, r, g, z):
    for d, h, w, m in ((-.44, 1.2, .52, 'amatista-clara'), (.46, 1.1, .50, 'amatista-clara'), (0, 1.9, .66, 'cristal-rosa')):
        cuarzo(L, x + d * r, y + r * .92, r * h, r * w, g + d * 44, m, 3.4, None, z)


def dulce(vista, suya, px=1500):
    """La Torre Dona y el Castillo de Azúcar, con sus bastones al frente."""
    L, agua = _postal(px, 727, vista, ['#f28ac0', '#f8a8cc', '#fcc8d8', '#ffe4d4', '#fff6e0'], [0, .34, .62, .86, 1], ('#c85a9a', '#ea86b4', '#f8acc8', '#ffd4dc', '#ffffff'), .9)
    nubarron(L, 260, 440, 620, 170, 4, '#ffffff', '#f4a8cc', '#b85a94', 3)
    nubarron(L, 1250, 446, 560, 150, 9, '#ffffff', '#f4a8cc', '#b85a94', 3)
    nubarron(L, 700, 190, 340, 54, 3, '#ffffff', '#f8bcd8', '#c06a9e', 3, .9)
    agua()
    tierra(L, suya, 750, 850, 1190, .30)
    lomita(L, [(-40, 846), (220, 838), (560, 900), (940, 904), (1260, 842), (1560, 848)], 'merengue', 5)
    for x, y, h, s in ((120, 914, 310, 1), (1386, 914, 320, -1)):
        baston(L, curva([(x, y), (x, y - h * .45), (x, y - h * .74), (x + s * 26, y - h * .94), (x + s * 74, y - h), (x + s * 112, y - h * .86), (x + s * 116, y - h * .74)], n=18), 42, 'azucar', 'corazon', 1.5, 5, (4, 10, 9, .36))
    for x, y, R, m, s in ((312, 868, 88, 'betun-rosa', 2), (1210, 876, 80, 'chocolate', 5)):
        dona(L, x, y, R, R * .32, m, .62, 5, s, 34, 17)
    return _remata(L, '#d8488e', lambda L, x, y, r, g, z: dona(L, x, y, r * .94, r * .30, 'betun-rosa', 1.0, 3.6, 4, 26, 14))


def heroes(vista, suya, px=1500):
    """El Coliseo y el Faro del Puerto, a la hora dorada."""
    L, agua = _postal(px, 728, vista, ['#4a86d0', '#86b8e6', '#cfe0ea', '#ffe8c0', '#ffd890'], [0, .34, .60, .84, 1], None, 0, 330)
    velo(L, 330, 440, 420, 110, '#fff0b8', .6)
    nubarron(L, 1220, 440, 620, 170, 4, '#fffaf0', '#d8b8b4', '#8a6a8a', 3)
    nubarron(L, 240, 330, 380, 70, 9, '#fff6e6', '#e0bcb0', '#9a7a8e', 3, .9)
    nubarron(L, 800, 190, 300, 48, 3, '#ffffff', '#c8d0e4', '#7a8ab0', 3, .85)
    agua()
    camino_de_luz(L, 330, 474, 900, 220, '#fff2c0', 4)
    tierra(L, suya, 750, 858, 1200, .32)
    for s in (-1, 1):
        f = (lambda q: np.array([(750 + s * (x - 750), y) for x, y in q], float))
        ramo_de_laurel(L, curva(f([(700, 910), (520, 902), (330, 872), (190, 808), (112, 696)]), n=20), 9, 92, 40, 'olivo', 'oro-vivo', 4.6)
    estrella(L, 750, 898, 48, 'oro-vivo', 5)
    return _remata(L, '#b8862a', lambda L, x, y, r, g, z: estrella(L, x, y + 4, r * 1.02, 'oro-vivo', 3.8, giro=g, sombra=None))


def oasis(vista, suya, px=1500):
    """Las palmeras y la torre del astrónomo bajo la luna."""
    L, agua = _postal(px, 729, vista, ['#101646', '#2a2c78', '#5a4a9e', '#b878a8', '#ffc098'], [0, .34, .62, .86, 1], ('#14184a', '#2c3678', '#5a62a8', '#c09ac0', '#ffe8c8'), .9)
    velo(L, 750, 470, 760, 90, '#ffc08a', .45)
    estrellas(L, 230, 420, 6, ((160, 130, 17), (820, 110, 15), (1030, 250, 14), (640, 220, 12), (480, 150, 12)))
    L.brillo(elipse(250, 186, 124), 50, '#cfe0ff', .45)
    L.forma(elipse(250, 186, 84, n=160), 'luna', tinta=4.6, sombra=None, redondo=.7)
    for a, b, q in ((-30, -34, 17), (28, -22, 12), (-14, 30, 14), (36, 30, 10)):
        L.pon(L.mancha(elipse(250 + a, 186 + b, q, q * .9)), '#e6c98a', .5)
        L.tinta(elipse(250 + a, 186 + b, q, q * .9, de=190, a=330), 2.8, '#c09a58', opaco=.7)
    agua()
    camino_de_luz(L, 250, 474, 900, 200, '#fff0d0', 4)
    tierra(L, a_la_hora(suya, '#c4b0e4', '#1f1850', .10, .5, .8), 760, 862, 1200, .36)

    def duna(capa):
        lomita(capa, [(-40, 850), (220, 872), (560, 930), (920, 936), (1240, 880), (1560, 842)], 'arena-blanca', 5)
        _palmera(capa, 128, 946, 1.20, 1, 5)
        _palmera(capa, 1392, 950, 1.06, -1, 5)
        for x, y, r in ((330, 928, 26), (376, 940, 17), (1180, 930, 22)):
            piedra(capa, x, y, r, 'piedra-tibia', 4, 3)

    con_su_luz(L, duna, '#b8aee8', '#1f1850')
    return _remata(L, '#3a5ab0', lambda L, x, y, r, g, z: _sello_de_palmera(L, x, y, r, z))


def _sello_de_palmera(L, x, y, r, z):
    capa = L.capa()
    _palmera(capa, x - 8, y + r * 1.2, r / 215, 1, 3.4)
    L.pega(capa, dentro=z)
