# Hojas para medir: cada especie en coordenadas del SVG con cuadrícula y las anclas viejas
import sys
from PIL import Image,ImageDraw
from datos import *
from pies import pies
K=2.6; W=int(260*K); H=int(250*K)
def X(x): return (x+30)*K
def Y(y): return (y+40)*K
def hoja(sp):
    d=N22[sp]; I=d['i']
    c=Image.new('RGBA',(W,H),'white'); im=Image.open(R+'img/especies/%s.webp'%sp).convert('RGBA')
    im=im.resize((int(I[2]*K),int(I[3]*K))); c.alpha_composite(im,(int(X(I[0])),int(Y(I[1]))))
    dr=ImageDraw.Draw(c)
    for q in range(-30,231,10):
        col=(255,60,60,255) if q%50==0 else (110,160,255,255)
        dr.line([(X(q),0),(X(q),H)],fill=col,width=1)
        if q%20==0: dr.text((X(q)+2,2),str(q),fill=(200,0,0)); dr.text((X(q)+2,H-12),str(q),fill=(200,0,0))
    for q in range(-40,211,10):
        col=(255,60,60,255) if q%50==0 else (110,160,255,255)
        dr.line([(0,Y(q)),(W,Y(q))],fill=col,width=1)
        if q%20==0: dr.text((2,Y(q)+1),str(q),fill=(200,0,0)); dr.text((W-22,Y(q)+1),str(q),fill=(200,0,0))
    def pt(p,col,t):
        dr.ellipse([X(p[0])-4,Y(p[1])-4,X(p[0])+4,Y(p[1])+4],outline=col,width=2); dr.text((X(p[0])+5,Y(p[1])-5),t,fill=col)
    pt(d['h'],(0,0,0),'h%d'%d['h'][2]); pt(d['n'],(0,120,0),'n%d'%d['n'][2]); pt(d['b'],(120,0,160),'b%d'%d['b'][2]); pt(d['m'],(200,100,0),'m'); pt(d['p'],(0,100,200),'p%d'%d['p'][2])
    for (x,y,rx,ry) in ojos(sp): dr.ellipse([X(x-rx),Y(y-ry),X(x+rx),Y(y+ry)],outline=(255,0,255),width=1)
    for i,(x,y,w) in enumerate(pies(sp)):
        dr.line([X(x-w/2),Y(y)+3,X(x+w/2),Y(y)+3],fill=(0,170,170),width=3); dr.text((X(x)-3,Y(y)+5),str(i),fill=(0,110,110))
    dr.rectangle([0,0,90,14],fill='white'); dr.text((4,1),sp,fill='black')
    return c
sps=sys.argv[1].split(',') if len(sys.argv)>1 else SPS
for g in range(0,len(sps),4):
    sh=Image.new('RGB',(2*W,2*H),'white')
    for j,sp in enumerate(sps[g:g+4]): sh.paste(hoja(sp).convert('RGB'),((j%2)*W,(j//2)*H))
    sh.save('/root/w/atu/med/m%02d.png'%(g//4))
print(len(sps),SPS)
