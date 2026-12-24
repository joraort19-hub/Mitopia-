"""v25.4 · Objetos del paquete 1 (y las 3 reliquias del paquete 2) que ya existían en el juego con otro dibujo de JROV:
el dibujo nuevo reemplaza al anterior bajo el mismo objeto (mismo id, nombre, precio y tienda), como en v24.6.
 - 11 atuendos: Sombrero de mago, 7 colgantes, Bufanda de nube con arcoíris y 2 pares de botas.
 - 10 reliquias del misterio del Gran Árbol (se llevan en la mano).
Escribe: img/objetos/arte/<id>.webp (y <id>-1.webp = pieza para vestir: dije sin cordón o una sola bota), el ícono de cada uno
en su hoja img/objetos/accesorios-<ranura>-<n>.webp, y en los 4 motores la caja (N24A), la colocación (N25I) y la tabla nueva
N25C (colgantes que se visten con su <id>-1.webp; el motor dibuja el cordón).
Antes hay que correr corta.py.  Uso: python3 objetos.py <carpeta con p01 p02> <carpeta de corta.py> <raíz del sitio>"""
import json, os, re, sys, glob, numpy as np, cv2
from PIL import Image
AQ = os.path.dirname(os.path.abspath(__file__)); ARTE, CORTE, R = [x.rstrip('/') + '/' for x in sys.argv[1:4]]
M = json.load(open(os.path.join(AQ, '..', 'paquetes', 'datos', 'cruce.json'), encoding='utf-8'))
REL = {'relicario-semilla-dorada': 'o24_relicario_de_la_semilla_dorada', 'estandarte-partido': 'o24_fragmento_del_estandarte_parti',
       'farol-estrella-aurora': 'o24_farol_de_la_estrella_aurora', 'reloj-arena-oasis': 'o24_reloj_de_arena_del_oasis',
       'mapa-corteza': 'o24_mapa_de_corteza_que_se_revela', 'llave-raiz': 'o24_llave_de_raiz', 'pluma-sello-juez': 'o24_pluma_y_sello_del_juez',
       'brujula-savia': 'o24_brujula_de_savia', 'caliz-rocio-lunar': 'o24_caliz_de_rocio_lunar', 'corazon-ambar': 'o24_corazon_de_ambar_con_hoja_fosi'}
# colocación en la criatura (N25I). cabeza: [ancho÷cabeza, cuánto se hunde, corrimiento] · colgante: ["p", ancho÷cuello] ·
# bufanda: ["s", ancho÷cuello, parte que queda arriba del cuello] · botas: [alto÷ancho de una bota, ancho÷pata, 0] · mano: [agarre x, agarre y, tamaño]
N25I = {'mago': [1.62, .33, .03],
        'o24_amuleto_de_concha': ['p', .5], 'o24_amuleto_de_ojo_celestial': ['p', .4], 'o24_amuleto_del_corazon_sagrado': ['p', .66],
        'o24_collar_constelacion_de_la_espe': ['p', .56], 'o24_medallon_solar': ['p', .44], 'o24_silbato_de_madera': ['p', .5],
        'o24_talisman_del_sol_y_luna': ['p', .52], 'o24_bufanda_de_nube_con_arcoiris': ['s', 1.12, .17],
        'o24_botas_de_viajero': [0, 1.0, 0], 'o24_botas_de_charco_saltarin': [0, 1.18, 0],
        'o24_relicario_de_la_semilla_dorada': [.5, .9, .85], 'o24_fragmento_del_estandarte_parti': None,   # va en la espalda, con su caja de siempre
        'o24_farol_de_la_estrella_aurora': [.5, .9, .85],
        'o24_reloj_de_arena_del_oasis': [.5, .88, .8], 'o24_mapa_de_corteza_que_se_revela': [.5, .75, .8], 'o24_llave_de_raiz': [.3, .72, 1.2],
        'o24_pluma_y_sello_del_juez': [.5, .85, .85], 'o24_brujula_de_savia': [.5, .8, .78], 'o24_caliz_de_rocio_lunar': [.5, .82, .9],
        'o24_corazon_de_ambar_con_hoja_fosi': [.5, .78, .75]}
COLG = [k for k, v in N25I.items() if v and v[0] == 'p']; BOTAS = ['o24_botas_de_viajero', 'o24_botas_de_charco_saltarin']
def limpia(im):
    a = np.asarray(im.convert('RGBA')).copy(); al = a[..., 3]; al[al < 24] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > 0).astype(np.uint8), 8)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] < 0.0004 * al.size: al[lab == k] = 0
    im = Image.fromarray(a, 'RGBA'); return im.crop(im.getbbox())
def achica(im, mx):
    if max(im.size) > mx: f = mx / max(im.size); im = im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
    return im
def icono(im):
    im = achica(im, 232) if max(im.size) > 232 else im.resize((max(1, round(im.width * 232 / max(im.size))), max(1, round(im.height * 232 / max(im.size)))), Image.LANCZOS)
    c = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); c.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2), im); return c
def caja(sl, nom, asp):                                                            # misma regla que objetos24/objetos243.py
    def fit(mw, mh): w = min(mw, mh * asp); return w, w / asp
    if sl == 'espalda': w, hh = fit(90, 180); return [170 - w / 2, 80 - hh / 2, w, hh]            # estandartes
    if sl == 'cabeza': w, hh = fit(104, 78); return [100 - w / 2, 50 - hh, w, hh]
    if sl == 'cuello':
        if nom.lower().startswith(('bufanda', 'collar')): w, hh = fit(92, 74); return [100 - w / 2, 110, w, hh]
        w, hh = fit(54, 62); return [100 - w / 2, 116, w, hh]
    if sl == 'pies': w, hh = fit(86, 44); return [100 - w / 2, 178 - hh / 2, w, hh]
    if asp < 0.62: w, hh = fit(64, 100); return [156 - w / 2, 118 - hh / 2, w, hh]
    w, hh = fit(66, 74); return [156 - w / 2, 128 - hh / 2, w, hh]
# catálogo: ranura, nombre y celda del ícono de cada objeto
CAT = {}; dobj = glob.glob(R + 'datos-obj.*.js'); assert len(dobj) == 1; t = open(dobj[0], encoding='utf-8').read(); dec = json.JSONDecoder()
for m in re.finditer(r'MDAT\.mete\("(\w+)",', t):
    L, _ = dec.raw_decode(t[m.end():])
    for x in L: CAT[x[0]] = (m.group(1), x[1], x[7], x[8], x[9])
ARTES = {i: CORTE + i + '.png' for i in N25I if not i.startswith('o24_') or i in COLG or i in BOTAS or 'bufanda' in i}
ARTES.update({o: ARTE + M[f]['archivo'] for f, o in REL.items()})
assert set(ARTES) == set(N25I) and all(i in CAT for i in ARTES), set(N25I) ^ set(ARTES)
hojas = {}; N24A = {}; N25C = {}
for i, src in sorted(ARTES.items()):
    sl, nom, hj, col, fila = CAT[i]; im = limpia(Image.open(src)); achica(im, 480).save(R + 'img/objetos/arte/%s.webp' % i, 'WEBP', quality=88, method=6)
    N24A[i] = [round(v, 1) for v in caja(sl, nom, im.width / im.height)] + [sl]
    if (sl, hj) not in hojas: hojas[(sl, hj)] = Image.open(R + 'img/objetos/accesorios-%s-%d.webp' % (sl, hj)).convert('RGBA')
    H = hojas[(sl, hj)]; assert (col + 1) * 256 <= H.width and (fila + 1) * 256 <= H.height, i
    H.paste(Image.new('RGBA', (256, 256), (0, 0, 0, 0)), (col * 256, fila * 256)); H.paste(icono(im), (col * 256, fila * 256))
    if i in COLG or i in BOTAS:
        u = limpia(Image.open(CORTE + i + '-1.png')); u = achica(u, 340); u.save(R + 'img/objetos/arte/%s-1.webp' % i, 'WEBP', quality=88, method=6)
        if i in COLG: N25C[i] = round(u.height / u.width, 3)
        else: N25I[i][0] = round(u.height / u.width, 3)
    print('%-38s %-7s %s %s' % (i, sl, im.size, N24A[i][:4]))
for (sl, n), H in hojas.items(): H.save(R + 'img/objetos/accesorios-%s-%d.webp' % (sl, n), 'WEBP', quality=88, method=5); print('hoja', sl, n)
# motores
J = lambda o: json.dumps(o, separators=(',', ':'), ensure_ascii=False)
def tabla(t, marca, fn):
    i = t.index(marca) + len(marca); o, j = dec.raw_decode(t[i:]); fn(o); return t[:i] + J(o) + t[i + j:]
PON_A = 'if(q==="cuello"){P=D.n;it=it||["p",.42];W=P[2]*it[1];H=W*a;x=P[0]-W/2;'
PON_B = ('if(q==="cuello"){P=D.n;it=it||["p",.42];/*v254*/if(N25C[id]){if(!N25B[id]){N25bota(id);if(N25B[id]===undefined)return null}if(N25B[id]){im=N25B[id];a=N25C[id]}}'
         'W=P[2]*it[1];H=W*a;x=P[0]-W/2;')
PRE_A = 'var z=p&&p.acc&&p.acc.pies;if(z&&N25I[z])return Promise.all([a,N25bota(z)])'
PRE_B = 'var z=p&&p.acc&&p.acc.pies,zc=p&&p.acc&&p.acc.cuello,l=[a];if(z&&N25I[z])l.push(N25bota(z));if(zc&&N25C[zc])l.push(N25bota(zc));if(l.length>1)return Promise.all(l)'
for fn in ['arte-w.js', 'arte.html', 'juegos.html', 'motor.html']:
    p = R + 'motor/' + fn; t = open(p, encoding='utf-8').read()
    t = tabla(t, 'var N24A=', lambda o: o.update({k: v[:4] + ([v[4]] if len(o.get(k, [])) > 4 else []) for k, v in N24A.items()}))
    t = tabla(t, 'N25I=', lambda o: (o.update({k: v for k, v in N25I.items() if v}), [o.pop(k, None) for k, v in N25I.items() if not v]))
    a = t.index('/*N25<*/'); b = t.index('/*N25>*/'); blk = t[a:b]
    blk = re.sub(r'/\*v254c\*/var N25C=\{.*?\};', '', blk)
    for x, y in ((PON_A, PON_B), (PRE_A, PRE_B)):
        if y not in blk: assert blk.count(x) == 1, (fn, x[:40]); blk = blk.replace(x, y)
    k = blk.index('function N25bota('); blk = blk[:k] + '/*v254c*/var N25C=' + J(N25C) + ';' + blk[k:]
    open(p, 'w', encoding='utf-8').write(t[:a] + blk + t[b:]); print('motor', fn)
# la herramienta de v24.3 queda al día
p = os.path.join(AQ, '..', 'objetos24', 'obj243.json'); o = json.load(open(p, encoding='utf-8')); o['art'].update(N24A); json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False)
json.dump({'N24A': N24A, 'N25I': N25I, 'N25C': N25C}, open(os.path.join(AQ, 'objetos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
