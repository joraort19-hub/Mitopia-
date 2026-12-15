"""v24.2 · arte de espalda de JROV: reemplaza íconos y dibujo en la criatura de 227 objetos y agrega 105 nuevos."""
import json,re,base64,gzip,unicodedata,hashlib,os,statistics as st
from PIL import Image
W='/root/w/web/mitopia-web/'; ESP='/root/w/esp/'
C=json.load(open(ESP+'celdas2.json')); BB=json.load(open(ESP+'bbox.json'))
s=open('bak/catalogo.017c2725.js').read()
cat=json.loads(gzip.decompress(base64.b64decode(re.search(r'MDAT\.cat="([^"]+)"',s).group(1))))
E=cat['acc']['espalda']; byid={x[0]:x for x in E}
def nz(t): return ''.join(ch for ch in unicodedata.normalize('NFD',t.lower()) if unicodedata.category(ch)!='Mn')
FIX={'Capa de ondas olitch':'Capa de ondas glitch','Peluche de pingúino de espalda':'Peluche de pingüino de espalda'}
RZ={"Legendario":0,"Mega raro":1,"Muy raro":2,"Mágico":3,"Normal":4,"Poco común":5,"Raro":6,"Súper raro":7,"Ultra legendario":8,"Ultra raro":9}
PRECIO={4:40,5:65,6:100,2:150,7:235,1:335,3:535,0:805,8:1755}
ESTANTE={4:'b:espalda-1',5:'b:espalda-1',6:'b:espalda-2',2:'b:espalda-2',7:'b:espalda-3',3:'b:espalda-3'}
def h(t,n): return int(hashlib.md5(t.encode()).hexdigest(),16)%n
def rareza_nueva(nom):
  n=nz(nom); w=n.split()[-1]
  esp={'mochila de aventurero clasica':'Muy raro','mochila saco de tela rustica':'Raro','mochila de herborista con plantas':'Muy raro','mochila de explorador de montana':'Súper raro','mochila de alquimista con matraces':'Súper raro','porta-pergaminos de espalda':'Súper raro','arco y carcaj de espalda':'Súper raro','mochila de tesoros con mapas':'Mágico','funda con espada de aventurero':'Mágico','funda con mandoble de caballero':'Mágico','escudo y espada cruzados de espalda':'Mágico','mochila de conejito esponjosa':'Raro'}
  if n in esp: return esp[n]
  if n.startswith('peluche de'): return 'Raro'
  if n.startswith('mochila con') and ' color ' in n: return ['Normal','Poco común','Raro'][h(n,3)]
  if w.startswith(('origami','glasead','pixelad')): return ['Poco común','Raro','Muy raro'][h(n,3)]
  if w.startswith(('solarpunk','cobre','gelatina')): return ['Muy raro','Súper raro'][h(n,2)]
  if w.startswith(('cromad','cuarzo','biolumin','ocaso','orbital','coralin','hada','escarcha','farol','laca')): return 'Mega raro'
  if w.startswith(('glitch','holograf','prismat')): return 'Legendario'
  if w.startswith('nebular'): return 'Ultra legendario'
  raise Exception(nom)
def slug(t):
  t=nz(t); t=re.sub(r'\b(de|del|con|la|el|y|color|espalda|mochila)\b',' ',t); return '_'.join(t.split())[:28]
# --- asignación ---
items=[]   # (id, nombre, celda, nuevo)
usados=set()
for x in C:
  t=FIX.get(x['t'],x['t']).strip()
  if x['m']=='exacto' or (x['m']=='parecido' and x['num']==133):
    if x['id'] in usados: raise Exception('dup '+x['id'])
    usados.add(x['id']); items.append((x['id'],byid[x['id']][1],x,False))
  else:
    nid='e24_'+slug(t); assert nid not in byid and nid not in [i[0] for i in items],nid
    items.append((nid,t,x,True))
print('reemplazos',sum(not i[3] for i in items),'nuevos',sum(i[3] for i in items))
# --- hojas de íconos ---
H0=Image.open('bak/accesorios-espalda-0.webp').convert('RGBA'); H1=Image.open('bak/accesorios-espalda-1.webp').convert('RGBA')
ocup=max(x[9]*16+x[8] for x in E if x[7]==1)+1
nnew=sum(i[3] for i in items); filas=(ocup+nnew+15)//16
H1b=Image.new('RGBA',(4096,filas*256),(0,0,0,0)); H1b.paste(H1,(0,0)); hojas=[H0,H1b]
os.makedirs(W+'img/objetos/arte',exist_ok=True)
def icono(im):
  im=im.crop(im.getbbox()); f=232/max(im.size); im=im.resize((max(1,round(im.width*f)),max(1,round(im.height*f))),Image.LANCZOS)
  c=Image.new('RGBA',(256,256),(0,0,0,0)); c.paste(im,((256-im.width)//2,(256-im.height)//2),im); return c
fam={}
def med(pre):
  L=[BB[i] for i in BB if byid.get(i) and nz(byid[i][1]).startswith(pre)]
  return [st.median(b[k] for b in L) for k in range(4)] if L else None
DEF={'mochila con':med('mochila con'),'mochila de nube':BB.get('nubemochila_bio'),'peluche':med('mochila con'),'mochila':med('mochila con'),
     'porta':BB['aljaba'],'funda':BB['aljaba'],'arco':BB['aljaba'],'escudo':BB['escudo']}
ART={}; nuevos=[]; k=ocup
for iid,nom,x,nuevo in items:
  im=Image.open(ESP+x['f']).convert('RGBA'); im=im.crop(im.getbbox())
  a=im.copy(); 
  if max(a.size)>360: f=360/max(a.size); a=a.resize((round(a.width*f),round(a.height*f)),Image.LANCZOS)
  a.save(W+'img/objetos/arte/%s.webp'%iid,'WEBP',quality=86,method=6)
  if nuevo:
    hoja,col,fila=1,k%16,k//16; k+=1
    n=nz(nom); b=None
    for pre,v in DEF.items():
      if n.startswith(pre): b=v; break
    if n.startswith('mochila con alitas'): b=[b[0]-20,b[1]-6,b[2]+40,b[3]+12]
    r=RZ[rareza_nueva(nom)]; p=PRECIO[r]+5*(h(n,5)-2)
    fuente=ESTANTE.get(r,'z')
    nuevos.append([iid,nom,p,r,0,0,fuente,hoja,col,fila])
  else:
    e=byid[iid]; hoja,col,fila=e[7],e[8],e[9]; b=BB.get(iid)
  hojas[hoja].paste(icono(im),(col*256,fila*256))
  # caja en coordenadas locales del espacio de espalda: centro y área del dibujo viejo, proporción del dibujo nuevo
  cx,cy=b[0]+b[2]/2,b[1]+b[3]/2; A=max(b[2]*b[3],60*60); asp=im.width/im.height
  w=(A*asp)**.5; hh=(A/asp)**.5
  lim=200
  if w>lim: w=lim; hh=w/asp
  ART[iid]=[round(cx-w/2,1),round(cy-hh/2,1),round(w,1),round(hh,1)]
hojas[0].save(W+'img/objetos/accesorios-espalda-0.webp','WEBP',quality=88,method=6)
hojas[1].save(W+'img/objetos/accesorios-espalda-1.webp','WEBP',quality=88,method=6)
# --- catálogo ---
E.extend(nuevos)
cat['idx']['acc'].extend([[x[0],x[1].lower()] for x in nuevos])
cat['bazar'].extend([x[0] for x in nuevos if x[6]=='z'])
b64=base64.b64encode(gzip.compress(json.dumps(cat,ensure_ascii=False,separators=(',',':')).encode(),9)).decode()
open(W+'catalogo.017c2725.js','w').write(re.sub(r'MDAT\.cat="[^"]+"','MDAT.cat="'+b64+'"',s))
json.dump({'art':ART,'nuevos':nuevos},open('espalda.json','w'),ensure_ascii=False)
import collections
print('nuevos por tienda',collections.Counter((x[6],x[3]) for x in nuevos))
