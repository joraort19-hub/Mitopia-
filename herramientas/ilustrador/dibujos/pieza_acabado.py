"""Acabado común de las piezas sueltas: pincel, tinta, contorno y, si se pide, resplandor y destellos.

uso: pieza_acabado.py <base> <salida.png> [brillo=#rrggbb] [chispas=x,y,r;…] [contorno=9.5]"""
import sys

from acabado import *

base, salida = sys.argv[1:3]
opciones = dict(x.split('=') for x in sys.argv[3:])
img, alfa, normal, hondo, indice = abre(base)
alto, ancho = alfa.shape
u = ancho / 1400
lleno_todo = alfa.min() > .99
dentro = (indice > 0).astype(np.uint8)
lleno, img = dentro > 0, np.where(dentro[..., None] > 0, img, 0).astype(np.float32)
for _ in range(6):
    crece = cv2.blur(img, (5, 5)) / np.maximum(cv2.blur(lleno.astype(np.float32), (5, 5)), 1e-3)[..., None]
    nuevo = cv2.dilate(lleno.astype(np.uint8), np.ones((5, 5))) > 0
    img, lleno = np.where((nuevo & ~lleno)[..., None], crece, img).astype(np.float32), nuevo

img = pincel(img, 4.0 * u + .6, .85)
img = nitido(img, .9, 2.2 * u)
img = cerdas(img, .03, int(16 * u) + 3, 1.4 * u + .3)
img = color(img, 1.08, 1.10)
fuerte, fina = tinta(normal, hondo, indice, 5.0 * u, .55, .012, (900,), (900, 917), 0)
img = linea(img, fina, .60)
img = linea(img, fuerte, .92, .20)
img = brilla(img, .90, 12 * u, .25)
if lleno_todo:
    guarda(salida, img)
    sys.exit()

contorno = silueta(dentro.astype(np.float32), float(opciones.get('contorno', 9.5)) * u)
a = cv2.GaussianBlur(dentro.astype(np.float32), (0, 0), .7)
total = np.maximum(a, contorno)
img = np.where((dentro > 0)[..., None], img, TINTA)
if 'brillo' in opciones:
    c = np.array(hexa(opciones['brillo']))
    halo = np.clip(cv2.GaussianBlur(total.astype(np.float32), (0, 0), 46 * u) * 1.15, 0, 1) * .62
    img, total = encima(np.ones_like(img) * c, halo, img, total)
if 'chispas' in opciones:
    puntos = [(float(x) * ancho, float(y) * alto, float(r) * u, hexa('#ffc53a')) for x, y, r in (p.split(',') for p in opciones['chispas'].split(';'))]
    capa, m = destellos(alto, ancho, puntos)
    img, total = encima(img, total, capa, m)
guarda(salida, img, total)
