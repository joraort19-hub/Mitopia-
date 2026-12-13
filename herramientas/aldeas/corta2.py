import cv2,numpy as np
from PIL import Image
def gc(f,rect,fg=[],bg=[],out=None):
    im=cv2.imread(f); m=np.zeros(im.shape[:2],np.uint8); x0,y0,x1,y1=rect
    bgm=np.zeros((1,65)); fgm=np.zeros((1,65))
    cv2.grabCut(im,m,(x0,y0,x1-x0,y1-y0),bgm,fgm,5,cv2.GC_INIT_WITH_RECT)
    for (a,b,c,d) in fg: cv2.ellipse(m,((a+c)//2,(b+d)//2),((c-a)//2,(d-b)//2),0,0,360,cv2.GC_FGD,-1)
    for (a,b,c,d) in bg: m[b:d,a:c]=cv2.GC_BGD
    if fg or bg: cv2.grabCut(im,m,None,bgm,fgm,4,cv2.GC_INIT_WITH_MASK)
    a=np.where((m==1)|(m==3),255,0).astype(np.uint8)
    a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(a); big=1+np.argmax(st[1:,4]); a=np.where(lab==big,255,0).astype(np.uint8)
    inv=255-a; n,lab,st,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,n):
        x,y,w,h,ar=st[i]
        if x>0 and y>0 and x+w<a.shape[1] and y+h<a.shape[0]: a[lab==i]=255
    a=cv2.GaussianBlur(a,(3,3),0)
    P=Image.fromarray(np.dstack([cv2.cvtColor(im,cv2.COLOR_BGR2RGB),a])).crop(rect); P=P.crop(P.getbbox()); P.save(out); print(out,P.size)
import sys
gc('5af091f1-REYNO_DE_GELATINA.jpeg',(900,70,1820,835),fg=[(1310,100,1410,190),(1270,190,1460,260)],out='cut-gelatina.png')
gc('6016edeb-VILLA_DEL_PAN.jpeg',(740,150,2020,880),fg=[(1315,165,1415,215)],bg=[(1930,700,2100,900)],out='cut-pan.png')
gc('b0c8e4c6-COLINA_OMURICE.jpeg',(760,140,1960,830),out='cut-omurice.png')
