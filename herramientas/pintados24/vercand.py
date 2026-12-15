import json,sys,numpy as np,cv2
from PIL import Image,ImageDraw
from reg import load,BASE
C=[(n,json.load(open(f))) for n,f in (('old','reg.json'),('sift','reg3.json'),('face','reg4.json'))]
ks=sys.argv[2:]
tw=180;S=Image.new('RGB',(3*tw,len(ks)*(tw+12)),'white');d=ImageDraw.Draw(S)
for i,k in enumerate(ks):
  e=k.split('-')[0];A,_=load(BASE+e+'.webp');B,_=load('cut/%s.png'%k)
  cnt,_=cv2.findContours((A[...,3]>128).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
  for j,(n,R) in enumerate(C):
    if k not in R: continue
    r=R[k];th=np.radians(r['rot']);M=np.float32([[r['s']*np.cos(th),-r['s']*np.sin(th),r['tx']],[r['s']*np.sin(th),r['s']*np.cos(th),r['ty']]])
    pad=500;M[:,2]+=pad
    cw=cv2.warpAffine(B,M,(A.shape[1]+2*pad,A.shape[0]+2*pad))
    cv_=Image.new('RGBA',(cw.shape[1],cw.shape[0]),(255,255,255,255));cv_.alpha_composite(Image.fromarray(cw))
    c=np.asarray(cv_.convert('RGB')).copy();cv2.drawContours(c,[x+pad for x in cnt],-1,(255,0,0),6)
    im=Image.fromarray(c[pad-200:-pad+200,pad-200:-pad+200]);im.thumbnail((tw,tw))
    S.paste(im,(j*tw,i*(tw+12)));d.text((j*tw+2,i*(tw+12)+tw),k+' '+n,fill='black')
S.save(sys.argv[1],quality=80)
