"""v24.3 · los 210 objetos de JROV (carpeta OBJETOS RAROS Y UNICOS…): catálogo, íconos, arte, cajas del motor y muebles del Cuarto.
Además: tiendas coherentes (los objetos de las regiones viejas pasan a los puestos de las 9 tierras) y precios de lo más raro.
Parte siempre de las copias en /root/w/v243/bak/ (idempotente)."""
import json,re,base64,gzip,unicodedata,hashlib,os,sys,glob,collections
from PIL import Image
sys.path.insert(0,'/root/w/obj243'); from tabla import filas
W='/root/w/web/mitopia-web/'; O='/root/w/obj243/'; V='/root/w/v243/'
def nz(t): return ''.join(ch for ch in unicodedata.normalize('NFD',t.lower()) if unicodedata.category(ch)!='Mn').strip()
def h(t,n): return int(hashlib.md5(t.encode()).hexdigest(),16)%n
def slug(t): return re.sub(r'_+','_',re.sub(r'[^a-z0-9]+','_',nz(t))).strip('_')
RZ=['Legendario','Mega raro','Muy raro','Mágico','Normal','Poco común','Raro','Súper raro','Ultra legendario','Ultra raro','Único']
COD={'UL':8,'UN':10,'LE':0,'UR':9,'MR':1}
BANDA={4:(35,45),5:(60,70),6:(90,110),2:(135,165),7:(210,255),3:(520,560),1:(450,600),9:(1200,2000),0:(2500,3500),8:(6000,9000),10:(15000,25000)}
def precio(rz,n):
  lo,hi=BANDA[rz]; p=lo+h(n,hi-lo+1); paso=5 if hi<1000 else 50
  return int(round(p/paso)*paso)
# --- catálogo (desde la copia) ---
src=open(V+'bak/catalogo.pre243.js').read()
cat=json.loads(gzip.decompress(base64.b64decode(re.search(r'MDAT\.cat="([^"]+)"',src).group(1))))
byid={}; byname={}
for sl,L in cat['acc'].items():
  for x in L: byid[x[0]]=(sl,x); byname.setdefault(nz(x[1]),(sl,x))
# --- 1) precios de lo más raro (Bazar y tierras) ---
VIEJA={1:(315,385),9:(420,2600),0:(705,860),8:(1540,1865),10:(6105,6955)}
subidos=0
for sl,L in cat['acc'].items():
  for x in L:
    if x[3] in VIEJA and x[2]>0 and (x[6]=='z' or x[6].startswith('r:')):
      a,b=VIEJA[x[3]]; lo,hi=BANDA[x[3]]; t=(min(max(x[2],a),b)-a)/(b-a)
      x[2]=int(round((lo+t*(hi-lo))/(5 if hi<1000 else 50))*(5 if hi<1000 else 50)); subidos+=1
# --- 2) regiones viejas -> puestos de las 9 tierras ---
TIERRA={'escarcha':'aurora','polonorte':'aurora','nieve':'aurora','espacio':'aurora','neon':'aurora',
 'volcan':'caldera','cristal':'caldera','juguetes':'caldera','jurasico':'caldera',
 'caracolas':'coralina','arrecife':'coralina','turquesa':'coralina','estanque':'coralina',
 'faroles':'cempasuchil','mictlan':'cempasuchil','desierto':'oasis','sabana':'oasis','jade':'oasis',
 'bruma':'draco','pantano':'draco','arcoiris':'dulce','doradas':'heroes','olimpo':'heroes',
 'hadas':'isla','bosque':'isla','selva':'isla'}
puestos=collections.Counter()
for sl,L in cat['acc'].items():
  for x in L:
    if x[6].startswith('r:'):
      t=TIERRA[x[6][2:]]; x[6]='t:'+t; puestos[t]+=1
# --- 3) los 210 objetos ---
F=filas()
def arte_de(k):
  p=O+'up2/%s.png'%k
  return Image.open(p if os.path.exists(p) else O+'cortes/%s.png'%k).convert('RGBA')
def rz_caricatura(n):
  SR={'trofeo dorado','corona real','anillo de rubi','lampara magica','bola de cristal','huevo de dragon','medallon solar','astrolabio','tijeras doradas','herradura dorada','brujula dorada','caja de musica'}
  MY={'pocion magica','cristal flotante','reloj de bolsillo','catalejo','candado de corazon','farol de luciernaga','atrapasuenos','dados de la suerte','mascara festiva','bola de nieve','laud de madera','mapa del tesoro','pergamino sellado','gafas de aviador','peineta floral','reloj de arena','regalo con mono'}
  NO={'escoba de paja'}
  PC={'cantimplora','regadera','pipa de burbujas','martillo de herrero','campanilla','guantes de trabajo','hoz de hierbas','silbato de madera','cesta de picnic','caracola marina','alfiletero','cantarito','pala de jardin','ovillo de lana','red de mariposas','mortero de piedra','bote de pintura','trompo de madera','rehilete','balon de tela'}
  k=nz(n)
  return 7 if k in SR else 2 if k in MY else 4 if k in NO else 5 if k in PC else 6
# página de la Boutique por lugar y rareza: donde esa rareza ya es mayoría
paginas=collections.defaultdict(collections.Counter)
for sl,L in cat['acc'].items():
  for x in L:
    if x[6].startswith('b:'): paginas[(sl,x[3])][x[6]]+=1
ult={}
for sl,L in cat['acc'].items():
  ps=sorted({x[6] for x in L if x[6].startswith('b:')},key=lambda s:int(s.split('-')[-1]))
  if ps: ult[sl]=ps[-1]
def estante(sl,rz):
  c=paginas.get((sl,rz))
  return c.most_common(1)[0][0] if c else ult[sl]
RELIQ={'f4-01':'fin','f4-02':'c1','f4-07':'c1','f4-03':'c2','f4-04':'c2','f4-05':'c3','f4-08':'c3','f4-06':'c0','f4-09':'hz','f4-10':'col'}
ESP_BOX={'mochila':(146,112,96,96),'escudo':(40,125,95,95),'capa':(100,150,200,150),'alas':(100,100,232,140),'estandarte':(170,80,90,180)}
def caja(sl,nom,im):
  asp=im.width/im.height; n=nz(nom)
  def fit(mw,mh):
    w=min(mw,mh*asp); return w,w/asp
  if sl=='espalda':
    fam='escudo' if n.startswith('escudo') else 'capa' if n.startswith('capa') else 'alas' if n.startswith('alas') else 'estandarte' if 'estandarte' in n else 'mochila'
    cx,cy,mw,mh=ESP_BOX[fam]; w,hh=fit(mw,mh); return [cx-w/2,cy-hh/2,w,hh]
  if sl=='cabeza':
    w,hh=fit(104,78); return [100-w/2,50-hh,w,hh]
  if sl=='cara':
    if n.startswith('monoculo'): w,hh=fit(40,52); return [122-w/2,90-hh/2,w,hh]
    w,hh=fit(92,48); return [100-w/2,88-hh/2,w,hh]
  if sl=='cuello':
    if n.startswith('bufanda') or n.startswith('collar'): w,hh=fit(92,74); return [100-w/2,110,w,hh]
    w,hh=fit(54,62); return [100-w/2,116,w,hh]
  if sl=='pies':
    w,hh=fit(86,44); return [100-w/2,178-hh/2,w,hh]
  # mano
  if asp<0.62: w,hh=fit(64,100); return [156-w/2,118-hh/2,w,hh]
  w,hh=fit(66,74); return [156-w/2,128-hh/2,w,hh]
os.makedirs(W+'img/objetos/arte',exist_ok=True)
def guarda_arte(id_,im,mx=480):
  a=im.crop(im.getbbox())
  if max(a.size)>mx: f=mx/max(a.size); a=a.resize((round(a.width*f),round(a.height*f)),Image.LANCZOS)
  a.save(W+'img/objetos/arte/%s.webp'%id_,'WEBP',quality=86,method=5); return a
def icono(im):
  im=im.crop(im.getbbox()); f=232/max(im.size); im=im.resize((max(1,round(im.width*f)),max(1,round(im.height*f))),Image.LANCZOS)
  c=Image.new('RGBA',(256,256),(0,0,0,0)); c.paste(im,((256-im.width)//2,(256-im.height)//2),im); return c
hojas={}   # (slot,hoja)->Image
def hoja(sl,n):
  if (sl,n) not in hojas:
    p=V+'bak/accesorios-%s-%d.webp'%(sl,n)
    hojas[(sl,n)]=Image.open(p).convert('RGBA') if os.path.exists(p) else Image.new('RGBA',(4096,256),(0,0,0,0))
  return hojas[(sl,n)]
NUEVA=2; libres=collections.Counter()
ids=set(byid); ART={}; NOM={}; ARTE_IDS=[]; nuevos=[]; reemplazos=[]; muebles=[]; reliquias={}
ESC={'biblioteca':1.35,'trono':1.3,'casa de campana':1.15,'piano':1.2,'chimenea':1.15,'cama concha':1.1,'sofa':1.15,'carrusel':0.95,'casa de munecas':1.05,'tren':0.95,'banera':1.0,'tocador':1.1,'bote de remos':1.0,'trineo':0.8,'arpa':1.05,'gran automata':1.0,'buzon':0.95,'ancla':0.85,'timon':0.85,'carretilla':0.85,'teatro':0.9,'fuente de chocolate':0.8,'boveda':0.8,'gramofono':0.8,'pastel catedral':0.85,'jaula':0.8,'globo':0.9,'pinata':0.8,'lampara medusa':0.9,'reloj cucu':0.75,'campanas':0.8,'tapete':1.0}
def esc(n):
  k=nz(n)
  for a,v in ESC.items():
    if k.startswith(a) or (' '+a) in k: return v
  return 0.62
for r in F:
  k=r['k']; nom=r['nombre']; im=arte_de(k); n=nz(nom)
  if r['lugar'] in ('mueble','colgante','tapete'):
    mid='m24_'+slug(nom)[:30]
    fam={'c1':'Mueblería','c2':'Mueblería','f1':'Casa de autor','f3':'Autómatas y juguetes de colección','f5':'Alta cocina de colección','f6':'Instrumentos que suenan'}[r['hoja']]
    if r['hoja'] in('c1','c2'): p=int(round((8000+h(n,22001))/500)*500); g='mb'
    elif r['hoja']=='f1': p=int(round((180000+h(n,240001))/5000)*5000); g='au'
    elif r['hoja']=='f6': p=int(round((80000+h(n,80001))/5000)*5000); g='au'
    else: p=int(round((60000+h(n,60001))/5000)*5000); g='au'
    if n.startswith('trono gran arbol'): p=900000
    if n.startswith('gran automata'): p=700000
    if n.startswith('piano de cola'): p=650000
    e=esc(nom); tipo='techo' if r['lugar']=='colgante' else 'tapete' if r['lugar']=='tapete' else ('repisa' if e<=0.7 else 'piso')
    a=guarda_arte(mid,im,560)
    muebles.append([mid,nom,p,tipo,round(e,2),g,fam,round(a.width/a.height,3)])
    continue
  sl=r['lugar']
  if n in byname and byname[n][0]==sl:     # mismo nombre que un objeto viejo: su dibujo nuevo
    sl0,x=byname[n]; iid=x[0]; reemplazos.append(iid)
    hj,col,fila=x[7],x[8],x[9]
  else:
    iid='o24_'+slug(nom)[:30]
    while iid in ids: iid+='2'
    ids.add(iid)
    if r['hoja'] in('ul','f2'):
      rz=COD[r['rz']]; p=precio(rz,n); fuente='z'; mis=0
      if rz==10: p=0; fuente='p'
    elif r['hoja']=='f4':
      rz=10; p=0; fuente='g:arbol'; mis=0; reliquias[iid]=RELIQ[k]
    else:
      rz=rz_caricatura(nom); p=precio(rz,n); fuente=estante(sl,rz); mis=0
    hj=NUEVA; col=libres[sl]%16; fila=libres[sl]//16; libres[sl]+=1
    nuevos.append((sl,[iid,nom,p,rz,0,mis,fuente,hj,col,fila]))
    NOM[iid]=nom
  H=hoja(sl,hj)
  need=(fila+1)*256
  if H.height<need:
    H2=Image.new('RGBA',(4096,need),(0,0,0,0)); H2.paste(H,(0,0)); H=hojas[(sl,hj)]=H2
  H.paste(Image.new('RGBA',(256,256),(0,0,0,0)),(col*256,fila*256)); H.paste(icono(im),(col*256,fila*256))
  guarda_arte(iid,im); ARTE_IDS.append(iid)
  ART[iid]=[round(v,1) for v in caja(sl,nom,im)]+[sl]
for (sl,n),H in hojas.items(): H.save(W+'img/objetos/accesorios-%s-%d.webp'%(sl,n),'WEBP',quality=88,method=5)
for sl,x in nuevos:
  cat['acc'][sl].append(x); cat['idx']['acc'].append([x[0],x[1].lower()])
  if x[6]=='z': cat['bazar'].append(x[0])
  if x[6]=='p' and x[0] not in cat['mision']: cat['mision'].append(x[0])
b64=base64.b64encode(gzip.compress(json.dumps(cat,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0)).decode()
dst=glob.glob(W+'catalogo.*.js'); assert len(dst)==1
open(dst[0],'w').write(re.sub(r'MDAT\.cat="[^"]+"',lambda m:'MDAT.cat="'+b64+'"',src))
# datos-obj.js: la copia del catálogo que cargan las páginas de objetos (tiendas, vestidor, mochila…)
do=glob.glob(W+'datos-obj.*.js'); assert len(do)==1
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
open(do[0],'w').write(';'.join('MDAT.mete(%s,%s)'%(J(sl),J(L)) for sl,L in cat['acc'].items())+';MDAT.bazar='+J(cat['bazar'])+';MDAT.mision='+J(cat['mision'])+';')
for sl,L in cat['acc'].items():
  fo=glob.glob(W+'obj-%s.*.js'%sl)
  if not fo: continue
  open(fo[0],'w').write('MDAT.mete(%s,%s);MDAT.bazar=%s;MDAT.mision=%s;\n'%(J(sl),J(L),J(cat['bazar']),J(cat['mision'])))
json.dump({'art':ART,'nombres':NOM,'arte':ARTE_IDS,'nuevos':[[sl]+x for sl,x in nuevos],'muebles':muebles,'reliquias':reliquias,'reemplazos':reemplazos,'puestos':puestos},open(V+'obj243.json','w'),ensure_ascii=False)
print('precios subidos',subidos,'| puestos',dict(puestos))
print('nuevos',len(nuevos),collections.Counter((x[6][:2] if x[6].startswith(('b:','g:','t:')) else x[6]) for _,x in nuevos),'| reemplazos',reemplazos,'| muebles',len(muebles),collections.Counter(m[3] for m in muebles))
