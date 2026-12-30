"""Lo que se lleva en la espalda: la parte de arriba es de JROV, en grande, y aquí se pinta lo que faltaba abajo.

Las medidas van en puntos de su dibujo ampliado (`originales.py --objetos`)."""
import numpy as np

from lamina import Lamina, curva, densa, normales
from personaje import coloca, media_luna, raya, tinte


def peluche(L, eje, ancho, semilla=3, claro='#fbf3ec', oscuro='#ecdcd6', sombra='#cbb4b4', tinta='#43343a', linea=17, cae=(4, -16, 12, .45)):
    """Tira de peluche que sigue `eje`: orilla de borregos disparejos, sombra abajo y rizos sueltos adentro."""
    az = np.random.default_rng(semilla)
    p = densa(curva(np.array(eje, float)), cada=6)
    n = normales(p)
    s = np.arange(len(p)) * 6.0

    def orilla(lado):
        cortes = np.concatenate([[0], np.cumsum(az.uniform(.55, 1.25, 200) * ancho * .78)])
        cortes = cortes[cortes < s[-1] - ancho * .35]
        cortes = np.append(cortes, s[-1])
        k = np.clip(np.searchsorted(cortes, s, 'right') - 1, 0, len(cortes) - 2)
        t = (s - cortes[k]) / (cortes[k + 1] - cortes[k])
        alto = az.uniform(.12, .22, len(cortes))[k] * ancho
        return p + n * lado * (ancho * .40 + alto * np.sqrt(np.clip(4 * t * (1 - t), 0, 1)))[:, None]

    def cabo(q, rumbo):
        a = np.linspace(-np.pi / 2, np.pi / 2, 30)[1:-1]
        t = rumbo / np.linalg.norm(rumbo)
        r = ancho * (.42 + .07 * np.abs(np.sin(a * 2)))
        return q + (np.cos(a) * r)[:, None] * t + (np.sin(a) * r)[:, None] * np.array([-t[1], t[0]])

    a, b = orilla(1), orilla(-1)
    fin, ini = cabo(p[-1], p[-1] - p[-6]), cabo(p[0], p[0] - p[5])
    if np.linalg.norm(fin[0] - a[-1]) > np.linalg.norm(fin[-1] - a[-1]):
        fin = fin[::-1]
    if np.linalg.norm(ini[0] - b[0]) > np.linalg.norm(ini[-1] - b[0]):
        ini = ini[::-1]
    forma = np.concatenate([a, fin, b[::-1], ini])
    z = L.mancha(forma)
    if cae:
        L.sombra(z, *cae)
    tinte(L, z, claro, oscuro)
    media_luna(L, z, -ancho * .05, -ancho * .16, sombra, 7, .75)
    media_luna(L, z, -ancho * .02, -ancho * .07, '#a98f96', 5, .55)
    for q in np.arange(ancho * .5, s[-1] - ancho * .4, ancho * .34):  # rizos
        i = int(q / 6)
        c, t, m = p[i] + n[i] * az.uniform(-.24, .24) * ancho, p[min(i + 6, len(p) - 1)] - p[i], az.uniform(.12, .20) * ancho
        t = t / (np.linalg.norm(t) + 1e-9)
        lado = np.array([-t[1], t[0]]) * (1 if t[0] > 0 else -1)
        raya(L, [c - t * m, c + lado * m * .55, c + t * m], ancho * .035, sombra, (.5, .5), dentro=z)
    L.tinta(forma, linea, tinta, cerrada=True, vivo=.35)
    return z


RUEDO = [(118, 1232), (270, 1244), (400, 1304), (500, 1410), (590, 1525), (700, 1625), (840, 1690), (960, 1698), (1090, 1650), (1210, 1575), (1330, 1548), (1450, 1566), (1560, 1618), (1660, 1668), (1770, 1655), (1885, 1606)]


def capa(original, px=1600):
    """Capa de Nochebuena: la tela baja con sus mismos pliegues y el peluche le da toda la vuelta al ruedo."""
    L = Lamina(2140, 1900, px, 2, origen=(-50, -40))

    def sigue(x, y):  # los pliegues abren en abanico: cada punto nuevo sale del borde sano, siguiendo su pliegue
        baja = np.maximum(y - 1440, 0)
        return x - np.minimum(x - 1900, 0) * .00052 * baja, y - baja

    ruedo = curva(np.array(RUEDO, float))
    tela = np.concatenate([[(1905, 0), (300, 0), (150, 1010)], ruedo, [(1925, 1600), (2040, 1000), (2040, 0)]])
    viejo = [(-60, 1100), (150, 1100), (218, 1163), (330, 1185), (480, 1290), (560, 1400), (300, 1500), (-60, 1500)]
    coloca(L, original.tuerce(sigue).corta(tela, menos=(viejo,)))
    peluche(L, RUEDO, 184)
    return L.encuadra()
