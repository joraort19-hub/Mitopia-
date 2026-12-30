"""Tesoros del Centro, Ciudad de los Héroes y Castillo de Draco: la Llave de la Casita, la Medalla de Cualquiera y la Escama de Brasita."""
import numpy as np

from adornos import monyo
from lamina import MATERIAS, Lamina, Materia, TAU, caja, curva, densa, elipse, gira, hexa, normales, ruido
from naturaleza import Hoja, hoja
from orfebre import estrella, filigrana, perla, voluta
import vidrio  # noqa: F401 (registra el cobre y el latón)

MATERIAS.update({
    'laton-viejo': Materia(['#5e3410', '#8f5a1c', '#c08a2e', '#e3b64e', '#f8dd8a', '#fff7d2'], metal=.35, brillo=.5, fino=24, rebote='#ffc98a', tinta='#4a2a0c', escalones=.35, agua=.03),
    'liston-verde': Materia(['#14502e', '#247a42', '#3f9f58', '#68c47a', '#a8e6a8', '#ecffe2'], brillo=.3, fino=20, tinta='#0f3a24', escalones=.35, agua=.02),
    'carton': Materia(['#7a5228', '#a5753e', '#c99a5b', '#e2bb82', '#f3d9ab', '#fff0d2'], tinta='#4f3216', escalones=.3, agua=.06),
    'agujeta': Materia(['#7c1420', '#ad2430', '#d93f3f', '#f0685c', '#ffa08c', '#ffe0d2'], brillo=.12, fino=14, tinta='#560e1a', escalones=.35, agua=.02),
    'escama': Materia(['#5a0f20', '#8e1a2a', '#c4312f', '#e85a3a', '#ff935a', '#ffe0a8'], brillo=.7, fino=30, rebote='#ff9a4a', fuerza_rebote=.5, tinta='#3f0a18', escalones=.3, agua=.02),
    'pañuelo': Materia(['#1f2f6e', '#33499a', '#4a67bd', '#6c8ad8', '#9db4ee', '#dbe5ff'], tinta='#1e2c64', escalones=.4, agua=.05),
})
LUZ_DE_CASA = ('#fff8d2', '#ffd36a', '#f39a2e')


def _ventana_encendida(L, f, x, y, r):
    """Ventanita redonda con luz adentro, su marco y su cruceta. `f` lleva del objeto parado al dibujo."""
    L.brillo(f(elipse(x, y, r * 1.5)), 22, LUZ_DE_CASA[1], .55)
    L.forma(f(elipse(x, y, r * 1.28)), 'laton-viejo', vol='placa', bisel=6, tinta=3.6, sombra=(2, 4, 4, .5))
    z = L.mancha(f(elipse(x, y, r)))
    X, Y = z.xy
    c = f(np.array([[x, y + r * .25]]))[0]
    q = np.clip(np.hypot(X - c[0], Y - c[1]) / (r * 1.25), 0, 1)[..., None]
    a, b, d = (np.array(hexa(t)) for t in LUZ_DE_CASA)
    L.pon(z, np.where(q < .5, a + (b - a) * q * 2, b + (d - b) * (q * 2 - 1)))
    for p in ([(x, y - r), (x, y + r)], [(x - r, y), (x + r, y)]):
        L.tinta(f(np.array(p, float)), r * .17, '#8a5518', punta=None, dentro=z, vivo=0)
    L.tinta(f(elipse(x, y, r)), 3.4, '#5a3208', cerrada=True, vivo=0)


def isla(px=1024):
    """La Llave de la Casita: la cabeza es una fachada con las luces prendidas; los dientes, dos escalones."""
    L = Lamina(1160, 1340, px, semilla=61, origen=(-60, -90))
    f = lambda p: gira(np.asarray(p, float), -27, (500, 520))
    # caña con sus anillos y su punta
    eje = f([(500, 590), (500, 1010)])
    L.forma(f([(512, 838), (604, 838), (604, 896), (680, 896), (680, 984), (512, 984)]), 'laton-viejo', vol='placa', bisel=12, tinta=4.8, sombra=(6, 9, 8, .4))
    for x, y in ((566, 940), (640, 940)):
        L.forma(f(elipse(x, y, 13)), 'nogal', vol=(.2, .4, 1), tinta=2.8, sombra=None, sube=-.2)
    L.cinta(densa(eje, cada=20), 72, 'laton-viejo', tinta=5, sombra=(6, 9, 8, .4))
    L.tinta(f([(482, 700), (482, 960)]), 9, '#fff3c4', punta=(.3, .3), opaco=.75)
    for y, a, g in ((636, 118, 40), (684, 96, 26), (812, 90, 24), (1004, 92, 34)):
        L.cinta(f([(500 - a / 2, y), (500 + a / 2, y)]), g, 'laton-viejo', tinta=4.2, sombra=(3, 7, 6, .5), filo=(5, .2, .16))
    L.forma(f(elipse(500, 1040, 30, 26)), 'laton-viejo', tinta=4.4, sombra=(3, 5, 5, .45))
    # la argolla
    L.cinta(np.concatenate([p := curva(f(elipse(500, 128, 50, 50, n=24)), True, 8), p[:2]]), 25, 'laton-viejo', tinta=4.4, sombra=(4, 7, 6, .45), tapas=(False, False))
    # la casita: muro, alero de tejas y chimenea
    L.forma(f([(590, 180), (650, 180), (650, 300), (590, 300)]), 'laton-viejo', vol='placa', bisel=8, tinta=4.4, sombra=(4, 6, 6, .4))
    L.forma(f(caja(578, 164, 84, 30, 8)), 'laton-viejo', vol='placa', bisel=8, tinta=4.2, sombra=(2, 5, 4, .4))
    muro = f(curva([(318, 330), (682, 330), (690, 560), (640, 616), (500, 628), (360, 616), (310, 560)], True, 14, picos=(0, 1)))
    z = L.forma(muro, 'laton-viejo', vol='placa', bisel=20, tinta=5.4, sombra=(7, 11, 10, .45))
    L.tinta(f(curva([(344, 340), (656, 340), (662, 550), (624, 590), (500, 600), (376, 590), (338, 550)], True, 14, picos=(0, 1))), 3, '#7a4a14', cerrada=True, dentro=z, opaco=.6, vivo=0)
    for s in (-1, 1):                                                                   # volutas labradas al pie
        g = voluta((500 + s * 64, 588), (s * 1.0, -.1), 500 + s * 132, 556, 24, 90, s * 1.2, 5)
        filigrana(L, f(g), 7, 'oro-claro', tinta=1.8, dentro=z, bola=6)
    # la puerta redonda, con su tablón y su perilla
    p = f(curva([(444, 598), (444, 500), (466, 450), (500, 432), (534, 450), (556, 500), (556, 598)], n=14, picos=(0, 6)))
    L.forma(np.concatenate([p]), 'laton-viejo', vol='placa', bisel=8, tinta=4.2, sombra=(2, 4, 4, .5))
    q = f(curva([(460, 592), (460, 504), (478, 464), (500, 450), (522, 464), (540, 504), (540, 592)], n=14, picos=(0, 6)))
    zp = L.forma(q, 'nogal', vol=(-.15, -.1, 1), tinta=3.4, sombra=None, filo=(5, -.2, .1))
    for x in (480, 500, 520):
        L.tinta(f([(x, 440), (x, 600)]), 2.4, '#3a1d0a', dentro=zp, punta=None, opaco=.75)
    perla(L, *f([(528, 532)])[0], 8, 'oro-claro', 2)
    for s in (-1, 1):
        _ventana_encendida(L, f, 500 + s * 108, 448, 40)
    # techo a dos aguas: tejas en hileras, bajo su cumbrera
    techo = f(curva([(256, 350), (276, 318), (478, 160), (522, 160), (724, 318), (744, 350), (724, 372), (500, 206), (276, 372)], True, 10, picos=(0, 5, 7)))
    alero = f([(286, 352), (500, 182), (714, 352), (500, 352)])
    zt = L.forma(alero, 'laton-viejo', vol=(-.1, -.4, 1), tinta=4.4, sombra=(3, 8, 7, .5), sube=-.08)
    for i, y in enumerate(np.arange(228, 352, 30)):
        n = 3 + i * 2
        for j in range(n + 1):
            x = 500 + (j - n / 2) * 44
            L.forma(f(curva([(x - 22, y - 12), (x + 22, y - 12), (x + 21, y + 14), (x, y + 27), (x - 21, y + 14)], True, 8, picos=(0, 1))), 'cobre', vol=(.05, .25, 1), tinta=2.6, sombra=(1, 3, 3, .4), dentro=zt, filo=(4, .22, .16))
    L.tinta(alero, 4.4, '#4a2a0c', cerrada=True, vivo=.2)
    L.forma(techo, 'laton-viejo', vol='placa', bisel=13, tinta=5.2, sombra=(4, 9, 8, .5))
    estrella(L, *f([(500, 268)])[0], 26, 'oro-claro', 2.6, giro=-27)
    # el listón verde, anudado a la argolla, y la hojita del Gran Árbol
    b = f([(500, 88)])[0]
    L.tinta(curva([tuple(b), tuple(b + [-40, 60]), tuple(b + [-70, 100])]), 6, '#4f3216', punta=(.1, .1), vivo=0)
    hoja(L, Hoja(tuple(b + [-66, 92]), tuple(b + [-132, 262]), 96, comba=.10, dientes=.07, nervios=6), 'verde', tinta=3.8, sombra=(5, 9, 8, .45))
    monyo(L, b, 1.42, 'liston-verde', -14, tinta=3.6)
    for x, y, r in ((352, 372, 20), (470, 760, 16)):
        L.destello(*f([(x, y)])[0], r)
    return L.encuadra()


def _crayon(L, z, centro, radio, rumbo, cada, ancho, tonos, semilla, opaco=.9):
    """Rayones de crayón: van y vienen con pulso de niño, y el grano del cartón se asoma entre la cera."""
    r = np.random.default_rng(semilla)
    c, s = np.cos(np.radians(rumbo)), np.sin(np.radians(rumbo))
    for i, d in enumerate(np.arange(-radio, radio, cada)):
        largo = np.sqrt(max(0, radio**2 - d**2)) * r.uniform(.95, 1.04) + 6
        t = np.linspace(-largo, largo, 7)
        o = d + r.normal(0, cada * .14, 7).cumsum() * .5
        raya = L.linea(curva(np.stack([centro[0] + t * c - o * s, centro[1] + t * s + o * c], 1), n=8), ancho * r.uniform(.85, 1.2), punta=(.03, .05), minimo=.6)
        raya.m = raya.m * np.clip(1.02 + ruido(*raya.m.shape, max(1.6, 4 * L.e), semilla * 100 + i) * 1.7, .18, 1)
        L.pon(raya, tonos[int(r.integers(len(tonos)))], opaco, dentro=z)


def _agujeta(L, eje, ancho=21, tinta=3.4):
    """Agujeta tejida: cinta plana con su trama en espiga."""
    eje = densa(eje, cada=4)
    z = L.cinta(eje, ancho, 'agujeta', tinta=tinta, sombra=(4, 7, 6, .42), redondas=False)
    n = normales(eje)
    for i in range(6, len(eje) - 6, 4):
        for s in (-1, 1):
            L.tinta(np.array([eje[i] - (eje[i] - eje[i - 3]) * .6, eje[i + 1] + n[i] * s * ancho * .40]), 2.2, '#7c1420', dentro=z, punta=None, opaco=.55, vivo=0)
    return z


def heroes(px=1024):
    """La Medalla de Cualquiera: cartón recortado, crayón amarillo, una estrella torcida y una agujeta roja."""
    L = Lamina(1000, 1120, px, semilla=62, origen=(0, 60))
    cx, cy, R = 500, 650, 318
    r = np.random.default_rng(4)
    g = np.linspace(0, TAU, 15, endpoint=False) + r.uniform(-.10, .10, 15)
    corte = curva(np.stack([cx + R * r.uniform(.965, 1.03, 15) * np.cos(g), cy + R * r.uniform(.965, 1.03, 15) * np.sin(g)], 1), True, 10, picos=(2, 6, 9, 13))   # donde la tijera cambió de rumbo
    hoyo = np.array([500, 398])
    # canto del cartón: dos papeles con su onda en medio
    L.forma(corte + [16, 28], 'carton', vol=(.1, .5, .8), tinta=4.8, sombra=(8, 14, 14, .45), filo=None, sube=-.10)
    p = densa(corte + [8, 14], True, 5)
    L.tinta(p + normales(p, True) * (6.5 * np.sin(np.arange(len(p)) * 1.15))[:, None], 3.2, '#6b431c', cerrada=True, vivo=0, punta=None)
    z = L.forma(corte, 'carton', vol='placa', bisel=7, tinta=4.8, sombra=None)
    for y in np.arange(cy - R, cy + R, 21):                                             # las canaletas se marcan en la cara
        L.tinta([(cx - R, y + 4), (cx + R, y - 6)], 2.4, '#a5753e', dentro=z, punta=None, opaco=.4, vivo=0)
    _crayon(L, z, (cx - 4, cy + 4), R * .95, -38, 17, 19, ('#ffd84d', '#ffcf33', '#ffe170', '#fbc42a'), 3)
    # la estrella torcida: relleno azul que se sale tantito, y su línea pasada dos veces
    a = np.arange(10) * np.pi / 5 - np.pi / 2 + .16
    q = np.where(np.arange(10) % 2 == 0, 206, 96) * np.array([1, 1.06, .93, .98, 1.08, .94, .96, 1.05, 1.03, .97])
    pico = np.stack([cx + 4 + q * np.cos(a), cy + 34 + q * np.sin(a)], 1)
    ze = L.mancha(pico + (pico - pico.mean(0)) * .05)
    ze.m = ze.m * L.cruce(ze, z)
    _crayon(L, ze, pico.mean(0), 214, 52, 16, 19, ('#4b7fd1', '#3f72c8', '#6595e0'), 8, .92)
    for i, (d, o) in enumerate(((0, 1), (6, .85))):
        vuelta_ = curva(np.concatenate([pico, pico[:2]]) + r.normal(0, 3 + d, (12, 2)), n=6, picos=range(12))
        raya = L.linea(vuelta_, 10 - i * 2, punta=(.02, .03), minimo=.7)
        raya.m = raya.m * np.clip(1.1 + ruido(*raya.m.shape, max(1.6, 4 * L.e), 90 + i) * 1.4, .25, 1)
        L.pon(raya, '#1f3f8f', o, dentro=z)
    for i, (x, y, k) in enumerate(((330, 520, 26), (706, 566, 22), (690, 812, 25), (322, 806, 20))):   # chispitas de crayón
        for g_ in (0, 60, 120):
            u = np.array([np.cos(np.radians(g_ + i * 14)), np.sin(np.radians(g_ + i * 14))]) * k
            L.tinta(np.array([[x, y] - u, [x, y] + u]), 7, '#e0483e', dentro=z, vivo=0, opaco=.9)
    # la agujeta entra por el agujero y se anuda en un moño grande
    L.pon(L.mancha(elipse(*hoyo, 27, 25)), '#4f3216')
    L.tinta(elipse(*hoyo, 27, 25), 4, '#4f3216', cerrada=True)
    nudo = np.array([500, 236])
    for s in (-1, 1):
        _agujeta(L, curva([hoyo + [s * 9, 6], hoyo + [s * 15, -50], nudo + [s * 26, 62], nudo + [s * 10, 0]], n=14))
    for s, cola in ((-1, [(0, 0), (-66, 46), (-118, 112), (-196, 146)]), (1, [(0, 0), (70, 40), (128, 98), (170, 176)])):
        q = curva(nudo + np.array(cola), n=16)
        _agujeta(L, q)
        d = (q[-1] - q[-6]) / np.linalg.norm(q[-1] - q[-6])
        L.cinta(np.array([q[-1] - d * 6, q[-1] + d * 44]), [19, 13], 'crema', tinta=3.2, sombra=(3, 6, 5, .4))
        L.tinta(np.array([q[-1] + d * 2, q[-1] + d * 34]) + [-3, -3], 3.4, '#ffffff', opaco=.9)
    for s, lazo in ((-1, [(0, 0), (-84, -66), (-190, -112), (-262, -60), (-214, 6), (-110, 22), (0, 6)]), (1, [(0, 0), (90, -78), (196, -106), (254, -44), (204, 16), (104, 24), (0, 6)])):
        _agujeta(L, curva(nudo + np.array(lazo), n=16))
    L.forma(curva(nudo + np.array([(-26, -20), (4, -28), (30, -14), (28, 18), (0, 28), (-28, 16)]), True, 9), 'agujeta', tinta=3.8, sombra=(3, 7, 6, .5))
    for d in (-10, 2, 13):
        L.tinta(curva(nudo + np.array([(d - 6, -19), (d + 3, 0), (d - 2, 20)])), 2.6, '#7c1420', opaco=.7)
    return L.encuadra()


def _pliegue(L, puntos, mat, sube, vol=(-.1, -.2, 1), sombra=(3, 8, 8, .4), costura=.90):
    """Una capa del pañuelo doblado, con su dobladillo cosido."""
    p = np.array(puntos, float)
    q = curva(p, True, 10, picos=range(len(p)))
    z = L.forma(q, mat, vol=vol, tinta=4.4, sombra=sombra, sube=sube, filo=(6, .12, .14))
    c = p.mean(0)
    h = densa(c + (q - c) * costura, True, 10)
    for i in range(0, len(h) - 1, 2):
        L.tinta(h[i:i + 2], 3, '#e8f0ff', dentro=z, vivo=0, punta=(.2, .2), opaco=.85)
    return z


def draco(px=1024):
    """La Escama de Brasita: tibia, con brasas en las vetas, guardada como joya en un pañuelo azul."""
    L = Lamina(1100, 1240, px, semilla=63, origen=(-20, -160))
    # el pañuelo doblado en cuatro: tres capas y la esquina que se levanta
    _pliegue(L, [(92, 800), (486, 640), (930, 772), (560, 992)], 'pañuelo', -.16, sombra=(6, 16, 16, .4))
    _pliegue(L, [(120, 772), (500, 624), (900, 748), (540, 956)], 'pañuelo', -.06)
    z = _pliegue(L, [(140, 742), (508, 606), (872, 722), (530, 918)], 'pañuelo', .04)
    for i in range(5):                                                                  # florecitas bordadas
        for j in range(4):
            a, b = (i + .7) / 5.6, (j + .7) / 4.6
            c = np.array([140, 742]) * (1 - a) * (1 - b) + np.array([508, 606]) * a * (1 - b) + np.array([872, 722]) * a * b + np.array([530, 918]) * (1 - a) * b
            for g in range(5):
                L.pon(L.mancha(elipse(c[0] + 9 * np.cos(g * TAU / 5), c[1] + 6 * np.sin(g * TAU / 5), 5.4, 3.8)), '#f0f6ff', .85, dentro=z)
            L.pon(L.mancha(elipse(*c, 4, 3)), '#ffd15c', 1, dentro=z)
    for q in ([(140, 742), (330, 760), (530, 918)], [(508, 606), (560, 700), (872, 722)]):
        L.tinta(curva(q), 5, '#2a3f86', dentro=z, opaco=.35, punta=(.4, .4))
    # el calor que deja sobre la tela
    L.brillo(elipse(520, 770, 190, 60), 34, '#ff8a3d', .55)
    # la escama
    f = lambda p: gira(np.asarray(p, float), 12, (510, 520))
    orilla = f(curva([(510, 36), (596, 150), (706, 300), (752, 470), (724, 640), (640, 768), (510, 822), (380, 768), (296, 640), (268, 470), (314, 300), (424, 150)], True, 14, picos=(0,)))
    L.forma(orilla + [16, 14], 'escama', vol=(.3, .5, .7), tinta=5.2, sombra=(6, 18, 18, .5), filo=None, sube=-.22)
    z = L.forma(orilla, 'escama', vol='infla', redondo=.75, tinta=5.2, sombra=None, filo=(9, .20, .16), sube=-.05)
    X, Y = z.xy
    pie = f([(510, 640)])[0]
    d = np.hypot((X - pie[0]) / 210, (Y - pie[1]) / 300)
    for fuerza, corte, tono in ((.70, 1.25, '#ff7a35'), (.60, .80, '#ffb14a'), (.55, .45, '#fff0b0')):
        m = z.m * fuerza * np.clip(1 - d / corte, 0, 1)**1.4
        L.pon(type(z)(L, z.x0, z.y0, m.astype(np.float32)), tono)
    # anillos de crecimiento, como en toda escama
    for k in (.90, .80, .70, .60, .50, .40):
        c = np.array(pie) + (orilla - pie) * k
        L.tinta(c, 5, '#7a1424', dentro=z, cerrada=True, opaco=.30, vivo=0)
        L.tinta(c + [3, 4], 3.4, '#ffc08a', dentro=z, cerrada=True, opaco=.34, vivo=0)
    # vetas de brasa: un nervio y sus ramas, primero el resplandor y encima el hilo claro
    ramas = [[(510, 800), (504, 620), (516, 420), (508, 240), (511, 96)]]
    for y0, s, x, y1 in ((720, -1, 330, 560), (708, 1, 694, 548), (600, -1, 312, 420), (584, 1, 708, 404), (470, -1, 350, 292), (452, 1, 672, 282), (340, -1, 410, 196), (328, 1, 610, 190)):
        ramas.append([(509, y0), (509 + (x - 509) * .38, y0 - (y0 - y1) * .18), (509 + (x - 509) * .74, y0 - (y0 - y1) * .58), (x, y1)])
        ramas.append([(509 + (x - 509) * .62, y0 - (y0 - y1) * .44), (509 + (x - 509) * .80, y0 - (y0 - y1) * .32), (509 + (x - 509) * 1.0, y0 - (y0 - y1) * .42)])
    for ancho, tono, opaco in ((30, '#ff6a2a', .30), (17, '#7a1424', .55), (12, '#ffb03a', 1), (5.5, '#fff3b8', 1)):
        for i, q in enumerate(ramas):
            k = 1.25 if i == 0 else (1.0 if i % 2 else .62)
            L.tinta(curva(f(q), n=12), ancho * k, tono, dentro=z, opaco=opaco, punta=(.05, .55), vivo=0)
    L.tinta(f(curva([(362, 300), (318, 420), (312, 540)])), 17, '#ffffff', dentro=z, opaco=.75, punta=(.4, .5))
    L.pon(L.mancha(f(elipse(404, 222, 17, 9, -58))), '#ffffff', .85, dentro=z)
    # la esquina de enfrente, vuelta hacia arriba: abraza el pie de la escama y enseña el revés
    vuelta_ = curva([(292, 838), (356, 772), (420, 744), (512, 700), (596, 752), (672, 776), (742, 826), (640, 884), (530, 926), (410, 890)], True, 10, picos=(0, 3, 6, 8))
    z = L.forma(vuelta_, 'pañuelo', vol='infla', redondo=.5, tinta=4.4, sombra=(-2, -9, 10, .42), sube=.02, filo=(6, .12, .14))
    c = np.array([520, 806])
    h = densa(c + (vuelta_ - c) * .86, True, 10)
    for i in range(0, len(h) - 1, 2):
        L.tinta(h[i:i + 2], 3, '#e8f0ff', dentro=z, vivo=0, punta=(.2, .2), opaco=.85)
    for q in ([(512, 712), (500, 790), (526, 860)], [(420, 756), (430, 812), (470, 862)], [(604, 764), (606, 812), (580, 862)]):
        L.tinta(curva(q), 5, '#22357c', dentro=z, opaco=.45, punta=(.15, .7))
    # chispas que suben de la punta
    c = f([(510, 36)])[0]
    for x, y, r in ((26, -34, 15), (-30, -66, 10), (56, -84, 8), (6, -112, 6)):
        L.brillo(elipse(c[0] + x, c[1] + y, r * 1.6), 9, '#ff8a3d', .8)
        L.forma(curva([(c[0] + x, c[1] + y - r * 1.5), (c[0] + x + r * .8, c[1] + y), (c[0] + x, c[1] + y + r), (c[0] + x - r * .8, c[1] + y)], True, 8, picos=(0,)), 'oro-claro', tinta=2.2, sombra=None)
    return L.encuadra()
