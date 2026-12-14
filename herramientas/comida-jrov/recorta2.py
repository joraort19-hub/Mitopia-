# v23.5: las 56 comidas restantes (hojas 2 y 3 de JROV, hechas sobre las plantillas). Uso: python3 recorta2.py <hoja-v23.4.webp>
import sys, json, subprocess, numpy as np
from PIL import Image, ImageFilter
U='/mnt/project-files/mitopia-v23/comida-jrov-2/'
g=lambda n: Image.open(U+n).convert('RGBA')
H2=[g('e0f68c2f-Gemini_Generated_Image_h1e13rh1e13rh1e1_5.png'),g('b8aaec9a-Gemini_Generated_Image_h1e13rh1e13rh1e1_4.png'),g('626c140d-Gemini_Generated_Image_h1e13rh1e13rh1e1_3.png')]
H3=[g('b5bce8d4-Gemini_Generated_Image_h1e13rh1e13rh1e1_2.png'),g('aa00fcb3-Gemini_Generated_Image_h1e13rh1e13rh1e1_1.png'),g('1d5d0a18-Gemini_Generated_Image_h1e13rh1e13rh1e1.png')]
def comp(ls):
    o=Image.new('RGBA',ls[0].size,(0,0,0,0))
    for l in ls: o.alpha_composite(l)
    return o
S2f,S3f=comp(H2),comp(H3)             # efectos delante
S2b,S3b=comp([H2[2],H2[0],H2[1]]),comp([H3[2],H3[0],H3[1]])  # efectos detrás
R2=Image.open(U+'f9e79fe1-Gemini_Generated_Image_h1e13rh1e13rh1e1_1.jpeg').convert('RGB'); R3=Image.open(U+'0465d077-Gemini_Generated_Image_h1e13rh1e13rh1e1.jpeg').convert('RGB')
def err(S,R,box):
    c=S.crop(box); a=np.array(c)[...,3:]/255.; ref=np.array(R.crop(box)).astype(float)
    over=np.array(c)[...,:3]*a+ref*(1-a)   # sobre el mismo fondo de la hoja con nombres
    m=(a[...,0]>0.02); return ((over-ref)**2).sum(-1)[m].mean()
exec(open('/root/w/fichacom/datos.py').read())
K=1.36; X=[(63+234*i)*K for i in range(9)]; Y=[v*K for v in [138,328,518,708,898,1093]]
def cel(img,box,caja=200):
    c=img.crop(tuple(int(v) for v in box)); a=np.array(c)[...,3]
    ys,xs=np.where(a>110); bx0,bx1,by0,by1=xs.min(),xs.max(),ys.min(),ys.max()
    s=min(caja/(bx1-bx0+1),caja/(by1-by0+1),1.2)
    w,h=c.size; c=c.resize((max(1,round(w*s)),max(1,round(h*s))),Image.LANCZOS)
    o=Image.new('RGBA',(256,256),(0,0,0,0)); o.paste(c,(round(128-(bx0+bx1)/2*s),round(132-(by0+by1)/2*s)),c)
    m=Image.new('L',(256,256),0); m.paste(255,(14,14,242,242)); m=m.filter(ImageFilter.GaussianBlur(9))
    arr=np.array(o); arr[...,3]=np.minimum(arr[...,3],np.array(m)); return Image.fromarray(arr),s,(bx1-bx0,by1-by0)
pos=json.loads(subprocess.check_output(['node','-e',"global.window=global;require('/root/w/web/mitopia-web/'+require('fs').readdirSync('/root/w/web/mitopia-web').find(f=>/^datos\\.[0-9a-f]+\\.js$/.test(f)));const c=window.MDAT.com,o={};for(const k in c){const r=c[k];o[k]=[r[r.length-2],r[r.length-1],r[0]]}console.log(JSON.stringify(o))"]))
hoja=Image.open(sys.argv[1]).convert('RGBA')
for i,(k,*_) in enumerate(L):
    (Sf,Sb,R),j=((S2f,S2b,R2),i) if i<40 else ((S3f,S3b,R3),i-40)
    c,r=j%8,j//8; box=tuple(int(v) for v in (X[c]+4,Y[r]+4,X[c+1]-4,Y[r+1]-4))
    ef,eb=err(Sf,R,box),err(Sb,R,box); src=Sf if ef<=eb else Sb
    im,s,tam=cel(src,box)
    x,y,_n=pos[k]; hoja.paste(Image.new('RGBA',(256,256),(0,0,0,0)),(x*256,y*256)); hoja.paste(im,(x*256,y*256))
    print(i+1,k,'escala %.2f'%s,'efectos','delante' if ef<=eb else 'detrás',round(ef),round(eb))
hoja.save('/root/w/comida/comidas-0-v235.png')
