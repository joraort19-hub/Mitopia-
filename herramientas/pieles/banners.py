import numpy as np, subprocess, os
from PIL import Image, ImageDraw
from scipy import ndimage
D='/mnt/project-files/'
F={'principal':'PORTAL PRINCIPAL.jpeg','bosque':'TEMAS PORTAL 1.jpeg','aurora':'TEMAS PORTAL 2.jpeg','real':'TEMAS PORTAL 3.jpeg',
   'jengibre':'TEMAS PORTAL NAVIDAD 1.jpeg','nochebuena':'TEMAS PORTAL NAVIDAD 2.jpeg','nevada':'TEMAS PORTAL NAVIDAD 4.jpeg'}
k=2720/1400
B={'principal':(64,48,1336,222),'bosque':(312,52,1351,232),'aurora':(20,54,1380,216),'real':(60,40,1340,228),
   'jengibre':(0,0,1400,140),'nochebuena':(8,48,1392,218),'nevada':(60,40,1340,228)}
os.makedirs('out',exist_ok=True)
for n,b in B.items():
    im=Image.open(D+F[n]).convert('RGB'); c=im.crop(tuple(round(v*k) for v in b)); a=np.asarray(c).astype(int)
    if n!='jengibre':
        bg=np.median(np.concatenate([a[:4,:].reshape(-1,3),a[-4:,:].reshape(-1,3),a[:,:4].reshape(-1,3),a[:,-4:].reshape(-1,3)]),axis=0)
        near=np.abs(a-bg).sum(2)<42
        lab,_=ndimage.label(near); h,w=near.shape
        border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
        out=np.isin(lab,list(border))
        ys,xs=np.where(~out); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        al=np.where(out,0,255).astype('uint8'); al=ndimage.binary_opening(al>0,iterations=1)
        A=Image.fromarray((al*255).astype('uint8')).filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(1.2))
        c=c.convert('RGBA'); c.putalpha(A); c=c.crop((x0,y0,x1,y1))
    else: c=c.convert('RGBA')
    c.save(f'out/{n}.png'); print(n,c.size)
