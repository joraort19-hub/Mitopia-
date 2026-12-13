"""v22.5: criaturas en doble resolución a partir de los recortes ampliados (out/cut, 2x con Real-ESRGAN).
Rehace img/especies/<id>.webp (hasta 1024), su capa -ojos, el avatar .svg (320 px dentro de viewBox 160),
y las tiras b- (3×480), m- (10×480) y e- (5×480). Las hojas usan background-size en %, así que el CSS no cambia."""
import sys,io,math,base64,glob,os,random
sys.path.insert(0,'/root/w/pj')
from anclas import A
from place import place
from PIL import Image
import numpy as np
W='/root/w/web/mitopia-web/img/'; C='/root/w/fondo23/out/cut/'
def cut2(f): return Image.open(C+f+'.png').convert('RGBA')
for k,(f,nom,H,N,B,M,P) in A.items():
    im=cut2(f); im0=Image.open('/root/w/pj/cut/%s.png'%f).convert('RGBA')
    vieja=Image.open(W+'especies/%s.webp'%k).convert('RGBA')
    s=1024/max(im.size); art=im.resize((round(im.size[0]*s),round(im.size[1]*s)),Image.LANCZOS)
    # misma proporción que la vieja (las anclas usan la caja de la imagen)
    if abs(art.size[0]/art.size[1]-vieja.size[0]/vieja.size[1])>0.01: print('PROPORCION',k,art.size,vieja.size)
    art=im.resize((vieja.size[0]*2,vieja.size[1]*2),Image.LANCZOS)
    art.save(W+'especies/%s.webp'%k,quality=88,method=6)
    # ojos: máscara vieja ampliada sobre el arte nuevo
    oj=Image.open(W+'especies/%s-ojos.webp'%k).convert('RGBA')
    ao=np.asarray(oj)[...,3].astype(float); av=np.asarray(vieja)[...,3].astype(float)
    m=np.clip(ao/np.maximum(av,1),0,1); m[av<8]=0
    mm=np.asarray(Image.fromarray((m*255).astype('uint8')).resize(art.size,Image.BICUBIC)).astype(float)/255
    a=np.asarray(art).copy(); a[...,3]=(a[...,3]*mm).clip(0,255).astype('uint8')
    Image.fromarray(a,'RGBA').save(W+'especies/%s-ojos.webp'%k,quality=90,method=6)
    # avatar
    x,y,Wd,Hh,sc=place(im0); u2px=1/sc*(im.size[0]/im0.size[0])
    cx=(H[0]-x)*u2px; cy=(H[1]-y)*u2px; r=H[2]*0.95*u2px
    box=(int(cx-r),int(cy-r*1.05),int(cx+r),int(cy+r*0.95))
    avt=Image.new('RGBA',(box[2]-box[0],box[3]-box[1]),(0,0,0,0)); avt.alpha_composite(im.crop((max(0,box[0]),max(0,box[1]),min(im.size[0],box[2]),min(im.size[1],box[3]))),(max(0,-box[0]),max(0,-box[1])))
    avt=avt.resize((320,320),Image.LANCZOS); b=io.BytesIO(); avt.save(b,'WEBP',quality=88,method=6); d=base64.b64encode(b.getvalue()).decode()
    open(W+'especies/%s.svg'%k,'w').write('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 160 160" width="160" height="160"><image width="160" height="160" xlink:href="data:image/webp;base64,%s"/></svg>'%d)
    def cuadro(sx=1.0,sy=1.0,rot=0,dy=0):
        c=Image.new('RGBA',(480,480),(0,0,0,0))
        t=im.copy(); s2=424/max(t.size); t=t.resize((max(1,round(t.size[0]*s2*sx)),max(1,round(t.size[1]*s2*sy))),Image.LANCZOS)
        if rot: t=t.rotate(rot,resample=Image.BICUBIC,expand=True)
        c.alpha_composite(t,((480-t.size[0])//2,max(0,464-t.size[1]+dy*2))); return c
    bb=Image.new('RGBA',(1440,480))
    for i,(a_,b_,r_) in enumerate([(1,1,0),(1.03,.95,0),(1,1,-4)]): bb.alpha_composite(cuadro(a_,b_,r_),(i*480,0))
    bb.save(W+'criaturas/b-%s.webp'%k,quality=84,method=6)
    mo=Image.new('RGBA',(4800,480))
    for i in range(10):
        ph=math.sin(i/10*2*math.pi); mo.alpha_composite(cuadro(1+0.02*ph,1-0.025*ph,0,0),(i*480,0))
    mo.save(W+'criaturas/m-%s.webp'%k,quality=80,method=6)
    print(k,art.size)
# estampas (mismo sorteo que estampas.py)
SEL={'isla':'draco pelusa pogu chispita pip','banco':'jabato kipo trompo rulito ardita','bazar':'nebulo aria zafir aeris velo',
'boutique':'pelusi pompon celeste lanitas brinco','comunidad':'boti pogu croac mono pelusa','criaturas':'brotin zumbis nebulo tilo pip',
'invierno':'lanitas aullo pipin chispita celeste','juegos':'mono zig brinco ruko kipo','mando':'draco ignis flamas plumas zen',
'mercado':'jabato pintas rino brotin zumbis','noticias':'pip nutro boti keta pelusi','pinceles':'aria aeris celeste nebulo siseo'}
cache={}
def cuadroE(k):
    if k not in cache: cache[k]=cut2(A[k][0])
    c=Image.new('RGBA',(480,480),(0,0,0,0)); t=cache[k]; s=448/max(t.size)
    t=t.resize((max(1,round(t.size[0]*s)),max(1,round(t.size[1]*s))),Image.LANCZOS)
    c.alpha_composite(t,((480-t.size[0])//2,472-t.size[1])); return c
todas=sorted(A)
for f in sorted(glob.glob(W+'criaturas/e-*.webp')):
    tema=os.path.basename(f)[2:-5]; l=SEL.get(tema); l=l.split() if l else random.Random(tema).sample(todas,5)
    im=Image.new('RGBA',(2400,480),(0,0,0,0))
    for i,k in enumerate(l): im.alpha_composite(cuadroE(k),(i*480,0))
    im.save(f,quality=84,method=6); print('e',tema)
