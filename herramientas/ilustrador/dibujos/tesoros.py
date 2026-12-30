"""Tesoros del Centro, Ciudad de los Héroes y Castillo de Draco: la Llave de la Casita, la Medalla de Cualquiera y la Escama de Brasita."""
import numpy as np

from lamina import MATERIAS, Lamina, Materia, TAU, curva, densa, elipse, normales, ruido
import vidrio  # noqa: F401 (registra el cobre y el latón)

MATERIAS.update({
    'laton-viejo': Materia(['#5e3410', '#8f5a1c', '#c08a2e', '#e3b64e', '#f8dd8a', '#fff7d2'], metal=.35, brillo=.5, fino=24, rebote='#ffc98a', tinta='#4a2a0c', escalones=.35, agua=.03),
    'liston-verde': Materia(['#14502e', '#247a42', '#3f9f58', '#68c47a', '#a8e6a8', '#ecffe2'], brillo=.3, fino=20, tinta='#0f3a24', escalones=.35, agua=.02),
    'carton': Materia(['#7a5228', '#a5753e', '#c99a5b', '#e2bb82', '#f3d9ab', '#fff0d2'], tinta='#4f3216', escalones=.3, agua=.06),
    'agujeta': Materia(['#7c1420', '#ad2430', '#d93f3f', '#f0685c', '#ffa08c', '#ffe0d2'], brillo=.12, fino=14, tinta='#560e1a', escalones=.35, agua=.02),
    'escama': Materia(['#5a0f20', '#8e1a2a', '#c4312f', '#e85a3a', '#ff935a', '#ffe0a8'], brillo=.7, fino=30, rebote='#ff9a4a', fuerza_rebote=.5, tinta='#3f0a18', escalones=.3, agua=.02),
    'pañuelo': Materia(['#1f2f6e', '#33499a', '#4a67bd', '#6c8ad8', '#9db4ee', '#dbe5ff'], tinta='#1e2c64', escalones=.4, agua=.05),
})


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


