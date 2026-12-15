import json,cv2,numpy as np
from reg import load,BASE
R=json.load(open('reg.json'))
sift=cv2.SIFT_create(8000)
def reg(e,k,ratio=0.85):
  A,_=load(BASE+e+'.webp'); B,_=load('cut/%s.png'%k)
  ga=cv2.cvtColor(A[...,:3],cv2.COLOR_RGB2GRAY); gb=cv2.cvtColor(B[...,:3],cv2.COLOR_RGB2GRAY)
  ka,da=sift.detectAndCompute(ga,(A[...,3]>128).astype(np.uint8)); kb,db=sift.detectAndCompute(gb,(B[...,3]>128).astype(np.uint8))
  m=cv2.BFMatcher().knnMatch(db,da,k=2)
  good=[x for x,y in (p for p in m if len(p)==2) if x.distance<ratio*y.distance]
  pb=np.float32([kb[g.queryIdx].pt for g in good]); pa=np.float32([ka[g.trainIdx].pt for g in good])
  best=None
  for th in (8,12,16):
    M,inl=cv2.estimateAffinePartial2D(pb,pa,method=cv2.RANSAC,ransacReprojThreshold=th,maxIters=20000,confidence=0.999)
    if M is None: continue
    s=np.hypot(M[0,0],M[1,0]); rot=np.degrees(np.arctan2(M[1,0],M[0,0]))
    if 0.6<s<1.6 and abs(rot)<5 and (best is None or inl.sum()>best['inl']):
      best=dict(s=float(s),rot=float(rot),tx=float(M[0,2]),ty=float(M[1,2]),inl=int(inl.sum()),n=len(good),Bh=B.shape[0],Bw=B.shape[1])
  return best
out={}
for k,r in sorted(R.items()):
  if not r.get('fallback'): continue
  b=reg(k.split('-')[0],k)
  print(k, b and (b['inl'],round(b['s'],2),round(b['rot'],1)), 'old s',round(r['s'],2))
  if b and b['inl']>=14: out[k]=b
json.dump(out,open('reg3.json','w'))
