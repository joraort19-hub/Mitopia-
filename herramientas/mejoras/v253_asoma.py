"""v25.3 · capa «ojos que se asoman» para especies con los ojos arriba de la cabeza (Croac, Zen).
Es la ilustración original recortada al globo del ojo completo + el borde verde de arriba (el párpado),
para dibujarla encima del ala del sombrero: la rana se asoma por debajo."""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'/root/w/ojos')
from grilla import caja
from capa import E
R='/root/w/web/mitopia-web/'
K={'croac':(6,0,1.3,2.0),'zen':(6,0,1.22,5.0)}   # cuánto crece la elipse para tomar el borde de arriba
def asoma(sp,dest):
    im,(bx0,by0,bx1,by1)=caja(sp); a=np.asarray(im).astype(float); H,W=a.shape[:2]
    s=(bx1-bx0)/100.0; yy,xx=np.mgrid[0:H,0:W]
    oj=np.asarray(Image.open(R+'img/especies/%s-ojos.webp'%sp).convert('RGBA').resize((W,H)))[...,3]/255.
    M=np.zeros((H,W))
    from skimage.morphology import convex_hull_image
    import colorsys
    rgb=a[...,:3]/255.; mx=rgb.max(-1); mn=rgb.min(-1); sat=(mx-mn)/np.maximum(mx,1e-3)
    r,g,b_=rgb[...,0],rgb[...,1],rgb[...,2]
    verde=(g>=r)&(g>=b_)&(sat>.18)&(g-r>.04)            # piel verde de la rana
    ex,ey,ux,uy=K[sp]
    for (u,v,erx,ery) in E[sp]:
        cx=bx0+u*s; cy=by0+v*s
        q=((xx-cx)/(erx*s*1.5))**2+((yy-cy)/(ery*s*1.5))**2
        ojo=(q<1)&(~verde)&(a[...,3]>200)
        lab,n=nd.label(ojo); 
        if n==0: continue
        j=np.argmax(nd.sum(ojo,lab,range(1,n+1)))+1; ojo=lab==j
        hull=convex_hull_image(ojo)
        ys,xs=np.nonzero(hull); cx=(xs.min()+xs.max())/2; cy=(ys.min()+ys.max())/2; rx=(xs.max()-xs.min())/2; ry=(ys.max()-ys.min())/2
        M=np.maximum(M,nd.binary_dilation(hull,iterations=int(ex)).astype(float))
        q2=((xx-cx)/(rx*ux))**2+((yy-cy)/(ry*uy))**2
        arriba=np.clip((cy-yy)/(ry*.25),0,1)
        M=np.maximum(M,(q2<=1)*arriba)
    M=nd.gaussian_filter(M,1.2)
    out=a.copy(); out[...,3]=a[...,3]*np.clip(M*1.1,0,1)
    Image.fromarray(out.astype('uint8'),'RGBA').save(dest,quality=92,method=6)
    return out
if __name__=='__main__':
    for sp in K:
        o=asoma(sp,'/root/w/v253/%s-asoma.webp'%sp)
        bg=Image.new('RGBA',(o.shape[1],o.shape[0]),(255,0,255,255));bg.alpha_composite(Image.fromarray(o.astype('uint8'),'RGBA'))
        bg.convert('RGB').resize((o.shape[1]//2,o.shape[0]//2)).save('/tmp/r253/asoma-%s.png'%sp)
    print('ok')
