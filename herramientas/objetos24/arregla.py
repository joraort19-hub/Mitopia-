# limpia restos del fondo crema en huecos interiores (solo en los objetos revisados a ojo)
import numpy as np
from PIL import Image
FIX={'c1-13':30,'c1-25':30,'c1-27':34,'ul-17':34}
for k,t in FIX.items():
  cel=np.array(Image.open('celdas/%s.png'%k).convert('RGB')).astype(float)
  borde=np.concatenate([cel[:4].reshape(-1,3),cel[-4:].reshape(-1,3),cel[:,:4].reshape(-1,3),cel[:,-4:].reshape(-1,3)])
  bg=np.median(borde,0)
  im=np.array(Image.open('cortes/%s.png'%k).convert('RGBA')).astype(float)
  d=np.sqrt(((im[...,:3]-bg)**2).sum(-1))
  # gris semitransparente (mezcla con el fondo oscuro de la máscara): baja saturación y alfa parcial
  f=np.clip((d-t*0.6)/(t*0.6),0,1)
  sat=im[...,:3].max(-1)-im[...,:3].min(-1)
  gris=(sat<22)&(im[...,3]<235)
  a=im[...,3]*f; a[gris]=0
  im[...,3]=a
  Image.fromarray(im.astype(np.uint8)).save('cortes/%s.png'%k)
  print(k,bg)

# abanico pintado: la máscara se llevó un cuadro de la cuadrícula debajo del mango
k='c2-42'; cel=np.array(Image.open('celdas/c2-42.png').convert('RGB')).astype(float); m=np.array(Image.open('mask_is/c2-42.png').convert('L')).astype(float)
bg=np.array([254,247,229.]); d=np.sqrt(((cel-bg)**2).sum(-1)); yy=np.arange(cel.shape[0])[:,None]+0*d
a=np.where((yy>=135)&(d<70),0,m); a[a<14]=0
o=np.dstack([cel,a]).astype(np.uint8); o=Image.fromarray(o,'RGBA'); o=o.crop(o.getbbox()); o.save('cortes/c2-42.png')
