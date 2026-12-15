import sys,numpy as np,cv2,json
from reg import load,BASE
out={}
for e in sys.argv[1:]:
  A,_=load(BASE+e+'.webp');O,_=load(BASE+e+'-ojos.webp');O=cv2.resize(O,(A.shape[1],A.shape[0]))
  n,lab,st,cen=cv2.connectedComponentsWithStats((O[...,3]>100).astype(np.uint8))
  bl=sorted([(st[i,4],tuple(np.round(cen[i]).astype(int))) for i in range(1,n)],reverse=True)[:2]
  ys,xs=np.nonzero(A[...,3]>128)
  out[e]=dict(ojos=sorted([b[1] for b in bl]),bbox=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())],size=A.shape[:2])
  print(e,out[e])
