import json,numpy as np,cv2,sys
from PIL import Image,ImageDraw
from reg import load,BASE
R=json.load(open('reg.json'))
ks=[k for k in sorted(R) if (len(sys.argv)<3 or sys.argv[2] in k)]
W=8;tw=200
S=Image.new('RGB',(W*tw,((len(ks)+W-1)//W)*(tw+14)),'white');d=ImageDraw.Draw(S)
for i,k in enumerate(ks):
  r=R[k];e=k.split('-')[0]
  A,_=load(BASE+e+'.webp'); B,_=load('cut/%s.png'%k)
  M=np.float32([[r['s'],0,r['tx']],[0,r['s'],r['ty']]]) if r.get('fallback') else None
  if M is None:
    th=np.radians(r['rot']);M=np.float32([[r['s']*np.cos(th),-r['s']*np.sin(th),r['tx']],[r['s']*np.sin(th),r['s']*np.cos(th),r['ty']]])
  pad=300
  M2=M.copy();M2[:,2]+=pad
  cw=cv2.warpAffine(B,M2,(A.shape[1]+2*pad,A.shape[0]+2*pad))
  canvas=Image.new('RGBA',(cw.shape[1],cw.shape[0]),(255,255,255,255));canvas.alpha_composite(Image.fromarray(cw))
  cnt,_=cv2.findContours((A[...,3]>128).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
  c=np.asarray(canvas.convert('RGB')).copy()
  cv2.drawContours(c,[x+pad for x in cnt],-1,(255,0,0),4)
  im=Image.fromarray(c);im.thumbnail((tw,tw))
  x,y=(i%W)*tw,(i//W)*(tw+14);S.paste(im,(x,y));d.text((x+2,y+tw),k[:30]+(' F' if r.get('fallback') else ''),fill='black')
S.save(sys.argv[1],quality=82)
