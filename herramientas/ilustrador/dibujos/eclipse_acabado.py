"""Termina el frasco: pincel, tinta, reflejos de ventana, humo y destellos."""
import sys
from acabado import *

base, salida = sys.argv[1], sys.argv[2]
img, alfa, normal, hondo, indice = abre(base)
alto, ancho = alfa.shape
u = ancho / 1400                      # todo se mide en una lámina de 1400 × 1680
dentro = (indice > 0).astype(np.uint8)
detras = np.array(hexa('#8a63dc')) * 1.0
img = img * alfa[..., None] + detras * (1 - alfa[..., None])      # el vidrio deja ver un violeta claro
lleno, img = dentro > 0, np.where(dentro[..., None] > 0, img, 0).astype(np.float32)
for _ in range(6):                    # extiende el color hacia afuera para que el borde no se ensucie
    crece = cv2.blur(img, (5, 5)) / np.maximum(cv2.blur(lleno.astype(np.float32), (5, 5)), 1e-3)[..., None]
    nuevo = cv2.dilate(lleno.astype(np.uint8), np.ones((5, 5))) > 0
    img, lleno = np.where((nuevo & ~lleno)[..., None], crece, img).astype(np.float32), nuevo
alfa = cv2.GaussianBlur(dentro.astype(np.float32), (0, 0), .8)

img = pincel(img, 4.0 * u + .8, .88)
img = nitido(img, .9, 2.2 * u)
img = cerdas(img, .03, int(16 * u) + 4, 1.4 * u + .3)
img = color(img, 1.10, 1.10)

# reflejos de ventana, como en sus frascos
def arco(cx, cy, r0, r1, a0, a1, n=24):
    a = np.radians(np.linspace(a0, a1, n))
    return [(cx + r0 * np.cos(t), cy + r0 * np.sin(t)) for t in a] + [(cx + r1 * np.cos(t), cy + r1 * np.sin(t)) for t in a[::-1]]
C = np.array([700, 1030]) * u
for m in (reflejo(alto, ancho, arco(*C, 372 * u, 338 * u, 205, 232), 3 * u, .62), reflejo(alto, ancho, arco(*C, 372 * u, 340 * u, 236, 243), 3 * u, .55),
          reflejo(alto, ancho, arco(*C, 376 * u, 360 * u, 18, 52), 4 * u, .30),
          reflejo(alto, ancho, arco(*C, 238 * u, 168 * u, 196, 228), 5 * u, .20), reflejo(alto, ancho, arco(*C, 238 * u, 190 * u, 232, 242), 5 * u, .20)):
    img = img * (1 - m[..., None]) + np.array([1, .98, 1]) * m[..., None]

fuerte, fina = tinta(normal, hondo, indice, 4.4 * u, .55, .03)
borde = cv2.erode((alfa > .5).astype(np.uint8), np.ones((3, 3)))
img = linea(img, fina * borde, .55)
img = linea(img, fuerte * borde, .90, .22)
img = brilla(img, .88, 12 * u, .25)

estrellas = [(x * u, y * u, r * u, hexa(c)) for x, y, r, c in ((560, 1100, 30, '#ffd98a'), (868, 1072, 24, '#ffe9b0'), (610, 1196, 22, '#f3c6ff'), (812, 1190, 34, '#ffd98a'), (770, 930, 18, '#fff0c0'), (560, 1010, 16, '#e9c6ff'))]
capa, a = destellos(alto, ancho, estrellas)
img, _ = encima(img, np.ones_like(alfa), capa, a)

contorno = silueta(alfa, 8.5 * u)
total = np.maximum(alfa, contorno)
img = np.where((alfa > .5)[..., None], img, TINTA)

# detrás: aura y volutas
P = lambda *p: [(x * u, y * u) for x, y in p]
yy, xx = np.mgrid[0:alto, 0:ancho].astype(np.float32)
d = np.sqrt(((xx - 700 * u) / (640 * u)) ** 2 + ((yy - 1010 * u) / (600 * u)) ** 2)
aura = np.clip(1 - d, 0, 1) ** 1.3 * .75
fondo = np.ones((alto, ancho, 3), np.float32) * np.array(hexa('#8b5cf0')) * (1 - aura[..., None] * .2) + np.array(hexa('#ffcf7a')) * aura[..., None] * .2
OSC, MED, CLA = hexa('#6a3cc8'), hexa('#9468ee'), hexa('#f1e6ff')
volutas = [
    (P((560, 1330), (300, 1400), (130, 1250), (190, 1040), (300, 900), (235, 740), (110, 640), (150, 500), (255, 505), (258, 590), (205, 600)), 190 * u, MED, CLA, .82),
    (P((520, 1420), (290, 1500), (120, 1430), (75, 1290), (150, 1190), (225, 1240), (190, 1310)), 120 * u, OSC, CLA, .72),
    (P((880, 1300), (1130, 1330), (1275, 1180), (1230, 990), (1110, 850), (1160, 680), (1290, 590), (1310, 450), (1220, 385), (1160, 450), (1205, 500)), 190 * u, MED, CLA, .82),
    (P((900, 1430), (1120, 1520), (1290, 1470), (1350, 1330), (1290, 1230), (1205, 1270), (1235, 1345)), 120 * u, OSC, CLA, .72),
    (P((930, 760), (1060, 640), (1075, 480), (1010, 350), (1070, 215), (1165, 205), (1170, 280)), 100 * u, OSC, CLA, .6),
    (P((480, 780), (350, 700), (345, 560), (400, 430), (350, 300), (265, 290), (262, 355)), 90 * u, OSC, CLA, .55)]
capa, a = humo(alto, ancho, volutas)
fondo, alfa_fondo = encima(fondo, aura, capa, a)
chispas = [(x * u, y * u, r * u, hexa(c)) for x, y, r, c in ((170, 830, 26, '#ffd98a'), (1235, 860, 32, '#ffd98a'), (330, 300, 18, '#e9c6ff'), (1090, 210, 22, '#ffe9b0'), (95, 1160, 18, '#e9c6ff'), (1310, 1040, 16, '#e9c6ff'), (1160, 1560, 20, '#ffd98a'), (250, 1570, 24, '#ffd98a'))]
capa, a = destellos(alto, ancho, chispas)
fondo, alfa_fondo = encima(fondo, alfa_fondo, capa, a)
img, total = encima(fondo, alfa_fondo, img, total)
guarda(salida, img, total)
