"""v25.4 · Lugares: cada letrero de cada tierra abre su página con su propia escena (interiores de los paquetes 2 y 3).
 1) lugares.js (tabla de 57 lugares + el código que viste la página; plantilla lugares.in.js).
 2) pref.js: si la dirección trae «?en=…» (o vienes de la misma página estando en un lugar) pide lugares.js antes de pintar.
 3) Hojas de estilo (lugares.css al final de portal.*.css).
 4) Mapas: los letreros (y la lista de zonas) de la Isla y de las seis tierras con arte apuntan a «página?en=<lugar>».
Se puede volver a correr.  Uso: python3 lugares.py <raíz del sitio>"""
import json, os, re, sys, glob, unicodedata
AQ = os.path.dirname(os.path.abspath(__file__)); R = sys.argv[1].rstrip('/') + '/'
M = json.load(open(os.path.join(AQ, 'mapa.json'), encoding='utf-8'))
TIERRAS = {'isla': ['Isla del Gran Árbol', 'isla.html', '#3fae5a'], 'aurora': ['Aldea Aurora', 'ciudad-aurora.html', '#4aa8e0'],
           'caldera': ['Caldera de Engranes', 'ciudad-caldera.html', '#e0703a'], 'coralina': ['Ciudad Coralina', 'ciudad-coralina.html', '#22a9c0'],
           'cempasuchil': ['Pueblo Cempasúchil', 'ciudad-cempasuchil.html', '#f28a1c'], 'draco': ['Isla Draco', 'ciudad-draco.html', '#7b5cd6'],
           'dulce': ['Villa Dulce', 'ciudad-dulce.html', '#ff6fa5']}
ESP = {'Chispita': 'chispita', 'Aullo': 'aullo', 'Zumbis': 'zumbis', 'Pip': 'pip', 'Pipín': 'pipin', 'Celeste': 'celeste', 'Croac': 'croac',
       'Plumas': 'plumas', 'Pompón': 'pompon', 'Pintas': 'pintas', 'Brotín': 'brotin', 'Pelusa': 'pelusa', 'Keta': 'keta', 'Zen': 'zen',
       'Aeris': 'aeris', 'Krok': 'krok', 'Ruko': 'ruko', 'Ignis': 'ignis', 'Zarpón': 'zarpon', 'Rulito': 'rulito', 'Rino': 'rino',
       'Pelusi': 'pelusi', 'Ruge': 'ruge', 'Nébulo': 'nebulo', 'Flamas': 'flamas', 'Siseo': 'siseo', 'Gordis': 'gordis', 'Draco': 'draco',
       'Trompo': 'trompo', 'Jabato': 'jabato', 'Burbu': 'burbu', 'Zig': 'zig', 'Kipo': 'kipo'}
NOMBRE = {'dulce-villa-dulce': 'Pastel gigante', 'isla-rio': 'Muelle de pesca del río'}      # el resto: el nombre del letrero
POSTAL = {'isla-rio': 'manantial', 'isla-orilla-del-rio': 'playa'}                             # toques del mapa de la Isla (no tienen página)
CHICA = ('mapa.html', 'gelatina.html', 'sopa.html', 'pan.html')      # páginas cuyo contenido ya es un mapa grande: ahí la escena va en tamaño medio
def norm(x):
    x = unicodedata.normalize('NFD', x.lower()); x = ''.join(c for c in x if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '-', x).strip('-')
INT = {i[4:]: v for i, v in M.items() if i.startswith('int-')}
assert len(INT) == 57, len(INT)

# --- 4) mapas: letreros → página?en=lugar (y de paso se sabe qué página abre cada lugar)
PAG = {}; nmap = 0
for t, ti in TIERRAS.items():
    p = R + ti[1]; s = open(p, encoding='utf-8').read(); o = s
    def area(m):
        a = m.group(0); h = re.search(r'href="([^"]*)"', a).group(1); alt = re.search(r'alt="([^"]*)"', a).group(1)
        k = t + '-' + norm(alt.split(' · ')[0])
        if k not in INT: return a
        base = h.split('?')[0]
        if k in POSTAL: PAG[k] = base; return a                      # sigue siendo el toque de siempre
        if base == 'rueda.html': PAG[k] = base; return a             # la rueda ya decía en qué tierra está (?en=aurora / ?en=dulce)
        PAG[k] = base
        return a.replace('href="%s"' % h, 'href="%s?en=%s"' % (base, k))
    s = re.sub(r'<area[^>]*>', area, s)
    def zonas(m):
        z = m.group(0)
        def enl(n):
            h, txt = n.group(1), n.group(2); k = t + '-' + norm(re.sub(r'<small>.*', '', txt).strip())
            if k in INT and k not in POSTAL and h.split('?')[0] != 'rueda.html': return '<a href="%s?en=%s">%s' % (h.split('?')[0], k, txt)
            return n.group(0)
        return re.sub(r'<a href="([^"]*)">(.*?)(?=</a>)', enl, z)
    s = re.sub(r'<p class="lista-zonas">.*?</p>', zonas, s, flags=re.S)
    if t == 'isla':                                                   # la lista de enlaces de la Isla usa el mismo texto que el letrero
        for k in [k for k in PAG if k.startswith('isla-') and k not in POSTAL]:
            alt = [re.search(r'alt="([^"]*)"', a).group(1) for a in re.findall(r'<area[^>]*>', s) if '?en=%s"' % k in a][0]
            s = s.replace('<a href="%s">%s</a>' % (PAG[k], alt), '<a href="%s?en=%s">%s</a>' % (PAG[k], k, alt))
    if s != o: open(p, 'w', encoding='utf-8').write(s); nmap += 1
falt = sorted(set(INT) - set(PAG)); assert not falt, falt
print('mapas con letreros nuevos:', nmap, '· lugares:', len(PAG))

# --- 1) lugares.js
L = {}
for k, v in sorted(INT.items()):
    d = v['desc']; nom = NOMBRE.get(k) or v['nombre'].split(' · ')[0]
    que = re.search(r'Qué se ve: (.*?)(?: \| |$)', d).group(1).strip()
    alt = nom + ': ' + que[0].lower() + que[1:]
    alt = re.sub(r'\s+', ' ', alt).rstrip('.')
    anf = 0; m = re.search(r'Tendero: (.+?) · especie sugerida: (\w+).*?frase: «(.*?)»', d)
    if m:
        sp = ESP[m.group(2)]; assert os.path.exists(R + 'img/especies/%s.svg' % sp), sp
        anf = [m.group(1), sp, m.group(3)]
    for w in (640, 1280, 1920): assert os.path.exists(R + 'img/interiores/int-%s-%d.webp' % (k, w)), k
    L[k] = [PAG[k], nom, alt, anf, 'chica' if PAG[k] in CHICA else 0]
ALIAS = {'rueda.html': {'aurora': 'aurora-carrito-de-la-suerte', 'dulce': 'dulce-torre-dona'}}
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
js = open(os.path.join(AQ, 'lugares.in.js'), encoding='utf-8').read()
for a, b in (('/*TIERRAS*/', J(TIERRAS)), ('/*LUGARES*/', J(L)), ('/*ALIAS*/', J(ALIAS)), ('/*POSTAL*/', J({k: 1 for k in POSTAL}))):
    assert js.count(a) == 1, a; js = js.replace(a, b)
open(R + 'lugares.js', 'w', encoding='utf-8').write(js); print('lugares.js', len(js), 'bytes ·', sum(1 for v in L.values() if v[3]), 'con anfitrión')

# --- 2) pref.js: pide lugares.js solo cuando hace falta, antes de que se pinte nada
PIDE = ('/* v25.4 · lugares de cada tierra: «?en=<lugar>» viste la página con la escena de ese lugar (lugares.js). Una acción o un\n'
        '   formulario que vuelve a la misma página te deja en el mismo lugar; pescar o buscar conchas en la Isla trae su postal. */\n'
        '(function(){try{var d=document,u=new URLSearchParams(location.search),f=location.pathname.split("/").pop()||"index.html",k=u.get("en")||"",S=sessionStorage,m=null,r=null;\n'
        'if(!k){try{m=JSON.parse(S.getItem("mitopia_lugar")||"null")}catch(e){}try{r=d.referrer?new URL(d.referrer):null}catch(e){}\n'
        ' if(m&&m.p===f&&typeof m.k=="string"&&r&&r.origin===location.origin&&r.pathname===location.pathname){k=m.k;u.set("en",k);history.replaceState(null,"",location.pathname+"?"+u.toString()+location.hash)}else if(m)S.removeItem("mitopia_lugar")}\n'
        'if(f==="isla.html"&&/^(manantial|playa)$/.test(u.get("accion")||""))k=u.get("accion")==="playa"?"isla-orilla-del-rio":"isla-rio";\n'
        'if(f!=="buscar.html"&&/^[a-z0-9-]{3,48}$/.test(k)){d.documentElement.setAttribute("data-lq",k);d.write(\'<script src="lugares.js"><\\/script>\')}}catch(e){}})();\n')
p = R + 'pref.js'; s = open(p, encoding='utf-8').read()
a = s.find('/* v25.4 · lugares de cada tierra'); 
if a >= 0: b = s.index('}catch(e){}})();\n', a) + len('}catch(e){}})();\n'); s = s[:a] + s[b:]
open(p, 'w', encoding='utf-8').write(s.rstrip('\n') + '\n' + PIDE); print('pref.js')

# --- 3) estilos
css = glob.glob(R + 'portal.*.css'); assert len(css) == 1; s = open(css[0], encoding='utf-8').read()
a = s.find('/* v25.4 · lugares'); 
if a >= 0: b = s.index('/* fin v25.4 · lugares */', a) + len('/* fin v25.4 · lugares */\n'); s = s[:a] + s[b:]
open(css[0], 'w', encoding='utf-8').write(s.rstrip('\n') + '\n' + open(os.path.join(AQ, 'lugares.css'), encoding='utf-8').read().strip() + '\n/* fin v25.4 · lugares */\n'); print('estilos')
