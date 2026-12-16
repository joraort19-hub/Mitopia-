"""v24.6 · recorta las hojas por capas de JROV (repo mitopia-arte-jrov, nuevos-objetos-capas-v2):
objeto final + capa de efecto en la misma celda (5×2 de 544×765). Quita rótulos y números.
Salida: out/<clave>-<k>-obj.png, -fx.png y caja.json (caja del efecto relativa a la del objeto)."""
import numpy as np, json, os, sys
from PIL import Image
from scipy import ndimage as nd
R='/home/user/mitopia-arte-jrov/nuevos-objetos-capas-v2/'
G='Gemini_Generated_Image_'
# clave: (final, efecto)
H={'f1':('82usjw82usjw82us_1','82usjw82usjw82us_2'),'f2':('82usjw82usjw82us_4','82usjw82usjw82us_5'),
   'f3':('82usjw82usjw82us_7','82usjw82usjw82us_8'),'k4':('kd0bs3kd0bs3kd0b_1','kd0bs3kd0bs3kd0b_2'),
   'k5':('kd0bs3kd0bs3kd0b_4','kd0bs3kd0bs3kd0b_5'),'k6':('kd0bs3kd0bs3kd0b_7','kd0bs3kd0bs3kd0b_8'),
   'f7':('y7od8ky7od8ky7od_1','y7od8ky7od8ky7od_2'),'f8':('y7od8ky7od8ky7od_4','y7od8ky7od8ky7od_5'),
   'f9':('y7od8ky7od8ky7od_7','y7od8ky7od8ky7od_8'),'f10':('y7od8ky7od8ky7od_10','y7od8ky7od8ky7od_11')}
OUT='/root/w/arte246/out/'; caja={}
def comp_principal(a, rotulo):
  al=a[...,3]>40; lab,k=nd.label(nd.binary_dilation(al,iterations=2))
  if k==0: return a
  sz=nd.sum(al,lab,range(1,k+1)); big=int(np.argmax(sz))+1
  ys,xs=np.where(lab==big); y1=ys.max()
  keep=np.zeros_like(al)
  for i,s in enumerate(sz,1):
    yy,xx=np.where(lab==i)
    if i==big: keep|=lab==i; continue
    if rotulo and yy.min()>y1-4: continue        # letras del rótulo, debajo del objeto
    if s>=max(80,sz.max()*0.004): keep|=lab==i
  b=a.copy(); b[~keep,3]=0; return b
def sin_texto_fx(a):
  # el nombre va abajo de cada celda: tramos de filas cortos separados del objeto por un hueco vacío
  b=a.copy(); h=b.shape[0]; fil=(b[...,3]>25).any(1)
  runs=[];y=0
  while y<h:
    if fil[y]:
      y0=y
      while y<h and fil[y]: y+=1
      runs.append((y0,y))
    else: y+=1
  while len(runs)>1 and runs[-1][1]-runs[-1][0]<75 and runs[-1][0]>h*0.7:
    b[runs[-1][0]:,:,3]=0; runs.pop()
  while len(runs)>1 and runs[0][1]-runs[0][0]<40 and runs[0][1]<h*0.12:
    b[:runs[0][1],:,3]=0; runs.pop(0)
  return b
def sin_vecinos(a,o):
  al=a[...,3]>10; lab,k=nd.label(nd.binary_dilation(al,iterations=3)); w=a.shape[1]; b=a.copy()
  cerca=nd.binary_dilation(o[...,3]>40,iterations=25)
  for i in range(1,k+1):
    m=lab==i; yy,xx=np.where(m)
    if (xx.min()<=1 or xx.max()>=w-2) and (xx.mean()<w*0.18 or xx.mean()>w*0.82) and not (m&cerca).any(): b[m,3]=0
  return b
def limpia(a,u=8):
  b=a.copy(); b[b[...,3]<u,3]=0; return b
for key,(po,pf) in H.items():
  O=np.asarray(Image.open(R+G+po+'.png').convert('RGBA')); F=np.asarray(Image.open(R+G+pf+'.png').convert('RGBA'))
  rot=key.startswith('k')
  for r in range(2):
    for c in range(5):
      k=r*5+c+1; ys=slice(r*765,(r+1)*765); xs=slice(c*544,(c+1)*544)
      o=limpia(O[ys,xs]); o=sin_texto_fx(o) if rot else o; o=comp_principal(o,rot); f=limpia(F[ys,xs],10)
      if rot: f=sin_texto_fx(f)
      f=sin_vecinos(f,o)
      oi=Image.fromarray(o); fi=Image.fromarray(f)
      bo=oi.getbbox(); bf=fi.getbbox() or bo
      oi.crop(bo).save(OUT+'%s-%d-obj.png'%(key,k)); fi.crop(bf).save(OUT+'%s-%d-fx.png'%(key,k))
      w,h=bo[2]-bo[0],bo[3]-bo[1]
      caja['%s-%d'%(key,k)]=[round((bf[0]-bo[0])/w*100,1),round((bf[1]-bo[1])/h*100,1),round((bf[2]-bf[0])/w*100,1),round((bf[3]-bf[1])/h*100,1),w,h]
json.dump(caja,open(OUT+'caja.json','w'))
print(len(caja))
