"""Las sorpresas de cuatro tierras: el huevito de Isla del Gran Árbol, el globo de Aurora, la geoda de la Caldera y la concha de Coralina.

Van como las de JROV: el objeto solo, de línea oscura, delante de un resplandor redondo y con destellos de cuatro puntas."""
import cv2
import numpy as np

from lamina import MATERIAS, Materia, Zona, curva, rampa
from naturaleza import corteza

MATERIAS.update({
    'nieve': Materia(['#7c9fd0', '#a3c3e6', '#cbe1f5', '#e8f4fd', '#fbfeff', '#ffffff'], tinta='#3d5f96', escalones=.35, agua=.02),
    'pino': Materia(['#0c3532', '#14514a', '#1f7260', '#349374', '#62b48c', '#a6dcb4'], tinta='#0a2a2c', escalones=.4, agua=.05),
    'trineo': Materia(['#5a0a16', '#8e1322', '#c02530', '#e0433f', '#f47d68', '#ffc7b0'], brillo=.5, fino=26, rebote='#ff9aa0', tinta='#43070f', escalones=.3, agua=.02),
    'moño': Materia(['#8a4a10', '#c47c1c', '#eeb03a', '#fbd368', '#fff0b0', '#fffbe2'], brillo=.4, fino=24, tinta='#5a2f0c', escalones=.3, agua=0),
    'basalto': Materia(['#231c26', '#3b3038', '#5a4a4e', '#7f6a66', '#a99088', '#d8c3b4'], brillo=.08, fino=10, rebote='#8a62d8', fuerza_rebote=.25, tinta='#1c141c', escalones=.45, agua=.05),
    'coral': Materia(['#8c2f3c', '#c04c52', '#e67468', '#f79c86', '#ffc6ad', '#fff0e2'], brillo=.35, fino=20, rebote='#ff9ec4', tinta='#5c1c2a', escalones=.35, agua=.03),
    'concha': Materia(['#a85a72', '#d3829a', '#efadb8', '#fbd0cd', '#ffe9e0', '#fffaf4'], brillo=.30, fino=18, rebote='#ffb9dc', tinta='#6b2c48', escalones=.35, agua=.03),
    'arena': Materia(['#a9713c', '#cf9a5c', '#ebc384', '#f9dfac', '#fff2d2', '#fffdf4'], tinta='#7a4a22', escalones=.35, agua=.05),
    'manto': Materia(['#9a4a82', '#c974a6', '#e99cc2', '#f8c2d8', '#ffdfe8', '#fff6f6'], brillo=.35, fino=20, rebote='#ffd0ea', tinta='#5e2450', escalones=.3, agua=.02),
    'perla-rosa': Materia(['#a5507e', '#d57fa6', '#f1a9c4', '#fbcbd9', '#ffe6ea', '#fffafa'], brillo=1.0, fino=34, rebote='#ffd9f0', fuerza_rebote=.6, tinta='#5e2450', escalones=.15, agua=0),
    'caja-azul': Materia(['#1b2f7a', '#2b4bab', '#4a74d6', '#7ba2f0', '#b8d2ff', '#eaf3ff'], brillo=.2, fino=18, tinta='#152258', escalones=.35, agua=.02),
    'caja-verde': Materia(['#0f4a35', '#1d7050', '#37986b', '#69bd8d', '#abe0bb', '#e8faec'], brillo=.2, fino=18, tinta='#0c3526', escalones=.35, agua=.02),
})


# --- el huevito dorado de Isla del Gran Árbol ---


# --- el globo de nieve de Aurora ---


def pino(L, x, y, alto, semilla=1, pisos=5):
    """Pino nevado: faldas de rama de abajo hacia arriba, cada una con su nieve encima."""
    r = np.random.default_rng(semilla)
    ancho = alto * .30
    corteza(L, [(x, y + alto * .02), (x, y - alto * .20)], [alto * .085, alto * .07], 'nogal', max(alto * .009, 1.4), None, vetas=1)
    for i in range(pisos):
        a, b = i / pisos, (i + 1) / pisos
        w, y1, y0 = ancho * (1 - a * .80), y - alto * (.10 + .84 * a), y - alto * (.10 + .84 * b) - alto * .07
        n = 7 - i // 2
        t = np.linspace(-1, 1, 2 * n + 1)
        fleco = np.stack([x + w * t, y1 - w * .26 * t**2 + np.where(np.arange(2 * n + 1) % 2 == 0, w * .10, -w * .08) + r.uniform(-1, 1, 2 * n + 1) * w * .03], 1)
        falda = np.concatenate([curva([(x, y0), (x - w * .30, y0 + (y1 - y0) * .52), fleco[0]], n=10), fleco[1:-1], curva([fleco[-1], (x + w * .30, y0 + (y1 - y0) * .52), (x, y0)], n=10)[:-1]])
        z = L.forma(falda, 'pino', tinta=max(alto * .011, 1.6), sombra=(1, alto * .02, alto * .015, .5), filo=(3, .10, .12))
        for k in range(1, 2 * n, 2):
            q = fleco[k]
            L.tinta(np.array([q + (np.array([x, y0]) - q) * .06, q + (np.array([x, y0]) - q) * .34]), max(alto * .007, 1.1), '#0a2a2c', dentro=z, opaco=.6, punta=(.1, .7))
        m = 6
        t = np.linspace(-.80, .80, m)
        gotas = [(x + w * .80 * v * (.72 + .12 * (j % 2)), y0 + (y1 - y0) * ((.60 if j % 2 else .42) + .05 * r.uniform(-1, 1))) for j, v in enumerate(t)]
        nieve = np.concatenate([curva([(x, y0 - 1), (x - w * .24, y0 + (y1 - y0) * .36), gotas[0]], n=8)[:-1], curva(gotas, n=8), curva([gotas[-1], (x + w * .24, y0 + (y1 - y0) * .36), (x, y0 - 1)], n=8)[1:]])
        L.forma(nieve, 'nieve', tinta=max(alto * .007, 1.2), sombra=None, filo=(2, .08, .10), dentro=z)


# --- la geoda de la Caldera de Engranes ---


# --- la concha de Coralina ---


def _valva(L, orilla, surcos, claro):
    """El nácar de adentro: rosa en la orilla, aguamarina y lila hacia el fondo, con los surcos apenas marcados."""
    z = L.mancha(orilla)
    X, Y = z.xy
    d = cv2.distanceTransform((z.m > .5).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE) / L.e
    a, b = np.min(orilla, 0), np.max(orilla, 0)
    u, v = (X - a[0]) / (b[0] - a[0]), (Y - a[1]) / (b[1] - a[1])
    t = np.clip(claro(u, v) + .05 * np.sin(u * 9 + v * 6), 0, 1)
    color = rampa(['#c985ad', '#e9aecb', '#fbd6df', '#fff1ea', '#dff6f2', '#bfe6ee', '#cdc6f2'], [0, .18, .36, .54, .70, .85, 1])[(t * 511).astype(int)]
    L.pon(z, color)
    L.pon(Zona(L, z.x0, z.y0, (z.m * .45 * np.exp(-d / 16)).astype(np.float32)), '#a8557f')
    for q in surcos:
        L.tinta(q + [2.5, 3], 6, '#ffffff', dentro=z, opaco=.55, punta=(.5, .1))
        L.tinta(q, 3.2, '#b0709c', dentro=z, opaco=.55, punta=(.5, .05))
    return z


