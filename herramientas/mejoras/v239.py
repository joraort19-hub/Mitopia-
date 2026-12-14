"""v23.9 · Páginas nuevas (torneo, trueques, familia), CSS, enlaces y perfil de jugador. El JS va en tierras.py (paso 15).
Se puede correr varias veces: cada cambio revisa si ya está."""
import pathlib,re,json,unicodedata
R=pathlib.Path('/root/w/web/mitopia-web'); AQUI=pathlib.Path(__file__).parent
css=next(R.glob('portal.*.css')); s=css.read_text()
blk=(AQUI/'v239.css').read_text().strip()+'\n/* fin v23.9 */\n'
i=s.find('/* v23.9 · en línea */')
if i>=0: j=s.find('/* fin v23.9 */',i); s=s[:i]+s[j+len('/* fin v23.9 */\n'):]
s=s.rstrip('\n')+'\n'+blk; css.write_text(s); print('css',css.name)
IRA=[('torneo.html','Torneo de la semana'),('trueques.html','Trueques y retos'),('jugadores.html','Mundo en línea'),('records.html','Salón de la fama'),('familia.html','Cuenta familiar')]
def ira(actual):
    return '<nav class="ir-a" aria-label="Ir a"><span>IR A:</span>'+''.join('<a href="%s"%s>%s</a>'%(h,' aria-current="page"' if h==actual else '',t) for h,t in IRA)+'</nav>'
PAG=[
 ('torneo','misiones','Torneo de la semana','Cada semana una tierra, tres juegos y una meta para toda la comunidad',[('index.html','Inicio'),('juegos.html','Salón de juegos')],'juegos.html'),
 ('trueques','misiones','Trueques y retos','Cambia comida con otros jugadores y reta a tus amigos a superar tu marca',[('index.html','Inicio'),('jugadores.html','Mundo en línea')],'jugadores.html'),
 ('familia','misiones','Cuenta familiar','Un adulto decide, con un PIN, qué se puede hacer en línea',[('index.html','Inicio'),('ajustes.html','Ajustes')],'ajustes.html'),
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
mj=next(R.glob('marco.*.js')); s=mj.read_text()
if 'torneo.html' not in s:
    a='<a href=\\"records.html\\"><i class=\\"ic ic-trofeo\\" aria-hidden=\\"true\\"></i>Salón de la fama</a></section>'
    assert s.count(a)==1, s.count(a)
    s=s.replace(a,a[:-len('</section>')]+'<a href=\\"torneo.html\\"><i class=\\"ic ic-trofeo\\" aria-hidden=\\"true\\"></i>Torneo de la semana<span class=etiq>NUEVO</span></a><a href=\\"trueques.html\\"><i class=\\"ic ic-regalo\\" aria-hidden=\\"true\\"></i>Trueques y retos<span class=etiq>NUEVO</span></a></section>')
    b='<a href=\\"ajustes.html\\"><i class=\\"ic ic-engrane\\" aria-hidden=\\"true\\"></i>Ajustes</a><a href=\\"ajustes.html#copia\\">'
    assert s.count(b)==1, s.count(b)
    s=s.replace(b,'<a href=\\"ajustes.html\\"><i class=\\"ic ic-engrane\\" aria-hidden=\\"true\\"></i>Ajustes</a><a href=\\"familia.html\\"><i class=\\"ic ic-casa\\" aria-hidden=\\"true\\"></i>Cuenta familiar<span class=etiq>NUEVO</span></a><a href=\\"ajustes.html#copia\\">')
    mj.write_text(s); print('marco enlaces',mj.name)
st=R/'sitio.html'; s=st.read_text()
def clave(x): return unicodedata.normalize('NFD',x).encode('ascii','ignore').decode().lower()
for href,txt in [('torneo.html','Torneo de la semana'),('trueques.html','Trueques y retos'),('familia.html','Cuenta familiar')]:
    if 'href="%s"'%href in s: continue
    lis=list(re.finditer(r'<li><a href="[^"]+">([^<]+)</a></li>',s))
    pos=next((m.start() for m in lis if clave(m.group(1))>clave(txt)),lis[-1].end())
    s=s[:pos]+'<li><a href="%s">%s</a></li>\n'%(href,txt)+s[pos:]
st.write_text(s)
# perfil de otro jugador: proponer trueque o retar
jg=R/'jugadores.js'; s=jg.read_text()
if 'trueque239' not in s:
    a='if (!soy) { regalar(C, YO, p); reportar(C, YO, p); }'; assert s.count(a)==1
    s=s.replace(a,'if (!soy) { regalar(C, YO, p); trueque239(p); reportar(C, YO, p); }')
    a='  function regalar(C, YO, p) {'; assert s.count(a)==1
    s=s.replace(a,'  /* (v23.9) trueques y retos con este jugador */\n  function trueque239(p) {\n    var g = caja("Trueque o reto con " + p.nick), q = "trueques.html?nick=" + encodeURIComponent(p.nick);\n    var t = el("a", "btn verde-b", "Proponer un trueque"); t.href = q; var r = el("a", "btn", "Retarle en un juego"); r.href = q + "#retos";\n    var f = el("p"); f.appendChild(t); f.appendChild(document.createTextNode(" ")); f.appendChild(r); g.appendChild(f);\n  }\n'+a)
    jg.write_text(s); print('jugadores.js')
# ajustes: enlace a la cuenta familiar
aj=R/'ajustes.html'; s=aj.read_text()
if 'familia.html' not in s:
    m=re.search(r'<nav class="ir-a"[^>]*>.*?</nav>',s,re.S)
    if m: s=s[:m.end()-6]+'<a href="familia.html">Cuenta familiar</a>'+s[m.end()-6:]; aj.write_text(s); print('ajustes')
mn=R/'mando-nube.js'; s=mn.read_text()
if 'adm_familiar_quitar' not in s:
    a='      c2.cuerpo.appendChild(formPremio(function (args) { args.p_id = id; return args; }, pf.nick, false, function () { abreFicha(id, ficha); }));'
    assert s.count(a)==1
    s=s.replace(a,a+'\n      /* (v23.9) PIN familiar olvidado */\n      var bf = h("button", { class: "btn chico gris", type: "button", text: "Quitar la cuenta familiar (PIN olvidado)" }); bf.addEventListener("click", function () { if (confirm("¿Quitar la cuenta familiar de " + pf.nick + "? Solo hazlo si un adulto de su casa lo pidió.")) rpc("adm_familiar_quitar", { p_id: id }).then(function (x) { aviso(x.habia ? "Se quitó la cuenta familiar." : "Esa cuenta no tenía cuenta familiar."); }).catch(function (e) { aviso(e.message, true); }); }); c2.cuerpo.appendChild(h("p", {}, [bf]));')
    mn.write_text(s); print('mando-nube')
sw=R/'sw.js'; s=sw.read_text(); m=re.search(r'const MAN=(\{.*?\});',s,re.S); MAN=json.loads(m.group(1))
for k in ['torneo.html','trueques.html','familia.html']: MAN.setdefault(k,'0')
s=s[:m.start(1)]+json.dumps(MAN,separators=(',',':'),ensure_ascii=False)+s[m.end(1):]; sw.write_text(s); print('sw ok')
