"""Curiosidades para jugar y para viajar: pelota, cuerda de saltar, sonaja, barquito de vela, globos, patineta voladora y caña fina."""
import numpy as np

from adornos import monyo
from flores import florecita
from invierno import une
from lamina import Lamina, Zona, caja, curva, densa, elipse, gira, materia, normales, plano
from naturaleza import Hoja, de_tabla, hoja, pasto
from orfebre import cordon, estrella, perla
from plumas import alita, pluma


class Bola:
    """Esfera o huevo con su eje inclinado: de longitud y latitud al dibujo, y de cada punto del dibujo a su lugar en la bola."""

    def __init__(self, cx, cy, r, alto=None, mira=30, giro=0):
        """`alto` es el medio eje; `mira`, cuánto se asoma el polo de arriba hacia quien mira."""
        self.c, self.r, self.k, self.giro = np.array([cx, cy], float), r, (alto or r) / r, giro
        self.s, self.co = np.sin(np.radians(mira)), np.cos(np.radians(mira))

    def __call__(self, lon, lat, sale=1.0):
        a, b = np.broadcast_arrays(np.radians(np.asarray(lon, float)), np.radians(np.asarray(lat, float)))
        x, y, z = np.cos(b) * np.sin(a), np.sin(b), np.cos(b) * np.cos(a)
        q = np.stack([x, -(y * self.co - z * self.s) * self.k], -1) * self.r * sale
        return gira(q.reshape(-1, 2), self.giro).reshape(q.shape) + self.c

    def frente(self, lon, lat):
        """Mayor que cero si ese lugar se ve."""
        a, b = np.radians(np.asarray(lon, float)), np.radians(np.asarray(lat, float))
        return np.sin(b) * self.s + np.cos(b) * np.cos(a) * self.co

    @property
    def orilla(self):
        return gira(elipse(0, 0, self.r, self.r * self.k), self.giro) + self.c

    def mapa(self, z):
        """Longitud, latitud y normal de cada punto de una zona."""
        X, Y = z.xy
        g = np.radians(-self.giro)
        dx, dy = X - self.c[0], Y - self.c[1]
        x, y = (dx * np.cos(g) - dy * np.sin(g)) / self.r, -(dx * np.sin(g) + dy * np.cos(g)) / (self.r * self.k)
        w = np.sqrt(np.clip(1 - x * x - y * y, 0, 1))
        alto, fondo = y * self.co + w * self.s, -y * self.s + w * self.co
        N = np.dstack([dx / self.r, dy / (self.r * self.k), np.maximum(w, .02)]).astype(np.float32)
        return np.degrees(np.arctan2(x, fondo)), np.degrees(np.arcsin(np.clip(alto, -1, 1))), N / (np.linalg.norm(N, axis=2, keepdims=True) + 1e-6)

    def linea(self, L, lon, lat, grueso, color, dentro, **mas):
        """Línea pegada a la bola: solo se pinta lo que da al frente."""
        lon, lat = np.broadcast_arrays(np.asarray(lon, float), np.asarray(lat, float))
        ve = self.frente(lon, lat) > .02
        q = self(lon, lat)
        cortes = np.flatnonzero(np.diff(ve.astype(int))) + 1
        for tramo, v in zip(np.split(q, cortes), np.split(ve, cortes)):
            if v[0] and len(tramo) > 2:
                L.tinta(tramo, grueso, color, dentro=dentro, vivo=0, **mas)


def huella(x, y, r):
    """Una huella: el cojín y sus cuatro deditos."""
    dedos = [elipse(x + dx * r, y + dy * r, r * .23, r * .30, g) for dx, dy, g in ((-.68, -.08, -24), (-.26, -.60, -8), (.26, -.60, 8), (.68, -.08, 24))]
    return [curva(np.array([(0, -.14), (.46, .20), (.50, .56), (.20, .64), (0, .56), (-.20, .64), (-.50, .56), (-.46, .20)]) * r + [x, y], True, 8), *dedos]


def matitas(L, lugares, semilla=5):
    """Matas de pasto y florecitas al pie: (x, y, tamaño, materia de la flor o None)."""
    for i, (x, y, k, flor) in enumerate(lugares):
        pasto(L, x, y, 74 * k, 6, 40, 13 * k, 'pasto', 3.4, semilla + i)
        if flor:
            florecita(L, x + 22 * k, y - 46 * k, 21 * k, flor, 3.2, i * 25)


def pelota(px=1024):
    """Pelota de gajos de colores, cosida, con una huella en su casquete, sobre el pasto."""
    L = Lamina(1240, 1240, px, semilla=511, origen=(-20, -20))
    B = Bola(600, 620, 470, mira=34, giro=-16)
    mats = ('corazon', 'felpa-blanca', 'sol', 'mar-celeste', 'felpa-blanca', 'trebol', 'tela-morada', 'felpa-blanca')
    claro = curva([(120, 1108), (176, 1072), (330, 1050), (600, 1040), (860, 1050), (1024, 1072), (1084, 1108), (1000, 1146), (800, 1166), (590, 1172), (380, 1164), (196, 1144)], True, 10)
    prado = L.forma(claro, 'loma', vol=(0, -.35, .9), tinta=6.4, sombra=None, filo=(7, .2, .16))
    L.sombra(L.mancha(elipse(616, 1096, 330, 44)), 0, 0, 16, .55, dentro=prado)
    matitas(L, ((262, 1090, 1.25, None), (930, 1088, 1.3, None), (172, 1104, .8, None)))
    z = L.mancha(B.orilla)
    lon, lat, N = B.mapa(z)
    paso_ = 360 / len(mats)
    cual = (np.floor((lon + 200) / paso_) % len(mats)).astype(int)
    for i, m in enumerate(mats):
        g = Zona(L, z.x0, z.y0, (z.m * (cual == i)).astype(np.float32))
        L.pinta(g, N, materia(m).con(agua=.02, brillo=.25), sube=0 if m == 'felpa-blanca' else -.10)
    for i in range(len(mats)):                                                                    # costuras: surco y puntadas
        g = -200 + i * paso_
        u = np.linspace(64, -88, 70)
        B.linea(L, g, u, 7, '#3a2748', z, punta=None)
        for s in (-1, 1):
            for v in np.arange(56, -70, -9.5):
                B.linea(L, g + s * 2.6, np.linspace(v, v - 5, 6), 3.4, '#ffffff' if i % 2 else '#fff4dc', z, opaco=.85, punta=None)
    q = B(np.linspace(0, 360, 90, endpoint=False), 63)                                            # casquete con su huella
    zc = L.forma(q, 'sol', vol=(-.12, -.42, .9), tinta=6.4, sombra=(1, 5, 5, .3), filo=(7, .22, .16), dentro=z)
    L.tinta(B(np.linspace(0, 360, 90, endpoint=False), 67.5), 3.4, '#a8660a', cerrada=True, dentro=zc, opaco=.8, vivo=0)
    c = B(0, 90)
    for p in huella(0, 0, 118):
        L.forma(gira(p * [1, .78], B.giro) + c + [0, 6], 'corazon', tinta=4, sombra=(0, 3, 3, .3), filo=(4, .2, .14), dentro=zc)
    X, Y = z.xy                                                                                   # vuelta de sombra abajo y luz de arriba
    d = np.hypot((X - 470) / 560, (Y - 400) / 560)
    L.pon(Zona(L, z.x0, z.y0, (z.m * np.clip((d - .74) / .62, 0, 1)**1.5).astype(np.float32)), '#4a2a70', .42)
    L.brillo(elipse(238, 392, 44, 92, 28), 16, '#ffffff', .5)
    L.pon(L.mancha(elipse(226, 382, 22, 58, 28)), '#ffffff', .92, z)
    L.pon(L.mancha(elipse(196, 470, 15, 28, 18)), '#ffffff', .85, z)
    L.tinta(elipse(600, 620, 452, 452, de=24, a=88), 9, '#ffe9f4', vivo=0, opaco=.5, punta=(.4, .4), dentro=z)
    L.tinta(B.orilla, 9, '#3a2748', cerrada=True)
    matitas(L, ((360, 1118, 1.2, 'pluma-rosa'), (478, 1134, .85, None), (596, 1140, .7, None), (742, 1134, .9, None), (856, 1116, 1.2, 'gomita-amarilla')), 12)
    for x, y, s in ((1066, 236, 30), (1120, 330, 17), (118, 300, 20)):
        L.destello(x, y, s, '#ffe27a')
    return L.encuadra()


def _mango(L, p, giro, k=1.0, listas=('corazon', 'sol')):
    """Mango torneado de la cuerda; nace en `p`, donde entra el cordel, y crece hacia `giro`."""
    f = lambda q: gira(np.asarray(q, float) * k, giro) + p
    perfil = lambda pts: np.concatenate([np.array(pts, float), np.array(pts, float)[::-1] * [1, -1]])
    L.forma(f(curva(perfil([(0, -26), (24, -40), (60, -34), (120, -46), (230, -50), (300, -40), (344, -52), (384, -44), (400, -18)]), True, 9)), 'madera-clara', tinta=6.4, sombra=(4, 13, 11, .36), filo=(8, .2, .16))
    for i, (a, b, m) in enumerate(((104, 144, listas[0]), (156, 176, listas[1]), (252, 288, listas[0]))):
        w = lambda x: np.interp(x, (100, 230, 300), (44, 51, 41))
        L.forma(f(np.concatenate([curva([(a, -w(a)), (a + 13, 0), (a, w(a))]), curva([(b, w(b)), (b + 13, 0), (b, -w(b))])])), m, tinta=4.6, sombra=None, filo=(5, .2, .16))
    for y, a, b in ((-24, 186, 240), (6, 190, 246), (-8, 40, 92), (12, 310, 372)):
        L.tinta(f(curva([(a, y), ((a + b) / 2, y - 4), (b, y + 1)])), 3, '#8a4e20', vivo=0, opaco=.75, punta=(.2, .4))
    L.tinta(f(curva([(44, -20), (150, -33), (260, -32), (330, -30)])), 8, '#fff6dc', vivo=0, opaco=.75, punta=(.2, .3))
    L.forma(f(elipse(4, 0, 20, 30)), 'laton-vivo', tinta=5, sombra=(1, 5, 4, .3), filo=(5, .2, .16))


def cuerda(px=1024):
    """Cuerda de saltar enrollada, atada con un moño, con sus dos mangos torneados."""
    L = Lamina(1240, 1240, px, semilla=512, origen=(-20, -20))
    cx, cy = 600, 430
    L.sombra(L.mancha(elipse(cx, cy + 366, 380, 60)), 0, 0, 20, .26)
    vueltas = ((26, 414, 268), (0, 392, 246), (-28, 402, 254), (10, 372, 226), (-50, 384, 240))
    for i, (dy, a, b) in enumerate(vueltas):
        q = elipse(cx + (-1)**i * 7, cy + 62 + dy, a, b, (-1)**i * 2.4, n=150)
        cordon(L, q, 47, 'cordel' if i % 2 == 0 else 'algodon-crema', 5, cada=1.15, sombra=(2, 11, 9, .36))
    # los dos cabos salen de atrás del moño y cada uno llega a su mango
    y = cy + 306
    for s, listas in ((-1, ('corazon', 'sol')), (1, ('mar-celeste', 'sol'))):
        cordon(L, curva([(cx + s * 10, y - 6), (cx + s * 86, y + 96), (cx + s * 150, y + 112), (cx + s * 196, y + 70)], n=16), 45, 'cordel', 5, cada=1.15, sombra=(2, 10, 8, .36), cerrado=False)
        _mango(L, np.array([cx + s * 190, y + 74]), 90 - s * 62, .86, listas)
    # listón que abraza las cinco vueltas donde se juntan, con su moño
    L.cinta(curva([(cx - 4, y - 84), (cx + 6, y - 46), (cx + 6, y + 6), (cx - 6, y + 62)], n=14), [84, 100, 104, 92], 'corazon', 6, (3, 11, 10, .36), filo=(8, .2, .16), redondas=False)
    monyo(L, (cx, y - 24), 2.3, 'corazon', 0, 1.15, 5.8)
    for x, y, s in ((112, 180, 24), (1090, 210, 28), (1010, 130, 16), (170, 930, 18)):
        L.destello(x, y, s, '#ffe27a')
    return L.encuadra()


def sonaja(px=1024):
    """Sonaja de guaje labrado, con mango de rama, listones, plumas y semillas que saltan."""
    L = Lamina(1240, 1240, px, semilla=513, origen=(-20, -20))
    giro = 28
    B = Bola(716, 400, 306, 340, 26, giro)
    f = lambda q: gira(np.asarray(q, float), giro) + B.c
    # plumas y listones que cuelgan de la atadura, por detrás del mango
    for x, g, l, m in ((-40, 128, 250, 'pluma-celeste'), (-18, 150, 290, 'pluma-rosa'), (34, 74, 236, 'gomita-verde')):
        pluma(L, *f([(x, 356)])[0], l, 84, g, m, 4.8, comba=.08, barbas=5)
    mango = f(curva([(0, 300), (6, 470), (-8, 640), (2, 800)], n=16))
    L.cinta(mango, [88, 74, 78, 92], 'madera-clara', 6.6, (4, 14, 12, .36), filo=(9, .2, .16))
    n = normales(mango)
    for d, a, b in ((-20, .28, .60), (8, .34, .80), (22, .55, .92), (-10, .66, .95)):
        i, j = int(a * len(mango)), int(b * len(mango))
        L.tinta(mango[i:j] + n[i:j] * d, 3.6, '#8a4e20', vivo=0, opaco=.7, punta=(.3, .4))
    u = f([(2, 806)])[0]
    L.forma(gira(elipse(0, 0, 47, 24), giro) + u, 'madera-cortada', tinta=5.4, sombra=(1, 6, 5, .3))
    L.tinta(gira(elipse(0, 0, 29, 13), giro) + u, 3.2, '#a56d36', cerrada=True, vivo=0)
    L.tinta(gira(elipse(0, 0, 13, 5), giro) + u, 3.2, '#a56d36', cerrada=True, vivo=0)
    # guaje
    z = L.mancha(B.orilla)
    L.sombra(z, 5, 18, 16, .36)
    lon, lat, N = B.mapa(z)
    L.pinta(z, N, materia('terracota').con(brillo=.4), filo=(10, .14, .14))
    franja = lambda a, b, m, t=5: L.pinta(Zona(L, z.x0, z.y0, (z.m * ((lat > a) & (lat < b))).astype(np.float32)), N, m)
    franja(-16, 24, 'papel-crema')
    franja(24, 32, 'mar-verde')
    franja(-24, -16, 'mar-verde')
    vuelta = np.linspace(-110, 110, 90)
    for v in (24, 32, -16, -24):
        B.linea(L, vuelta, v, 4.6, '#48200c', z, punta=None)
    zigzag = np.linspace(-108, 108, 25)                                                          # grecas en la franja clara
    B.linea(L, np.repeat(zigzag, 1), np.where(np.arange(25) % 2, 17.5, -9.5), 11, '#b81e44', z, punta=None)
    for i, g in enumerate(zigzag[1:-1], 1):
        v = -7.5 if i % 2 else 15.5
        if B.frente(g, v) > .12:
            L.pon(L.mancha(gira(elipse(0, 0, 11 * (.4 + .6 * B.frente(g, v)), 11), giro) + B(g, v)), '#2470a8', 1, z)
    for i, g in enumerate(np.arange(-165, 180, 30)):                                             # pétalos labrados arriba y hojas abajo
        for a, b, w, tono in ((38, 79, 10.5, '#fff0cc'), (-31, -64, 9.5, '#ffd98a')):
            t = np.linspace(0, 1, 16)
            ancho = w * 1.18 * np.sin(np.pi * t)**.8 * (1 - .35 * t)  / np.cos(np.radians(a))
            q = np.concatenate([B(g + ancho, a + (b - a) * t), B(g - ancho, a + (b - a) * t)[::-1]])
            if B.frente(g, a) > (-.35 if a > 0 else .12):
                L.pon(L.mancha(q), tono, .95, z)
                L.tinta(q, 4, '#6b2c10', cerrada=True, dentro=z, vivo=0)
                L.tinta(B(g, np.linspace(a, b, 14)[2:-3]), 3.2, '#9c4a1e', dentro=z, vivo=0, punta=(.1, .4))
    X, Y = z.xy                                                                                   # la vuelta de sombra manda sobre lo pintado
    d = np.hypot((X - 640) / 380, (Y - 270) / 380)
    L.pon(Zona(L, z.x0, z.y0, (z.m * np.clip((d - .70) / .70, 0, 1)**1.4).astype(np.float32)), '#54180e', .46)
    L.brillo(elipse(610, 212, 66, 32, -34), 14, '#ffffff', .6)
    L.pon(L.mancha(elipse(590, 200, 38, 16, -34)), '#ffffff', .85, z)
    L.tinta(B.orilla, 7.6, '#48200c', cerrada=True)
    rabo = f(curva([(-26, -302), (-16, -352), (-34, -392), (-6, -408), (18, -388), (15, -350), (27, -302), (0, -288)], True, 8))
    L.forma(rabo, 'cuero', tinta=5.4, sombra=(1, 6, 5, .3))
    # atadura de cordel y listones
    for i, y in enumerate((318, 346, 374)):
        cordon(L, f(curva([(-54, y - 8), (0, y + 12), (54, y - 8)], n=14)), 30, 'cordel', 4.2, cada=1.1, sombra=(1, 7, 6, .34), cerrado=False)
    for pts, m in (([(20, 368), (96, 440), (84, 540), (142, 620), (128, 700)], 'corazon'), ([(-10, 372), (54, 470), (30, 566), (70, 668)], 'sol')):
        L.cinta(f(curva(pts, n=16)), [26, 38, 38, 36, 30], m, 4.8, (2, 8, 7, .32), filo=(5, .2, .16), redondas=False)
    for (x, y), m in (((30, 392), 'mar-celeste'), ((-22, 396), 'corazon'), ((4, 404), 'sol')):
        perla(L, *f([(x, y)])[0], 21, m, 4.2)
    # semillas que suenan y arcos de sonido
    for i, (x, y, g) in enumerate(((184, 300, 20), (120, 420, -30), (262, 196, 50), (250, 430, 75), (170, 560, 10))):
        L.forma(gira(curva([(-26, 0), (-6, -15), (24, 0), (-6, 15)], True, 8, picos=(2,)), g) + [x, y], ('cuero', 'cereza', 'sol')[i % 3], tinta=4.4, sombra=(1, 5, 4, .28), filo=(4, .2, .16))
    for r in (430, 484):
        L.tinta(elipse(*B.c, r, r, de=-46, a=-8), 11, '#ffb03a', vivo=0, opaco=.85, punta=(.4, .4))
    return L.encuadra()


def _olas(L, y, ancho, cx, alto, mat, tinta=5.6, crestas=5, fase=0.0, fondo=190):
    """Lomo de agua con crestas picudas, para lo que flota."""
    x = np.linspace(cx - ancho, cx + ancho, crestas * 2 + 1)
    arriba = [(q, y - (alto if (i + int(fase)) % 2 else 0) - 14 * np.sin(np.pi * i / (crestas * 2))) for i, q in enumerate(x)]
    q = np.concatenate([curva(arriba, n=16), curva([(cx + ancho, y), (cx + ancho * 1.02, y + fondo * .34), (cx + ancho * .84, y + fondo * .70), (cx + ancho * .4, y + fondo * .96), (cx, y + fondo), (cx - ancho * .4, y + fondo * .96), (cx - ancho * .84, y + fondo * .70), (cx - ancho * 1.02, y + fondo * .34), (cx - ancho, y)], n=16)[1:-1]])
    return L.forma(q, mat, tinta=tinta, sombra=(1, 8, 7, .26), filo=(8, .2, .14))


def barquito(px=1024):
    """Barquito de madera con velas de rayas, banderín, huellas y un pedacito de mar."""
    L = Lamina(1240, 1300, px, semilla=514, origen=(-20, -20))
    cx = 610
    _olas(L, 1010, 520, cx, 34, 'mar-azul', crestas=6)
    # palo y botavara
    L.cinta(np.array([(cx + 6, 60), (cx, 900)], float), [24, 36], 'madera-clara', 5.8, (3, 11, 10, .34), filo=(6, .2, .16))
    L.cinta(np.array([(cx - 2, 764), (cx - 410, 724)], float), [28, 20], 'madera-clara', 5.4, (2, 9, 8, .32), filo=(5, .2, .16))
    L.cinta(curva([(cx + 250, 868), (cx + 390, 806), (cx + 478, 764)]), [36, 28, 18], 'madera-clara', 5.4, (2, 9, 8, .32), filo=(5, .2, .16))
    # vela mayor, de rayas que siguen su panza
    lado = lambda pts, n=30: curva(pts, n=n)
    mayor = np.concatenate([lado([(cx - 16, 128), (cx - 20, 440), (cx - 18, 742)]), lado([(cx - 18, 742), (cx - 210, 756), (cx - 404, 704)]), lado([(cx - 404, 704), (cx - 316, 500), (cx - 172, 300), (cx - 16, 128)])[:-1]])
    z = L.forma(mayor, 'felpa-blanca', vol='placa', bisel=40, redondo=.8, tinta=6.4, sombra=(5, 18, 15, .34), filo=(9, .18, .14))
    for i, m in enumerate(('corazon',) * 3):
        y0, y1 = 268 + i * 158, 346 + i * 158
        raya = np.concatenate([curva([(cx, y0), (cx - 210, y0 + 34), (cx - 430, y0 - 8)]), curva([(cx - 430, y1 - 8), (cx - 210, y1 + 36), (cx, y1)])])
        zr = L.mancha(raya)
        L.pinta(zr, L.placa(zr, 40, .3), m, -.14, dentro=z)
    for x in (-120, -236):                                                                       # costuras y dobleces de la tela
        L.tinta(curva([(cx + x * .45, 300), (cx + x * .9, 520), (cx + x, 740)]), 3, '#7a5a70', dentro=z, vivo=0, opaco=.45)
    L.brillo(elipse(cx - 120, 470, 46, 190, 24), 26, '#ffffff', .5)
    L.tinta(mayor, 6.4, '#4a3050', cerrada=True, vivo=.45)
    # foque, con su estrella
    foque = np.concatenate([lado([(cx + 30, 176), (cx + 250, 470), (cx + 446, 770)]), lado([(cx + 446, 770), (cx + 270, 800), (cx + 44, 746)]), lado([(cx + 44, 746), (cx + 78, 460), (cx + 30, 176)])[:-1]])
    zf = L.forma(foque, 'tela-celeste', vol='placa', bisel=40, redondo=.8, tinta=6.4, sombra=(4, 16, 14, .32), filo=(9, .2, .14))
    L.tinta(curva([(cx + 66, 300), (cx + 250, 560), (cx + 390, 752)]), 3, '#1f4f78', dentro=zf, vivo=0, opaco=.45)
    _huellita(L, cx + 186, 640, 74, 'felpa-blanca', zf)
    for q in (np.array([(cx + 12, 110), (cx + 474, 768)], float), np.array([(cx - 2, 108), (cx - 408, 716)], float)):
        L.tinta(q, 4.6, '#6a4424', vivo=0, punta=None)
    for y in (180, 330, 480, 630, 728):                                                          # aros que amarran la vela al palo
        L.cinta(curva([(cx - 26, y - 6), (cx + 4, y + 8), (cx + 26, y - 6)]), [10, 11, 10], 'cordel', 3.2, (1, 4, 3, .28), filo=None)
    L.forma(elipse(cx + 6, 58, 21, 21), 'laton-vivo', tinta=5, sombra=(1, 5, 4, .3))
    L.forma(curva([(cx + 20, 72), (cx + 90, 58), (cx + 150, 86), (cx + 214, 68), (cx + 178, 104), (cx + 210, 146), (cx + 140, 142), (cx + 84, 118), (cx + 18, 136)], True, 9, picos=(4, 5, 6)), 'sol', tinta=5.4, sombra=(2, 8, 7, .3), filo=(6, .2, .16))
    # casco de tablas
    borda = curva([(cx - 420, 834), (cx - 210, 892), (cx + 20, 904), (cx + 240, 880), (cx + 450, 806)], n=22)
    quilla = curva([(cx + 450, 806), (cx + 392, 960), (cx + 268, 1060), (cx, 1090), (cx - 230, 1066), (cx - 372, 976), (cx - 420, 834)], n=22)
    casco = np.concatenate([borda, quilla[1:-1]])
    fondo = curva([(cx - 420, 834), (cx - 200, 806), (cx + 60, 800), (cx + 280, 792), (cx + 450, 806)], n=22)
    L.forma(np.concatenate([borda, fondo[::-1][1:-1]]), 'madera-oscura', tinta=6, sombra=None, sube=-.10)
    z = L.forma(casco, 'madera-clara', tinta=7.2, sombra=(4, 16, 14, .36), filo=(11, .2, .16))
    for i, u in enumerate((.26, .50, .74)):
        q = curva([(cx - 420 + 40 * u, 834 + 150 * u), (cx - 210, 892 + 176 * u), (cx + 20, 904 + 184 * u), (cx + 240, 880 + 182 * u), (cx + 450 - 50 * u, 806 + 170 * u)], n=18)
        L.tinta(q, 4.4, '#5c2e10', dentro=z, vivo=0, punta=None)
        L.tinta(q + [0, 5], 3.2, '#fde6bc', dentro=z, vivo=0, punta=None, opaco=.6)
        for t in ((.2, .62), (.42, .86), (.3, .72))[i]:
            p, r = q[int(t * len(q))], q[int(t * len(q))] + [4, 42]
            L.tinta(np.array([p, r]), 3.6, '#5c2e10', dentro=z, vivo=0, punta=None)
            for d in (-15, 19):
                L.pon(L.mancha(elipse(p[0] + d, p[1] + 21, 4.4, 4.4)), '#4a2410', 1, z)
    faja = np.concatenate([borda + [0, 2], (borda + [0, 50])[::-1]])
    L.forma(faja, 'mar-verde', tinta=5, sombra=(0, 5, 4, .28), filo=(6, .2, .16), dentro=z)
    L.cinta(borda, [26] * 5, 'madera-clara', 5.4, (1, 7, 6, .32), filo=(6, .22, .16))
    for x, y in ((-196, 958), (-30, 974), (136, 962)):                                           # portillas de latón
        L.forma(elipse(cx + x, y, 38, 38), 'laton-vivo', tinta=5, sombra=(1, 6, 5, .34), filo=(5, .22, .16))
        L.forma(elipse(cx + x, y, 24, 24), 'mar-celeste', tinta=4, sombra=None, filo=(4, -.2, -.1))
        L.pon(L.mancha(elipse(cx + x - 8, y - 9, 8, 5, -30)), '#ffffff', .95)
    _huellita(L, cx + 330, 900, 50, 'sol')
    # el agua le cubre la quilla
    q = _olas(L, 1064, 548, cx, 40, 'mar-celeste', 6.2, 7, 1, 178)
    for x, y, w in ((-330, 1122, 90), (-90, 1158, 130), (190, 1130, 110), (330, 1164, 60), (-210, 1192, 60)):
        L.tinta(curva([(cx + x - w, y), (cx + x - w * .3, y - 12), (cx + x + w * .3, y + 6), (cx + x + w, y - 4)]), 8, '#ffffff', dentro=q, vivo=0, opaco=.8, punta=(.4, .4))
    for x, y, r in ((-470, 1022, 26), (-512, 974, 15), (478, 1012, 24), (526, 966, 14), (430, 962, 12)):
        L.forma(elipse(cx + x, y, r, r), 'mar-celeste', tinta=4.6, sombra=None, filo=(4, .2, .14))
        L.pon(L.mancha(elipse(cx + x - r * .3, y - r * .34, r * .3, r * .2, -30)), '#ffffff', .95)
    return L.encuadra()


def _huellita(L, x, y, r, mat, dentro=None, tinta=3.8):
    for p in huella(x, y, r):
        L.forma(p, mat, tinta=tinta, sombra=(0, 3, 3, .28), filo=(3, .2, .14), dentro=dentro)


def globos(px=1024):
    """Racimo de globos de colores que carga un asiento de mimbre con cojín, listo para volar."""
    L = Lamina(1240, 1540, px, semilla=515, origen=(-20, -20))
    cx, aro = 600, np.array([600.0, 960.0])
    lista = ((-330, 470, 142, 'mar-verde', -18), (330, 474, 142, 'pluma-rosa', 18), (-196, 262, 150, 'sol', -9), (208, 258, 150, 'mar-celeste', 9), (0, 164, 152, 'tela-morada', 0), (-150, 560, 150, 'corazon', -7), (156, 566, 150, 'gomita-verde', 8), (2, 410, 172, 'gomita-naranja', 0))
    for x, y, r, _, g in lista:                                                                  # primero los hilos, que se juntan en el aro
        nudo = gira(np.array([[0, r * 1.36]]), g)[0] + [cx + x, y]
        L.tinta(curva([nudo, (nudo + aro) / 2 + [(nudo[0] - cx) * .06, 26], aro], n=18), 4.4, '#7a5a86', vivo=0, punta=None)
    for x, y, r, m, g in lista:
        f = lambda q: gira(np.asarray(q, float) * r, g) + [cx + x, y]
        L.forma(f([(-.05, 1.16), (.05, 1.16), (.15, 1.36), (.04, 1.32), (-.06, 1.37), (-.15, 1.33)]), m, tinta=4.4, sombra=None, sube=-.12)
        q = f(curva([(0, -1.08), (.70, -.80), (.98, -.10), (.66, .72), (.12, 1.15), (-.12, 1.15), (-.66, .72), (-.98, -.10), (-.70, -.80)], True, 12))
        z = L.forma(q, materia(m).con(agua=.01), tinta=6.6, sombra=(4, 16, 15, .30), filo=(10, .14, .16))
        L.brillo(f(elipse(-.40, -.44, .22, .34, 28)), r * .10, '#ffffff', .55)
        L.pon(L.mancha(f(elipse(-.44, -.52, .13, .23, 30))), '#ffffff', .92, z)
        L.pon(L.mancha(f(elipse(-.64, -.10, .05, .09, 12))), '#ffffff', .85, z)
        L.tinta(f(curva([(.80, -.10), (.68, .44), (.34, .84)])), 7, '#fff4e0', dentro=z, vivo=0, opaco=.55, punta=(.4, .4))
    # aro donde se juntan los hilos y las cuatro cuerdas del asiento
    esquinas = np.array([(-196, 1200), (196, 1200), (-150, 1156), (150, 1156)], float) + [cx, 0]
    for p in esquinas[2:]:
        cordon(L, curva([aro + [0, 26], (aro + p) / 2 + [(p[0] - cx) * .05, 6], p], n=12), 15, 'cordel', 3.2, sombra=(1, 5, 4, .28), cerrado=False)
    # respaldo y asiento de mimbre
    esp = curva([(cx - 178, 1190), (cx - 196, 1090), (cx - 110, 1040), (cx, 1026), (cx + 110, 1040), (cx + 196, 1090), (cx + 178, 1190)], n=14)
    zr = L.forma(np.concatenate([esp, [(cx, 1220)]]), 'madera-clara', tinta=6, sombra=(2, 10, 9, .3), sube=-.12)
    _mimbre(L, zr, cx - 210, cx + 210, 1030, 1220, 30, 24)
    cordon(L, esp, 30, 'cordel', 4.4, cada=1.2, sombra=(1, 6, 5, .3), cerrado=False)
    L.forma(elipse(cx, 1190, 212, 62), 'raiz', tinta=6, sombra=None, sube=-.1)
    L.forma(curva([(cx - 184, 1184), (cx - 150, 1136), (cx, 1120), (cx + 150, 1136), (cx + 184, 1184), (cx + 120, 1226), (cx, 1236), (cx - 120, 1226)], True, 12), 'pluma-rosa', tinta=6, sombra=(1, 8, 7, .3), filo=(8, .2, .14))
    L.tinta(curva([(cx - 150, 1172), (cx, 1156), (cx + 150, 1172)]), 3.6, '#b03c78', vivo=0, opaco=.7)
    perla(L, cx, 1172, 14, 'sol', 3.8)
    frente = np.concatenate([elipse(cx, 1194, 212, 58, de=0, a=180, n=50), curva([(cx - 212, 1194), (cx - 190, 1300), (cx - 150, 1392)], n=10)[1:], elipse(cx, 1392, 150, 40, de=180, a=0, n=40)[1:-1], curva([(cx + 150, 1392), (cx + 190, 1300), (cx + 212, 1194)], n=10)])
    z = L.forma(frente, 'madera-clara', tinta=7, sombra=(4, 18, 15, .36), filo=(12, .16, .18))
    _mimbre(L, z, cx - 220, cx + 220, 1190, 1450, 36, 30, 58)
    cordon(L, elipse(cx, 1196, 212, 58, de=-4, a=184, n=80), 36, 'cordel', 4.8, cada=1.2, sombra=(1, 8, 7, .34), cerrado=False)
    cordon(L, elipse(cx, 1396, 150, 40, de=2, a=178, n=60), 28, 'cordel', 4.4, cada=1.2, sombra=(1, 6, 5, .3), cerrado=False)
    for p in esquinas[:2]:
        cordon(L, curva([aro + [0, 26], (aro + p) / 2 + [(p[0] - cx) * .08, 10], p + [0, 12]], n=12), 18, 'cordel', 3.6, sombra=(2, 7, 6, .32), cerrado=False)
        L.forma(elipse(*(p + [0, 16]), 21, 21), 'laton-vivo', tinta=4.6, sombra=(1, 5, 4, .3), menos=[elipse(*(p + [0, 16]), 9, 9)])
    L.forma(elipse(*aro, 34, 34), 'laton-vivo', tinta=5.4, sombra=(2, 7, 6, .34), filo=(5, .22, .16), menos=[elipse(*aro, 17, 17)])
    monyo(L, aro + [0, 34], 1.05, 'corazon', 0, 1.0, 4.2)
    _huellita(L, cx, 1312, 48, 'felpa-blanca')
    return L.encuadra(crece=(.8, 1.18))


def _mimbre(L, z, x0, x1, y0, y1, ancho, alto, cae=0):
    """Tejido de canasta: varas que pasan por encima y por debajo, dentro de una zona. `cae` es la panza de cada hilera."""
    medio = (x0 + x1) / 2
    for j in range(int((y1 - y0) / alto) + 2):
        for i in range(int((x1 - x0) / ancho) + 2):
            x = x0 + (i + (j % 2) * .5 - .5) * ancho
            y = y0 + j * alto + cae * (1 - ((x + ancho / 2 - medio) / ((x1 - x0) / 2))**2)
            q = curva([(x, y + alto * .5), (x + ancho * .5, y + 2), (x + ancho, y + alto * .5), (x + ancho * .5, y + alto - 2)], True, 5)
            m = L.mancha(q)
            if L.cruce(m, z).max() < .1:
                continue
            L.pinta(m, L.infla(m), 'palma' if (i + j) % 3 else 'madera-clara', dentro=z)
            L.tinta(q, 2.8, '#6a3c14', cerrada=True, dentro=z, vivo=0)


def patineta(px=1024):
    """Patineta de madera con alas de plumas donde irían las ruedas, y nubecitas que deja al volar."""
    L = Lamina(1400, 1100, px, semilla=516, origen=(-20, -20))
    c, g = np.array([700.0, 470.0]), -17
    f = lambda q: gira(np.asarray(q, float), g) + c
    # alas del otro lado, que asoman por encima de la tabla
    for x in (330, -270):
        alita(L, *f([(x, -60)])[0], .96, ('pluma-blanca', 'pluma-celeste', 'pluma-blanca'), desde=-12, hasta=46, espejo=-1, tinta=5, hombro=False)
    # canto de la tabla y tabla de encima, con las puntas alzadas
    orilla = curva([(-560, -86), (-470, -118), (-300, -92), (0, -78), (300, -92), (470, -118), (560, -86), (586, -30), (540, 22), (440, 34), (300, 74), (0, 90), (-300, 74), (-440, 34), (-540, 22), (-586, -30)], True, 12)
    L.forma(f(orilla + [0, 34]), 'madera-clara', tinta=7, sombra=(6, 26, 22, .30), filo=(10, .16, .16))
    for d, col in ((12, '#e83a5c'), (22, '#2f9ad0')):                                               # hojas de madera de color en el canto
        q = f(orilla + [0, d])
        L.tinta(q, 5, col, cerrada=True, vivo=0)
    z = L.forma(f(orilla), 'cinta-lila', vol=(-.1, -.5, .86), tinta=6.6, sombra=None, filo=(10, .2, .14), sube=-.16)
    # dibujo de la tabla: rayo de sol, franja de viento y huella
    for i, (m, a, b) in enumerate((('sol', -.62, -.22), ('felpa-blanca', -.16, .02), ('corazon', .08, .46))):
        q = np.concatenate([curva([(-620, 40 + a * 150), (-220, -40 + a * 150), (200, 60 + a * 110), (620, -40 + a * 150)], n=16), curva([(620, -40 + b * 150), (200, 60 + b * 110), (-220, -40 + b * 150), (-620, 40 + b * 150)], n=16)])
        q = f(q)
        zq = L.mancha(q)
        L.pinta(zq, plano(zq, (-.1, -.4, .9)), m, -.14, dentro=z)
        L.tinta(q, 3.4, '#382068', cerrada=True, dentro=z, vivo=0, opaco=.7)
    for x, y in ((-396, -52), (-330, -46), (-396, -6), (-330, 0), (396, -52), (330, -46), (396, -6), (330, 0)):   # tornillos
        L.forma(gira(elipse(0, 0, 13, 9), g) + f([(x, y)])[0], 'laton-vivo', tinta=3.6, sombra=(0, 2, 2, .3))
    for p in huella(0, 0, 96):
        L.forma(f(p * [1.15, .62] + [0, -2]), 'felpa-blanca', tinta=5, sombra=(1, 5, 4, .3), filo=(5, .2, .14))
    L.tinta(f(curva([(-540, -56), (-460, -96), (-300, -72), (0, -60), (240, -68)])), 9, '#ffffff', vivo=0, opaco=.75, punta=(.3, .4), dentro=z)
    # alas de este lado: nacen de su herraje y barren hacia atrás, como si ya fuera volando
    for x in (-276, 324):
        p = f([(x, 116)])[0]
        alita(L, p[0] + 16, p[1] + 26, 1.36, ('pluma-blanca', 'pluma-celeste', 'pluma-rosa'), desde=12, hasta=92, espejo=-1, tinta=5.4, hombro=False)
        L.forma(gira(curva([(-70, -44), (70, -44), (64, -6), (34, 26), (30, 62), (-24, 60), (-40, 24), (-64, -8)], True, 7, picos=(0, 1)), g) + p + [6, 6], 'laton-vivo', tinta=5.4, sombra=(2, 8, 7, .34), filo=(6, .22, .16))
        estrella(L, p[0] + 6, p[1] + 14, 27, 'corazon', 4, giro=g, sombra=None)
    # estela de nubes y rayas de viento
    for x, y, k in ((130, 880, 1.0), (300, 950, .72), (56, 740, .56)):
        q = une(*[elipse(x + dx * k, y + dy * k, r * k, r * k) for dx, dy, r in ((-74, 14, 44), (-20, -16, 62), (48, -4, 50), (92, 20, 34), (0, 24, 50))])
        L.forma(q, 'nieve-blanda', tinta=5, sombra=(1, 8, 8, .22), filo=(6, .18, .12))
    for a, b in (((60, 600), (210, 566)), ((30, 660), (150, 634))):
        L.tinta(curva([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 8), b]), 10, '#8fc8f4', vivo=0, opaco=.9, punta=(.5, .2))
    for x, y, s in ((1240, 640, 30), (1170, 740, 18), (300, 210, 24), (420, 150, 15)):
        L.destello(x, y, s, '#ffe27a')
    return L.encuadra(crece=(.8, 1.18))


def cana(px=1024):
    """Caña fina de bambú con carrete dorado, guías, corcho y una mosca de plumas en la punta del hilo."""
    L = Lamina(1240, 1240, px, semilla=517, origen=(-20, -20))
    eje = densa(curva([(150, 1110), (420, 770), (700, 440), (900, 236), (1010, 150), (1090, 120)], n=30), cada=2)
    n = normales(eje)
    m = len(eje)
    en = lambda u: eje[int(np.clip(u, 0, 1) * (m - 1))]
    lado = lambda u: n[int(np.clip(u, 0, 1) * (m - 1))] * (1 if n[int(np.clip(u, 0, 1) * (m - 1))][1] > 0 else -1)
    # el hilo: sale del carrete, pasa por cada guía y cae de la punta
    guias = (.46, .60, .73, .85, .94)
    paso_ = [en(u) + lado(u) * d for u, d in zip(guias, (50, 42, 34, 26, 20))]
    carrete = en(.27) + lado(.27) * 118
    pts = [carrete + [18, -64], *paso_, en(1) + [4, 10]]
    for a, b in zip(pts[:-1], pts[1:]):
        L.tinta(curva([a, (a + b) / 2 + [3, 9], b]), 3.6, '#5a7aa8', vivo=0, punta=None)
    caida = curva([en(1) + [4, 10], (1120, 330), (1040, 560), (1072, 720), (1010, 830)], n=20)
    L.tinta(caida, 3.8, '#5a7aa8', vivo=0, punta=None)
    # vara de bambú por canutos
    ancho = np.interp(np.linspace(0, 1, m), (0, .3, 1), (44, 38, 13))
    L.cinta(eje[int(.24 * m):], ancho[int(.24 * m):][::20], 'tela-verde', 0, (5, 16, 13, .32), filo=None)
    nudos = (.24, .37, .50, .62, .73, .83, .92, 1.0)
    for a, b in zip(nudos[:-1], nudos[1:]):
        i, j = int(a * (m - 1)), int(b * (m - 1))
        t = np.linspace(0, 1, 9)
        w = np.interp(a + (b - a) * t, (0, .3, 1), (44, 38, 13)) * (1 + .16 * np.abs(2 * t - 1)**4)
        L.cinta(eje[i:j + 1], w, 'gomita-verde', 5.4, None, filo=(5, .2, .16), redondas=False)
        L.tinta(eje[i + 8:j - 8] - n[i + 8:j - 8] * np.sign(n[i][1]) * w.mean() * .2, w.mean() * .16, '#f8ffe8', vivo=0, opaco=.8, punta=(.2, .3))
    for u in nudos[1:-1]:
        p, d, w = en(u), lado(u), np.interp(u, (0, .3, 1), (44, 38, 13)) * .66
        L.cinta(np.array([p - d * w, p + d * w]), [9, 9], 'sol', 3.6, (1, 4, 3, .28), filo=None)
    for u, (d, k) in zip(guias, ((50, 1), (42, .9), (34, .8), (26, .7), (20, .6))):                # guías: hilo de seda, patita y anillo
        p, l = en(u), lado(u)
        v = np.array([l[1], -l[0]])
        w = np.interp(u, (0, .3, 1), (44, 38, 13))
        for s in (-1, 1):
            L.tinta(np.array([p + v * s * 24 * k + l * w * .4, p + l * (d - 4)]), 6.4 * k, '#8a5a10', vivo=0, punta=None)
        L.cinta(np.array([p - v * 30 * k, p + v * 30 * k]), [w * 1.16, w * 1.1], 'corazon', 3.8, (1, 5, 4, .3), filo=(4, .2, .16), redondas=False)
        L.forma(elipse(*(p + l * d), 16 * k, 16 * k), 'laton-vivo', tinta=3.6, sombra=(1, 4, 3, .3), filo=None, menos=[elipse(*(p + l * d), 8 * k, 8 * k)])
    # mango de corcho con sus anillos y tapa dorada
    i = int(.25 * m)
    L.cinta(eje[:i], [56, 66, 60, 68, 62, 58], 'corcho', 6.6, (5, 17, 14, .36), filo=(8, .18, .16))
    for u in np.linspace(.03, .23, 7):
        p, d = en(u), lado(u)
        v = np.array([d[1], -d[0]])
        L.tinta(curva([p - d * 30, p + v * 9, p + d * 30]), 3.6, '#7a4a22', vivo=0, opaco=.8, punta=(.1, .1))
    for u, w, l in ((.005, 66, 34), (.255, 60, 30)):
        j = int(u * m)
        L.cinta(eje[max(j - l // 4, 0):j + l // 2 + 4], [w, w * .96], 'laton-vivo', 5.4, (2, 8, 7, .34), filo=(6, .22, .16))
    L.forma(gira(elipse(0, 0, 20, 33), np.degrees(np.arctan2(*(eje[0] - eje[8])[::-1]))) + eje[0], 'laton-vivo', tinta=5.4, sombra=None, filo=(5, .22, .16))
    # carrete: pie que lo sujeta al mango, plato calado, bobina y manivela
    p = en(.27)
    L.cinta(np.array([p + lado(.27) * 14, carrete]), [44, 34], 'laton-vivo', 5.4, (2, 9, 8, .34), filo=(5, .22, .16))
    L.forma(elipse(*(carrete + [15, 10]), 104, 104), 'bronce', tinta=6, sombra=(5, 18, 15, .36), filo=(8, .2, .16))
    z = L.forma(elipse(*carrete, 104, 104), 'laton-vivo', tinta=6.4, sombra=None, filo=(10, .22, .16))
    L.tinta(elipse(*carrete, 86, 86), 4.4, '#8a5a10', cerrada=True, vivo=0, opaco=.8)
    for a in range(0, 360, 60):
        q = carrete + 56 * np.array([np.cos(np.radians(a + 12)), np.sin(np.radians(a + 12))])
        zh = L.forma(elipse(*q, 20, 20), 'tela-celeste', tinta=4.4, sombra=None, filo=(4, -.25, -.1), dentro=z)
        for k in (-9, 0, 9):                                                                   # por los huecos se ve el hilo enrollado
            L.tinta(np.array([q + [-22, k + 4], q + [22, k - 4]]), 2.6, '#2470a8', dentro=zh, vivo=0, punta=None)
    L.tinta(elipse(*carrete, 95, 95, de=188, a=262), 8, '#fffbe6', vivo=0, opaco=.9, punta=(.3, .3))
    brazo = carrete + np.array([82, 66])
    L.cinta(np.array([carrete, brazo]), [30, 24], 'bronce', 5, (2, 8, 7, .34), filo=(5, .22, .16))
    L.forma(elipse(*carrete, 24, 24), 'corazon', tinta=5, sombra=(1, 5, 4, .34), filo=(5, .2, .16))
    L.forma(gira(caja(-20, -16, 82, 40, 18), 38) + brazo, 'madera-clara', tinta=5.4, sombra=(2, 9, 8, .34), filo=(5, .2, .16))
    # corcho y mosca
    q = caida[int(.66 * len(caida))]
    fl = lambda t: gira(np.asarray(t, float), 10) + q
    L.cinta(fl([(0, -82), (0, 74)]), [9, 9], 'madera-clara', 3.6, None, filo=None)
    zq = L.forma(fl(curva([(0, -58), (38, -30), (44, 6), (24, 44), (0, 56), (-24, 44), (-44, 6), (-38, -30)], True, 10)), 'felpa-blanca', tinta=5.6, sombra=(3, 11, 10, .34), filo=(7, .18, .14))
    tapa = L.mancha(fl(np.concatenate([curva([(-46, -2), (0, 14), (46, -2)]), [(60, -80), (-60, -80)]])))
    X, Y = tapa.xy
    N = np.dstack([(X - q[0]) / 48, (Y - q[1]) / 62, np.full(X.shape, .55)]).astype(np.float32)
    L.pinta(tapa, N / np.linalg.norm(N, axis=2, keepdims=True), 'corazon', dentro=zq)
    L.tinta(fl(curva([(-44, -2), (0, 14), (44, -2)])), 4.4, '#5a0820', dentro=zq, vivo=0, punta=None)
    L.pon(L.mancha(fl(elipse(-17, -26, 8, 14, 20))), '#ffffff', .92, zq)
    p = caida[-1]
    L.tinta(curva([p + [0, -8], p + [4, 60], p + [-8, 104], p + [-52, 116], p + [-78, 78], p + [-66, 60]], n=12), 8.4, '#5e5a7a', vivo=0, punta=(0, .25))
    L.tinta(p + np.array([(-78, 78), (-58, 88)], float), 6, '#5e5a7a', vivo=0, punta=(0, .4))
    for g, l, mt in ((132, 106, 'pluma-celeste'), (104, 118, 'corazon'), (76, 108, 'sol'), (48, 88, 'pluma-celeste')):
        pluma(L, p[0], p[1] + 8, l, 34, g, mt, 3.8, comba=.06, barbas=3)
    L.forma(elipse(p[0], p[1] + 4, 19, 23), 'laton-vivo', tinta=4.4, sombra=(1, 5, 4, .34), filo=(4, .22, .16))
    for x, y, s in ((880, 900, 22), (1120, 960, 26), (610, 220, 24), (520, 300, 14)):
        L.destello(x, y, s, '#ffe27a')
    return L.encuadra()
