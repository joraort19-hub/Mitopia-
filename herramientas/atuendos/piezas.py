# Parámetros por pieza (N25I): cómo se agarra, se cuelga o se apoya cada accesorio
import json,re,numpy as np
from PIL import Image
R='/root/w/web/mitopia-web/'
N=json.load(open('/tmp/accN.json')); A=json.load(open('/tmp/N24A.json'))
def alfa(k): return np.asarray(Image.open(R+'img/objetos/arte/%s.webp'%k).convert('RGBA'))[...,3]>110
def mano(k):
    a=alfa(k); ys,xs=np.nonzero(a); H,W=a.shape
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    P=np.stack([xs,ys],1).astype(float); c=P.mean(0); C=np.cov((P-c).T); w,v=np.linalg.eigh(C)
    el=float(np.sqrt(w[1]/max(w[0],1e-6))); ax=v[:,1]
    if ax[1]<0: ax=-ax          # eje apuntando hacia abajo
    pr=(P-c)@ax; lo,hi=pr.min(),pr.max()
    largo=el>2.1
    if largo:
        g=c+ax*(lo+(hi-lo)*0.78)      # empuñadura: cerca del extremo de abajo
    else:
        g=np.array([(x0+x1)/2,y0+(y1-y0)*0.86])
    return [round(float(g[0])/W,2),round(float(g[1])/H,2),0.75 if not largo else 1.25],el,largo
if __name__=='__main__':
    L=[]
    for k,(sl,n) in N.items():
        if sl!='mano': continue
        p,el,lg=mano(k); L.append((k,n,p,round(el,2),lg))
    print(sum(1 for x in L if x[4]),'largos de',len(L))
    from PIL import ImageDraw
    lg=[x for x in L if x[3]>1.6]; cols=10; sz=150
    sh=Image.new('RGB',(cols*sz,((len(lg)+cols-1)//cols)*(sz+14)),'#dde'); d=ImageDraw.Draw(sh)
    for i,(k,n,p,el,l) in enumerate(lg):
        im=Image.open(R+'img/objetos/arte/%s.webp'%k).convert('RGBA'); s=min((sz-6)/im.width,(sz-6)/im.height)
        im2=im.resize((int(im.width*s),int(im.height*s))); x=(i%cols)*sz; y=(i//cols)*(sz+14); sh.paste(im2,(x+3,y+3),im2)
        gx=x+3+p[0]*im2.width; gy=y+3+p[1]*im2.height; d.ellipse([gx-6,gy-6,gx+6,gy+6],outline=(255,0,0) if l else (0,0,255),width=3)
        d.text((x+3,y+sz),'%d %s %.1f'%(i,n[:17],el),fill='black')
    sh.save('/root/w/atu/mano-largos.png'); print(len(lg))
