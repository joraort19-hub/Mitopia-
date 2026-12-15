"""v24.4 · recorta los 40 objetos nuevos de JROV (familias 7–10, «NUEVOS OBJETOS POR CAPAS 15-12-2026»):
capa del objeto final + capa de efectos, misma celda (5×2 de 544×765). Salida: /root/w/nob/out/<n>-obj.png y <n>-fx.png
con la caja del efecto relativa a la del objeto (caja.json)."""
import numpy as np, json, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd
P='/mnt/project-files/'; Q=P+'mitopia-v24/nuevos-objetos-capas/'; C='objetos con sus efectos por capas (%s)'
FAM={7:(Q+C%'2'+'.jpeg',Q+C%'2'+'.png'),8:(Q+C%'4'+'.jpeg',Q+C%'4'+'.png'),
     9:(Q+C%'6'+'.png',P+C%'7'+'.png'),10:(P+C%'9'+'.png',P+C%'12'+'.png')}
OUT='/root/w/nob/out/'; os.makedirs(OUT,exist_ok=True); caja={}
def sin_fondo(im):
  a=np.asarray(im.convert('RGB')).astype(int); mn=a.min(2); mx=a.max(2)
  blanco=(mn>232)&(mx-mn<20)
  lab,n=nd.label(blanco); borde=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
  fondo=np.isin(lab,list(borde))
  al=(~fondo).astype(np.uint8)*255
  al=np.asarray(Image.fromarray(al).filter(ImageFilter.GaussianBlur(0.7)))
  # quita el halo blanco: bajo el alfa donde el pixel es casi blanco y toca el fondo
  cerca=nd.binary_dilation(fondo,iterations=2)&blanco
  al=np.where(cerca,0,al).astype(np.uint8)
  o=im.convert('RGBA'); o.putalpha(Image.fromarray(al)); return o
def sin_numeros(im):
  a=np.asarray(im).copy(); rgb=a[...,:3].astype(int); mx=rgb.max(2); mn=rgb.min(2)
  num=(a[...,3]>60)&(mx<120)&(mx-mn<40)
  num=nd.binary_dilation(num,iterations=3)
  a[num,3]=0; return Image.fromarray(a)
def limpia_alfa(im,umbral=8):
  a=np.asarray(im).copy(); a[a[...,3]<umbral,3]=0; return Image.fromarray(a)
for fam,(po,pf) in FAM.items():
  O=Image.open(po); F=sin_numeros(Image.open(pf).convert('RGBA'))
  for r in range(2):
    for c in range(5):
      n=60+(fam-7)*10+r*5+c+1; box=(c*544,r*765,(c+1)*544,(r+1)*765)
      o=O.crop(box); o=sin_fondo(o) if o.mode!='RGBA' else limpia_alfa(o)
      # quita motas sueltas pequeñas lejos del objeto
      al=np.asarray(o)[...,3]>40; lab,k=nd.label(al)
      if k>1:
        sz=nd.sum(al,lab,range(1,k+1)); big=np.argmax(sz)+1
        ys,xs=np.where(lab==big); cy,cx=ys.mean(),xs.mean()
        keep=np.zeros_like(al)
        for i,s in enumerate(sz,1):
          if s>=max(60,sz.max()*0.002): keep|=lab==i
        a=np.asarray(o).copy(); a[~nd.binary_dilation(keep,iterations=3),3]=0; o=Image.fromarray(a)
      if fam in (7,8) and n not in (71,78):   # huecos cerrados de fondo blanco (asas, entre ramas); 71 y 78 son vidrio
        a=np.asarray(o).copy(); rgb=a[...,:3].astype(int); mn=rgb.min(2); mx=rgb.max(2)
        w=(a[...,3]>200)&(mn>244)&(mx-mn<10); lab,k=nd.label(w)
        if k:
          sz=nd.sum(w,lab,range(1,k+1)); m=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>150])
          m=nd.binary_dilation(m,iterations=1)&(mn>225); a[m,3]=0; o=Image.fromarray(a)
      f=limpia_alfa(F.crop(box),10)
      bo=o.getbbox(); bf=f.getbbox() or bo
      o.crop(bo).save(OUT+'%d-obj.png'%n)
      f.crop(bf).save(OUT+'%d-fx.png'%n)
      w,h=bo[2]-bo[0],bo[3]-bo[1]
      caja[n]=[round((bf[0]-bo[0])/w*100,1),round((bf[1]-bo[1])/h*100,1),round((bf[2]-bf[0])/w*100,1),round((bf[3]-bf[1])/h*100,1),w,h]
json.dump(caja,open(OUT+'caja.json','w'))
print(len(caja)); print({k:v for k,v in list(caja.items())[:6]})
