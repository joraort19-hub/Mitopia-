"""v23.7 · Páginas nuevas (expediciones, encargos, hallazgos), CSS y enlaces. El JS va en tierras.py (paso 12).
Se puede correr varias veces: cada cambio revisa si ya está."""
import pathlib,re,json,unicodedata
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent

# 1) CSS al final de portal.*.css
css=next(R.glob('portal.*.css')); s=css.read_text()
blk=(AQUI/'v237.css').read_text().strip()+'\n/* fin v23.7 */\n'
i=s.find('/* v23.7 · tu criatura */')
if i>=0: j=s.find('/* fin v23.7 */',i); s=s[:i]+s[j+len('/* fin v23.7 */\n'):]
s=s.rstrip('\n')+'\n'+blk; css.write_text(s); print('css',css.name)

# 2) páginas
IRA=[('expediciones.html','Expediciones'),('encargos.html','Encargos'),('hallazgos.html','Libro de hallazgos'),('criaturas.html','Mis criaturas'),('misiones.html','Misiones del día')]
def ira(actual):
    return '<nav class="ir-a" aria-label="Ir a"><span>IR A:</span>'+''.join('<a href="%s"%s>%s</a>'%(h,' aria-current="page"' if h==actual else '',t) for h,t in IRA)+'</nav>'
PAG=[
 ('expediciones','pasaporte','Expediciones','Manda a tus criaturas a explorar las tierras',[('index.html','Inicio'),('criaturas.html','Mis criaturas')],'criaturas.html'),
 ('encargos','cocina','Encargos de los tenderos','Historias de varios pasos con premio al final',[('index.html','Inicio'),('mapa.html','Mapa del mundo'),('isla.html','Isla del Gran Árbol')],'isla.html'),
 ('hallazgos','album','Libro de hallazgos','Los secretos escondidos en los mapas de Mitopía',[('index.html','Inicio'),('mapa.html','Mapa del mundo')],'mapa.html'),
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
mj=next(R.glob('marco.*.js')); s=mj.read_text()
if 'expediciones.html' not in s:
    a='Libro de sabores<span class=etiq>NUEVO</span></a>'
    assert s.count(a)==1, s.count(a)
    s=s.replace(a,a+'<a href=\\"expediciones.html\\"><i class=\\"ic ic-mapa\\" aria-hidden=\\"true\\"></i>Expediciones<span class=etiq>NUEVO</span></a><a href=\\"encargos.html\\"><i class=\\"ic ic-tienda\\" aria-hidden=\\"true\\"></i>Encargos de los tenderos<span class=etiq>NUEVO</span></a><a href=\\"hallazgos.html\\"><i class=\\"ic ic-lupa\\" aria-hidden=\\"true\\"></i>Libro de hallazgos<span class=etiq>NUEVO</span></a>')
    b='<a href=\\"avatares.html\\"><i class=\\"ic ic-feliz\\" aria-hidden=\\"true\\"></i>Avatares</a></section>'
    if s.count(b)==1: s=s.replace(b,'<a href=\\"expediciones.html\\"><i class=\\"ic ic-mapa\\" aria-hidden=\\"true\\"></i>Expediciones</a>'+b)
    mj.write_text(s); print('marco enlaces',mj.name)
st=R/'sitio.html'; s=st.read_text()
def clave(x): return unicodedata.normalize('NFD',x).encode('ascii','ignore').decode().lower()
for href,txt in [('encargos.html','Encargos de los tenderos'),('expediciones.html','Expediciones'),('hallazgos.html','Libro de hallazgos')]:
    if 'href="%s"'%href in s: continue
    lis=list(re.finditer(r'<li><a href="[^"]+">([^<]+)</a></li>',s))
    pos=next((m.start() for m in lis if clave(m.group(1))>clave(txt)),lis[-1].end())
    s=s[:pos]+'<li><a href="%s">%s</a></li>\n'%(href,txt)+s[pos:]
st.write_text(s)
for f,a,b in [('criaturas.html',None,None)]: pass
sw=R/'sw.js'; s=sw.read_text(); m=re.search(r'const MAN=(\{.*?\});',s,re.S); MAN=json.loads(m.group(1))
for k in ['expediciones.html','encargos.html','hallazgos.html']: MAN.setdefault(k,'0')
s=s[:m.start(1)]+json.dumps(MAN,separators=(',',':'),ensure_ascii=False)+s[m.end(1):]; sw.write_text(s); print('sw ok')
