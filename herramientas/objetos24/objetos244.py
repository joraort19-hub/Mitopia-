"""v24.4 · quita del juego todos los accesorios que no tienen dibujo de JROV (img/objetos/arte/<id>.webp).
- catálogo (catalogo/datos-obj/obj-<slot>), índice de búsqueda, Bazar y premios
- hojas de iconos: solo quedan las celdas de los objetos que siguen; hoja vacía = se borra
- páginas de la Boutique rehechas (40 por página) con las tarjetas que ya existían
- quitados.json: id -> MP que se devuelve a quien lo tenga (lo usa mejoras/v244.js)
Se corre después de v243.py; la primera vez guarda las tarjetas y la plantilla en /root/w/v244/."""
import json,re,gzip,base64,glob,os,collections,html as _h
from PIL import Image
W='/root/w/web/mitopia-web/'; V='/root/w/v244/'
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
src=open(glob.glob(W+'catalogo.*.js')[0]).read()
cat=json.loads(gzip.decompress(base64.b64decode(re.search(r'MDAT\.cat="([^"]+)"',src).group(1))))
art=set(os.path.basename(p)[:-5] for p in glob.glob(W+'img/objetos/arte/*.webp'))
RZ=["Legendario","Mega raro","Muy raro","Mágico","Normal","Poco común","Raro","Súper raro","Ultra legendario","Ultra raro","Único"]
PREMIO={0:60000,1:30000,2:8000,3:20000,4:2000,5:3000,6:5000,7:12000,8:150000,9:60000,10:300000}
# --- plantillas (se guardan la primera vez, antes de tocar nada)
if not os.path.exists(V+'plantilla.html'):
  open(V+'plantilla.html','w').write(open(W+'boutique-mano-2.html').read())
  open(V+'boutique.html','w').write(open(W+'boutique.html').read())
  open(V+'sitio.html','w').write(open(W+'sitio.html').read())
import sys; sys.path.insert(0,V); from tema import tierra
if cat.get('_v244'):
  print('el catálogo ya era v24.4'); quit()
# --- 1) catálogo
quitados={}; queda={}
for sl,L in cat['acc'].items():
  k=[]
  for x in L:
    if x[0] in art: k.append(x)
    else: quitados[x[0]]=[x[2]*100 if x[2]>0 else PREMIO.get(x[3],5000),x[1],sl]
  queda[sl]=k
# Reparto con sentido: común en la Boutique, raro en el puesto de su tierra, lo más raro en el Bazar
reparto=collections.Counter()
for sl,L in queda.items():
  for x in L:
    t=tierra(x[1]); x[4]=[t] if t else 0
    if x[6] in('p','g:arbol'): reparto[x[6]]+=1; continue
    if x[3] in (0,8,9): x[6]='z'
    elif x[3] in (4,5,6) or not t: x[6]='b:%s-0'%sl
    else: x[6]='t:'+t
    reparto[x[6] if not x[6].startswith('b:') else 'boutique']+=1
# Boutique: 40 por página
orden={}
for x in [x for L in queda.values() for x in L]:
  if x[6].startswith('b:'):
    sl,n=x[6][2:].rsplit('-',1); orden.setdefault(sl,[]).append((int(n),x))
pags={}
CHICAS=[sl for sl,L in orden.items() if len(L)<10]
if len(CHICAS)>1:
  for sl in CHICAS: orden.setdefault('varios',[]).extend(orden.pop(sl))
for sl,L in orden.items():
  L.sort(key=lambda t:(t[1][3]!=4,t[1][3]!=5,t[1][2],t[1][1]))
  for i,(_,x) in enumerate(L):
    x[6]='b:%s-%d'%(sl,i//40+1); pags.setdefault(sl,[]).append(x)
cat['acc']={sl:L for sl,L in queda.items()}
vivos={x[0] for L in queda.values() for x in L}
cat['idx']['acc']=[e for e in cat['idx']['acc'] if e[0] in vivos]
cat['bazar']=[x[0] for L in queda.values() for x in L if x[6]=='z']
cat['mision']=[i for i in cat['mision'] if i in vivos]
cat['_v244']=1
# --- 2) hojas de iconos
usadas=collections.defaultdict(set)
for sl,L in queda.items():
  for x in L: usadas[(sl,x[7])].add((x[8],x[9]))
borradas=[]
for f in glob.glob(W+'img/objetos/accesorios-*.webp'):
  m=re.search(r'accesorios-([a-z]+)-(\d+)\.webp$',f); sl,hj=m.group(1),int(m.group(2))
  u=usadas.get((sl,hj))
  if not u:
    os.remove(f); borradas.append(os.path.basename(f))
    if os.path.exists(f+'.br'): os.remove(f+'.br')
    continue
  im=Image.open(f).convert('RGBA'); alto=(max(r for _,r in u)+1)*256
  nv=Image.new('RGBA',(im.width,alto),(0,0,0,0))
  for c,r in u: nv.paste(im.crop((c*256,r*256,c*256+256,r*256+256)),(c*256,r*256))
  nv.save(f,'WEBP',quality=88,method=5)
# --- 3) archivos del catálogo
b64=base64.b64encode(gzip.compress(J(cat).encode(),9,mtime=0)).decode()
open(glob.glob(W+'catalogo.*.js')[0],'w').write(re.sub(r'MDAT\.cat="[^"]+"',lambda m:'MDAT.cat="'+b64+'"',src))
open(glob.glob(W+'datos-obj.*.js')[0],'w').write(';'.join('MDAT.mete(%s,%s)'%(J(sl),J(L)) for sl,L in queda.items() if L)+';MDAT.bazar='+J(cat['bazar'])+';MDAT.mision='+J(cat['mision'])+';')
vacias=[]
for sl,L in queda.items():
  fo=glob.glob(W+'obj-%s.*.js'%sl)
  if not fo: continue
  if L: open(fo[0],'w').write('MDAT.mete(%s,%s);MDAT.bazar=%s;MDAT.mision=%s;\n'%(J(sl),J(L),J(cat['bazar']),J(cat['mision'])))
  else:
    vacias.append(sl); os.remove(fo[0]); os.path.exists(fo[0]+'.br') and os.remove(fo[0]+'.br')
# --- 4) Boutique
NOMS={'varios':'Cabeza, cara, cuello y pies','cabeza':'Cabeza','cara':'Cara','cuello':'Cuello','ropa':'Ropa','espalda':'Espalda','mano':'Mano','pies':'Pies','aura':'Aura'}
ORDEN=[s for s in ['cabeza','cara','cuello','ropa','espalda','mano','pies','aura','varios'] if pags.get(s)]
SLOTDE={x[0]:sl for sl,L in queda.items() for x in L}
T=open(V+'plantilla.html').read()
def actual(m):
  g=glob.glob(W+m.group(1)+'.*.'+m.group(3)); g=[x for x in g if re.fullmatch(re.escape(m.group(1))+r'\.[0-9a-f]{8}\.'+m.group(3),os.path.basename(x))]
  return os.path.basename(g[0]) if g else m.group(0)
T=re.sub(r'\b([a-z0-9-]+)\.([0-9a-f]{8})\.(js|css)\b',actual,T)
for f in glob.glob(W+'boutique-*-*.html'):
  os.remove(f); os.path.exists(f+'.br') and os.remove(f+'.br')
RZN=["Legendario","Mega raro","Muy raro","Mágico","Normal","Poco común","Raro","Súper raro","Ultra legendario","Ultra raro","Único en su tipo"]
TIER={4:0,5:1,6:2,2:2,7:3,3:3}
TN={'isla':'Isla del Gran Árbol','aurora':'Aldea Aurora','caldera':'Caldera de Engranes','coralina':'Ciudad Coralina','cempasuchil':'Pueblo Cempasúchil','oasis':'Oasis Espejismo','draco':'Isla Draco','dulce':'Villa Dulce','heroes':'Ciudad de los Héroes'}
def carta(sl,x):
  i,n,p,r,reg,_,f,hoja,col,fila=x; P=p*100; e=_h.escape(n,quote=True)
  t=reg[0] if reg else None
  return ('<div class="tarjeta comprable" data-t="acc" data-id="%s" data-p="%d" data-tienda="boutique" data-n="%s" data-rz="%d" tabindex="0" role="button" aria-label="Comprar %s por %s Mitopuntos">'
   '<div class="marco-obj"><span class="ico" role="img" aria-label="%s" style="width:76px;height:76px;background-image:url(img/objetos/accesorios-%s-%d.webp);background-size:1216px auto;background-position:-%dpx -%dpx"></span></div>'
   '<b>%s</b><small><i class="ic ic-r%s" aria-hidden="true"></i>%s · %s</small>%s<small class="exist">&nbsp;</small><span class="precio">%s MP</span></div>')%(
   i,P,e,TIER.get(r,3),e,'{:,}'.format(P),e,sl,hoja,col*76,fila*76,e,sl,sl.capitalize(),RZN[r],
   ('<small class="serie" title="Estilo de %s"><i></i>%s</small>'%(TN[t],TN[t]) if t else ''),'{:,}'.format(P))
cartas={x[0]:carta(SLOTDE[x[0]],x) for sl in ORDEN for x in pags[sl]}
arregla=lambda c:c
creadas=[]
for sl in ORDEN:
  L=pags[sl]; np=(len(L)-1)//40+1; nom=NOMS[sl]
  for k in range(1,np+1):
    cs=[arregla(cartas[x[0]]) for x in L[(k-1)*40:k*40]]
    a=(k-1)*40+1; b=a+len(cs)-1
    nav=''.join('<a href="boutique-%s-%d.html">%s</a>'%(sl,j,j) if j!=k else '<b>%d</b>'%j for j in range(1,np+1))
    if np>1: nav=('<a href="boutique-%s-%d.html">‹ Ant</a>'%(sl,k-1) if k>1 else '')+nav+('<a href="boutique-%s-%d.html">Sig ›</a>'%(sl,k+1) if k<np else '')
    res='<div class="resumen"><span>Mostrando <b>%d–%d</b> de %d objetos · <span class="restock">reabastece cada 6 horas</span></span>%s</div>'%(a,b,len(L),('<div class="pags">Página: '+nav+'</div>') if np>1 else '')
    s=T.replace('Boutique · Mano','Boutique · '+nom)
    s=re.sub(r'<p class="centro">(?:<b>|<a href="boutique-)[^\n]*?</p>','<p class="centro">'+' · '.join('<b>%s</b>'%NOMS[o] if o==sl else '<a href="boutique-%s-1.html">%s</a>'%(o,NOMS[o]) for o in ORDEN)+'</p>',s,count=1)
    i=s.index('<div class="resumen">'); j=s.rindex('</main>')
    s=s[:i]+res+'<div class="tarjetas">'+''.join(cs)+'</div>'+res+'\n'+s[j:]
    js=glob.glob(W+('datos-obj.*.js' if sl=='varios' else 'obj-%s.*.js'%sl))[0]
    s=re.sub(r'<script src="obj-mano\.[0-9a-f]+\.js"',lambda m:'<script src="'+os.path.basename(js)+'"',s)
    s=re.sub(r'<link rel="canonical" href="[^"]*boutique-mano-2\.html"',lambda m:m.group(0).replace('boutique-mano-2','boutique-%s-%d'%(sl,k)),s)
    s=s.replace('boutique-mano-2.html','boutique-%s-%d.html'%(sl,k))
    open(W+'boutique-%s-%d.html'%(sl,k),'w').write(s); creadas.append('boutique-%s-%d.html'%(sl,k))
# índice de la Boutique
s=open(V+'boutique.html').read()
i=s.index('<p class="centro">Más de'); j=s.index('</div>',s.index('<div class="tarjetas">',i))
while s.count('<a class="tarjeta"',i,j)>s[i:j].count('</a>') or not s[i:j].endswith('</a>'): j=s.index('</div>',j+1)
def portada(sl):
  x=pags[sl][0]; c=cartas[x[0]]; ico=re.search(r'<span class="ico".*?</span>',c).group(0)
  return '<a class="tarjeta" href="boutique-%s-1.html"><div class="marco-obj">%s</div><b>%s</b><small>%d accesorio%s</small></a>'%(sl,ico,NOMS[sl],len(pags[sl]),'' if len(pags[sl])==1 else 's')
tot=sum(len(pags[o]) for o in ORDEN)
s=s[:i]+'<p class="centro">%s accesorios con arte de JROV. Elige una sección:</p><div class="tarjetas">'%'{:,}'.format(tot)+''.join(portada(o) for o in ORDEN)+s[j:]
open(W+'boutique.html','w').write(s)
# mapa del sitio
s=open(V+'sitio.html').read()
s=re.sub(r'<li><a href="boutique-[a-z]+-\d+\.html">[^<]*</a></li>','',s)
s=re.sub(r'<a href="boutique-[a-z]+-\d+\.html">[^<]*</a>(?:\s*·\s*)?','',s)
open(W+'sitio.html','w').write(s)
json.dump(quitados,open(V+'quitados.json','w'),ensure_ascii=False)
print('reparto',dict(reparto));print('quitados',len(quitados),'quedan',{k:len(v) for k,v in queda.items()},'| hojas borradas',borradas,'| obj vacíos',vacias)
print('boutique',{o:len(pags[o]) for o in ORDEN},creadas)
