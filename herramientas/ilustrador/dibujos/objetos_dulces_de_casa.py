"""Objetos de Villa Dulce para el cuarto: dispensador, lámpara, batidora, autobús, candelabro, ropero, noria y fábrica."""
import numpy as np

import sorpresas  # noqa: F401 (registra el moño)
import tesoros_de_fiesta  # noqa: F401 (registra merengue, porcelana, menta y cielo)
from adornos import corazon
from dulceria import baston, cereza, chispitas, crema, dona, gomita, horneado, osito, riega
from espacio import Vista
from lamina import TAU, Lamina, curva, elipse, gira
from naturaleza import de_tabla
from orfebre import estrella, perla
from vidrio import esfera

COLORES = ('gomita-rosa', 'gomita-amarilla', 'gomita-azul', 'gomita-verde', 'gomita-lila', 'gomita-naranja', 'gomita-roja')


def caramelo(L, x, y, r, mat, dentro=None, tinta=3.0, sombra=(0, 4, 3, .35)):
    """Bolita de caramelo con su luz."""
    L.forma(elipse(x, y, r, r), mat, tinta=tinta, sombra=sombra, dentro=dentro)
    L.pon(L.mancha(elipse(x - r * .34, y - r * .42, r * .27, r * .17, -30)), '#ffffff', .95, dentro)
    L.tinta(np.stack([x + r * .62 * np.cos(np.linspace(.2, 1.4, 9)), y + r * .62 * np.sin(np.linspace(.2, 1.4, 9))], 1), r * .10, '#ffffff', opaco=.5, vivo=0, dentro=dentro)


def hilo(L, q, ancho=17, tinta=3.4, mat='merengue', sombra=(0, 5, 4, .35), dentro=None):
    """Hilo de betún de manga: bolitas pegadas a lo largo de una línea."""
    q = np.asarray(q, float)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
    n = max(int(s[-1] / (ancho * .82)), 2)
    for t in (np.arange(n) + .5) / n * s[-1]:
        x, y = np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1])
        L.forma(elipse(x, y, ancho / 2 * 1.12, ancho / 2), mat, tinta=tinta, sombra=sombra, dentro=dentro)
        L.pon(L.mancha(elipse(x - ancho * .14, y - ancho * .16, ancho * .13, ancho * .09)), '#ffffff', .9, dentro)


def oblea(L, z, caja_, paso=44, giro=0, hondo='#8a4a1c', luz='#ffe2b0', curva_=0.0):
    """Rejilla de barquillo en relieve; ``curva_`` la dobla como si el cuerpo fuera redondo."""
    x0, y0, x1, y1 = caja_
    cx, cy, w, h = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    lado = w + h
    for s in (-1, 1):
        for t in np.arange(-lado, lado + paso, paso):
            u = np.linspace(-lado, lado, 40)
            p = gira(np.stack([cx + u, np.full(40, cy + t)], 1), s * 45 + giro, (cx, cy))
            p[:, 1] += curva_ * h * (1 - np.clip((p[:, 0] - cx) / w, -1, 1)**2)
            L.tinta(p + [0, 4], paso * .11, luz, dentro=z, opaco=.75, vivo=0, punta=None)
            L.tinta(p, paso * .13, hondo, dentro=z, opaco=.72, vivo=0, punta=None)


def paletita(L, x, y, r, mat, dentro=None, tinta=4.0):
    """Disco de paleta con su remolino."""
    z = L.forma(elipse(x, y, r, r), mat, tinta=tinta, sombra=(0, r * .10, r * .09, .4), dentro=dentro)
    t = np.linspace(.3, 4.4 * np.pi, 80)
    q = np.stack([x + r * .86 * t / t[-1] * np.cos(t), y + r * .86 * t / t[-1] * np.sin(t)], 1)
    L.tinta(q, r * .17, '#ffffff', dentro=z, opaco=.88, vivo=0, punta=(.1, .25))
    L.pon(L.mancha(elipse(x - r * .42, y - r * .52, r * .24, r * .12, -34)), '#ffffff', .95, z)
    return z


def dispensador(px=1024):
    """Dispensador redondo de cristal con dulces y chispitas, de manivela de paleta."""
    L = Lamina(1024, 1130, px, semilla=151, origen=(0, -110))
    cx, cy, R = 512, 372, 288
    globo = elipse(cx, cy, R, R)
    fondo = L.mancha(globo)
    L.sombra(fondo, 2, 14, 12, .35)
    L.pon(fondo, '#e4f6ff', .96)
    r = np.random.default_rng(3)
    lugares = []
    for _ in range(5000):                                                                 # abajo ya están apretados
        s, x, y = r.uniform(27, 41), cx + r.uniform(-R, R), cy + r.uniform(40, R)
        if np.hypot(x - cx, y - cy) < R - s - 8 and all(np.hypot(x - a, y - b) > (s + c) * .82 for a, b, c in lugares):
            lugares.append((x, y, s))
    for _ in range(420):                                                                  # cada dulce cae hasta que otro (o el cristal) lo detiene
        s, x, y = r.uniform(27, 41), cx + r.uniform(-R, R) * .86, cy - 40
        while np.hypot(x - cx, y + 4 - cy) < R - s - 8 and all(np.hypot(x - a, y + 4 - b) > (s + c) * .84 for a, b, c in lugares):
            y += 4
        if y > cy - 36 and np.hypot(x - cx, y - cy) < R - s - 8:
            lugares.append((x, y, s))
    lecho = L.mancha(np.concatenate([[(cx - R * .96, cy + 10)], curva([(cx - R * .96, cy + 10), (cx - 140, cy - 20), (cx, cy + 14), (cx + 140, cy - 18), (cx + R * .96, cy + 10)], n=9), [(cx + R, cy + R), (cx - R, cy + R)]]))
    L.pon(lecho, '#b0609a', .55, fondo)
    chispitas(L, fondo, [q for q in riega(260, cx, cy + 120, 276, 170, 5, 1.0) if q[1] > cy + 34], 26, 4)
    for i, (x, y, s) in enumerate(sorted(lugares, key=lambda q: q[1])):
        caramelo(L, x, y, s, COLORES[i % 7], fondo)
    velo = L.mancha(globo)
    borde = np.clip((np.hypot((velo.xy[0] - cx) / R, (velo.xy[1] - cy) / R) - .80) / .20, 0, 1)**1.6
    velo.m = velo.m * borde
    L.pon(velo, '#7fbfe6', .50)
    esfera(L, fondo, cx, cy, R)
    L.tinta(globo, 6.5, '#2c5c86', cerrada=True, vivo=.4)
    # tapa con su cereza
    L.forma(curva([(cx - 128, 118), (cx - 100, 74), (cx, 50), (cx + 100, 74), (cx + 128, 118), (cx, 146)], True, 12), 'betun-rosa', tinta=6, sombra=(0, 9, 8, .4), filo=(7, .14, .14))
    hilo(L, curva([(cx - 124, 116), (cx - 60, 136), (cx, 142), (cx + 60, 136), (cx + 124, 116)], n=9), 25)
    cereza(L, cx, 34, 44, (.7, -1.4), hojita=True)
    # cincho y base esmaltada
    cuerpo = curva([(cx - 190, 640), (cx + 190, 640), (cx + 214, 760), (cx + 250, 900), (cx + 236, 944), (cx, 966), (cx - 236, 944), (cx - 250, 900), (cx - 214, 760)], True, 13, picos=(0, 1))
    for s in (-1, 1):
        L.forma(elipse(cx + s * 176, 962, 50, 30), 'gomita-roja', tinta=5, sombra=(0, 9, 8, .4))
    z = L.forma(cuerpo, 'betun-rosa', tinta=6.5, sombra=(0, 14, 12, .45), filo=(9, .14, .14))
    L.tinta(curva([(cx - 168, 700), (cx - 184, 780), (cx - 206, 880)]), 20, '#ffffff', dentro=z, opaco=.6, vivo=0, punta=(.3, .4))
    L.forma(curva([(cx - 214, 634), (cx, 664), (cx + 214, 634), (cx + 218, 664), (cx, 698), (cx - 218, 664)], True, 10, picos=(0, 2, 3, 5)), 'azucar', tinta=5, sombra=(0, 8, 6, .4), filo=(6, .14, .14))
    for t in np.linspace(-.86, .86, 9):
        perla(L, cx + 216 * t, 681 - 28 * t * t, 10, 'corazon', 2.6, (0, 3, 2, .3))
    hilo(L, curva([(cx - 244, 902), (cx - 120, 926), (cx, 932), (cx + 120, 926), (cx + 244, 902)], n=10), 26)
    # manivela: paleta que gira en su plato
    L.forma(elipse(cx + 104, 790, 74, 74), 'laton', tinta=5, sombra=(0, 8, 7, .45))
    L.forma(elipse(cx + 104, 790, 57, 57), 'azucar', tinta=3, sombra=None, sube=-.12)
    baston(L, np.array([(cx + 104, 790), (cx + 134, 752), (cx + 164, 714)], float), [24, 24], tinta=4, cada=2)
    perla(L, cx + 104, 790, 17, 'laton', 3.6, (0, 4, 3, .4))
    paletita(L, cx + 182, 692, 50, 'gomita-roja', tinta=4.6)
    # boquita de salida con un dulce listo
    x = cx - 96
    L.forma(curva([(x - 76, 884), (x - 76, 800), (x - 44, 748), (x + 44, 748), (x + 76, 800), (x + 76, 884)], True, 10, picos=(0, 5)), 'azucar', tinta=5, sombra=(0, 8, 7, .4))
    hueco = L.forma(curva([(x - 53, 880), (x - 53, 808), (x - 30, 772), (x + 30, 772), (x + 53, 808), (x + 53, 880)], True, 10, picos=(0, 5)), 'chocolate', vol=(0, .5, .85), tinta=4, sombra=None, sube=-.22)
    caramelo(L, x + 2, 850, 36, 'gomita-amarilla', hueco, 4)
    L.forma(curva([(x - 92, 878), (x + 92, 878), (x + 84, 914), (x, 924), (x - 84, 914)], True, 9, picos=(0, 1)), 'corazon', tinta=5, sombra=(0, 8, 6, .4), filo=(6, .16, .14))
    return L.encuadra()


def lampara(px=1024):
    """Casita de barquillo con techo de helado; las ventanas de caramelo alumbran."""
    L = Lamina(1240, 1240, px, semilla=152, origen=(-108, -120))
    cx = 512
    L.brillo(elipse(cx, 720, 400, 330), 60, '#ffe9a8', .60)
    L.forma(elipse(cx, 1006, 336, 62), 'galleta', vol=(0, -.5, .85), tinta=6, sombra=(0, 12, 12, .4))      # galleta de base
    z = L.mancha(elipse(cx, 1006, 336, 62))
    horneado(L, z, riega(40, cx, 1006, 320, 54, 3), 2)
    lado = curva([(cx + 300, 470), (cx + 286, 640), (cx + 262, 830), (cx + 240, 1004)], n=12)
    abajo = np.stack([cx + 240 * np.cos(np.linspace(0, np.pi, 30)), 1004 + 40 * np.sin(np.linspace(0, np.pi, 30))], 1)
    cuerpo = np.concatenate([lado, abajo[1:-1], np.stack([2 * cx - lado[::-1, 0], lado[::-1, 1]], 1)])
    z = L.forma(cuerpo, 'galleta', tinta=7, sombra=(0, 14, 12, .45), filo=(10, .16, .16))
    oblea(L, z, (cx - 300, 460, cx + 300, 1040), 74, curva_=.12)
    L.tinta(cuerpo, 7, de_tabla('galleta', .02), cerrada=True, vivo=.4)

    def ventana(x, y, w, h, arriba):
        q = curva([(x - w, y + h), (x - w, y - h * .2), (x, y - h - arriba), (x + w, y - h * .2), (x + w, y + h)], True, 10, picos=(0, 4))
        L.forma(np.array([x, y]) + (q - [x, y]) * 1.22, 'chocolate', tinta=5, sombra=(0, 8, 7, .45), filo=(5, .16, .14))
        v = L.forma(q, 'gomita-amarilla', tinta=4, sombra=None)
        luz = L.mancha(q)
        luz.m = luz.m * np.clip(1.15 - np.hypot((luz.xy[0] - x) / w / 1.2, (luz.xy[1] - y - h * .2) / h / 1.5), 0, 1)
        L.pon(luz, '#fffbe0', .9)
        L.cinta(np.array([(x, y - h - arriba + 6), (x, y + h - 2)], float), [13, 13], 'chocolate', 3, None)
        L.cinta(np.array([(x - w + 3, y + h * .1), (x + w - 3, y + h * .1)], float), [13, 13], 'chocolate', 3, None)
        L.tinta(np.array([(x - w * .66, y + h * .7), (x - w * .30, y - h * .2)]), 8, '#ffffff', dentro=v, opaco=.8, vivo=0)
        L.brillo(q, 30, '#ffe9a8', .55)
        L.forma(curva([(x - w * 1.5, y + h * 1.12), (x + w * 1.5, y + h * 1.12), (x + w * 1.4, y + h * 1.12 + 26), (x - w * 1.4, y + h * 1.12 + 26)], True, 7), 'merengue', tinta=4.4, sombra=(0, 7, 6, .4))
        for i, u in enumerate((-.9, 0, .9)):
            caramelo(L, x + w * u, y + h * 1.12 - 6, 15, COLORES[i * 2], None, 3)

    ventana(cx - 172, 716, 48, 60, 14)
    ventana(cx + 172, 716, 48, 60, 14)
    # puerta de galleta con su aro de luz
    p = curva([(cx - 68, 1034), (cx - 68, 850), (cx - 40, 792), (cx + 40, 792), (cx + 68, 850), (cx + 68, 1034), (cx, 1042)], True, 11, picos=(0, 5))
    zp = L.forma(p, 'chocolate', tinta=5.5, sombra=(0, 9, 8, .45), filo=(7, .16, .14))
    L.tinta(np.array([cx, 920]) + (p - [cx, 920]) * [.76, .84], 4.5, de_tabla('chocolate', .08), cerrada=True, dentro=zp, opaco=.8)
    L.tinta(np.array([cx, 923]) + (p - [cx, 920]) * [.76, .84], 3, de_tabla('chocolate', .85), cerrada=True, dentro=zp, opaco=.6)
    L.forma(corazon(cx, 868, 24), 'corazon', tinta=3.6, sombra=(0, 4, 3, .35))
    perla(L, cx + 42, 936, 11, 'oro', 3)
    hilo(L, curva([(cx - 82, 1026), (cx - 84, 850), (cx - 50, 778), (cx, 764), (cx + 50, 778), (cx + 84, 850), (cx + 82, 1026)], n=12), 22)
    # techo: bola de helado que se escurre
    bola = curva([(cx - 366, 470), (cx - 358, 330), (cx - 262, 150), (cx - 110, 62), (cx + 40, 50), (cx + 210, 106), (cx + 330, 260), (cx + 366, 440), (cx + 352, 530), (cx + 306, 548), (cx + 272, 510), (cx + 224, 522), (cx + 196, 592), (cx + 150, 594), (cx + 124, 530), (cx + 60, 520), (cx + 18, 556),
                  (cx - 34, 548), (cx - 66, 514), (cx - 118, 526), (cx - 150, 604), (cx - 200, 606), (cx - 224, 534), (cx - 276, 512), (cx - 312, 552), (cx - 356, 536)], True, 9)
    zt = L.forma(bola, 'betun-rosa', tinta=7, sombra=(0, 18, 14, .5), filo=(12, .16, .16))
    r = np.random.default_rng(8)
    for x, y in riega(90, cx, 300, 330, 230, 9):                                          # lo áspero del helado
        t = np.linspace(0, r.uniform(1.6, 3.4), 10)
        s = r.uniform(6, 16)
        L.tinta(np.stack([x + s * np.cos(t + y), y + s * .6 * np.sin(t + y)], 1), 3.4, '#d0508e' if r.random() < .5 else '#ffffff', dentro=zt, opaco=.40, vivo=0)
    L.tinta(curva([(cx - 290, 330), (cx - 220, 200), (cx - 110, 122)]), 30, '#ffffff', dentro=zt, opaco=.70, vivo=0, punta=(.25, .3))
    L.tinta(curva([(cx - 78, 104), (cx - 44, 94), (cx - 20, 92)]), 24, '#ffffff', dentro=zt, opaco=.70, vivo=0, punta=(.25, .3))
    chispitas(L, zt, [q for q in riega(54, cx, 280, 300, 210, 12) if q[0] > cx - 190 or q[1] > 330], 36, 6)
    # barquillito de chimenea y su cereza
    con = L.forma(np.array([(cx + 142, 40), (cx + 254, 66), (cx + 226, 206), (cx + 156, 176)]), 'galleta', tinta=5.5, sombra=(0, 8, 7, .4))
    oblea(L, con, (cx + 142, 30, cx + 254, 200), 36)
    L.forma(gira(elipse(cx + 198, 50, 66, 23), 13, (cx + 198, 50)), 'chocolate', tinta=5, sombra=(0, 5, 4, .35))
    cereza(L, cx - 20, 24, 58, (.7, -1.45), hojita=True)
    return L.encuadra()


def batidora(px=1024):
    """Batidora de pedestal rosa que bate una nube."""
    L = Lamina(1100, 1024, px, semilla=153)
    # base y columna
    pie = curva([(140, 880), (160, 826), (320, 806), (700, 806), (890, 818), (930, 870), (922, 920), (860, 940), (200, 940), (148, 920)], True, 13)
    for x in (230, 520, 830):
        L.forma(elipse(x, 944, 46, 17), 'chocolate', tinta=4, sombra=(0, 6, 5, .35))
    L.forma(pie, 'betun-rosa', tinta=7, sombra=(0, 14, 12, .45), filo=(10, .16, .16))
    col = curva([(640, 836), (672, 700), (668, 520), (640, 380), (836, 360), (872, 520), (880, 700), (896, 836), (770, 856)], True, 12, picos=(0, 7))
    zc = L.forma(col, 'betun-rosa', tinta=7, sombra=(-4, 12, 12, .4), filo=(10, .16, .16))
    L.tinta(curva([(848, 470), (850, 620), (862, 770)]), 15, '#ffffff', dentro=zc, opaco=.55, vivo=0, punta=(.3, .4))
    # aspas de caramelo, dentro del tazón
    eje = 352
    L.cinta(np.array([(eje, 380), (eje, 470)], float), [44, 44], 'laton', 5, (0, 6, 5, .35))
    for w in (112, 62):
        lazo = curva([(eje, 452), (eje - w * .9, 520), (eje - w, 640), (eje, 744), (eje + w, 640), (eje + w * .9, 520)], True, 12)
        L.cinta(lazo, [17, 17], 'gomita-amarilla', 4, (0, 5, 4, .35))
    L.cinta(np.array([(eje, 452), (eje, 744)], float), [17, 17], 'gomita-amarilla', 4, (0, 5, 4, .35))
    # nube esponjada que se asoma del tazón
    bolas = ((180, 620, 72), (268, 588, 78), (440, 586, 82), (534, 616, 70), (228, 660, 84), (352, 650, 100), (478, 660, 86))
    z = L.mancha(*[elipse(x, y, r, r * .92) for x, y, r in bolas])
    L.sombra(z, 0, 9, 9, .3)
    L.pinta(z, L.infla(z, 1.1), 'algodon-azul', filo=(8, .16, .16))
    for q in L.orilla(z):
        L.tinta(q, 5, '#4a78a8', cerrada=True, vivo=.4)
    for x, y, r in bolas:
        t = np.linspace(3.4, 6.0, 20)
        L.tinta(np.stack([x + r * .62 * np.cos(t), y + r * .58 * np.sin(t)], 1), 7, '#ffffff', dentro=z, opaco=.75, vivo=0, punta=(.35, .5))
    for s in (-1, 1):                                                                     # carita dormida de la nube
        L.tinta(curva([(352 + s * 58, 628), (352 + s * 42, 640), (352 + s * 26, 628)]), 5.5, '#3c5f8c', vivo=0, punta=(.1, .1))
        L.brillo(elipse(352 + s * 74, 652, 18, 11), 7, '#ff9ec7', .8)
    L.tinta(curva([(340, 652), (352, 661), (364, 652)]), 5, '#3c5f8c', vivo=0, punta=(.1, .1))
    # tazón
    taz = np.concatenate([curva([(112, 664), (134, 760), (200, 842), (300, 878), (404, 878), (504, 842), (570, 760), (592, 664)], n=12), np.stack([352 + 240 * np.cos(np.linspace(0, np.pi, 40)), 664 + 34 * np.sin(np.linspace(0, np.pi, 40))], 1)])
    L.forma(elipse(352, 880, 112, 22), 'porcelana', tinta=5, sombra=(0, 7, 6, .4))
    zt = L.forma(taz, 'porcelana', tinta=6.5, sombra=(0, 12, 10, .4), filo=(9, .16, .16))
    L.tinta(np.stack([352 + 240 * np.cos(np.linspace(0, np.pi, 40)), 672 + 34 * np.sin(np.linspace(0, np.pi, 40))], 1), 16, '#ffffff', opaco=.9, vivo=0, dentro=zt, punta=(.02, .02))
    L.tinta(curva([(150, 728), (176, 790), (222, 832)]), 17, '#ffffff', dentro=zt, opaco=.9, vivo=0, punta=(.25, .4))
    for i, t in enumerate(np.linspace(-.78, .78, 7)):
        L.forma(corazon(352 + 226 * t, 768 + 22 * (1 - t * t) - 8, 19), ('corazon', 'cielo')[i % 2], tinta=3, sombra=None, dentro=zt)
    # cabeza de la batidora
    cab = curva([(196, 300), (222, 214), (330, 168), (560, 158), (760, 176), (872, 236), (902, 330), (860, 408), (740, 430), (520, 424), (300, 416), (216, 378)], True, 14)
    za = L.forma(cab, 'betun-rosa', tinta=7, sombra=(0, 16, 14, .45), filo=(12, .18, .16))
    L.forma(curva([(272, 404), (290, 446), (414, 446), (432, 408), (352, 396)], True, 9, picos=(0, 3)), 'laton', tinta=5, sombra=(0, 8, 7, .4))
    L.tinta(curva([(290, 226), (420, 196), (560, 190), (690, 196)]), 26, '#ffffff', dentro=za, opaco=.75, vivo=0, punta=(.2, .35))
    L.forma(elipse(212, 304, 36, 62), 'laton', tinta=5, sombra=(0, 6, 5, .4))              # tapa cromada del frente
    L.forma(elipse(207, 304, 20, 40), 'oro-claro', tinta=3, sombra=None, sube=-.1)
    L.cinta(curva([(250, 344), (420, 352), (640, 350), (876, 334)], n=12), [30, 30], 'porcelana', 4.4, (0, 6, 5, .35))
    estrella(L, 700, 262, 44, 'sol', 4.6, sombra=(0, 6, 5, .4))
    paletita(L, 818, 268, 36, 'gomita-roja', tinta=4)                                     # perilla de velocidad
    cereza(L, 540, 138, 38, (.7, -1.4))
    for x, y, r in ((90, 470, 34), (60, 560, 22), (610, 520, 26)):                        # nubecitas que se escapan
        n = L.mancha(elipse(x - r * .7, y + r * .1, r * .7, r * .6), elipse(x, y - r * .2, r * .8, r * .75), elipse(x + r * .8, y + r * .15, r * .65, r * .55))
        L.pinta(n, L.infla(n), 'algodon-azul')
        for q in L.orilla(n):
            L.tinta(q, 4, '#4a78a8', cerrada=True, vivo=.4)
    return L.encuadra()


def autobus(px=1024):
    """Autobús de galleta con pasajeros de gomita, ventanas de caramelo y ruedas de dona."""
    L = Lamina(1200, 1024, px, semilla=154)
    cuerpo = curva([(86, 700), (84, 420), (112, 270), (220, 204), (520, 182), (820, 190), (950, 240), (1010, 380), (1050, 470), (1112, 520), (1128, 640), (1110, 734), (1000, 752), (600, 762), (200, 754), (104, 738)], True, 13)
    L.forma(curva([(110, 742), (300, 792), (900, 792), (1096, 742), (900, 724), (300, 724)], True, 10), 'chocolate', tinta=5, sombra=(0, 14, 12, .45))
    z = L.forma(cuerpo, 'galleta', tinta=7.5, sombra=(0, 16, 14, .45), filo=(12, .16, .18))
    horneado(L, z, [q for q in riega(120, 600, 470, 520, 290, 7)], 4)
    # techo de betún que se escurre
    te = curva([(92, 372), (108, 276), (216, 202), (520, 180), (820, 188), (950, 238), (1004, 366), (972, 382), (938, 344), (896, 346), (872, 384), (832, 382), (804, 330), (700, 318), (668, 350), (630, 348), (600, 314), (480, 314), (452, 354), (410, 354), (384, 318), (270, 322), (244, 362), (206, 362), (180, 336), (146, 344), (124, 388)], True, 9)
    zt = L.forma(te, 'merengue', tinta=6, sombra=(0, 10, 8, .4), filo=(9, .14, .14))
    chispitas(L, zt, [q for q in riega(70, 560, 256, 440, 62, 5)], 32, 9)
    L.tinta(curva([(180, 252), (300, 222), (460, 206)]), 17, '#ffffff', dentro=zt, opaco=.9, vivo=0, punta=(.2, .4))
    # ventanas y pasajeros
    for i, x in enumerate((214, 378, 542, 706)):
        q = curva([(x - 64, 520), (x - 66, 420), (x - 40, 392), (x + 40, 392), (x + 66, 420), (x + 64, 520), (x, 526)], True, 9)
        L.forma(np.array([x, 458]) + (q - [x, 458]) * 1.17, 'chocolate', tinta=5, sombra=(0, 7, 6, .4), filo=(5, .16, .14))
        v = L.forma(q, 'gomita-amarilla', vol=(0, -.2, .95), tinta=4, sombra=None)
        L.pon(L.mancha(q), '#fff6c8', .55)
        capa = L.c.copy()
        osito(L, x + (6 if i % 2 else -4), 506, .78, ('gomita-rosa', 'gomita-verde', 'gomita-azul', 'gomita-lila')[i], (-5, 4, -3, 6)[i], 3, ((1.4, .1), (.2, 1.5), (1.5, .1), (.1, 1.4))[i])
        m = np.zeros(L.c.shape[:2], np.float32)                                           # nadie se sale de su ventana por abajo
        yy = (np.arange(m.shape[0]) + .5) / m.shape[0] * 1024
        m[yy > 516] = 1
        L.c = L.c * (1 - m[..., None]) + capa * m[..., None]
        L.tinta(np.array([(x + 24, 412), (x + 6, 470)]), 7, '#ffffff', dentro=v, opaco=.7, vivo=0)
        hilo(L, np.array([(x - 72, 526), (x + 72, 526)], float), 20)
    # parabrisas, puerta y cofre
    q = curva([(838, 398), (926, 396), (966, 470), (990, 540), (838, 540)], True, 10, picos=(0, 3, 4))
    L.forma(np.array([905, 474]) + (q - [905, 474]) * 1.16, 'chocolate', tinta=5, sombra=(0, 7, 6, .4), filo=(5, .16, .14))
    v = L.forma(q, 'gomita-azul', tinta=4, sombra=None)
    for d, w in ((0, 20), (44, 9)):
        L.tinta(np.array([(866 + d, 530), (910 + d, 406)]), w, '#ffffff', dentro=v, opaco=.75, vivo=0)
    franja = curva([(94, 604), (400, 616), (800, 616), (1122, 600)], n=12)
    L.cinta(franja, [34, 34], 'betun-rosa', 4.6, (0, 6, 5, .35))
    for i, t in enumerate(np.linspace(130, 1080, 17)):
        caramelo(L, t, np.interp(t, franja[:, 0], franja[:, 1]), 12, COLORES[i % 7], None, 2.6)
    # letrero, faro, defensa y espejo
    L.forma(curva([(454, 148), (700, 148), (716, 186), (700, 222), (454, 222), (438, 186)], True, 9), 'betun-rosa', tinta=5, sombra=(0, 8, 7, .4), filo=(6, .16, .14))
    for i, x in enumerate((506, 577, 648)):
        (estrella(L, x, 186, 26, 'sol', 3.6, sombra=(0, 4, 3, .35)) if i != 1 else L.forma(corazon(x, 184, 25), 'corazon', tinta=3.6, sombra=(0, 4, 3, .35)))
    L.brillo(elipse(1100, 560, 60, 60), 24, '#ffe9a8', .8)
    L.forma(elipse(1088, 560, 38, 42), 'laton', tinta=5, sombra=(0, 6, 5, .4))
    caramelo(L, 1090, 560, 27, 'gomita-amarilla', None, 3.6, None)
    baston(L, curva([(984, 716), (1060, 726), (1130, 716), (1152, 690)], n=9), [38, 38, 34], tinta=5, cada=1.7)
    L.cinta(curva([(992, 452), (1026, 424), (1034, 396)], n=8), [13, 13], 'chocolate', 3.6, None)
    L.forma(elipse(1038, 378, 23, 30), 'cielo', tinta=4.4, sombra=(0, 5, 4, .35))
    # ruedas de dona, dentro de su salpicadera
    for x in (296, 884):
        L.forma(np.concatenate([np.stack([x + 128 * np.cos(np.linspace(np.pi, TAU, 40)), 764 + 128 * np.sin(np.linspace(np.pi, TAU, 40))], 1), [(x + 128, 790), (x - 128, 790)]]), 'chocolate', vol=(0, .4, .9), tinta=5, sombra=None, sube=-.12)
        dona(L, x, 786, 106, 36, 'gomita-rosa', tinta=5.5, semilla=x, n=24, largo=20)
        caramelo(L, x, 786, 30, 'gomita-roja', None, 4)
    return L.encuadra()


def candelabro(px=1024):
    """Candelabro de aro de chocolate con seis paletas de luz."""
    L = Lamina(1160, 1180, px, semilla=155, origen=(-68, -20))
    cx, cy, a, b = 512, 470, 372, 104
    en = lambda g, f=1.0: np.array([cx + a * f * np.cos(np.radians(g)), cy + b * f * np.sin(np.radians(g))])
    # florón del techo y listones que lo cuelgan
    L.forma(curva([(cx - 88, 30), (cx + 88, 30), (cx + 74, 74), (cx + 26, 104), (cx - 26, 104), (cx - 74, 74)], True, 10, picos=(0, 1)), 'chocolate', tinta=6, sombra=(0, 9, 8, .4), filo=(7, .16, .14))
    hilo(L, np.array([(cx - 84, 36), (cx + 84, 36)], float), 24)

    def cuelga(g):
        p = en(g)
        baston(L, curva([(cx + (p[0] - cx) * .06, 96), (cx + (p[0] - cx) * .52, 270), tuple(p + [0, -14])], n=14), [21, 21], tinta=3.8, cada=2.1)

    def paleta(g, mat):
        p = en(g)
        k = .80 + .22 * np.sin(np.radians(g))
        c = p + [0, 262 * k + 16]
        L.brillo(elipse(*c, 128 * k, 128 * k), 34 * k, de_tabla(mat, .9), .75)
        baston(L, np.array([p + [0, 10], (p + c) / 2, c], float), [19 * k, 19 * k], tinta=3.6, cada=2.1)
        L.forma(elipse(*(p + [0, 20]), 21 * k, 15 * k), 'laton', tinta=3.4, sombra=(0, 4, 3, .4))
        paletita(L, *c, 82 * k, mat, tinta=5)
        luz = L.mancha(elipse(*c, 82 * k, 82 * k))
        luz.m = luz.m * np.clip(1 - np.hypot(luz.xy[0] - c[0], luz.xy[1] - c[1]) / (74 * k), 0, 1)
        L.pon(luz, '#ffffff', .55)

    def aro(de, a_):
        g = np.linspace(de, a_, 90)
        q = np.array([en(u) for u in g])
        z = L.cinta(q, [58, 58], 'chocolate', 6, (0, 12, 10, .4), filo=(8, .18, .14))
        L.tinta(q + [0, -15], 8, '#ffffff', dentro=z, opaco=.45, vivo=0, punta=(.2, .2))
        return q, z

    for g, m in ((190, 'gomita-lila'), (310, 'gomita-verde'), (250, 'gomita-naranja')):
        paleta(g, m)
    aro(180, 360)
    for g in (212, 328):
        cuelga(g)
    q, z = aro(0, 180)
    gotas = q + [0, -4]                                                                   # betún que baña el aro por el frente
    r = np.random.default_rng(2)
    orilla_ = []
    for i, p in enumerate(gotas):
        orilla_.append(p + [0, 6 + 17 * max(np.sin(i * .55 + 1.1 * np.sin(i * .21)), -.2)])
    L.forma(np.concatenate([gotas + [0, -26], np.array(orilla_)[::-1]]), 'betun-rosa', tinta=4.6, sombra=(0, 6, 5, .35), filo=(5, .16, .12), dentro=z)
    chispitas(L, z, [en(g) + [r.uniform(-4, 4), r.uniform(-16, 0)] for g in np.linspace(12, 168, 34)], 22, 7)
    cuelga(98)
    for g, m in ((10, 'gomita-azul'), (130, 'gomita-amarilla'), (70, 'gomita-rosa')):
        paleta(g, m)
    for g in (40, 98, 157):
        p = en(g)
        L.forma(corazon(p[0], p[1] + 20, 22), 'corazon', tinta=3.6, sombra=(0, 5, 4, .4))
    return L.encuadra()


def ropero(px=1024):
    """Ropero en forma de casita de jengibre, con puertas glaseadas."""
    L = Lamina(1024, 1200, px, semilla=156)
    V = Vista(420, 1060, 1.0, 26, 13)
    w, d, h, t = 560, 300, 640, 300                                                       # ancho, fondo, alto de muros, alto del techo
    # patitas de dulce
    for x, y in ((40, 270), (520, 270), (40, 30), (520, 30)):
        p = V(x, y, 0)
        gomita(L, elipse(p[0], p[1] + 8, 40, 32), 'gomita-roja', 4.6, (0, 8, 7, .4))
    lado = V.cara(L, [(0, 0, 20), (0, d, 20), (0, d, h), (0, 0, h)], 'galleta', (-1, 0, 0), tinta=6, sombra=(0, 14, 12, .4))
    horneado(L, lado, [V(0, y, z) for y, z in riega(40, d / 2, h / 2, d / 2, h / 2, 3)], 2)
    fr = V.cara(L, [(0, 0, 20), (w, 0, 20), (w, 0, h), (w / 2, 0, h + t), (0, 0, h)], 'galleta', (0, -1, 0), tinta=6.5, sombra=(0, 14, 12, .4), filo=(8, .16, .16))
    horneado(L, fr, [V(x, 0, z) for x, z in riega(90, w / 2, h / 2 + 60, w / 2, h / 2 + 120, 5)], 6)
    hilo(L, [V(0, y, 30) for y in np.linspace(d, 0, 20)], 23, dentro=None)
    # ventanita del costado
    q = [V(0, d / 2 + 74 * np.cos(u), 400 + 92 * np.sin(u)) for u in np.linspace(0, TAU, 40, endpoint=False)]
    L.forma(np.array(q), 'gomita-amarilla', vol=V.normal((-1, 0, 0)), tinta=4.6, sombra=None)
    hilo(L, np.array(q + q[:1]), 20)
    L.cinta(np.array([V(0, d / 2, 308), V(0, d / 2, 492)]), [11, 11], 'merengue', 3, None)
    L.cinta(np.array([V(0, d / 2 - 74, 400), V(0, d / 2 + 74, 400)]), [11, 11], 'merengue', 3, None)
    # puertas
    for s, x0, x1 in ((-1, 46, w / 2 - 5), (1, w / 2 + 5, w - 46)):
        P = lambda u, z, x0=x0, x1=x1: V(x0 + (x1 - x0) * u, -14, z)
        alto = lambda u, s=s: 560 + 60 * np.sin(np.pi * ((u if s < 0 else 1 - u) * .5))
        c = np.array([P(0, 52), P(1, 52)] + [P(u, alto(u)) for u in np.linspace(1, 0, 16)])
        z = L.forma(c, 'chocolate', vol=V.normal((0, -1, 0)), tinta=5.5, sombra=(0, 9, 8, .45), filo=(8, .16, .16))
        horneado(L, z, [P(*q) for q in np.stack([riega(26, .5, .5, .5, .5, 4)[:, 0], 60 + 500 * riega(26, .5, .5, .5, .5, 4)[:, 1]], 1)], 3, '#c98a5a', '#2a0f06')
        dentro = np.array([P(.13, 84), P(.87, 84)] + [P(u, alto(u) - 36) for u in np.linspace(.87, .13, 14)])
        L.cinta(np.concatenate([dentro, dentro[:1]]), [13, 13], 'merengue', 3, (0, 4, 3, .35))
        for k, zc in enumerate((180, 330, 480)):                                          # botones y rizos de betún
            p = P(.5, zc)
            caramelo(L, *p, 27, (('gomita-roja', 'gomita-azul', 'gomita-roja'), ('gomita-azul', 'gomita-roja', 'gomita-azul'))[s > 0][k], None, 4)
            for m in (-1, 1):
                for v in (-1, 1):
                    u = np.linspace(0, 4.4, 26)
                    e = P(.5, zc + v * 52) + np.stack([m * (8 + (26 - 4.6 * u) * np.sin(u)), v * -(30 - 5 * u) * np.cos(u) * .8], 1)
                    L.tinta(e, 7.5, '#fff6ec', vivo=0, punta=(.1, .25), dentro=z)
        p = P(.90 if s < 0 else .10, 300)
        perla(L, *p, 17, 'oro', 4, (0, 6, 5, .45))
    hilo(L, [V(x, 0, 32) for x in np.linspace(0, w, 24)], 25)
    for x in (0, w):
        hilo(L, [V(x, 0, z) for z in np.linspace(34, h, 26)], 23)
    # corazón y letrero en el frente del techo
    p = V(w / 2, -6, h + 110)
    L.forma(corazon(p[0], p[1], 66), 'corazon', tinta=5.5, sombra=(0, 9, 8, .4), filo=(7, .16, .14))
    L.pon(L.mancha(elipse(p[0] - 28, p[1] - 26, 15, 9, -30)), '#ffffff', .92)
    # techo de galleta con nieve de azúcar: costado izquierdo y vuelo del frente
    vuela, e = 46, 34
    n = np.array([-t, 0, w / 2.0])
    a0, a1 = np.array([-60, -vuela, h - 64]), np.array([w / 2, -vuela, h + t + 6])
    te = V.cara(L, [tuple(a0), tuple(a1), (a1[0], d + 24, a1[2]), (a0[0], d + 24, a0[2])], 'betun-rosa', n, tinta=6, sombra=(0, 12, 10, .4))
    for i in range(1, 6):                                                                 # tejas de oblea redondeada
        for j in range(8 if i % 2 else 7):
            u0 = i / 6
            yy = -vuela + (d + 24 + vuela) * (j + (.5 if i % 2 else 1)) / 8
            c = a0 + (a1 - a0) * u0
            q = np.array([V(c[0] - (a1 - a0)[0] / 6 * v, yy + dy, c[2] - (a1 - a0)[2] / 6 * v) for dy, v in ((-25, 0), (-25, .6), (-16, .92), (0, 1.02), (16, .92), (25, .6), (25, 0))])
            L.forma(curva(q, True, 5, picos=(0, 6)), ('betun-rosa', 'azucar', 'gomita-rosa')[(i + j) % 3], vol=V.normal(n), tinta=3.4, sombra=(0, 4, 3, .35), dentro=te)
    b1, b2 = np.array([w / 2, -vuela, h + t + 6]), np.array([w + 60, -vuela, h - 64])
    for p0, p1 in ((a0, a1), (b2, b1)):                                                   # canto del techo, cubierto de betún
        baja = np.array([0, 0, -e])
        L.forma(np.array([V(*p0), V(*p1), V(*(p1 + baja * 1.6)), V(*(p0 + baja))]), 'galleta', tinta=6, sombra=(0, 10, 9, .4), filo=(7, .16, .14))
        q = np.array([V(*(p0 + (p1 - p0) * v)) for v in np.linspace(.01, .99, 60)])
        onda = np.array([[0, 13 + 15 * abs(np.sin(v * 21))] for v in np.linspace(0, 1, 60)])
        L.forma(np.concatenate([q + [0, -15], (q + onda)[::-1]]), 'merengue', tinta=5, sombra=(0, 6, 5, .35), filo=(6, .14, .14))
    for i, v in enumerate((.18, .40, .62, .82)):
        for p0, p1 in ((a0, a1), (b2, b1)):
            caramelo(L, *(V(*(p0 + (p1 - p0) * v)) + [0, -2]), 17, COLORES[(i * 2 + (p0 is b2)) % 7], None, 3.4)
    hilo(L, [V(w / 2, y, h + t + 10) for y in np.linspace(d + 20, -vuela, 16)], 28)
    p = V(w / 2, -vuela, h + t + 6)
    cereza(L, p[0], p[1] - 34, 44, (.7, -1.4), hojita=True)
    return L.encuadra()


def _cupcake(L, x, y, k, betun):
    """Canastilla de cupcake: papel plisado con copete de betún, colgada de su perno."""
    f = lambda p: np.asarray(p, float) * k + [x, y]
    for s in (-1, 1):                                                                     # tirantes
        L.cinta(f(curva([(0, 0), (s * 58, 34), (s * 66, 96)])), [9 * k, 9 * k], 'laton', 3, (0, 4, 3, .35))
    crema(L, *f((0, 118)), 72 * k, 92 * k, 3, betun, 3.6, punta=False, surcos=6)
    vaso = f([(-74, 104), (74, 104), (54, 186), (-54, 186)])
    z = L.forma(vaso, 'gomita-rosa' if betun != 'betun-rosa' else 'gomita-azul', tinta=4.6, sombra=(0, 8, 7, .4))
    for u in np.linspace(-.82, .82, 8):
        L.tinta(f([(74 * u, 104), (54 * u, 186)]), 5 * k, '#ffffff', dentro=z, opaco=.55, vivo=0, punta=None)
        L.tinta(f([(74 * u + 7, 104), (54 * u + 6, 186)]), 3.4 * k, '#7c1c4c', dentro=z, opaco=.35, vivo=0, punta=None)
    hilo(L, f([(-78, 106), (78, 106)]), 17 * k, 2.8, betun)
    cereza(L, *f((0, 14)), 19 * k, None)
    perla(L, x, y, 13 * k, 'oro', 3.4)


def noria(px=1024):
    """Rueda de la fortuna de oblea con seis cupcakes y soportes de bastón."""
    L = Lamina(1200, 1300, px, semilla=157, origen=(0, -40))
    cx, cy, R = 600, 500, 390
    en = lambda g, r=R: np.array([cx + r * np.cos(np.radians(g)), cy + r * np.sin(np.radians(g))])
    for s in (-1, 1):                                                                     # soportes de atrás
        baston(L, np.array([(cx + s * 14, cy), (cx + s * 150, 780), (cx + s * 262, 1120)], float), [36, 36], tinta=5, cada=1.8)
    t = np.linspace(0, TAU, 160, endpoint=False)
    aro = lambda r: np.stack([cx + r * np.cos(t), cy + r * np.sin(t)], 1)
    for g in range(0, 360, 30):                                                           # rayos
        L.cinta(np.array([en(g, 40), en(g, R - 10)]), [17, 17], 'galleta', 4, (0, 6, 5, .35))
    z = L.forma(aro(R + 30), 'galleta', menos=[aro(R - 30)], tinta=6.5, sombra=(0, 14, 12, .4), filo=(8, .16, .16))
    for g in np.arange(0, 360, 6):                                                        # cuadrícula de la oblea
        for s in (-5, 5):
            L.tinta(np.array([en(g - s, R - 28), en(g + s, R + 28)]), 4, '#8a4a1c', dentro=z, opaco=.6, vivo=0, punta=None)
    for r in (R - 30, R + 30):
        L.tinta(aro(r), 6, de_tabla('galleta', .02), cerrada=True, vivo=.4)
    L.forma(aro(222), 'betun-rosa', menos=[aro(196)], tinta=4.6, sombra=(0, 7, 6, .35))
    for i in range(24):                                                                   # luces: en el aro chico y a medio rayo
        p = en(i * 15, 209)
        L.brillo(elipse(*p, 20, 20), 8, '#ffe066', .8)
        caramelo(L, *p, 10, ('gomita-amarilla', 'azucar')[i % 2], None, 2.4, None)
    for i in range(12):
        p = en(i * 30, 300)
        L.brillo(elipse(*p, 32, 32), 12, '#ffe066', .9)
        caramelo(L, *p, 16, 'gomita-amarilla', None, 3)
    for i in range(12):
        caramelo(L, *en(i * 30 + 15), 14, COLORES[i % 7], None, 3)
    estrella(L, cx, cy, 92, 'sol', 6, giro=0, sombra=(0, 9, 8, .4))
    L.forma(elipse(cx, cy, 40, 40), 'corazon', tinta=5, sombra=(0, 6, 5, .4))
    L.pon(L.mancha(elipse(cx - 13, cy - 16, 10, 6, -30)), '#ffffff', .95)
    # base de galleta
    base = curva([(250, 1140), (300, 1104), (600, 1090), (900, 1104), (950, 1140), (944, 1194), (880, 1222), (600, 1232), (320, 1222), (256, 1194)], True, 12)
    zb = L.forma(base, 'galleta', tinta=6.5, sombra=(0, 14, 12, .45), filo=(9, .16, .16))
    horneado(L, zb, riega(50, 600, 1166, 330, 56, 4), 5)
    te = curva([(262, 1132), (300, 1100), (600, 1086), (900, 1100), (938, 1132), (912, 1160), (876, 1142), (832, 1170), (780, 1146), (716, 1178), (650, 1150), (590, 1182), (524, 1150), (460, 1176), (400, 1146), (350, 1168), (306, 1142), (284, 1158)], True, 9)
    zt = L.forma(te, 'merengue', tinta=5, sombra=(0, 7, 6, .35), filo=(7, .14, .14))
    chispitas(L, zt, riega(40, 600, 1122, 300, 22, 8), 24, 5)
    for i, g in enumerate((210, 270, 330, 30, 150, 90)):                                  # los de abajo van encima
        _cupcake(L, *en(g), 1.0, ('merengue', 'betun-rosa', 'menta')[i % 3])
    for s in (-1, 1):
        p = (cx + s * 262, 1118)
        gomita(L, elipse(*p, 40, 32), 'gomita-roja', 4.6, (0, 8, 7, .4))
    return L.encuadra()


def fabrica(px=1024):
    """Fábrica de dulces: tolva, chimeneas de bastón con humo de algodón y banda que saca caramelos."""
    L = Lamina(1360, 1360, px, semilla=158, origen=(-40, -130))

    def humo(x, y, k, mat):
        for i, (dx, dy, r) in enumerate(((0, 0, 40), (34, -58, 54), (92, -120, 70))):
            c = np.array([x + dx * k, y + dy * k])
            r *= k
            n = L.mancha(elipse(c[0] - r * .62, c[1] + r * .18, r * .62, r * .55), elipse(c[0], c[1] - r * .22, r * .80, r * .74), elipse(c[0] + r * .70, c[1] + r * .12, r * .60, r * .55), elipse(c[0], c[1] + r * .34, r * .85, r * .5))
            L.sombra(n, 0, 6, 6, .25)
            L.pinta(n, L.infla(n, 1.1), mat, filo=(6, .16, .14))
            for q in L.orilla(n):
                L.tinta(q, 4.6, '#7a4a86', cerrada=True, vivo=.4)
            u = np.linspace(0, 4.6, 24)
            L.tinta(np.stack([c[0] + r * .5 * (1 - u / 6) * np.cos(u), c[1] + r * .42 * (1 - u / 6) * np.sin(u)], 1), 5, '#ffffff', dentro=n, opaco=.8, vivo=0, punta=(.3, .4))

    # chimeneas, detrás del techo
    for x, alto, k, m in ((820, 130, 1.0, 'algodon-rosa'), (980, 220, .86, 'algodon-azul')):
        humo(x + 6, alto - 28, k, m)
        baston(L, np.array([(x, alto + 20), (x, 400), (x, 620)], float), [84 * k, 90 * k], tinta=6, cada=1.35)
        L.forma(curva([(x - 58 * k, alto - 8), (x + 58 * k, alto - 8), (x + 54 * k, alto + 34), (x - 54 * k, alto + 34)], True, 8, picos=(0, 1, 2, 3)), 'chocolate', tinta=5.5, sombra=(0, 8, 7, .4), filo=(6, .16, .14))
        hilo(L, np.array([(x - 54 * k, alto + 32), (x + 54 * k, alto + 32)]), 22)
    # torre con reloj de paleta
    torre = np.array([(150, 1060), (150, 430), (430, 430), (430, 1060)], float)
    zt = L.forma(torre, 'betun-rosa', tinta=6.5, sombra=(0, 12, 10, .4), filo=(9, .14, .14))
    # nave
    nave = np.array([(400, 1070), (400, 610), (1090, 610), (1090, 1070)], float)
    zn = L.forma(nave, 'betun-rosa', tinta=6.5, sombra=(0, 12, 10, .45), filo=(9, .14, .14))
    for z, x0, x1, y0 in ((zn, 400, 1090, 610), (zt, 150, 430, 430)):                     # ladrillitos de azúcar, salteados
        r = np.random.default_rng(x0)
        for _ in range(26 if x0 == 400 else 15):
            x, y = r.uniform(x0 + 24, x1 - 70), y0 + 60 + 34 * int(r.uniform(0, (1010 - y0) / 34))
            L.tinta(np.array([(x, y), (x + 46, y), (x + 46, y + 22), (x, y + 22)]), 3, '#c8508c', cerrada=True, dentro=z, opaco=.40, vivo=0)
    # techo de dientes de sierra, bañado en chocolate
    for i in range(3):
        x0 = 384 + 240 * i
        q = np.array([(x0, 624), (x0, 470), (x0 + 244, 624)], float)
        L.forma(q, 'chocolate', tinta=6.5, sombra=(0, 10, 8, .4), filo=(8, .16, .14))
        v = np.array([(x0 + 28, 604), (x0 + 28, 524), (x0 + 154, 604)], float)
        zv = L.forma(v, 'gomita-amarilla', tinta=4, sombra=None)
        L.tinta(np.array([(x0 + 44, 594), (x0 + 62, 560)]), 7, '#ffffff', dentro=zv, opaco=.8, vivo=0)
        hilo(L, np.array([(x0 + 2, 466), (x0 + 122, 543), (x0 + 244, 620)], float), 26)
    hilo(L, np.array([(388, 626), (1100, 626)], float), 27)
    # techo de la torre: cupcake
    crema(L, 290, 420, 186, 260, 4, 'merengue', 5.5, punta=False)
    cereza(L, 292, 156, 44, (.7, -1.4), hojita=True)
    hilo(L, np.array([(140, 432), (440, 432)], float), 32)
    paletita(L, 290, 560, 78, 'gomita-azul', tinta=6)                                     # reloj
    for g, l in ((-60, 44), (40, 32)):
        u = np.radians(g)
        L.tinta(np.array([(290, 560), (290 + l * np.cos(u), 560 + l * np.sin(u))]), 9, '#5a2a10', vivo=0, punta=(.02, .1))
    perla(L, 290, 560, 10, 'oro', 3)
    # ventanas encendidas
    for x, y in ((500, 760), (640, 760), (218, 740), (362, 740)):
        q = curva([(x - 42, y + 58), (x - 42, y - 12), (x, y - 62), (x + 42, y - 12), (x + 42, y + 58)], True, 9, picos=(0, 4))
        L.forma(np.array([x, y]) + (q - [x, y]) * 1.22, 'azucar', tinta=4.6, sombra=(0, 7, 6, .4))
        v = L.forma(q, 'gomita-amarilla', tinta=3.8, sombra=None)
        L.pon(L.mancha(q), '#fff8d0', .5)
        L.cinta(np.array([(x, y - 56), (x, y + 56)], float), [9, 9], 'azucar', 2.6, None)
        L.cinta(np.array([(x - 40, y + 2), (x + 40, y + 2)], float), [9, 9], 'azucar', 2.6, None)
        L.tinta(np.array([(x - 28, y + 42), (x - 16, y + 14)]), 6, '#ffffff', dentro=v, opaco=.8, vivo=0)
    # puerta de la torre
    p = curva([(228, 1064), (228, 920), (290, 856), (352, 920), (352, 1064)], True, 10, picos=(0, 4))
    zp = L.forma(p, 'chocolate', tinta=5.5, sombra=(0, 8, 7, .4), filo=(7, .16, .14))
    L.tinta(np.array([(290, 862), (290, 1062)]), 5, '#2a0f06', dentro=zp, vivo=0, punta=None)
    for s in (-1, 1):
        perla(L, 290 + s * 17, 976, 9, 'oro', 3)
    hilo(L, curva([(214, 1058), (214, 914), (290, 838), (366, 914), (366, 1058)], n=10), 21)
    # tolva llena de dulces
    boca = [(782, 700), (1056, 700)]
    r = np.random.default_rng(12)
    for i, (x, y) in enumerate(sorted(((x, 694 - 74 * np.sqrt(max(0, 1 - ((x - 919) / 128)**2)) * r.uniform(.1, 1)) for x in np.linspace(806, 1032, 26)), key=lambda q: q[1])):
        caramelo(L, x, y, r.uniform(20, 28), COLORES[i % 7], None, 3.2)
    tol = L.forma(np.array([boca[0], boca[1], (976, 862), (976, 922), (862, 922), (862, 862)], float), 'gomita-azul', tinta=6, sombra=(0, 12, 10, .45), filo=(8, .16, .16))
    L.tinta(np.array([(812, 722), (876, 842)]), 14, '#ffffff', dentro=tol, opaco=.7, vivo=0, punta=(.2, .3))
    L.cinta(np.array([(770, 702), (1068, 702)], float), [32, 32], 'laton', 5, (0, 7, 6, .4))
    for x in np.linspace(800, 1038, 7):
        perla(L, x, 702, 6, 'oro-claro', 2.2, None)
    L.forma(corazon(919, 790, 30), 'corazon', tinta=4, sombra=(0, 5, 4, .35))
    # salida y banda transportadora
    L.forma(curva([(836, 1010), (836, 936), (866, 914), (972, 914), (1002, 936), (1002, 1010)], True, 9, picos=(0, 5)), 'chocolate', vol=(0, .5, .85), tinta=5, sombra=(0, 6, 5, .35), sube=-.18)
    for x in (560, 760, 960, 1140):                                                       # patas
        L.cinta(np.array([(x, 1060), (x, 1190)], float), [26, 26], 'laton', 4.6, (0, 7, 6, .35))
        L.forma(elipse(x, 1192, 32, 13), 'laton', tinta=4, sombra=(0, 5, 4, .35))
    banda = curva([(478, 1032), (500, 1000), (1180, 1000), (1212, 1032), (1180, 1084), (510, 1084)], True, 12)
    zb = L.forma(banda, 'gomita-azul', tinta=6.5, sombra=(0, 12, 10, .45), filo=(8, .16, .14))
    L.forma(np.array([(506, 1026), (1184, 1026), (1184, 1062), (506, 1062)], float), 'chocolate', tinta=4, sombra=None, sube=-.10, dentro=zb)
    for x in np.linspace(528, 1162, 9):
        L.forma(elipse(x, 1044, 24, 24), 'laton', tinta=4, sombra=(0, 4, 3, .4))
        perla(L, x, 1044, 8, 'oro-claro', 2.6, None)
    for i, x in enumerate((548, 668, 788, 918, 1040, 1156)):                              # lo que sale, ya envuelto
        m = COLORES[(i * 3) % 7]
        for s in (-1, 1):
            L.forma(np.array([(x + s * 26, 972), (x + s * 62, 944), (x + s * 54, 968), (x + s * 66, 980), (x + s * 52, 988), (x + s * 58, 998)], float), m, tinta=3.4, sombra=(0, 4, 3, .3))
        caramelo(L, x, 972, 32, m, None, 4)
        L.tinta(curva([(x - 9, 942), (x + 5, 972), (x - 9, 1002)]), 5, '#ffffff', opaco=.65, vivo=0, punta=(.2, .2))
    return L.encuadra()
