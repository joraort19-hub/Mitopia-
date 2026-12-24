"""v25.4 · Las dos criaturas pintadas que faltaban (paquete 1): Aeris navideño y Burbu viejito.
Alinea cada ilustración con el dibujo base de su especie (SIFT + transformación de semejanza), la guarda en
img/especies/pintados/<especie>-<pincel>.webp y apunta su caja en N24P de los 4 motores (mismo método que pintados24/rect.py).
También: la Enciclopedia las lista (data-pint) y el Vestidor deja de tratarlas como «faltan».
Uso: python3 pintadas.py <carpeta con p01> <raíz del sitio>"""
import json, os, re, sys, numpy as np, cv2
from PIL import Image
AQ = os.path.dirname(os.path.abspath(__file__)); ARTE, R = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
M = json.load(open(os.path.join(AQ, '..', 'paquetes', 'datos', 'cruce.json'), encoding='utf-8'))
PINT = {'aeris-navideno': ('aeris', 'navideno'), 'burbu-abuelito': ('burbu', 'abuelito')}
dec = json.JSONDecoder()
def tabla(t, marca):
    i = t.index(marca) + len(marca); o, j = dec.raw_decode(t[i:]); return o, i, i + j
N22 = tabla(open(R + 'motor/arte-w.js', encoding='utf-8').read(), 'N22=')[0]
def gris(rgba):
    a = rgba[..., 3:4].astype(np.float32) / 255; return (rgba[..., :3].astype(np.float32) * a + 255 * (1 - a)).mean(2).astype(np.uint8)
def limpia(im):
    """quita el velo casi transparente y las motas sueltas que dejan las exportaciones"""
    a = np.asarray(im).copy(); al = a[..., 3]; al[al < 24] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > 0).astype(np.uint8), 8)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] < 0.0004 * al.size: al[lab == k] = 0
    a[..., 3] = al; return a
F = 2.0; out = {}
for fid, (sp, pin) in PINT.items():
    B = limpia(Image.open(ARTE + M[fid]['archivo']).convert('RGBA'))
    base = np.asarray(Image.open(R + 'img/especies/%s.webp' % sp).convert('RGBA')); bh, bw = base.shape[:2]
    sb = 1024 / bh; Wn = bw * sb; I = N22[sp]['i']; kx = I[2] / Wn; ky = I[3] / 1024
    f = 1024 / B.shape[0]; g1 = cv2.resize(gris(B), None, fx=f, fy=f, interpolation=cv2.INTER_AREA); g0 = gris(base)
    sift = cv2.SIFT_create(4000); k1, d1 = sift.detectAndCompute(g1, None); k0, d0 = sift.detectAndCompute(g0, None)
    mm = [a for a, b in cv2.BFMatcher().knnMatch(d1, d0, k=2) if a.distance < 0.72 * b.distance]
    P1 = np.float32([k1[m.queryIdx].pt for m in mm]) / f; P0 = np.float32([k0[m.trainIdx].pt for m in mm]) * sb
    T, inl = cv2.estimateAffinePartial2D(P1, P0, method=cv2.RANSAC, ransacReprojThreshold=6)
    s = float(np.hypot(T[0, 0], T[1, 0])); rot = float(np.degrees(np.arctan2(T[1, 0], T[0, 0])))
    print(fid, 'pares', len(mm), 'buenos', int(inl.sum()), 'escala %.4f giro %.2f°' % (s, rot)); assert inl.sum() >= 25 and abs(rot) < 3, 'alineación dudosa'
    T = np.float64([[s, 0, T[0, 2]], [0, s, T[1, 2]]])                        # sin giro: la pose es la misma
    h, w = B.shape[:2]; C = np.array([[0, 0, 1], [w, 0, 1], [0, h, 1], [w, h, 1]], float) @ T.T; x0, y0 = C.min(0); x1, y1 = C.max(0)
    T2 = T.copy(); T2[:, 2] -= [x0, y0]; T2 *= F; W2, H2 = int(np.ceil((x1 - x0) * F)), int(np.ceil((y1 - y0) * F))
    P = np.zeros((h, w, 4), np.float32); a = B[..., 3:4] / 255.0; P[..., :3] = B[..., :3] * a; P[..., 3:] = a * 255
    Wp = cv2.warpAffine(P, T2, (W2, H2), flags=cv2.INTER_AREA if s * F < 1 else cv2.INTER_CUBIC, borderValue=0)
    al = np.clip(Wp[..., 3], 0, 255); rgb = np.where(al[..., None] > 0, Wp[..., :3] / np.maximum(al[..., None] / 255, 1e-6), 0)
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al]).astype(np.uint8), 'RGBA'); bb = im.getbbox(); im = im.crop(bb)
    X0 = x0 + bb[0] / F; Y0 = y0 + bb[1] / F; Wb = (bb[2] - bb[0]) / F; Hb = (bb[3] - bb[1]) / F
    X = I[0] + X0 * kx; Y = I[1] + Y0 * ky; W = Wb * kx; H = Hb * ky
    vb = [-30, -40, 260, 250]; a0 = min(vb[0], X - 3); b0 = min(vb[1], Y - 3); a1 = max(vb[0] + vb[2], X + W + 3); b1 = max(vb[1] + vb[3], Y + H + 3); v = ''
    if (a0, b0, a1, b1) != (vb[0], vb[1], vb[0] + vb[2], vb[1] + vb[3]):
        ww, hh = a1 - a0, b1 - b0; asp = 260 / 250
        if ww / hh < asp: nw = hh * asp; a0 -= (nw - ww) / 2; ww = nw
        else: nh = ww / asp; b0 -= (nh - hh); hh = nh
        v = '%.1f %.1f %.1f %.1f' % (a0, b0, ww, hh)
    out[sp + '|' + pin] = [round(X, 1), round(Y, 1), round(W, 1), round(H, 1)] + ([v] if v else [])
    if im.height > 900: im = im.resize((round(im.width * 900 / im.height), 900), Image.LANCZOS)
    im.save(R + 'img/especies/pintados/%s-%s.webp' % (sp, pin), 'WEBP', quality=86, method=6); print('  ', sp + '|' + pin, out[sp + '|' + pin], im.size)
# motores
for fn in ['arte-w.js', 'arte.html', 'juegos.html', 'motor.html']:
    p = R + 'motor/' + fn; t = open(p, encoding='utf-8').read(); o, i, j = tabla(t, 'var N24P='); o.update(out)
    open(p, 'w', encoding='utf-8').write(t[:i] + json.dumps(dict(sorted(o.items())), separators=(',', ':'), ensure_ascii=False) + t[j:])
print('motores: N24P con', len(o), 'criaturas pintadas')
# Enciclopedia: lista de pinceles de JROV de cada especie
p = R + 'especies.html'; t = open(p, encoding='utf-8').read(); n = 0
for sp, pin in PINT.values():
    m = re.search(r'<[^>]*\bid="%s"[^>]*>' % sp, t); assert m and 'data-pint="' in m.group(0), sp
    tag = m.group(0); L = re.search(r'data-pint="([^"]*)"', tag).group(1).split(',')
    if pin not in L:
        L = sorted(set(L + [pin]) - {''}); t = t.replace(tag, re.sub(r'data-pint="[^"]*"', 'data-pint="%s"' % ','.join(L), tag)); n += 1
open(p, 'w', encoding='utf-8').write(t); print('enciclopedia:', n)
# Vestidor: ya no faltan
p = R + 'portal.js'; t = open(p, encoding='utf-8').read(); a = '"faltan":{"abuelito":["burbu"],"navideno":["aeris"]}'
if a in t: assert t.count(a) == 1; open(p, 'w', encoding='utf-8').write(t.replace(a, '"faltan":{}')); print('vestidor: faltan {}')
