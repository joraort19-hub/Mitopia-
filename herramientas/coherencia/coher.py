"""v22.9 · coherencia: nombres de JROV para edificios, migas = jerarquía, lugar en cada edificio."""
import re,glob,os,html as H
W='/root/w/web/mitopia-web/'; os.chdir(W)
P={f:open(f).read() for f in glob.glob('*.html')}
JS={f:open(f).read() for f in ['portal.js']+glob.glob('marco.*.js')}
# A. nombres viejos
REN=[('Mercado de Doña Panela','Supermercado de Nutro'),('La receta de Doña Panela','La receta de Nutro'),('Doña Panela','Nutro'),('Fuente Arcoíris','Piscina Arcoíris')]
for d in (P,JS):
    for f in d:
        if f=='noticias.html': continue
        for a,b in REN: d[f]=d[f].replace(a,b)
# B. directorio de tiendas con los tenderos de JROV
s=JS['portal.js']
s=s.replace('["mercado.html","Supermercado de Nutro","jabato"],["boutique.html","Boutique de Pelusi","pelusi"],["bazar.html","Bazar de Kiko","pip"],["pinceles.html","Pinceles de Pincelito","brinco"]',
            '["mercado.html","Supermercado de Nutro","supermercado"],["boutique.html","Boutique de Pelusi","magia"],["bazar.html","Bazar de Kiko","bazar"],["pinceles.html","Pinceles de Pincelito","arte"]')
s=s.replace('''<img src="img/especies/'+i[2]+'.svg" alt="">''','''<img src="img/tenderos22/'+i[2]+'-retrato.webp" alt="" width="480" height="480" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:10px">''')
assert 'tenderos22/\'+i[2]' in s
s=s.replace('"la tendera"','"la tienda"'); JS['portal.js']=s
# C. encargo con el nombre de quien atiende
for f,t in P.items():
    if 'qué necesita hoy la tendera' in t:
        m=re.search(r'<p class="dice"><b>([^<]+)</b>',t); n=m.group(1) if m else None
        P[f]=t.replace('qué necesita hoy la tendera','qué encargo tiene hoy <b>%s</b>'%H.escape(n) if n else 'qué encargo hay hoy')
# D. padres
VOL=re.compile(r'<a class="volver" href="([^"]*)"')
for f in ['album.html','cielo.html','casa.html','diarias.html','regalo.html']:
    P[f]=VOL.sub('<a class="volver" href="isla.html"',P[f],1)
# E. migas = cadena de padres
def h1(f):
    m=re.search(r'<h1[^>]*>(.*?)</h1>',P.get(f,''),re.S); return re.sub('<[^>]+>','',m.group(1)).strip() if m else f
CORTO={'index.html':'Inicio'}
def cadena(f):
    c=[];x=f;vis=set()
    while x!='index.html' and x not in vis:
        vis.add(x); m=VOL.search(P.get(x,'')); x=m.group(1) if m else 'index.html'; c.append(x)
    return c[::-1]
MIG=re.compile(r'<nav class="migas" aria-label="Dónde estás">.*?</nav>',re.S)
for f in P:
    if f=='index.html' or not MIG.search(P[f]): continue
    cur=re.search(r'<span aria-current="page">(.*?)</span>',MIG.search(P[f]).group(0)).group(1)
    partes=''.join('<a href="%s">%s</a><i></i>'%(a,CORTO.get(a) or H.escape(h1(a))) for a in cadena(f))
    P[f]=MIG.sub(lambda m:'<nav class="migas" aria-label="Dónde estás">'+partes+'<span aria-current="page">'+cur+'</span></nav>',P[f],1)
# F. lugar de cada edificio (nombres del arte de JROV)
LUG={'adoptar':'Tienda de Mascotas','banco':'Banco','bazar':'Bazar','biblioteca':'Librería','boutique':'Tienda de Magia','cocina':'Cafetería',
 'comedor':'Tienda de Comida','criaturas':'Hotel','curiosidades':'Farmacia','donaciones':'Árbol del Dinero','fuente':'Piscina Arcoíris',
 'jardin':'Floristería','juegos':'Juguetería','jugadores':'Correo','mercado':'Supermercado','noticias':'Centro','pastel':'Panadería',
 'pinceles':'Centro de Arte','plaza':'Plaza','tiendas':'Casa de Subastas','regalo':'Fuente de los deseos','arbol':'Gran Árbol','mirador':'Gran Árbol'}
for f in P:
    k=f[:-5]; k='boutique' if k.startswith('boutique-') else 'mercado' if k.startswith('mercado-') else k
    if k in LUG and 'class="lugar22"' not in P[f]:
        tag='<p class="lugar22"><i class="ic ic-mapa" aria-hidden="true"></i>%s · <a href="isla.html">Isla del Gran Árbol</a></p>'%LUG[k]
        P[f]=re.sub(r'(<div class="titulo-pag">.*?<div>)(<h1)',lambda m:m.group(1)+tag+m.group(2),P[f],1,flags=re.S)
        assert 'lugar22' in P[f],f
for f,t in P.items(): open(f,'w').write(t)
for f,t in JS.items(): open(f,'w').write(t)
print('ok')
