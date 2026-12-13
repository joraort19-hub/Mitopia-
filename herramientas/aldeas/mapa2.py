import cv2,numpy as np,json,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
B='/root/w/aldeas/'
base=Image.open(B+'bak/mapa-central-2x.webp').convert('RGB')
FONT='/root/w/catpdf/fuentes/fredoka-600.ttf'
SRC={'omurice':'b0c8e4c6-COLINA_OMURICE.jpeg','sopa':'131711db-VALLE_DE_LA_SOPA.jpeg','pan':'6016edeb-VILLA_DEL_PAN.jpeg','gelatina':'5af091f1-REYNO_DE_GELATINA.jpeg'}
AL=json.load(open(B+'aldeas2.json'))
def letrero(txt,h):
    f=ImageFont.truetype(FONT,int(h*0.6)); w=int(f.getlength(txt))+int(h*0.9)
    im=Image.new('RGBA',(w+6,h+8),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle((3,5,w+3,h+5),radius=8,fill=(60,40,25,90))
    d.rounded_rectangle((1,1,w,h),radius=8,fill=(250,240,214,255),outline=(92,62,38,255),width=3)
    d.text((w/2+1,h/2+1),txt,font=f,fill=(62,40,24,255),anchor='mm'); return im
def blob(w,h,seed,feather):
    rng=np.random.default_rng(seed); m=Image.new('L',(w,h),0); d=ImageDraw.Draw(m)
    n=28; pts=[]
    for i in range(n):
        t=2*np.pi*i/n; r=1+rng.uniform(-0.06,0.06)
        pts.append((w/2+np.cos(t)*w*0.47*r, h/2+np.sin(t)*h*0.46*r))
    d.polygon(pts,fill=255); return m.filter(ImageFilter.GaussianBlur(feather))
arr=np.array(base)[:,:,::-1].copy()
for k,a in AL.items():
    for (x0,y0,x1,y1) in a.get('borrar',[]):
        m=np.zeros(arr.shape[:2],np.uint8); m[y0:y1,x0:x1]=255; arr=cv2.inpaint(arr,m,9,cv2.INPAINT_TELEA)
out=Image.fromarray(arr[:,:,::-1]).convert('RGBA'); info={}
for i,(k,a) in enumerate(AL.items()):
    src=Image.open(B+SRC[k]).convert('RGB'); cx0,cy0,cx1,cy1=a['crop']; v=src.crop((cx0,cy0,cx1,cy1))
    s=a['w']/v.width; v=v.resize((a['w'],round(v.height*s)),Image.LANCZOS)
    # leve armonía de color con el mapa (saturación y brillo)
    from PIL import ImageEnhance
    v=ImageEnhance.Color(v).enhance(a.get('sat',0.95)); v=ImageEnhance.Brightness(v).enhance(a.get('bri',0.97))
    m=blob(v.width,v.height,i+3,a.get('feather',10))
    va=v.convert('RGBA'); va.putalpha(m)
    x=round(a['cx']-v.width/2); y=round(a['cy']-v.height/2)
    out.alpha_composite(va,(x,y))
    # plato principal nítido encima (sin desvanecer)
    c=Image.open(B+'cut-%s.png'%k).convert('RGBA'); dx0,dy0=a['plato']  # posición del recorte en la ilustración
    cs=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS)
    px=x+round((dx0-cx0)*s); py=y+round((dy0-cy0)*s); out.alpha_composite(cs,(px,py))
    L=letrero(a['nombre'],a.get('lh',34)); lx=round(a['cx']-L.width/2+a['ldx']); ly=round(y+(a['banner_y']-cy0)*s-L.height/2)
    out.alpha_composite(L,(lx,ly))
    info[k]=dict(vin=[x,y,v.width,v.height],plato=[px,py,cs.width,cs.height],letrero=[lx,ly,L.width,L.height])
    # máscara para el brillo: plato + mancha
    mm=np.zeros((out.height,out.width),np.uint8)
    blobm=(np.array(m)>140).astype(np.uint8)*255; mm[y:y+v.height,x:x+v.width]=np.maximum(mm[y:y+v.height,x:x+v.width],blobm)
    cv2.imwrite(B+'m-%s.png'%k,mm)
out.convert('RGB').save(B+'mapa-central-2x.png'); json.dump(info,open(B+'info.json','w')); print(info)
