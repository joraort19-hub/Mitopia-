"""Junta el taller de la Maga Prisma con el dibujo de JROV: conserva sus vitrales, muros, techo y atril, y quita bancas y altar."""
import heapq
import sys

import cv2
import numpy as np

import vitrales_planos as planos
from acabado import abre, brilla, cerdas, color, guarda, linea, nitido, pincel, tinta

base, original, salida = sys.argv[1:4]
img, alfa, normal, hondo, indice = abre(base)
alto, ancho = alfa.shape
u = ancho / planos.ANCHO
dibujo = cv2.imread(original, cv2.IMREAD_COLOR)[..., ::-1].astype(np.float32) / 255
if dibujo.shape[1] != ancho:
    dibujo = cv2.resize(dibujo, (ancho, alto), interpolation=cv2.INTER_AREA)
E_ = lambda *p: np.round(np.array(p, float) * u).astype(np.int32)


def G(x, s):
    """Desenfoque de ``s`` píxeles del dibujo; los muy anchos se hacen en chico, que da lo mismo y tarda mucho menos."""
    x, s = x.astype(np.float32), s * u
    k = max(1, int(s // 6))
    if k == 1:
        return cv2.GaussianBlur(x, (0, 0), s, borderType=cv2.BORDER_REPLICATE)
    chica = cv2.resize(x, (max(1, x.shape[1] // k), max(1, x.shape[0] // k)), interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(chica, (0, 0), s / k, borderType=cv2.BORDER_REPLICATE), (x.shape[1], x.shape[0]), interpolation=cv2.INTER_CUBIC)


def zona(puntos):
    m = np.zeros((alto, ancho), np.uint8)
    cv2.fillPoly(m, [E_(*puntos)], 1, cv2.LINE_AA)
    return m.astype(bool)


def sigue_la_junta(a, b, holgura=8):
    """Camino de ``a`` a ``b`` por lo más oscuro del dibujo: así el corte cae en las juntas del piso y no se nota."""
    (ax, ay), (bx, by) = np.minimum(E_(a, b), (ancho - 1, alto - 1)).tolist()
    m = round(holgura * u)
    x0, x1, y0, y1 = max(0, min(ax, bx) - m), min(ancho, max(ax, bx) + m + 1), max(0, min(ay, by) - m), min(alto, max(ay, by) + m + 1)
    gris = cv2.GaussianBlur(dibujo[y0:y1, x0:x1].mean(-1), (0, 0), 1.2 * u)
    raya = gris / (cv2.GaussianBlur(gris, (0, 0), 11 * u) + .02) # lo oscuro junto a lo suyo: una junta, no una sombra
    cuesta = np.clip((raya - .62) / .40, .02, 1)**1.6 + .015
    fin, ini = (by - y0, bx - x0), (ay - y0, ax - x0)
    mejor, viene, cola = np.full(gris.shape, 1e9), {}, [(0.0, ini)]
    mejor[ini] = 0
    while cola:
        d, (y, x) = heapq.heappop(cola)
        if (y, x) == fin:
            break
        if d > mejor[y, x]:
            continue
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            q = (y + dy, x + dx)
            if 0 <= q[0] < gris.shape[0] and 0 <= q[1] < gris.shape[1]:
                n = d + cuesta[q] * (1.41 if dy and dx else 1)
                if n < mejor[q]:
                    mejor[q], viene[q] = n, (y, x)
                    heapq.heappush(cola, (n, q))
    camino, q = [fin], fin
    while q != ini:
        q = viene[q]
        camino.append(q)
    return [((x + x0) / u, (y + y0) / u) for y, x in reversed(camino)]


def recorta(puntos):
    """Orilla de algo del dibujo: pasa por ``puntos`` y entre uno y otro se pega a su línea de tinta."""
    tijera = cv2.segmentation.IntelligentScissorsMB()
    p = E_(*puntos)
    m = round(24 * u)
    x0, y0 = np.maximum(p.min(0) - m, 0)
    x1, y1 = p.max(0) + m
    trozo = (dibujo[y0:y1, x0:x1, ::-1] * 255).astype(np.uint8)
    tijera.setEdgeFeatureCannyParameters(40, 110).setGradientMagnitudeMaxLimit(200).applyImage(trozo)
    camino = []
    for a, b in zip(p, p[1:]):
        tijera.buildMap(tuple(int(q) for q in a - (x0, y0)))
        camino += [tuple(q) for q in tijera.getContour(tuple(int(q) for q in b - (x0, y0))).reshape(-1, 2) + (x0, y0)]
    m = np.zeros((alto, ancho), np.uint8)
    cv2.fillPoly(m, [np.array(camino, np.int32)], 1)
    return m.astype(bool)


# ---------------------------------------------------------------- el mueble de la izquierda sigue detrás del atril, donde asomaba una banca
def sigue_el_mueble():
    y, x = np.mgrid[round(1120 * u):round(1330 * u), round(443 * u):round(512 * u)].astype(np.float32) / u
    arriba, abajo = lambda x: 1106 - .170 * (x - 229), lambda x: 1333 - .335 * (x - 227)
    de = x - 56
    t = (y - arriba(x)) / (abajo(x) - arriba(x))
    en_mueble = arriba(de) + t * (abajo(de) - arriba(de))
    ys = np.where(t <= 1.0, en_mueble, y - abajo(x) + abajo(de))
    copia = cv2.remap(dibujo.astype(np.float32), de.astype(np.float32) * np.float32(u), ys.astype(np.float32) * np.float32(u), cv2.INTER_CUBIC)
    sombra = np.clip((x - 440) / 75, 0, 1)[..., None] * .22
    hueco = zona([(445, 1123), (474, 1130), (487, 1149), (496, 1174), (492, 1203), (500, 1222), (500, 1326), (445, 1326)])
    corte = (slice(round(1120 * u), round(1120 * u) + x.shape[0]), slice(round(443 * u), round(443 * u) + x.shape[1]))
    dibujo[corte] = np.where(hueco[corte][..., None], copia * (1 - sombra), dibujo[corte])


sigue_el_mueble()
atril = recorta([(556, 946), (598, 941), (634, 957), (652, 948), (682, 944), (719, 952), (757, 953), (765, 965), (798, 968), (799, 982), (780, 1010), (765, 1029), (767, 1116), (737, 1127), (735, 1145), (723, 1172),
                 (726, 1180), (720, 1191), (719, 1343), (723, 1353), (731, 1360), (732, 1380), (742, 1383), (757, 1395), (760, 1415)]) | zona([(556, 946), (760, 1415), (540, 1500), (500, 1200), (500, 1000)])

# ---------------------------------------------------------------- dónde va piso nuevo: bancas, tapete y escalones
def por_juntas(*puntos):
    return [q for a, b in zip(puntos, puntos[1:]) for q in sigue_la_junta(a, b)]


# a la izquierda y a la derecha el corte sigue el aro de sus dos mosaicos y luego las juntas hasta el mueble
izquierda = por_juntas((726, 1324), (745, 1324), (770, 1326), (800, 1329), (820, 1331), (840, 1335), (860, 1343), (880, 1355), (895, 1368), (904, 1383), (905, 1395), (900, 1412), (885, 1427), (867, 1440), (855, 1449),
                       (830, 1457), (820, 1467), (795, 1477), (745, 1492)) + [(735, 1511)]
derecha = por_juntas((1578, 1511), (1582, 1480), (1583, 1463), (1593, 1448), (1617, 1430), (1647, 1415), (1673, 1405), (1707, 1395), (1747, 1387), (1793, 1382), (1827, 1381), (1877, 1381), (1927, 1381), (1960, 1381),
                     (2015, 1385), (2072, 1394), (2110, 1400), (2150, 1406), (2178, 1403), (2247, 1402), (2290, 1398), (2333, 1399), (2330, 1377), (2353, 1357), (2374, 1351)) + [(2253, 1272), (2250, 1240)]
nuevo = zona([(728, 1240)] + izquierda + derecha + [(2250, 1000), (728, 1000)])
piso = np.isin(indice, (900, 901))

# ---------------------------------------------------------------- pintura: pincel, cerdas y tinta como en el resto de las escenas
lleno = alfa > .98
_, cerca = cv2.distanceTransformWithLabels((~lleno).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
de = np.zeros(cerca.max() + 1, np.int64)
de[cerca[lleno]] = np.flatnonzero(lleno)
img = img.reshape(-1, 3)[de[cerca]].reshape(img.shape)
img = pincel(img, 3.0 * u + .6, .80)
img = nitido(img, .6, 1.8 * u)
img = cerdas(img, .028, int(14 * u) + 3, 1.3 * u + .3)
hondo = np.minimum(hondo, 60)
lejos = np.clip((cv2.erode(hondo, np.ones((7, 7), np.uint8)) - 9) / 16, 0, 1) # manda lo de adelante: su línea no cambia de grueso a la mitad
CALLA, FINAS = (900, 901, 903, 904), (906, 907, 908)          # sin líneas por dentro; con línea delgada
cubre = lambda m: np.maximum(m, cv2.dilate(m, np.ones((3, 3), np.uint8)) * .75) # tapa el filo claro que queda junto a la línea
fuerte, fina = map(cubre, tinta(normal, hondo, indice, 2.0 * u + .2, .50, .05, CALLA, FINAS, contacto=0))
delgada, fina_lejos = map(cubre, tinta(normal, hondo, indice, 1.2 * u + .2, .50, .05, CALLA, FINAS, contacto=0))
img = linea(img, np.where(lejos > .35, fina_lejos, fina), .60)
img = linea(img, np.where(lejos > .35, delgada, fuerte) * (1 - .25 * lejos), .86, .28)

# el tono del dibujo: madera menos anaranjada y sombra más honda
img = color(np.clip(img, 0, 1) * np.array([.91, .87, .80]), .92, 1.04, sombra=(.05, .03, .03), luz=(.01, .01, -.01))
aire = (np.clip((hondo - 12) / 16, 0, 1) * .20)[..., None]    # hacia el fondo todo se suaviza, como en sus muros
img = img * (1 - aire) + np.array([.70, .58, .44]) * aire

# el piso nuevo toma la luz del piso viejo que tiene junto
junto = (piso & ~nuevo & ~atril & (alfa > .98) & zona([(250, 1330), (870, 1340), (870, 1512), (150, 1512)])) | (piso & ~nuevo & zona([(1480, 1395), (2250, 1400), (2380, 1350), (2590, 1440), (2560, 1512), (1480, 1512)]))
peso = sum(k * G(junto, s) for s, k in ((26, 1), (120, .02), (420, .0004))) + 1e-9
toma = lambda x: sum(k * G(x * junto[..., None], s) for s, k in ((26, 1), (120, .02), (420, .0004))) / peso[..., None]
ajuste = np.clip(toma(dibujo) / np.maximum(toma(img), .02), .45, 1.5)
img = np.where((indice == 900)[..., None], img * ajuste, img)

# la luz del rosetón cae al piso: su propio dibujo, estirado por la tarde
roseta = cv2.resize(dibujo[round(372 * u):round(668 * u), round(1378 * u):round(1674 * u)], (400, 400), interpolation=cv2.INTER_AREA)
yy, xx = np.mgrid[0:400, 0:400] / 199.5 - 1
vivo = np.clip((roseta.max(-1) - roseta.min(-1) - .16) / .25, 0, 1) * (np.hypot(xx, yy) < .93)
roseta = np.dstack([np.clip(roseta / roseta.max(-1, keepdims=True), 0, 1) * vivo[..., None], vivo]).astype(np.float32)
luz = np.zeros((alto, ancho, 4), np.float32)
for cx, cy, rx, ry, giro, fuerza in ((-1.42, 6.25, .86, .84, -.30, 1.0), (-2.45, 11.3, .70, 1.1, -.3, .70), (1.05, 12.9, .75, 1.3, .3, .60)):
    x, y = np.meshgrid(np.arange(ancho) / u, np.arange(alto) / u)
    debajo = y > planos.FUGA[1] + 20
    px, py = planos.en_piso(x, np.where(debajo, y, planos.FUGA[1] + 20))
    dx, dy = px - cx, py - cy
    a = (dx * np.cos(giro) + dy * np.sin(giro)) / rx
    b = (-dx * np.sin(giro) + dy * np.cos(giro)) / ry
    q = cv2.remap(roseta, ((a + 1) * 199.5).astype(np.float32), ((1 - b) * 199.5).astype(np.float32), cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    luz += np.where(debajo[..., None], q, 0) * fuerza
luz = cv2.GaussianBlur(luz, (0, 0), 1.6 * u)
luz *= (piso & (nuevo | (indice == 901)))[..., None]
img = np.clip(img, 0, 1)
claro = img.mean(-1, keepdims=True)
tinte = np.clip(luz[..., 3:] * .72, 0, .72)
img = img * (1 - tinte) + np.clip(luz[..., :3] / np.maximum(luz[..., 3:], .05), 0, 1) * (.62 + .80 * claro) * tinte

img = np.clip(img, 0, 1)

# el rayo que entra al prisma de la mesa y sale hecho arcoíris sobre la madera
en_dibujo = lambda x, y, z: (planos.FUGA[0] + planos.FOCO * x / y, planos.FUGA[1] + planos.FOCO * (planos.OJO - z) / y)


def haz(a0, a1, b0, b1, tono, de, a):
    """Tira de luz de ``a0-a1`` a ``b0-b1`` que se va apagando de ``de`` hasta ``a``."""
    p = [np.array(en_dibujo(*q)) * u for q in (a0, b0, b1, a1)]
    m = np.zeros((alto, ancho), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(p) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    eje = (p[1] + p[2] - p[0] - p[3]) / 2
    yy, xx = np.nonzero(m)
    t = np.clip(((xx - p[0][0]) * eje[0] + (yy - p[0][1]) * eje[1]) / (eje @ eje), 0, 1)
    k = (m[yy, xx] / 255 * (de + (a - de) * t))[:, None]
    img[yy, xx] = img[yy, xx] * (1 - k) + np.array(tono) * k


PX, PY, PZ = -.46, 9.0, .92                                    # el prisma del modelo: centro de su base
haz((-1.75, PY, PZ + .62), (-1.75, PY, PZ + .66), (PX - .075, PY, PZ + .115), (PX - .068, PY, PZ + .130), (1, .98, .88), .0, .85)
ARCO = ((.96, .36, .36), (1, .66, .28), (1, .90, .36), (.46, .84, .46), (.34, .68, .98), (.62, .46, .96))
for q, tono in enumerate(ARCO):
    sale, llega = (lambda t: (PX + .070 + .020 * t, PY, PZ + .125 - .035 * t)), (lambda t: (PX + .72 - .12 * t, PY - .10, PZ + .070 - .085 * t))
    haz(sale(q / 6), sale((q + 1) / 6), llega(q / 6), llega((q + 1) / 6), tono, .95, .10)

# ---------------------------------------------------------------- todo junto
nitida = lambda m: np.clip((cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8) - .5) * 1.6 + .5, 0, 1)
cosas = (indice > 0) & (~piso | (indice == 901))
va = nitida(cosas | (nuevo & (indice == 900))) * (1 - nitida(atril))
va = va[..., None]
junta_ = np.clip(img, 0, 1) * va + dibujo * (1 - va)

# sombra de contacto del atril sobre lo nuevo, y el resplandor del cristal que flota
pie = G(atril & zona([(500, 1150), (780, 1150), (780, 1420), (500, 1420)]), 14) * (1 - atril) * va[..., 0]
junta_ *= 1 - .45 * pie[..., None]
halo = np.clip(G(indice == 905, 16) * .5 + G(indice == 905, 55) * .9, 0, .7)[..., None]
junta_ = 1 - (1 - np.clip(junta_, 0, 1)) * (1 - halo * np.array([.45, .80, 1.0]) * .55)
guarda(salida, junta_)
