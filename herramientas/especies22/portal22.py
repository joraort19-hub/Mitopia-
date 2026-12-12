"""v22.1: cambia las 38 especies viejas por las 45 de JROV en el sitio construido. Re-ejecutable: parte de bakp/."""
import sys,json,re,shutil,os,datetime,glob
sys.path.insert(0,'/root/w/pj')
from anclas import A,MAPA
from fichas import F
W='/root/w/web/mitopia-web/'; B='/root/w/pj/bakp/'
info=json.load(open('/root/w/pj/info.json'))
def lum(h): return 0.299*int(h[1:3],16)+0.587*int(h[3:5],16)+0.114*int(h[5:7],16)
orden=sorted(A,key=lambda k:A[k][1].lower().replace('í','i').replace('ó','o'))
esp={};dias={}
d0=datetime.date(2027,1,1)
for i,k in enumerate(orden):
    pal=[p[1] for p in info[k]['pal']]; c1=pal[0]; c2=max(pal,key=lum); c3=min(pal,key=lum)
    o,mz,_=F[k]; esp[k]=[A[k][1],o,mz,c1,c2,c3,'#3a2a2a']
    d=d0+datetime.timedelta(days=round(i*365/len(orden))); dias[k]='%d-%d'%(d.month,d.day)
def mapea_lista(l):
    out=[]
    for x in l:
        y=MAPA.get(x,x)
        if y not in out: out.append(y)
    return out
# ---------- datos
s=open(B+'datos.a25185ac.js').read()
i=s.index('{'); j=s.index(';MDAT.acc')
M=json.loads(s[i:j])
viejas=list(M['esp'])
M['esp']=esp; M['dias']=dias
for t in M['temas'].values(): t['cr']=mapea_lista(t['cr'])
cola=';(function(m){MDAT.n22m=m;for(var o in m)if(!(o in MDAT.esp))Object.defineProperty(MDAT.esp,o,{value:MDAT.esp[m[o]],enumerable:false})})('+json.dumps(MAPA,separators=(',',':'))+')'
s=s[:i]+json.dumps(M,ensure_ascii=False,separators=(',',':'))+cola+s[j:]
open(W+'datos.a25185ac.js','w').write(s)
# ---------- portal.js
p=open(B+'portal.js').read()
def rep(p,a,b,n=1):
    assert p.count(a)==n,(a,p.count(a)); return p.replace(a,b)
p=rep(p,'a.pets.forEach(function(n){n.acc=n.acc||{},','a.pets.forEach(function(n){h.n22m&&h.n22m[n.species]&&(n.antes=n.species,n.species=h.n22m[n.species]),n.acc=n.acc||{},')
p=rep(p,'function Qn(a,e){var t=h.esp[a];','function Qn(a,e){a=h.n22m&&h.n22m[a]||a;var t=h.esp[a];')
p=rep(p,'fetch("img/especies/"+g+".svg")','fetch("img/colorear/"+g+".svg")')
p=rep(p,'El contorno de las regiones todavía no está.','Dibujos para colorear trazados de las ilustraciones de cada especie.')
PROT='\x00BUHO\x00'
p=rep(p,'I[0]==="buho"','I[0]==='+PROT)
alt='|'.join(sorted(MAPA,key=len,reverse=True))
p=re.sub(r'(["\'])(%s)\1'%alt,lambda m:m.group(1)+MAPA[m.group(2)]+m.group(1),p)
p=re.sub(r'(especies/|criaturas/[bm]-)(%s)\.'%alt,lambda m:m.group(1)+MAPA[m.group(2)]+'.',p)
p=p.replace(PROT,'"buho"')
p=rep(p,'v22.0")','v22.1")')
open(W+'portal.js','w').write(p)
# ---------- marco
m=open(B+'marco.4901d320.js').read()
NOMV={k:v[0] for k,v in json.loads(open(B+'datos.a25185ac.js').read()[i:j])['esp'].items()}
def mrep(mm):
    o=mm.group(1); n=MAPA[o]; return 'criaturas/m-'+n+'.webp'
m2=re.sub(r'criaturas/m-(%s)\.webp'%alt,mrep,m)
for o,n in MAPA.items():
    m2=re.sub(r'(m-%s\.webp[^>]*?aria-label=\\?")%s(\\?")'%(re.escape(n),re.escape(NOMV[o])),lambda q:q.group(1)+A[n][1]+q.group(2),m2)
open(W+'marco.4901d320.js','w').write(m2)
# ---------- páginas con rutas sueltas
for f in ['entrar.html','estilo.html','noticias.html','index.html','404.html']:
    t=open(B+f).read()
    t=re.sub(r'(especies/|criaturas/[bm]-)(%s)\.'%alt,lambda q:q.group(1)+MAPA[q.group(2)]+'.',t)
    if f=='noticias.html':
        k=t.find('<article')
        nota=('<article class="noticia tema-criaturas" id="n22-1"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-nebulo.webp);--k:0;width:56px" role="img" aria-label="Nebulo"></span><div><h3>¡Llegaron 45 especies nuevas!</h3><small>Publicado por <b>Abuela Lanita</b> el <time data-fecha="2026-12-12">2026-12-12</time> a las 18:00 HM</small></div><button class="meg" data-post="n22-1" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div><div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> Las especies de Mitopía cambiaron por completo: ahora son '+str(len(orden))+', ilustradas a mano por JROV. Conócelas en la <a href="especies.html">Enciclopedia</a> y adopta la tuya en el <a href="adoptar.html">Refugio</a>.</div>'
              '<p>Si ya cuidabas criaturas, cada una se convirtió en la especie nueva que más se le parece y conserva su nombre, su ropa, sus pinceles y sus recuerdos. En <a href="colorear.html">Colorear</a> hay dibujos nuevos de todas.</p></div></article>')
        assert k>0; t=t[:k]+nota+t[k:]
    open(W+f,'w').write(t)
# ---------- enciclopedia
e=open(B+'especies.html').read()
a0=e.index('<table class="tabla">'); a1=e.index('</table>',a0)+8
MITO={'Mitos de todo el mundo','Leyendas de todo el mundo','Mitología mesoamericana'}
def esc(x): return x.replace('&','&amp;').replace('<','&lt;').replace('"','&quot;')
filas=[]
for k in orden:
    nom,o,mz,_,_,_,_=esp[k]; desc=F[k][2]
    nota=('<p class="nota-cultural"><b>Nota cultural:</b> %s se inspira en relatos de %s. Los relatos pertenecen a muchos pueblos; en Mitopía la dibujamos con cariño y con respeto por ellos.</p>'%(esc(nom),esc(o[0].lower()+o[1:])) if o in MITO else '')
    filas.append('<tr id="%s"><td class="c" style="width:120px"><img src="img/especies/%s.svg" width="110" height="110" alt="%s" loading="lazy"></td><td><b style="font:600 1.15rem var(--red)">%s</b> <span class="etiq azul">Día: <span data-dia="%s">%s</span></span><br><small><b>%s</b> · %s</small><p>%s</p>%s<details class="modelo"><summary>Ilustración completa</summary><img src="img/especies/%s.webp" width="%d" height="%d" loading="lazy" alt="Ilustración de %s" style="max-width:100%%;height:auto"></details><a class="btn chico verde-b" href="adoptar.html?especie=%s#adoptar-form">Adoptar</a></td></tr>'%(
        k,k,esc(nom),esc(nom),dias[k],dias[k],esc(o),esc(mz),esc(desc),nota,k,info[k]['px'][0],info[k]['px'][1],esc(nom),k))
e=e[:a0]+'<table class="tabla"><tr><th></th><th>Especie</th></tr>'+''.join(filas)+'</table>'+e[a1:]
e=rep(e,'Las 38 especies de Mitopía, inspiradas en mitos y leyendas de muchas culturas.','Las %d especies de Mitopía, dibujadas por JROV: animalitos, criaturas inventadas y seres de mitos y leyendas.'%len(orden))
open(W+'especies.html','w').write(e)
# ---------- refugio
d=open(B+'adoptar.html').read()
a0=d.index('<div class="tarjetas">'); a1=d.index('</div>',d.rindex('</a>',a0,d.index('</main>')) )
# las tarjetas terminan en el último </a> antes de </main>; el </div> siguiente cierra .tarjetas
cards=''.join('<a class="tarjeta cuna" href="adoptar.html?especie=%s#adoptar-form" data-esp="%s"><div class="marco-obj"><span class="bb" style="--hoja:url(img/criaturas/b-%s.webp)" role="img" aria-label="%s bebé"></span></div><b>%s</b><small>%s</small></a>'%(k,k,k,esc(esp[k][0]),esc(esp[k][0]),esc(esp[k][1])) for k in orden)
d=d[:a0]+'<div class="tarjetas">'+cards+d[a1:]
d=rep(d,'id="ad-img" src="img/especies/grifo.svg"','id="ad-img" src="img/especies/%s.svg"'%orden[0])
# la ilustración es fija: quitar patrón, ojos, boca y mejillas (no cambian el dibujo)
d=re.sub(r'<label>Patrón: <select name="patron".*?</select></label> ','',d,flags=re.S)
d=re.sub(r'<p class="fila"><label>Ojos: .*?<select name="mejillas">.*?</select></label></p>','',d,flags=re.S)
assert 'name="ojos"' not in d and 'name="patron"' not in d
open(W+'adoptar.html','w').write(d)
# ---------- archivos de imagen
for o in viejas:
    if o in A: continue
    for pre in ('b-','m-'):
        f=W+'img/criaturas/%s%s.webp'%(pre,o)
        if os.path.exists(f): os.remove(f)
    shutil.copy('/root/w/pj/assets/especies/%s.svg'%MAPA[o],W+'img/especies/%s.svg'%o)
os.makedirs(W+'img/colorear',exist_ok=True)
for k in orden: shutil.copy('/root/w/pj/col/%s.svg'%k,W+'img/colorear/%s.svg'%k)
# ---------- manifiesto del trabajador
sw=open(B+'sw.js').read()
mm=re.search(r'const MAN=(\{.*?\});',sw,re.S); MAN=json.loads(mm.group(1))
for o in viejas:
    if o in A: continue
    for pre in ('b-','m-'): MAN.pop('img/criaturas/%s%s.webp'%(pre,o),None)
for k in orden:
    for f in ['img/especies/%s.svg'%k,'img/especies/%s.webp'%k,'img/criaturas/b-%s.webp'%k,'img/criaturas/m-%s.webp'%k,'img/colorear/%s.svg'%k]: MAN.setdefault(f,'0')
sw=sw[:mm.start(1)]+json.dumps(MAN,ensure_ascii=False,separators=(',',':'))+sw[mm.end(1):]
open(W+'sw.js','w').write(sw)
print('ok',len(orden),'especies; viejas',len(viejas))
