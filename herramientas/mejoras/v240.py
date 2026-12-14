"""v24.0 · Páginas nuevas (mundo, misterio, coleccion, clubes, instalar), CSS, QR y enlaces. El JS va en tierras.py (paso 16).
Se puede correr varias veces: cada cambio revisa si ya está."""
import pathlib,re,json,unicodedata,shutil
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent
css=next(R.glob('portal.*.css')); s=css.read_text()
blk=(AQUI/'v240.css').read_text().strip()+'\n/* fin v24.0 */\n'
i=s.find('/* v24.0 · mundo vivo */')
if i>=0: j=s.find('/* fin v24.0 */',i); s=s[:i]+s[j+len('/* fin v24.0 */\n'):]
s=s.rstrip('\n')+'\n'+blk; css.write_text(s); print('css',css.name)
shutil.copy(AQUI/'qr-mitopia.svg',R/'img'/'qr-mitopia.svg'); print('qr')
IRA=[('mundo.html','Mundo vivo'),('misterio.html','Misterio del Gran Árbol'),('coleccion.html','Gran Colección'),('clubes.html','Clubes del barrio'),('instalar.html','Instalar Mitopía')]
def ira(actual):
    return '<nav class="ir-a" aria-label="Ir a"><span>IR A:</span>'+''.join('<a href="%s"%s>%s</a>'%(h,' aria-current="page"' if h==actual else '',t) for h,t in IRA)+'</nav>'
PAG=[
 ('mundo','Mundo vivo','Fiestas, noches especiales, viajeros y tu fama en cada tierra',[('index.html','Inicio'),('mapa.html','Mapa del mundo')],'mapa.html'),
 ('misterio','El misterio del Gran Árbol','Junta las pistas de los mapas y descubre qué pasó con la semilla dorada',[('index.html','Inicio'),('mapa.html','Mapa del mundo'),('isla.html','Isla del Gran Árbol')],'isla.html'),
 ('coleccion','Gran Colección','Todo lo que juntas en Mitopía, con premios y tu estatua en la Plaza',[('index.html','Inicio'),('criaturas.html','Mis criaturas')],'criaturas.html'),
 ('clubes','Clubes del barrio','Únete a un club y cumplan juntos la misión de la semana',[('index.html','Inicio'),('jugadores.html','Mundo en línea')],'jugadores.html'),
 ('instalar','Instalar Mitopía','Mitopía como app en tu celular, con su código QR',[('index.html','Inicio'),('ajustes.html','Ajustes')],'ajustes.html'),
]
for pid,tit,desc,migas,volver in PAG:
    t=(R/'misiones.html').read_text()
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
mj=next(R.glob('marco.*.js')); s=mj.read_text()
L=lambda h,ic,t:'<a href=\\"%s\\"><i class=\\"ic ic-%s\\" aria-hidden=\\"true\\"></i>%s<span class=etiq>NUEVO</span></a>'%(h,ic,t)
if 'mundo.html' not in s:
    a='Libro de hallazgos<span class=etiq>NUEVO</span></a>'; assert s.count(a)==1, s.count(a)
    s=s.replace(a,a+L('mundo.html','sol','Mundo vivo')+L('misterio.html','arbol','Misterio del Gran Árbol')+L('coleccion.html','trofeo','Gran Colección'))
    a='Trueques y retos<span class=etiq>NUEVO</span></a>'; assert s.count(a)==1, s.count(a)
    s=s.replace(a,a+L('clubes.html','personas','Clubes del barrio'))
    a='Cuenta familiar<span class=etiq>NUEVO</span></a>'; assert s.count(a)==1, s.count(a)
    s=s.replace(a,a+L('instalar.html','isla','Instalar Mitopía'))
    mj.write_text(s); print('marco enlaces',mj.name)
st=R/'sitio.html'; s=st.read_text()
def clave(x): return unicodedata.normalize('NFD',x).encode('ascii','ignore').decode().lower()
for href,txt in [('mundo.html','Mundo vivo'),('misterio.html','El misterio del Gran Árbol'),('coleccion.html','Gran Colección'),('clubes.html','Clubes del barrio'),('instalar.html','Instalar Mitopía')]:
    if 'href="%s"'%href in s: continue
    lis=list(re.finditer(r'<li><a href="[^"]+">([^<]+)</a></li>',s))
    pos=next((m.start() for m in lis if clave(m.group(1))>clave(txt)),lis[-1].end())
    s=s[:pos]+'<li><a href="%s">%s</a></li>\n'%(href,txt)+s[pos:]
st.write_text(s)
aj=R/'ajustes.html'; s=aj.read_text()
if 'instalar.html' not in s:
    m=re.search(r'<nav class="ir-a"[^>]*>.*?</nav>',s,re.S)
    if m: s=s[:m.end()-6]+'<a href="instalar.html">Instalar Mitopía</a>'+s[m.end()-6:]; aj.write_text(s); print('ajustes')
for f,txt in [('hallazgos.html','<p class="centro"><a class="btn verde-b" href="misterio.html">Resolver el misterio del Gran Árbol</a></p>')]:
    p=R/f; s=p.read_text()
    if 'misterio.html' not in s: s=s.replace('<div id="hallazgos-dyn">',txt+'<div id="hallazgos-dyn">',1); p.write_text(s); print(f)
sw=R/'sw.js'; s=sw.read_text(); m=re.search(r'const MAN=(\{.*?\});',s,re.S); MAN=json.loads(m.group(1))
for k in ['mundo.html','misterio.html','coleccion.html','clubes.html','instalar.html','img/qr-mitopia.svg']: MAN.setdefault(k,'0')
s=s[:m.start(1)]+json.dumps(MAN,separators=(',',':'),ensure_ascii=False)+s[m.end(1):]; sw.write_text(s); print('sw ok')
