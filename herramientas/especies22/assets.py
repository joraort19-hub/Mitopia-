import sys,json,base64,io,math
sys.path.insert(0,'/root/w/pj'); sys.path.insert(0,'/root/w/catpdf')
from anclas import A
from place import place
from analiza import paleta
from PIL import Image,ImageOps
import numpy as np
OUT='/root/w/pj/assets/'
info={}
for k,(f,nom,H,N,B,M,P) in A.items():
    im=Image.open('cut/%s.png'%f).convert('RGBA')
    # arte principal (512 px de alto como máximo)
    s=512/max(im.size); art=im.resize((round(im.size[0]*s),round(im.size[1]*s)),Image.LANCZOS)
    art.save(OUT+'especies/%s.webp'%k,quality=86,method=6)
    x,y,W,Hh,sc=place(im)
    # avatar cuadrado centrado en la cabeza
    u2px=1/sc  # unidades->px de im
    cx=(H[0]-x)*u2px; cy=(H[1]-y)*u2px; r=H[2]*0.95*u2px
    box=(int(cx-r),int(cy-r*1.05),int(cx+r),int(cy+r*0.95))
    av=Image.new('RGBA',(box[2]-box[0],box[3]-box[1]),(0,0,0,0)); av.alpha_composite(im.crop((max(0,box[0]),max(0,box[1]),min(im.size[0],box[2]),min(im.size[1],box[3]))),(max(0,-box[0]),max(0,-box[1])))
    av=av.resize((160,160),Image.LANCZOS); b=io.BytesIO(); av.save(b,'WEBP',quality=88); d=base64.b64encode(b.getvalue()).decode()
    open(OUT+'especies/%s.svg'%k,'w').write('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 160 160" width="160" height="160"><image width="160" height="160" xlink:href="data:image/webp;base64,%s"/></svg>'%d)
    # tiras: b- (3 poses de 240) y m- (10 cuadros de 240)
    def cuadro(sx=1.0,sy=1.0,rot=0,dy=0):
        c=Image.new('RGBA',(240,240),(0,0,0,0))
        t=im.copy(); s2=212/max(t.size); t=t.resize((max(1,round(t.size[0]*s2*sx)),max(1,round(t.size[1]*s2*sy))),Image.LANCZOS)
        if rot: t=t.rotate(rot,resample=Image.BICUBIC,expand=True)
        c.alpha_composite(t,((240-t.size[0])//2,max(0,232-t.size[1]+dy)))
        return c
    bb=Image.new('RGBA',(720,240)); 
    for i,(a,b_,r) in enumerate([(1,1,0),(1.03,.95,0),(1,1,-4)]): bb.alpha_composite(cuadro(a,b_,r),(i*240,0))
    bb.save(OUT+'criaturas/b-%s.webp'%k,quality=84,method=6)
    mm=Image.new('RGBA',(2400,240))
    for i in range(10):
        ph=math.sin(i/10*2*math.pi); mm.alpha_composite(cuadro(1+0.02*ph,1-0.025*ph,0,0),(i*240,0))
    mm.save(OUT+'criaturas/m-%s.webp'%k,quality=80,method=6)
    a=np.asarray(im).astype(int); m=a[...,3]>200; px=a[...,:3][m]
    lum=0.299*px[:,0]+0.587*px[:,1]+0.114*px[:,2]
    pal=paleta(px[(lum>60)&(lum<245)],5)
    info[k]=dict(nombre=nom,pal=pal,img=[round(x,1),round(y,1),round(W,1),round(Hh,1)],H=H,N=N,B=B,M=M,P=P,px=list(art.size))
    print(k,pal[:3])
json.dump(info,open('/root/w/pj/info.json','w'),ensure_ascii=False,indent=0)
