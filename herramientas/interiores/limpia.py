"""Quita el logotipo de refresco de marca (tienda de comida) y pone «Refrescos» en su lugar."""
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
B='/mnt/project-files/escenarios isla del grán árbol central edificios e interiores/'
F='/root/w/central/fredoka-700.ttf'
def limpia(src,dst,logo,tabs,pad):
    im=cv2.imread(src); m=np.zeros(im.shape[:2],np.uint8)
    for (x0,y0,x1,y1) in [logo]+tabs:
        r=im[y0:y1,x0:x1].astype(int); bright=(r.min(-1)>150)
        m[y0:y1,x0:x1][bright]=255
    m=cv2.dilate(m,np.ones((5,5),np.uint8))
    out=cv2.inpaint(im,m,6,cv2.INPAINT_TELEA)
    p=Image.fromarray(cv2.cvtColor(out,cv2.COLOR_BGR2RGB)); d=ImageDraw.Draw(p)
    x0,y0,x1,y1=logo; f=ImageFont.truetype(F,int((y1-y0)*0.46))
    d.text(((x0+x1)/2-8,(y0+y1)/2-4),'Refrescos',font=f,fill=(255,250,240),anchor='mm',stroke_width=max(1,pad),stroke_fill=(150,20,25))
    p.save(dst,quality=96); return p
a=limpia(B+'tienda de comida interior.jpeg','/root/w/interiores/limpio/tienda de comida interior.jpg',(2535,625,2715,728),[(2520,742,2560,792),(2665,742,2715,792)],2)
a.crop((2100,300,2720,1100)).save('/root/w/interiores/coca1b.jpg')
b=limpia(B+'imagen del tendero/imagen del tendero-tienda de comida-chispita.jpeg','/root/w/interiores/limpio/tendero-tienda de comida.jpg',(2855,705,3055,815),[(2835,832,2885,888),(3010,832,3061,888)],2)
b.crop((2300,300,3061,1000)).save('/root/w/interiores/coca2b.jpg')
