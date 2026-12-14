"""v23.6 · Páginas nuevas (misiones, logros, sabores), CSS y enlaces. El JS va en tierras.py (paso 12).
Se puede correr varias veces: cada cambio revisa si ya está."""
import pathlib,re,json,unicodedata
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent

# 1) CSS al final de portal.*.css
css=next(R.glob('portal.*.css')); s=css.read_text()
blk=(AQUI/'v236.css').read_text().strip()+'\n/* fin v23.6 */\n'
i=s.find('/* v23.6 · progreso */')
if i>=0: j=s.find('/* fin v23.6 */',i); s=s[:i]+s[j+len('/* fin v23.6 */\n'):]
s=s.rstrip('\n')+'\n'+blk; css.write_text(s); print('css',css.name)

# 2) páginas
IRA=[('misiones.html','Misiones del día'),('logros.html','Logros'),('sabores.html','Libro de sabores'),('diarias.html','Diarias'),('avatares.html','Avatares'),('cocina.html','Cocina')]
def ira(actual):
    return '<nav class="ir-a" aria-label="Ir a"><span>IR A:</span>'+''.join('<a href="%s"%s>%s</a>'%(h,' aria-current="page"' if h==actual else '',t) for h,t in IRA)+'</nav>'
PAG=[
 ('misiones','diarias','Misiones del día','Tres misiones nuevas cada día y tus sellos de visita',[('index.html','Inicio'),('diarias.html','Diarias')],'diarias.html'),
 ('logros','avatares','Logros','Medallas de bronce, plata y oro y tu camino de niveles',[('index.html','Inicio'),('misiones.html','Misiones del día')],'misiones.html'),
 ('sabores','cocina','Libro de sabores','Todas las comidas que ha probado tu criatura',[('index.html','Inicio'),('mapa.html','Mapa del mundo'),('isla.html','Isla del Gran Árbol'),('cocina.html','Cocina')],'cocina.html'),
]
for pid,tpl,tit,desc,migas,volver in PAG:
    t=(R/(tpl+'.html')).read_text()
    old_t=re.search(r'<title>(.*?) · Mitopía</title>',t).group(1)
    old_d=re.search(r'<meta name="description" content="([^"]*)">',t).group(1)
    t=t.replace(old_t+' · Mitopía',tit+' · Mitopía').replace('content="'+old_d+'"','content="'+desc+'"')
    t=re.sub(r'data-pagina="[^"]*"','data-pagina="%s"'%pid,t,count=1)
    mg='<nav class="migas" aria-label="Dónde estás">'+''.join('<a href="%s">%s</a><i></i>'%m for m in migas)+'<span aria-current="page">%s</span></nav>'%tit
    cuerpo=(mg+'<div class="titulo-pag"><a class="volver" href="%s" aria-label="Volver"><i class="ic ic-volver" aria-hidden="true"></i></a><div><h1>%s</h1><p>%s</p></div><span></span></div>'%(volver,tit,desc)
            +ira(pid+'.html')+'\n<div id="%s-dyn"><p class="centro">Cargando…</p></div>\n'%pid)
    a=t.index('<nav class="migas"'); b=t.index('</main>')
    t=t[:a]+cuerpo+t[b:]
    (R/(pid+'.html')).write_text(t); print('página',pid)

# 3) enlaces
d=R/'diarias.html'; s=d.read_text()
if 'misiones.html' not in s:
    s=s.replace('<a href="diarias.html" aria-current="page">Diarias</a>','<a href="diarias.html" aria-current="page">Diarias</a><a href="misiones.html">Misiones del día</a><a href="logros.html">Logros</a>',1)
    s=s.replace('Las marcas verdes se reinician a medianoche (Hora Mitopía).</p>','Las marcas verdes se reinician a medianoche (Hora Mitopía). Mira también tus <a href="misiones.html">misiones del día</a>.</p>',1)
    d.write_text(s); print('diarias enlaces')
mj=next(R.glob('marco.*.js')); s=mj.read_text()
if 'misiones.html' not in s:
    a='<a href=\\"diarias.html\\"><i class=\\"ic ic-calendario\\" aria-hidden=\\"true\\"></i>Diarias</a>'
    assert s.count(a)==1, s.count(a)
    s=s.replace(a,a+'<a href=\\"misiones.html\\"><i class=\\"ic ic-estrella\\" aria-hidden=\\"true\\"></i>Misiones del día<span class=etiq>NUEVO</span></a><a href=\\"logros.html\\"><i class=\\"ic ic-trofeo\\" aria-hidden=\\"true\\"></i>Logros y niveles<span class=etiq>NUEVO</span></a><a href=\\"sabores.html\\"><i class=\\"ic ic-libro\\" aria-hidden=\\"true\\"></i>Libro de sabores<span class=etiq>NUEVO</span></a>')
    b='<a href=\\"avatares.html\\"><i class=\\"ic ic-feliz\\" aria-hidden=\\"true\\"></i>Mis avatares</a>'
    assert s.count(b)==1, s.count(b)
    s=s.replace(b,b+'<a href=\\"logros.html\\"><i class=\\"ic ic-trofeo\\" aria-hidden=\\"true\\"></i>Mis logros</a>')
    mj.write_text(s); print('marco enlaces',mj.name)
st=R/'sitio.html'; s=st.read_text()
def clave(x): return unicodedata.normalize('NFD',x).encode('ascii','ignore').decode().lower()
for href,txt in [('logros.html','Logros y camino de niveles'),('misiones.html','Misiones del día'),('sabores.html','Libro de sabores')]:
    if 'href="%s"'%href in s: continue
    lis=list(re.finditer(r'<li><a href="[^"]+">([^<]+)</a></li>',s))
    pos=next((m.start() for m in lis if clave(m.group(1))>clave(txt)),lis[-1].end())
    s=s[:pos]+'<li><a href="%s">%s</a></li>\n'%(href,txt)+s[pos:]
st.write_text(s)
sw=R/'sw.js'; s=sw.read_text(); m=re.search(r'const MAN=(\{.*?\});',s,re.S); MAN=json.loads(m.group(1))
for k in ['misiones.html','logros.html','sabores.html']: MAN.setdefault(k,'0')
s=s[:m.start(1)]+json.dumps(MAN,separators=(',',':'),ensure_ascii=False)+s[m.end(1):]; sw.write_text(s); print('sw ok')
