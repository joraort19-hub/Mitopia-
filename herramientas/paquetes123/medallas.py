"""v25.4 · Paquete 1: las 4 medallas del pasaporte que no tenían dibujo y las 6 ilustraciones del misterio del Gran Árbol.
 - Medallas Comerciante, Ahorro, Constancia y Nivel 10: img/ui/pas-<id>.webp (176 px de alto, como las otras 8) y su versión
   «sin ganar» pas-<id>-gris.webp, que se saca del mismo dibujo (gris = 0.85·luz + 22, la relación medida en las 8 que ya había).
   En portal.js se suman a la lista PAS (mismo orden que las medallas del pasaporte) y a la tabla de tamaños CJ.
 - Misterio: img/misterio/mis-cap-1…4.webp, mis-final.webp y mis-flores.webp (viñetas de orilla irregular, fondo transparente).
   En portal.js, cada capítulo de misterio.html muestra su viñeta (velada mientras está cerrado), el final la suya, y el aviso de
   la Isla «El Gran Árbol florece» lleva las flores doradas.
Se puede correr varias veces.  Uso: python3 medallas.py <carpeta con p01> <raíz del sitio>"""
import json, os, re, sys, numpy as np, cv2
from PIL import Image
AQ = os.path.dirname(os.path.abspath(__file__)); ARTE, R = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
M = json.load(open(os.path.join(AQ, '..', 'paquetes', 'datos', 'cruce.json'), encoding='utf-8'))
PAS = ['comerciante', 'ahorro', 'constancia', 'nivel-10']                    # orden de las medallas 9 a 12 del pasaporte
MIS = ['cap-1', 'cap-2', 'cap-3', 'cap-4', 'final', 'flores']

def limpia(im, motas=40):
    """quita el velo casi transparente de la exportación y las motas de menos de «motas» pixeles (los destellos se quedan)"""
    a = np.asarray(im.convert('RGBA')).copy(); al = a[..., 3]; al[al < 24] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > 0).astype(np.uint8), 8)
    for k in range(1, n):
        if st[k, cv2.CC_STAT_AREA] < motas: al[lab == k] = 0
    im = Image.fromarray(a, 'RGBA'); return im.crop(im.getbbox())
def alto(im, n): return im.resize((max(1, round(im.width * n / im.height)), n), Image.LANCZOS)
def gris(im):
    a = np.asarray(im).astype(np.float32); L = a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114
    g = np.clip(L * .85 + 22, 0, 255); o = np.dstack([g, g, g, a[..., 3]]).astype(np.uint8); return Image.fromarray(o, 'RGBA')

# ---------- imágenes ----------
CJ = {}
for k in PAS:
    im = limpia(Image.open(ARTE + M['pas-' + k]['archivo'])); f = 480 / max(im.size)
    CJ['pas-' + k] = {'w': round(im.width * f), 'h': round(im.height * f)}; CJ['pas-' + k + '-gris'] = dict(CJ['pas-' + k])
    ch = alto(im, 176); ch.save(R + 'img/ui/pas-%s.webp' % k, 'WEBP', quality=90, method=6); gris(ch).save(R + 'img/ui/pas-%s-gris.webp' % k, 'WEBP', quality=90, method=6)
    print('medalla', k, im.size, '->', ch.size)
os.makedirs(R + 'img/misterio', exist_ok=True); VIN = {}
for k in MIS:
    im = limpia(Image.open(ARTE + M['mis-' + k]['archivo'])); mx = 360 if k == 'flores' else 600
    f = mx / max(im.size); im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    im.save(R + 'img/misterio/mis-%s.webp' % k, 'WEBP', quality=86, method=6); VIN[k] = [im.width, im.height]; print('misterio', k, im.size, os.path.getsize(R + 'img/misterio/mis-%s.webp' % k))

# ---------- portal.js ----------
p = R + 'portal.js'; t = open(p, encoding='utf-8').read(); t0 = t
def cambia(a, b, n=1):
    global t
    if b in t: return                                                          # ya aplicado
    assert t.count(a) == n, (t.count(a), a[:90]); t = t.replace(a, b)
# medallas: lista y tamaños
cambia('"vitrina-completa","a-jugar","salon-de-la-fama"];', '"vitrina-completa","a-jugar","salon-de-la-fama","comerciante","ahorro","constancia","nivel-10"];')
if '"pas-comerciante":' not in t:
    a = '"mp-moneda":{"w":'; assert t.count(a) == 1; t = t.replace(a, json.dumps(CJ, separators=(',', ':'))[1:-1] + ',' + a)
# misterio: una viñeta por capítulo y la del final
V = ('/*v254*/var VIN254=' + json.dumps(VIN, separators=(',', ':')) + ';var vin254=function(k,cl,alt){var d=VIN254[k];return\'<img class="vin254\'+(cl?" "+cl:"")+\'" src="img/misterio/mis-\'+k+\'.webp" width="\'+d[0]+\'" height="\'+d[1]+\'" \'+(alt?\'alt="\'+b(alt)+\'"\':\'alt="" aria-hidden="true"\')+\' decoding="async">\'};\n')
if '/*v254*/var VIN254=' in t: t = re.sub(r'/\*v254\*/var VIN254=.*?\n', lambda m: V, t, count=1, flags=re.S)
else: a = 'M.misterio=function(){\n  var el=p("#misterio-dyn")'; assert t.count(a) == 1; t = t.replace(a, V + a)
cambia('''if(hecho)return'<div class="caja cap240 hecho">'+cab+'<div class="in"><p>'+b(ca[2])''',
       '''if(hecho)return'<div class="caja cap240 hecho">'+cab+'<div class="in">'+vin254("cap-"+(i+1),"","Ilustración del capítulo: "+ca[0])+'<p>'+b(ca[2])''')
cambia('''+cab+'<div class="in"><p class="nota">Resuelve el capítulo anterior para abrir este.</p>''',
       '''+cab+'<div class="in">'+vin254("cap-"+(i+1),"velo")+'<p class="nota">Resuelve el capítulo anterior para abrir este.</p>''')
cambia('''+cab+'<div class="in"><p>Para abrir este capítulo necesitas''', '''+cab+'<div class="in">'+vin254("cap-"+(i+1),"velo")+'<p>Para abrir este capítulo necesitas''')
cambia('''return'<div class="caja cap240 abierto">'+cab+'<div class="in"><p>'+b(ca[2])''',
       '''return'<div class="caja cap240 abierto">'+cab+'<div class="in">'+vin254("cap-"+(i+1),"","Ilustración del capítulo: "+ca[0])+'<p>'+b(ca[2])''')
cambia('''caja("El Gran Árbol florece","arbol","cap240 final")+"<p>Plantaste''', '''caja("El Gran Árbol florece","arbol","cap240 final")+vin254("final","","El Gran Árbol florece con flores doradas")+"<p>Plantaste''')
cambia('''caja("El regreso de la semilla","arbol","cap240 final abierto")+'<p>Ya sabes''', '''caja("El regreso de la semilla","arbol","cap240 final abierto")+vin254("final","","La semilla dorada vuelve al Gran Árbol")+'<p>Ya sabes''')
cambia('''caja("Capítulo final","arbol","cap240 cerrado")+'<p class="nota">Resuelve''', '''caja("Capítulo final","arbol","cap240 cerrado")+vin254("final","velo")+'<p class="nota">Resuelve''')
# la Isla que florece: las flores doradas de JROV en el aviso
cambia('''\'<p class="caja florece240-txt">\'+ico("arbol")+" El Gran Árbol florece con flores doradas''', '''\'<p class="caja florece240-txt">\'+vin254("flores","flor")+" El Gran Árbol florece con flores doradas''')
if t != t0: open(p, 'w', encoding='utf-8').write(t)
print('portal.js', 'cambiado' if t != t0 else 'sin cambios')

# ---------- estilos ----------
CSS = '''/* v25.4 · medallas y misterio (herramientas/paquetes123/medallas.py) */
.cap240 .in::after{content:"";display:block;clear:both}
.vin254{float:left;width:min(36%,190px);height:auto;margin:2px 18px 8px 0;filter:drop-shadow(0 5px 10px rgba(60,40,90,.24))}
.cap240.final .vin254{width:min(40%,230px)}
.vin254.velo{width:min(26%,120px);filter:grayscale(1) blur(4px);opacity:.42}
.cap240.cerrado{opacity:.9}
.florece240-txt .vin254.flor{float:none;width:54px;margin:-6px 2px -6px 0;flex:none;filter:drop-shadow(0 2px 4px rgba(150,110,20,.35))}
@media(max-width:560px){.vin254{float:none;display:block;margin:0 auto 12px;width:min(70%,240px)}.vin254.velo{width:min(34%,110px)}.cap240.final .vin254{width:min(78%,270px)}.florece240-txt .vin254.flor{display:inline-block;margin:0}}
html.noche .vin254{filter:drop-shadow(0 5px 12px rgba(0,0,0,.5))}
html.noche .vin254.velo{filter:grayscale(1) blur(4px);opacity:.38}
/* fin v25.4 · medallas y misterio */
'''
for f in os.listdir(R):
    if re.fullmatch(r'portal\.[0-9a-f]{8}\.css', f):
        c = open(R + f, encoding='utf-8').read(); c2 = re.sub(r'/\* v25\.4 · medallas y misterio.*?/\* fin v25\.4 · medallas y misterio \*/\n', '', c, flags=re.S)
        c2 = c2.rstrip('\n') + '\n' + CSS; open(R + f, 'w', encoding='utf-8').write(c2); print(f, 'estilos puestos')
