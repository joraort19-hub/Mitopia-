import cv2,numpy as np,sys
from PIL import Image
R={'omurice':('b0c8e4c6-COLINA_OMURICE.jpeg',(760,140,1960,830)),'sopa':('131711db-VALLE_DE_LA_SOPA.jpeg',(910,250,1810,985)),
   'pan':('6016edeb-VILLA_DEL_PAN.jpeg',(740,150,2020,880)),'gelatina':('5af091f1-REYNO_DE_GELATINA.jpeg',(900,70,1820,835))}
for k,(f,(x0,y0,x1,y1)) in R.items():
    im=cv2.imread(f); m=np.zeros(im.shape[:2],np.uint8); bg=np.zeros((1,65),np.float64); fg=np.zeros((1,65),np.float64)
    cv2.grabCut(im,m,(x0,y0,x1-x0,y1-y0),bg,fg,6,cv2.GC_INIT_WITH_RECT)
    a=np.where((m==1)|(m==3),255,0).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(a); big=1+np.argmax(st[1:,4]); a=np.where(lab==big,255,0).astype(np.uint8)
    # rellenar huecos
    inv=255-a; n,lab,st,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,n):
        x,y,w,h,ar=st[i]
        if x>0 and y>0 and x+w<a.shape[1] and y+h<a.shape[0]: a[lab==i]=255
    a=cv2.GaussianBlur(a,(3,3),0)
    rgba=np.dstack([cv2.cvtColor(im,cv2.COLOR_BGR2RGB),a]); P=Image.fromarray(rgba).crop((x0,y0,x1,y1))
    P=P.crop(P.getbbox()); P.save('cut-%s.png'%k); print(k,P.size)
