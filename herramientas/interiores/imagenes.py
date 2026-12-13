import os,sys
sys.path.insert(0,'/root/w/interiores'); from datos import L,B,T,ruta
from PIL import Image
W='/root/w/web/mitopia-web/img/'
os.makedirs(W+'interiores',exist_ok=True); os.makedirs(W+'tenderos22',exist_ok=True)
def g(img,p,q=84,qa=60):
    img.save(p+'.webp',quality=q,method=6); img.save(p+'.avif',quality=qa,speed=5)
for (i,pag,fi,ft,nom,*_) in L:
    if os.path.exists(W+'tenderos22/%s-retrato.webp'%i): continue
    a=Image.open(ruta(fi,B)).convert('RGB')
    for w in (640,1280,1920,2720): g(a.resize((w,round(w*a.height/a.width)),Image.LANCZOS) if w!=a.width else a,W+'interiores/%s-%d'%(i,w))
    t=Image.open(ruta(ft,T)).convert('RGB')
    for w in (800,1600,2400):
        ww=min(w,t.width); g(t.resize((ww,round(ww*t.height/t.width)),Image.LANCZOS),W+'tenderos22/%s-%d'%(i,w))
    # retrato (para las páginas de estantes): cuadrado centrado en el tendero
    H=t.height; s=int(H*0.56); cx=t.width//2; cy=int(H*0.60)
    r=t.crop((cx-s//2,cy-s//2,cx+s//2,cy+s//2)).resize((480,480),Image.LANCZOS); r.save(W+'tenderos22/%s-retrato.webp'%i,quality=86,method=6)
    print(i,a.size,t.size,flush=True)
