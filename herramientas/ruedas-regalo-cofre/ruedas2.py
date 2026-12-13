"""Separa cada rueda de JROV en disco (gira, sin números) y marco (fijo, con centro y flecha)."""
import cv2,numpy as np,math,json
from rembg import remove,new_session
from PIL import Image
S=new_session('isnet-anime')
# centro, radio de la cara, radio del centro, alcance de la flecha, medio ancho de la flecha, medio ancho del puntero superior
W={'clasica':dict(c=(310,318),R=244,rh=70,ra=122,hw=22,pt=60),
   'neon':dict(c=(312,325),R=236,rh=62,ra=112,hw=22,pt=70),
   'fantasia':dict(Rb=297,c=(324,340),R=238,rh=82,ra=127,hw=26,pt=80),
   'vip':dict(Ro=296,c=(314,334),R=244,rh=84,ra=121,hw=26,pt=120),
   'dulce':dict(c=(315,340),R=252,rh=78,ra=117,hw=26,pt=60)}
import sys,os
info=json.load(open('ruedas.json')) if os.path.exists('ruedas.json') else {}
SOLO=sys.argv[1:] or list(W)
for n,p in W.items():
    if n not in SOLO: continue
    bgr=cv2.imread('w-'+n+'.png'); h,w=bgr.shape[:2]; cx,cy=p['c']; R=p['R']
    yy,xx=np.mgrid[0:h,0:w]; dx=xx-cx; dy=yy-cy; rr=np.hypot(dx,dy); ang=(np.degrees(np.arctan2(dx,-dy))+360)%360  # 0 = arriba, sentido horario
    # --- quitar números y figuras del disco
    lab=cv2.cvtColor(bgr,cv2.COLOR_BGR2LAB).astype(np.float32)
    mask=np.zeros((h,w),np.uint8)
    for k in range(12):
        a0=k*30-15; da=((ang-a0)%360)
        zona=(da>4)&(da<26)&(rr>p['rh']+16)&(rr<R-10)
        base=np.median(lab[zona],axis=0)
        dist=np.linalg.norm(lab-base,axis=2)
        mask[zona&(dist>(24 if n=='dulce' else 34))]=255
    mask=cv2.morphologyEx(mask,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    mask=cv2.dilate(mask,np.ones((11,11) if n=='dulce' else (7,7),np.uint8))
    lim=((rr>p['rh']+10)&(rr<R-6)).astype(np.uint8)*255
    mask=cv2.bitwise_and(mask,lim)
    if n in ('clasica','dulce','vip'):
        limpio=bgr.copy().astype(np.float32)
        for k in range(12):
            a0=k*30-15; da=((ang-a0)%360)
            seg=(da>1.5)&(da<28.5)&(rr>p['rh']+6)&(rr<R-4)
            ok=seg&(mask==0)&(rr>p['rh']+16)
            # color por anillo para conservar el degradado radial
            for r0 in range(p['rh']+6,R,12):
                anillo=seg&(rr>=r0)&(rr<r0+12); fuente=ok&(rr>=r0-12)&(rr<r0+24)
                if fuente.sum()>20: limpio[anillo&(mask>0)]=np.median(bgr[fuente],axis=0)
        suave=cv2.GaussianBlur(limpio,(0,0),2.2); mm=cv2.GaussianBlur(mask.astype(np.float32)/255,(0,0),2)[...,None]
        limpio=(bgr*(1-mm)+np.where(mask[...,None]>0,suave,limpio)*mm).clip(0,255).astype(np.uint8)
        limpio=cv2.inpaint(limpio,cv2.erode(mask,np.ones((3,3),np.uint8)) & 0,3,cv2.INPAINT_TELEA)
    else:
        limpio=cv2.inpaint(bgr,mask,9,cv2.INPAINT_TELEA)
    cv2.imwrite('m-'+n+'.png',mask)
    # disco: círculo R+3
    d=cv2.cvtColor(limpio,cv2.COLOR_BGR2BGRA); al=np.clip((R+3-rr)*2,0,1)*255; d[...,3]=al.astype(np.uint8)
    x0,y0=cx-R-3,cy-R-3; d=d[y0:y0+2*R+6, x0:x0+2*R+6]
    cv2.imwrite('disco-'+n+'.png',d)
    # marco: recorte sin fondo, sin la cara del disco (pero con el centro y la flecha)
    rgb=Image.open('w-'+n+'.png').convert('RGB'); a=np.array(remove(rgb,session=S).getchannel('A')).astype(np.float32)/255
    # radio exterior medido a los lados
    fila=a[cy]; Ro=p.get('Ro') or int(min(np.where(fila[cx:]>0.5)[0].max(), np.where(fila[:cx][::-1]>0.5)[0].max()))-2
    # completar la parte de abajo (la tapaba el letrero) con el aro girado 60 grados
    M=cv2.getRotationMatrix2D((cx,cy),-45,1.0); rot=cv2.warpAffine(bgr,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    banda=((ang>140)&(ang<220)&(rr>R-8)).astype(np.float32)
    banda=cv2.GaussianBlur(banda,(0,0),7)
    bgr=(bgr*(1-banda[...,None])+rot*banda[...,None]).astype(np.uint8)
    circ=np.clip((Ro-rr)*1.5,0,1); circB=np.clip((p.get('Rb',Ro)-rr)*1.5,0,1)
    fondo=np.array([230,244,250],np.float32); ca=np.clip((np.linalg.norm(cv2.GaussianBlur(bgr,(3,3),0).astype(np.float32)-fondo,axis=2)-14)/26,0,1)
    punta=(dy<-(Ro-4))&(np.abs(dx)<p['pt'])
    a=np.where((ang>140)&(ang<220)&(rr>R-8),circB,np.where(punta,np.maximum(a,ca),np.minimum(np.maximum(a,np.clip((Ro-14-rr)*1.5,0,1)),circ)))
    fuera=np.clip((rr-(R-3))*2,0,1)
    cen=np.clip((p['rh']+1-rr)*2,0,1)
    # flecha: triángulo hacia arriba
    tri=np.zeros((h,w),np.uint8); pts=np.array([[cx,cy-p['ra']],[cx-p['hw'],cy-p['rh']+6],[cx+p['hw'],cy-p['rh']+6]],np.int32); cv2.fillConvexPoly(tri,pts,255); tri=cv2.GaussianBlur(tri,(3,3),0)/255
    keep=np.maximum(np.maximum(fuera,cen),tri)
    # limitar a la rueda: círculo exterior + puntero superior
    lim2=((rr<Ro+2)|((np.abs(dx)<p['pt'])&(dy<0))).astype(np.float32)
    al=np.clip(a*keep*lim2,0,1)
    m=cv2.cvtColor(bgr,cv2.COLOR_BGR2BGRA); m[...,3]=(al*255).astype(np.uint8)
    ys,xs=np.where(m[...,3]>20); bx0,by0,bx1,by1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    m=m[by0:by1,bx0:bx1]; cv2.imwrite('marco-'+n+'.png',m)
    info[n]=dict(Ro=Ro,w=int(bx1-bx0),h=int(by1-by0),cx=int(cx-bx0),cy=int(cy-by0),R=R+3,rh=p['rh'])
    print(n,info[n],flush=True)
json.dump(info,open('ruedas.json','w'),indent=1)
