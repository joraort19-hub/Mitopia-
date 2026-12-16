"""v24.4 · los 40 objetos nuevos de JROV (familias 7–10) como piezas de autor de cada tierra: arte + capa de efecto.
Escribe img/objetos/arte/<id>.webp, img/objetos/fx/<id>.webp y /root/w/nob/nuevos.json (lo usa tierras.py paso 20)."""
import json,re,unicodedata,os
from PIL import Image
W='/root/w/web/mitopia-web/'; N='/root/w/nob/'
def nz(t): return ''.join(ch for ch in unicodedata.normalize('NFD',t.lower()) if unicodedata.category(ch)!='Mn').strip()
def slug(t): return re.sub(r'_+','_',re.sub(r'[^a-z0-9]+','_',nz(t))).strip('_')
PR={'Súper raro':24500,'Mega raro':40000,'Mágico':65000,'Legendario':120000,'Ultra raro':200000,'Ultra legendario':400000}
FAM={7:('Neón Aurora','aurora'),8:('Jardín, huerto y terraza','isla'),9:('Alta orfebrería y tesoros mágicos','heroes'),10:('Artefactos cósmicos y astronomía estelar','caldera')}
# n, nombre (de la lámina de JROV), rareza, lugar, escala
L=[(61,'Farol de neón gato lunar','Mágico','techo',.8),(62,'Set de pociones cristal aurora','Súper raro','repisa',.6),
(63,'Teleférico de cristal flotante','Ultra legendario','techo',.9),(64,'Árbol bonsái de neón cósmico','Legendario','repisa',.68),
(65,'Buzón postal mensajero de luz','Mega raro','piso',.9),(66,'Reloj de pared aurora estelar','Mágico','techo',.75),
(67,'Fuente de agua fluorescente','Ultra raro','piso',.95),(68,'Proyector de constelaciones oso','Mega raro','repisa',.62),
(69,'Acuario de medusas de luz','Mágico','piso',.8),(70,'Cetro del oráculo de la aurora','Mágico','repisa',.62),
(71,'Invernadero de cristal miniatura','Ultra legendario','piso',1.0),(72,'Carretilla floreada del huerto','Mágico','piso',.85),
(73,'Regadera de hada y brotes','Mega raro','repisa',.62),(74,'Colmena de abejas de porcelana','Mágico','piso',.8),
(75,'Nido de pájaro en caja de madera','Súper raro','repisa',.62),(76,'Espantapájaros de paja feliz','Mágico','piso',1.0),
(77,'Mesa de trasplante de botánica','Ultra raro','piso',.95),(78,'Farol de jardín con enredadera','Mega raro','piso',1.0),
(79,'Canasta de cosecha de bayas','Súper raro','repisa',.62),(80,'Veleta de viento gallo dorado','Legendario','techo',.8),
(81,'Corona de filigrana del Rey del Sol','Ultra legendario','repisa',.66),(82,'Broche de mariposa de ópalo místico','Mágico','repisa',.6),
(83,'Cetro de cristal de los deseos','Legendario','repisa',.64),(84,'Cofre de joyas del dragón dorado','Ultra raro','piso',.8),
(85,'Relicario del corazón de rubí','Mega raro','repisa',.6),(86,'Tiara lunar de perlas y zafiros','Mágico','repisa',.62),
(87,'Anillo del fénix de oro rosa','Mágico','repisa',.58),(88,'Cáliz de oro con gemas del reino','Mega raro','repisa',.62),
(89,'Espejo de mano de cristal y filigrana','Súper raro','repisa',.62),(90,'Amuleto de la rosa eterna de oro','Legendario','repisa',.64),
(91,'Telescopio de bronce y constelaciones','Legendario','piso',1.0),(92,'Esfera armilar del gran cosmos','Ultra raro','repisa',.68),
(93,'Reloj de bolsillo del tiempo astral','Mega raro','repisa',.6),(94,'Astrolabio de la orden estelar','Mágico','repisa',.62),
(95,'Globo celeste de cristal y oro','Mágico','repisa',.66),(96,'Reloj de sol de latón del amanecer','Súper raro','repisa',.6),
(97,'Brújula celestial del navegante','Mega raro','repisa',.6),(98,'Lámpara planetario de cristal','Mágico','repisa',.66),
(99,'Oráculo estelar de cartas de oro','Mágico','repisa',.62),(100,'Gran reloj del zodiaco y la eternidad','Ultra legendario','piso',1.1)]
cj=json.load(open(N+'out/caja.json')); os.makedirs(W+'img/objetos/fx',exist_ok=True)
mb=[]; fx={}; rz={}; ids=[]
for n,nom,r,lug,e in L:
  fam,t=FAM[(n-61)//10+7]; iid='n24_'+slug(nom)[:30]; ids.append(iid)
  o=Image.open(N+'out/%d-obj.png'%n); f=Image.open(N+'out/%d-fx.png'%n)
  k=min(1,560/max(o.size)); 
  if k<1: o=o.resize((round(o.width*k),round(o.height*k)),Image.LANCZOS)
  kf=min(1,k*1.0); f=f.resize((max(1,round(f.width*kf)),max(1,round(f.height*kf))),Image.LANCZOS)
  o.save(W+'img/objetos/arte/%s.webp'%iid,'WEBP',quality=86,method=5)
  f.save(W+'img/objetos/fx/%s.webp'%iid,'WEBP',quality=80,method=5)
  mb.append([iid,nom,PR[r],lug,e,'t:'+t,fam,round(o.width/o.height,3)])
  fx[iid]=cj[str(n)][:4]; rz[iid]=r
json.dump({'muebles':mb,'fx':fx,'rz':rz},open(N+'nuevos.json','w'),ensure_ascii=False)
print(len(mb),'piezas;',sum(m[2] for m in mb),'MP en total')
import subprocess,sys; subprocess.run([sys.executable,'/root/w/nob/integra246.py'],check=True)
