"""Termina el Estadio: aire entre planos, rayos de sol, pincel, tinta y luciérnagas."""
import sys

import cv2
import numpy as np

from acabado import abre, brilla, cerdas, color, guarda, hexa, linea, nitido, pincel, tinta

base, salida = sys.argv[1], sys.argv[2]
img, _, normal, hondo, indice = abre(base)
alto, ancho = hondo.shape
u = ancho / 2688
az = np.random.default_rng(12)
yy, xx = np.mgrid[0:alto, 0:ancho].astype(np.float32)
nx, ny = xx / ancho, yy / alto
hondo = np.minimum(hondo, 60)

# pincel primero, tinta después: la línea queda nítida sobre la mancha
img = pincel(img, 4.6 * u + .7, .85)
img = nitido(img, .8, 2.4 * u)
img = cerdas(img, .035, int(20 * u) + 3, 1.6 * u + .3)

FOLLAJE = (900, 901, 902, 903, 904, 905, 906, 907, 912, 913, 914)
venas = cv2.GaussianBlur((indice == 911).astype(np.float32), (0, 0), .7 * u + .3)
indice = np.where(indice == 911, 910, indice)
sueltas = np.isin(indice, (913, 914)) # hojas sueltas: llevan línea fina, no contorno grueso
fuerte, fina = tinta(normal, hondo, np.where(sueltas, 900, indice), 4.0 * u + .3, .60, .05, FOLLAJE, (900, 903, 906))
cerca = np.clip((24 - hondo) / 14, 0, 1)
img = linea(img, fina * cerca, .50)
img = linea(img, fuerte * (.25 + .75 * cerca), .85, .25)
                                      # las hojas de cerca también llevan su línea, más delgada
borde_hoja, _ = tinta(normal, hondo, indice, 1.8 * u + .3, 9, .012)
img = linea(img, borde_hoja * np.isin(indice, FOLLAJE[2:7] + (912, 913, 914)) * np.clip((17 - hondo) / 6, 0, 1), .55, .3)

# las venas de la mesa alumbran
v = venas[..., None]
img = img * (1 - v) + np.array([1, .86, .42]) * v
halo = (cv2.GaussianBlur(venas, (0, 0), 7 * u) * 1.5 + cv2.GaussianBlur(venas, (0, 0), 22 * u) * 1.6)[..., None]
img = 1 - (1 - np.clip(img, 0, 1)) * (1 - np.clip(halo * np.array([1, .66, .18]) * .8, 0, .9))

# aire: lo lejano se aclara hacia el oro del claro
luz = np.array(hexa('#f6eeae'))
centro = np.exp(-(((nx - .5) / .34)**2 + ((ny - .22) / .34)**2))
aire = (1 - np.exp(-np.clip(hondo - 11, 0, None) / 19)) * (.34 + .52 * centro)
aire = cv2.GaussianBlur(aire.astype(np.float32), (0, 0), 1.5 * u)[..., None]
img = img * (1 - aire) + luz * aire * .97

# rayos de sol: entran de arriba a la izquierda y se abren
fx, fy = .40, -.55
ang = np.arctan2(nx - fx, (ny - fy) * alto / ancho)
t = np.linspace(-1.6, 1.6, 4096)
perfil = np.zeros_like(t)
for c, w, f in zip(az.uniform(-.75, .95, 26), az.uniform(.008, .045, 26), az.uniform(.25, 1, 26)):
    perfil += f * np.exp(-((t - c) / w)**2)
rayo = np.interp(ang, t, perfil).astype(np.float32)
rayo *= np.clip(1.15 - ny * 1.15, 0, 1)**1.1 * np.clip((hondo - 7) / 10, .10, 1)
rayo = cv2.GaussianBlur(rayo, (0, 0), 5 * u)[..., None] * .30
img = 1 - (1 - np.clip(img, 0, 1)) * (1 - np.clip(rayo, 0, .8) * np.array(hexa('#ffe48a')))

# el verde se separa del café: los olivos giran hacia hoja y la sombra se enfría
hsv = cv2.cvtColor(np.clip(img, 0, 1).astype(np.float32), cv2.COLOR_RGB2HSV)
verde = np.clip((hsv[..., 0] - 50) / 10, 0, 1) * np.clip((120 - hsv[..., 0]) / 20, 0, 1)
hsv[..., 0] += verde * (15 - 7 * hsv[..., 2])
hsv[..., 1] *= 1 - .10 * verde
img = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB)
img = color(img, 1.04, 1.12, sombra=(.0, .035, .085), luz=(.03, .015, -.01))
viejo = np.exp(-(((nx - .885) / .075)**2 + ((ny - .61) / .17)**2))[..., None] * .38 # el asiento once, en penumbra
img = img * (1 - viejo) + img * np.array([.40, .47, .62]) * viejo
img = brilla(img, .88, 16 * u, .30)

# esquinas en penumbra, verde hondo
v = np.clip(((nx - .5) / .62)**2 + ((ny - .50) / .66)**2 - .42, 0, 1)[..., None] * .62
img = img * (1 - v) + img * np.array([.42, .46, .50]) * v

# luciérnagas y polen
puntos = []
for _ in range(120):
    x, y = az.uniform(.02, .98), az.uniform(.12, .95)
    if (x - .5)**2 / .05 + (y - .62)**2 / .02 < 1:
        continue
    puntos.append((x * ancho, y * alto, az.uniform(5, 15) * u, hexa(az.choice(['#ffe88a', '#fff4bf', '#ffd25e']))))
capa = np.zeros_like(img, np.float32)
for x, y, r, c in puntos:
    cv2.circle(capa, (int(x * 8), int(y * 8)), max(4, int(r * .30 * 8)), c, -1, cv2.LINE_AA, 3)
halo = cv2.GaussianBlur(capa, (0, 0), 6 * u) * 1.6 + cv2.GaussianBlur(capa, (0, 0), 16 * u) * 2.0 + capa
img = 1 - (1 - np.clip(img, 0, 1)) * (1 - np.clip(halo, 0, 1))
guarda(salida, img)
