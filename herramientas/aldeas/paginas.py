import cv2,numpy as np,json,re,sys
sys.path.insert(0,'/root/w/aldeas')
from PIL import Image
from halo import halo
B='/root/w/aldeas/'; W='/root/w/web/mitopia-web/'
SRC={'omurice':'b0c8e4c6-COLINA_OMURICE.jpeg','sopa':'131711db-VALLE_DE_LA_SOPA.jpeg','pan':'6016edeb-VILLA_DEL_PAN.jpeg','gelatina':'5af091f1-REYNO_DE_GELATINA.jpeg'}
PAG={'omurice':'omelette','sopa':'sopa','pan':'pan','gelatina':'gelatina'}
NOM={'omurice':('Colina del Omurice','Omelette gigante'),'sopa':('Valle de la Sopa','Plato de sopa gigante'),'pan':('Villa del Pan','Pedazo de pan gigante'),'gelatina':('Reino de Gelatina','Gelatina gigante')}
off=json.load(open(B+'offsets.json'))
for k,f in SRC.items():
    p=PAG[k]; im=Image.open(B+f).convert('RGB')
    im.resize((1920,1080),Image.LANCZOS).save(W+'img/aldeas/%s-2x.webp'%p,quality=86,method=6)
    im.resize((960,540),Image.LANCZOS).save(W+'img/aldeas/%s.webp'%p,quality=85,method=6)
    im.resize((480,270),Image.LANCZOS).save(W+'img/aldeas/%s-480.webp'%p,quality=82,method=6)
    c=Image.open(B+'cut-%s.png'%k).convert('RGBA')
    if k=='pan':  # quita el pedacito de pretzel suelto en la esquina
        a=np.array(c); h,w=a.shape[:2]; a[int(h*.72):,int(w*.86):,3]=0; c=Image.fromarray(a)
    c2=c.copy(); c2.thumbnail((640,640),Image.LANCZOS); c2.save(W+'img/platillos/%s.webp'%p,quality=88,method=6)
    # área y brillo del platillo en la página de la aldea (coordenadas 960)
    s=1920/2720; al=np.array(c)[...,3]; X0,Y0=off[k]
    m2=cv2.resize((al>128).astype(np.uint8)*255,(round(c.width*s),round(c.height*s)),interpolation=cv2.INTER_AREA); m2=(m2>127).astype(np.uint8)*255
    X=round(X0*s); Y=round(Y0*s)
    h,pp=halo(m2); h.save(W+'img/brillo/aldea-%s-0.webp'%p,quality=85,method=6)
    sil='img/brillo/aldea-%s-0.webp|%.1f|%.1f|%d'%(p,X/2-pp,Y/2-pp,h.width)
    cs,_=cv2.findContours(m2,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); cc=max(cs,key=cv2.contourArea)
    cc=(cv2.approxPolyDP(cc,5,True).reshape(-1,2)+[X,Y])//2
    nom,plato=NOM[k]
    area='<area shape="poly" coords="%s" href="#platillo-dyn" alt="%s: toma tu pedazo" title="%s: toma tu pedazo" data-sil="%s">'%(','.join(str(int(v)) for v in cc.flatten()),plato,plato,sil)
    html=open(B+'bak/%s.html'%p).read()
    old=re.search(r'<p class="centro"><img class="plato-gigante[^"]*" src="img/platillos/%s\.svg"[^>]*></p>'%p,html).group(0)
    new=('<div class="mapa aldea-mapa"><div class="lienzo"><img src="img/aldeas/%s.webp" srcset="img/aldeas/%s-480.webp 480w, img/aldeas/%s.webp 960w, img/aldeas/%s-2x.webp 1920w" sizes="(max-width:520px) 480px, 960px" usemap="#m-aldea" data-w="960" width="960" height="540" alt="%s: aldea ilustrada por JROV; al centro, el %s">'
         '<map name="m-aldea">%s</map></div></div>'%(p,p,p,p,nom,plato.lower(),area))
    html=html.replace(old,new)
    html=html.replace('<span aria-current="page">%s</span>'%plato,'<span aria-current="page">%s</span>'%nom)
    html=re.sub(r'<h1>%s</h1><p>([^<]*)</p>'%plato,lambda m:'<h1>%s</h1><p>%s: %s</p>'%(nom,{'sopa':'Sopa gigante','pan':'Pan gigante'}.get(p,plato),m.group(1)[0].lower()+m.group(1)[1:]),html)
    html=re.sub(r'<title>%s'%plato,'<title>%s'%nom,html)
    assert 'img/platillos/%s.svg'%p not in html and '<h1>%s</h1>'%nom in html,(p)
    open(W+'%s.html'%p,'w').write(html); print(p,'ok')
# comedor: platos nuevos
cm=open(B+'bak/comedor.html').read()
for p in PAG.values():
    cm=re.sub(r'img/platillos/%s\.svg"( width="\d+" height="\d+")?'%p,lambda m:'img/platillos/%s.webp"%s'%(p,m.group(1) or ''),cm)
assert '.svg' not in re.findall(r'img/platillos/[^"]*',cm).__str__()
open(W+'comedor.html','w').write(cm); print('comedor ok')
