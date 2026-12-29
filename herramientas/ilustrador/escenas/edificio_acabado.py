"""Termina el edificio del Estadio: pincel, tinta con contorno por fuera, color y resplandor de los faroles, con fondo transparente."""
import sys

import cv2
import numpy as np

from acabado import TINTA, _engorda, abre, cerdas, color, guarda, hexa, linea, nitido, pincel, tinta

base, salida = sys.argv[1], sys.argv[2]
img, alfa, normal, hondo, indice = abre(base)
alto, ancho = alfa.shape
u = ancho / 2048

# el color sigue un poco más allá de la orilla: así el pincel y la línea no recogen el negro del vacío
lleno = alfa > .98
_, cerca = cv2.distanceTransformWithLabels((~lleno).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
de = np.zeros(cerca.max() + 1, np.int64)
de[cerca[lleno]] = np.flatnonzero(lleno)
img = img.reshape(-1, 3)[de[cerca]].reshape(img.shape)

img = pincel(img, 4.2 * u + .7, .85)
img = nitido(img, .7, 2.2 * u)
img = cerdas(img, .03, int(18 * u) + 3, 1.5 * u + .3)

FOLLAJE = (900, 901, 902, 903, 904, 905, 906, 907)
FINAS = FOLLAJE[1:]
tejas = (indice >= 920) & (indice <= 926) | (indice == 915)
dentro = np.where(tejas, 920, np.where(indice == 913, 914, indice)) # el techo y cada farol llevan un solo contorno
fuerte, fina = tinta(normal, hondo, dentro, 3.6 * u + .3, .55, .035, FOLLAJE, (900, 901, 902), contacto=0)
entre_tejas, _ = tinta(normal, hondo, np.where(indice == 915, 0, indice), 2.4 * u + .3, 9, .02, contacto=0)
hojas_, _ = tinta(normal, hondo, indice, 2.0 * u + .3, 9, .006)
img = linea(img, fina, .55)
img = linea(img, hojas_ * np.isin(indice, (903, 905, 906, 907)), .7, .3)
img = linea(img, hojas_ * np.isin(indice, (902, 904)), .35, .3)
img = linea(img, entre_tejas * (tejas & (indice != 915)), .78, .3)
img = linea(img, fuerte * ~np.isin(indice, (901, 902)), .85, .28)
img = color(np.clip(img, 0, 1)**.80, .94, 1.0, sombra=(.05, .04, .05), luz=(.02, .01, .02)) # la luz pareja y clara del mapa del Centro

# las hojas doradas del techo, más oro y menos arena
hsv = cv2.cvtColor(np.clip(img, 0, 1).astype(np.float32), cv2.COLOR_RGB2HSV)
arena = tejas * np.clip((52 - hsv[..., 0]) / 8, 0, 1) * np.clip((hsv[..., 2] - .30) / .2, 0, 1)
hsv[..., 0] += arena * np.clip(44 - hsv[..., 0], 0, 12)
hsv[..., 1] = np.clip(hsv[..., 1] * (1 + .45 * arena), 0, .92)
img = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB)

# contorno por fuera: cierra la figura sobre cualquier fondo
silueta = (indice > 0).astype(np.float32)
firme = silueta * ~np.isin(indice, FINAS)                      # el pasto y las hojitas llevan una orilla más delgada
grande = np.maximum(_engorda(firme, 5.6 * u + .4), _engorda(silueta, max(2.0, 2.6 * u + .3)))
borde = np.clip(grande - cv2.erode(silueta, np.ones((3, 3))) * cv2.GaussianBlur(silueta, (0, 0), .8), 0, 1)[..., None]
img = img * (1 - borde) + (img * .12 + TINTA * .66) * borde
alfa = np.maximum(grande, alfa * silueta)

# resplandor de los faroles, también sobre lo transparente
luz = np.isin(indice, (913, 914)).astype(np.float32)
halo = np.clip(cv2.GaussianBlur(luz, (0, 0), 16 * u) * .55 + cv2.GaussianBlur(luz, (0, 0), 46 * u) * .75, 0, .8)[..., None]
img = 1 - (1 - np.clip(img, 0, 1)) * (1 - halo * np.array(hexa('#ffc65a')) * .62)
guarda(salida, img, alfa)
