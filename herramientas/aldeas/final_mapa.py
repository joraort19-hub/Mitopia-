import cv2,numpy as np,json,re
from PIL import Image
B='/root/w/aldeas/'; W='/root/w/web/mitopia-web/'
def halo(m2):
    pad = 34
    m = cv2.copyMakeBorder(m2, pad, pad, pad, pad, cv2.BORDER_CONSTANT, 0)
    m = cv2.GaussianBlur(m, (5,5), 0); m = (m > 127).astype(np.uint8)*255
    dil = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23,23)))
    glow = np.clip(cv2.GaussianBlur(dil.astype(np.float32), (0,0), 9) / 255.0 * 1.25, 0, 1)
    inside = m.astype(np.float32)/255.0
    linea = (cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11,11))).astype(np.float32)/255.0) * (1-inside)
    a = np.clip(np.maximum(glow*(1-inside)*0.95, linea) + inside*0.1, 0, 1)
    col = np.zeros(m.shape+(3,), np.float32); col[:] = (255, 214, 92)
    col = col*(1-linea[...,None]) + np.array([255, 252, 228], np.float32)*linea[...,None]
    col = col*(1-inside[...,None]) + np.array([255, 255, 240], np.float32)*inside[...,None]
    im = Image.fromarray(np.dstack([col, a*255]).clip(0,255).astype(np.uint8), 'RGBA')
    return im.resize((im.width//2, im.height//2), Image.LANCZOS), pad//2
big=Image.open(B+'mapa-central-2x.png').convert('RGB')
big.save(W+'img/mapa-central-2x.webp',quality=88,method=6)
big.resize((960,540),Image.LANCZOS).save(W+'img/mapa-central.webp',quality=86,method=6)
big.resize((480,270),Image.LANCZOS).save(W+'img/mapa-central-480.webp',quality=84,method=6)
AL=json.load(open(B+'aldeas2.json')); info=json.load(open(B+'info.json'))
DESC={'gelatina':'gelatina gigante','pan':'pan gigante','sopa':'sopa gigante','omurice':'omelette gigante'}
areas=[]
for i,k in enumerate(AL):
    n=18+i; a=AL[k]
    m=cv2.imread(B+'m-%s.png'%k,0); ys,xs=np.where(m>0); X0,Y0,X1,Y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    im,p=halo(m[Y0:Y1,X0:X1]); im.save(W+'img/brillo/mapa-%d.webp'%n,quality=85,method=6)
    sil='img/brillo/mapa-%d.webp|%.1f|%.1f|%d'%(n,X0/2-p,Y0/2-p,im.width)
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); c=max(cs,key=cv2.contourArea)
    c=cv2.approxPolyDP(c,6,True).reshape(-1,2)//2
    t='%s · %s'%(a['nombre'],DESC[k])
    lx,ly,lw,lh=info[k]['letrero']
    areas.append('<area shape="rect" coords="%d,%d,%d,%d" href="%s" alt="%s" title="%s" data-sil="%s">'%(lx//2,ly//2,(lx+lw)//2,(ly+lh)//2,a['enlace'],t,t,sil))
    areas.append('<area shape="poly" coords="%s" href="%s" alt="%s" title="%s" data-sil="%s">'%(','.join(str(int(v)) for v in c.flatten()),a['enlace'],t,t,sil))
s=open(B+'bak/mapa.html').read()
i=s.index('<map'); j=s.index('>',i)+1
s=s[:j]+''.join(areas)+s[j:]
s=s.replace('la Ciudad Coralina bajo el agua y el Pueblo Cempasúchil">','la Ciudad Coralina bajo el agua y el Pueblo Cempasúchil; y las aldeas de los platillos gigantes: el Reino de Gelatina en Villa Dulce, la Villa del Pan junto al Gran Árbol, el Valle de la Sopa a la orilla del río y la Colina del Omurice junto al oasis">',1)
assert 'Colina del Omurice junto al oasis' in s
open(W+'mapa.html','w').write(s); print('\n'.join(areas)[:600])
