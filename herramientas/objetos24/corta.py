import os,numpy as np
from PIL import Image
from scipy import ndimage as nd
os.makedirs('cortes',exist_ok=True)
for f in sorted(os.listdir('mask_is')):
  k=f[:-4]; im=Image.open('celdas/'+f).convert('RGBA'); m=np.array(Image.open('mask_is/'+f).convert('L')).astype(float)
  a=m.copy(); a[a<14]=0
  lab,n=nd.label(a>60)
  if n:
    sz=nd.sum(np.ones_like(a),lab,range(1,n+1)); big=sz.max(); keep=np.zeros(n+1,bool)
    sl=nd.find_objects(lab)
    for i in range(n):
      y0,y1=sl[i][0].start,sl[i][0].stop; x0,x1=sl[i][1].start,sl[i][1].stop
      numero=k[:2] in('ul','c1','c2') and x1<90 and y1<70
      keep[i+1]= (sz[i]>=0.015*big) and not numero
    hard=keep[lab]
    # zona suave alrededor de lo que se queda (dilatada) para conservar bordes/brillos
    near=nd.binary_dilation(hard,iterations=6)
    a=np.where(near,a,0)
  arr=np.array(im); arr[...,3]=a.astype(np.uint8)
  o=Image.fromarray(arr); bb=o.getbbox(); o=o.crop(bb)
  o.save('cortes/%s.png'%k)
print('ok',len(os.listdir('cortes')))
