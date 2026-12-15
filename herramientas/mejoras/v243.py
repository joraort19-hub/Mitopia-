"""v24.3 · Gordis (especie nueva de JROV) en datos, Enciclopedia y Refugio. Se puede correr varias veces."""
import pathlib,re,collections
R=pathlib.Path('/root/w/web/mitopia-web')
d=next(R.glob('datos.*.js')); s=d.read_text()
if '"gordis":["Gordis"' not in s:
    a='"draco":["Draco","Mitos de todo el mundo","Dragón","#6cb49c","#f2d19c","#548484","#3a2a2a"]'; assert s.count(a)==1
    s=s.replace(a,a+',"gordis":["Gordis","Mitos de todo el mundo","Dragón","#6aa05a","#f3dc9a","#4a7444","#3a2a2a"]')
    a='"draco":"3-31"'; assert s.count(a)==1; s=s.replace(a,a+',"gordis":"12-15"')
    d.write_text(s); print('datos gordis')
p=R/'especies.html'; s=p.read_text()
if 'id="gordis"' not in s:
    fila=('<tr id="gordis"><td class="c" style="width:120px"><img src="img/especies/gordis.svg" width="110" height="110" alt="Gordis" loading="lazy"></td><td><b style="font:600 1.15rem var(--red)">Gordis</b> <span class="etiq azul">Día: <span data-dia="12-15">12-15</span></span><br><small><b>Mitos de todo el mundo</b> · Dragón</small>'
          '<p>Dragón verde y rechoncho de panza color crema, cuernos de carnero enroscados y una melena esponjosa en el pecho. Sus alas de pluma brillan con ojitos de colores y su cola termina en una punta dorada.</p>'
          '<p class="nota-cultural"><b>Nota cultural:</b> Gordis se inspira en relatos de mitos de todo el mundo. Los relatos pertenecen a muchos pueblos; en Mitopía lo dibujamos con cariño y con respeto por ellos.</p>'
          '<details class="modelo"><summary>Ilustración completa</summary><img src="img/especies/gordis.webp" width="512" height="502" loading="lazy" alt="Ilustración de Gordis" style="max-width:100%;height:auto"></details><a class="btn chico verde-b" href="adoptar.html?especie=gordis#adoptar-form">Adoptar</a></td></tr>')
    i=s.index('<tr id="draco">'); j=s.index('</tr>',i)+5; s=s[:j]+fila+s[j:]
    s=s.replace('Las 45 especies de Mitopía','Las 46 especies de Mitopía'); p.write_text(s); print('especies.html')
p=R/'adoptar.html'; s=p.read_text()
if 'data-esp="gordis"' not in s:
    c='<a class="tarjeta cuna" href="adoptar.html?especie=gordis#adoptar-form" data-esp="gordis"><div class="marco-obj"><span class="bb" style="--hoja:url(img/criaturas/b-gordis.webp)" role="img" aria-label="Gordis bebé"></span></div><b>Gordis</b><small>Mitos de todo el mundo</small></a>'
    i=s.index('<a class="tarjeta cuna" href="adoptar.html?especie=draco'); j=s.index('</a>',i)+4; s=s[:j]+c+s[j:]; p.write_text(s); print('adoptar.html')
# ---- v24.3 · 210 objetos: catálogo, arte, motor, CSS, Boutique, puestos, enlaces ----
import json,subprocess,html as _h,shutil
d=next(R.glob('datos.*.js')); s=d.read_text()
if '"ver":"24.3"' not in s:
    assert s.count('"ver":"24.2"')==1; d.write_text(s.replace('"ver":"24.2"','"ver":"24.3"')); print('datos ver 24.3')
subprocess.run(['python3','/root/w/v243/objetos243.py'],check=True)
subprocess.run(['python3','/root/w/v242/inject.py'],check=True)
AQUI=pathlib.Path('/root/w/mejoras')
css=next(R.glob('portal.*.css')); s=css.read_text()
blk=(AQUI/'v243.css').read_text().strip()+'\n/* fin v24.3 */\n'
i=s.find('/* v24.3 · cuarto de autor')
if i>=0: j=s.find('/* fin v24.3 */',i); s=s[:i]+s[j+len('/* fin v24.3 */\n'):]
s=s.rstrip('\n')+'\n'+blk; css.write_text(s); print('css',css.name)
O=json.load(open('/root/w/v243/obj243.json'))
# Boutique: tarjetas de los objetos nuevos (se quitan las de una corrida anterior)
RZN=["Legendario","Mega raro","Muy raro","Mágico","Normal","Poco común","Raro","Súper raro","Ultra legendario","Ultra raro","Único en su tipo"]
TIER={4:0,5:1,6:2,2:2,7:3,3:3}
def carta(sl,x):
    i,n,p,r,_,_,f,hoja,col,fila=x; P=p*100; e=_h.escape(n,quote=True)
    return ('<div class="tarjeta comprable nuevo243" data-t="acc" data-id="%s" data-p="%d" data-tienda="boutique" data-n="%s" data-rz="%d" tabindex="0" role="button" aria-label="Comprar %s por %s Mitopuntos">'
     '<div class="marco-obj"><span class="ico" role="img" aria-label="%s" style="width:76px;height:76px;background-image:url(img/objetos/accesorios-%s-%d.webp);background-size:1216px auto;background-position:-%dpx -%dpx"></span></div>'
     '<b>%s</b><small><i class="ic ic-r%s" aria-hidden="true"></i>%s · %s</small><small class="serie nueva" title="Arte nuevo de v24.3"><i></i>Nuevo</small><small class="exist">&nbsp;</small><span class="precio">%s MP</span></div>')%(
     i,P,e,TIER[r],e,'{:,}'.format(P),e,sl,hoja,col*76,fila*76,e,sl,sl.capitalize(),RZN[r],'{:,}'.format(P))
por=collections.defaultdict(list) if False else {}
for x in O['nuevos']:
    sl=x[0]; y=x[1:]
    if y[6].startswith('b:'): por.setdefault(y[6][2:],[]).append((sl,y))
slots={k.rsplit('-',1)[0] for k in por}
for sl in sorted(slots):
    fs=sorted(R.glob('boutique-%s-*.html'%sl),key=lambda p:int(p.stem.rsplit('-',1)[1])); pags={}
    for f in fs:
        s=f.read_text(); s=re.sub(r'<div class="tarjeta comprable nuevo243".*?<span class="precio">[^<]*</span></div>','',s)
        nv=por.get(f.stem[len('boutique-'):],[])
        if nv: m=s.rfind('</div><div class="resumen">'); s=s[:m]+''.join(carta(a,b) for a,b in nv)+s[m:]
        pags[f]=s
    cuenta={f:len(re.findall(r'class="tarjeta comprable',s)) for f,s in pags.items()}; tot=sum(cuenta.values()); a=1
    for f in fs:
        s=re.sub(r'Mostrando <b>[^<]*</b> de \d+','Mostrando <b>%d–%d</b> de %d'%(a,a+cuenta[f]-1,tot),pags[f]); a+=cuenta[f]; f.write_text(s)
    print('boutique',sl,{f.stem:cuenta[f] for f in fs})
# página del puesto de cada tierra
t=(R/'misiones.html').read_text(); tit='Puesto de la tierra'; desc='Los objetos de cada tierra de Mitopía: el surtido cambia cada día'
old_t=re.search(r'<title>(.*?) · Mitopía</title>',t).group(1); old_d=re.search(r'<meta name="description" content="([^"]*)">',t).group(1)
t=t.replace(old_t+' · Mitopía',tit+' · Mitopía').replace('content="'+old_d+'"','content="'+desc+'"')
t=re.sub(r'data-pagina="[^"]*"','data-pagina="puesto"',t,count=1)
cuerpo=('<nav class="migas" aria-label="Dónde estás"><a href="index.html">Inicio</a><i></i><a href="mapa.html">Mapa del mundo</a><i></i><span aria-current="page">%s</span></nav>'%tit+
  '<div class="titulo-pag"><a class="volver" href="mapa.html" aria-label="Volver"><i class="ic ic-volver" aria-hidden="true"></i></a><div><h1>%s</h1><p>%s</p></div><span></span></div>'%(tit,desc)+
  '\n<div id="puesto-dyn"><p class="centro">Cargando…</p></div>\n')
a=t.index('<nav class="migas"'); b=t.index('</main>'); t=t[:a]+cuerpo+t[b:]
DO=re.search(r'<script src="datos-obj\.[0-9a-f]+\.js"[^>]*></script>',(R/'bazar.html').read_text()).group(0)
def con_obj(t):
    if 'datos-obj.' in t: return t
    m=re.search(r'<script src="datos\.[0-9a-f]+\.js"[^>]*></script>',t); return t[:m.end()]+DO+t[m.end():]
(R/'puesto.html').write_text(con_obj(t)); print('página puesto')
for f in ['misterio.html','cuarto.html']:
    p=R/f; p.write_text(con_obj(p.read_text()))
NOMT={'isla':'Isla del Gran Árbol','aurora':'Aldea Aurora','caldera':'Caldera de Engranes','coralina':'Ciudad Coralina','cempasuchil':'Pueblo Cempasúchil','oasis':'Oasis Espejismo','draco':'Isla Draco','dulce':'Villa Dulce','heroes':'Ciudad de los Héroes'}
for k,n in NOMT.items():
    f=R/('isla.html' if k=='isla' else 'ciudad-%s.html'%k); s=f.read_text()
    s=re.sub(r'<p class="puesto243">.*?</p>','',s)
    i=s.index('<nav class="ir-a"'); j=s.index('</nav>',i)+6
    s=s[:j]+'<p class="puesto243"><a class="btn verde-b" href="puesto.html?t=%s"><span><i class="ic ic-tienda" aria-hidden="true"></i> Puesto de %s</span><small>objetos de esta tierra · cambian cada día</small></a></p>'%(k,n)+s[j:]
    f.write_text(s)
print('enlaces a los puestos')
p=R/'cuarto.html'; s=p.read_text()
s=s.replace('<p>Compra muebles y acomódalos a tu gusto</p>','<p>Muebles de autor, repisa, techo y tapete: acomódalos a tu gusto</p>'); p.write_text(s)
sw=R/'sw.js'; s=sw.read_text(); m=re.search(r'const MAN=(\{.*?\});',s,re.S); MAN=json.loads(m.group(1))
MAN.setdefault('puesto.html','0')
s=s[:m.start(1)]+json.dumps(MAN,separators=(',',':'),ensure_ascii=False)+s[m.end(1):]; sw.write_text(s); print('sw ok')
