"""v25.4 · Atuendos del paquete 1: de cada ilustración (objeto suelto, una sola imagen) saca lo que el motor necesita para vestirlo.
 - Sombrero de mago: llegó dibujado sobre un busto; se quita el busto (piel y su contorno) y queda el sombrero con su hueco.
 - Colgantes (7): se separa el dije de su cordón (el motor dibuja el cordón alrededor del cuello de cada especie).
 - Botas (2 pares): se separa la bota de enfrente (el motor pone una bota en cada pata).
 - Bufanda: va entera.
Deja en <salida>/<id>.png (arte completo, limpio) y <salida>/<id>-1.png (pieza para vestir).  Uso: python3 corta.py <carpeta con p01> <salida>"""
import json, os, sys, numpy as np, cv2
from PIL import Image
AQ = os.path.dirname(os.path.abspath(__file__)); ARTE, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
M = json.load(open(os.path.join(AQ, '..', 'paquetes', 'datos', 'cruce.json'), encoding='utf-8')); os.makedirs(OUT, exist_ok=True)
def carga(i):
    a = np.asarray(Image.open(ARTE + M[i]['archivo']).convert('RGBA')).copy(); al = a[..., 3]; al[al < 24] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > 0).astype(np.uint8), 8)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] < 0.0004 * al.size: al[lab == k] = 0
    return a
def mayor(a, umbral=128, halo=0, quitado=None):
    """deja solo el pedazo sólido más grande. Con halo>0 conserva su resplandor hasta esa distancia y lo rehace, con el
    mismo degradado, donde pasaba el cordón que se quitó"""
    solido = (a[..., 3] > umbral).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(solido, 8)
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); m = (lab == k).astype(np.uint8)
    otros = cv2.dilate(((solido > 0) & (m == 0)).astype(np.uint8), np.ones((13, 13), np.uint8))
    if quitado is not None: otros = np.maximum(otros, (quitado > 0).astype(np.uint8))
    if not halo:
        a[..., 3] = np.where((cv2.dilate(m, np.ones((5, 5), np.uint8)) > 0) & ((m > 0) | (otros == 0)), a[..., 3], 0); return a
    d = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5); suave = ((m == 0) & (otros == 0) & (d <= halo)).astype(np.float32)
    hueco = (m == 0) & (otros > 0) & (d <= halo); o = a.copy(); o[..., 3] = np.where((m > 0) | (suave > 0), a[..., 3], 0)
    pre = np.dstack([a[..., :3].astype(np.float32) * (a[..., 3:4] / 255.0), a[..., 3].astype(np.float32)]) * suave[..., None]   # promedio vecino solo del resplandor
    for sg in (14, 40):
        den = cv2.GaussianBlur(suave, (0, 0), sg); num = cv2.GaussianBlur(pre, (0, 0), sg); z = hueco & (den > 0.02)
        al = num[..., 3] / np.maximum(den, 1e-6); rgb = num[..., :3] / np.maximum(num[..., 3:4], 1e-6) * 255
        o[..., 3][z] = np.clip(al[z], 0, 255).astype(np.uint8); o[..., :3][z] = np.clip(rgb[z], 0, 255).astype(np.uint8); hueco = hueco & ~z
    return o
def borra(a, polis, pluma=0):
    m = np.zeros(a.shape[:2], np.uint8)
    for p in polis:
        if len(p) == 4 and not isinstance(p[0], (list, tuple)): x0, y0, x1, y1 = p; p = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        cv2.fillPoly(m, [np.int32(p)], 255)
    if pluma: m = cv2.GaussianBlur(m, (0, 0), pluma)
    a[..., 3] = (a[..., 3].astype(np.float32) * (1 - m / 255.0)).astype(np.uint8); return a, m
def oscuro(a, tope=165): return ((a[..., :3].astype(np.int32).sum(2) < tope) & (a[..., 3] > 128)).astype(np.uint8)
def crece(a, mk, ancho):
    """cuenca con el contorno como clase aparte (4): así ninguna pieza se cuela por las líneas de la otra; después la pieza 2
    se queda con todo el contorno que la toca (el compartido incluido)"""
    cv2.watershed(cv2.GaussianBlur(np.ascontiguousarray(a[..., :3][..., ::-1]), (0, 0), 1.2), mk)
    f = (mk == 2).astype(np.uint8); linea = ((mk == 4) | (mk == -1) | (oscuro(a) > 0)).astype(np.uint8)
    f = np.maximum(f, cv2.dilate(f, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * ancho + 1, 2 * ancho + 1))) & linea)
    return cv2.morphologyEx(f, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
def cuenca(a, frente, atras):
    """separa dos piezas que se tocan: crece desde puntos de cada una y se detiene en los contornos"""
    mk = np.zeros(a.shape[:2], np.int32); mk[a[..., 3] < 128] = 1; mk[cv2.erode(oscuro(a), np.ones((7, 7), np.uint8)) > 0] = 4
    for v, pts in ((2, frente), (3, atras)):
        for x, y in pts: cv2.circle(mk, (x, y), 14, v, -1)
    f = crece(a, mk, 22); a[..., 3] = np.where(f > 0, a[..., 3], 0); return a
def guarda(a, nombre):
    im = Image.fromarray(a, 'RGBA'); bb = Image.fromarray((a[..., 3] > 8).astype(np.uint8) * 255).getbbox(); im.crop(bb).save(OUT + nombre + '.png'); return bb
COLG = {  # recortes que separan el dije del cordón (coordenadas de la ilustración de 2048); luego se deja solo el pedazo más grande
 'o24_amuleto_de_concha': dict(b=[(0, 0, 2048, 905), (1100, 780, 1340, 940)]),
 'o24_amuleto_de_ojo_celestial': dict(b=[(0, 0, 2048, 1000), (850, 940, 972, 1075), (1068, 940, 1200, 1075)]),
 'o24_amuleto_del_corazon_sagrado': dict(b=[[(880, 720), (1005, 720), (1000, 838), (985, 848), (982, 905), (920, 905), (880, 850)], [(1055, 850), (1075, 790), (1215, 750), (1240, 880), (1130, 905), (1085, 960), (1055, 960)]], pluma=2, halo=230),
 'o24_collar_constelacion_de_la_espe': dict(b=[(590, 900, 720, 1088), [(1068, 1120), (1200, 1050), (1260, 1150), (1100, 1235), (1075, 1215)]]),
 'o24_medallon_solar': dict(b=[(850, 380, 984, 640), (1058, 380, 1200, 640)]),
 'o24_silbato_de_madera': dict(b=[(1000, 480, 1260, 628), (1270, 690, 1340, 800)]),
 'o24_talisman_del_sol_y_luna': dict(b=[(0, 0, 2048, 745)]),
}
BOTAS = {
 'o24_botas_de_charco_saltarin': dict(f=[(1400, 520), (1400, 800), (1300, 1200), (1100, 1500), (1600, 1050), (1500, 1500), (1250, 1620)], t=[(900, 450), (800, 700), (600, 1100), (500, 1350), (620, 800), (900, 1000), (400, 1450)]),
 'o24_botas_de_viajero': dict(sola=(1400, 1300)),                                   # este par no se toca: la bota de enfrente es un pedazo aparte
}
for i, c in COLG.items():
    a = carga(i); guarda(a.copy(), i); a, q = borra(a, c['b'], c.get('pluma', 0)); a = mayor(a, halo=c.get('halo', 0), quitado=q if c.get('halo') else None); print(i, guarda(a, i + '-1'))
for i, c in BOTAS.items():
    a = carga(i); guarda(a.copy(), i)
    if 'sola' in c:
        n, lab = cv2.connectedComponents((a[..., 3] > 128).astype(np.uint8), 8); k = lab[c['sola'][1], c['sola'][0]]; assert k > 0
        a[..., 3] = np.where(cv2.dilate((lab == k).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0, a[..., 3], 0); a = mayor(a)
    else: a = cuenca(a, c['f'], c['t']); a = mayor(a)
    print(i, guarda(a, i + '-1'))
a = carga('o24_bufanda_de_nube_con_arcoiris'); print('bufanda', guarda(a, 'o24_bufanda_de_nube_con_arcoiris'))
# sombrero de mago: fuera el busto (piel clara y su contorno); queda el hueco por donde asoma la cabeza de la criatura
a = carga('mago'); hsv = cv2.cvtColor(np.ascontiguousarray(a[..., :3]), cv2.COLOR_RGB2HSV).astype(np.int32); al = a[..., 3] > 128
osc = oscuro(a) > 0; piel = al & ~osc & (hsv[..., 2] > 150) & (hsv[..., 1] < 105) & (hsv[..., 0] < 25); somb = al & ~piel & ~osc
mk = np.zeros(a.shape[:2], np.int32); mk[~al] = 1; e7 = np.ones((7, 7), np.uint8)
mk[cv2.erode(osc.astype(np.uint8), e7) > 0] = 4; mk[cv2.erode(somb.astype(np.uint8), e7) > 0] = 2; mk[cv2.erode(piel.astype(np.uint8), e7) > 0] = 3
f = crece(a, mk, 20); f = cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
b = a.copy(); b[..., 3] = np.where(f > 0, a[..., 3], 0); b = mayor(b); print('mago', guarda(b, 'mago'))
