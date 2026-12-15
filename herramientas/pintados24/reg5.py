import json,cv2,numpy as np,sys
from PIL import Image
from reg import load,BASE
R=json.load(open('reg.json'))
def face(e):
  A,_=load(BASE+e+'.webp'); O,_=load(BASE+e+'-ojos.webp')
  O=cv2.resize(O,(A.shape[1],A.shape[0]))
  ys,xs=np.nonzero(O[...,3]>100)
  x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); w=x1-x0; h=y1-y0
  cx,cy=(x0+x1)/2,(y0+y1)/2; W=max(w*1.5,120); H=max(h*2.2,W*0.75)
  bx=(int(cx-W/2),int(cy-H*0.45),int(W),int(H))
  return A,bx
def gray(X):
  g=cv2.cvtColor(X[...,:3],cv2.COLOR_RGB2GRAY).astype(np.float32); g[X[...,3]<128]=255; return g
def fit(e,k):
  A,(x,y,w,h)=face(e); B,_=load('cut/%s.png'%k)
  T=gray(A)[max(0,y):y+h,max(0,x):x+w]; G=gray(B)[:int(B.shape[0]*0.55)]
  best=(-2,None)
  for s in np.arange(1.3,1.62,0.02):
    Ts=cv2.resize(T,(max(8,round(T.shape[1]/s)),max(8,round(T.shape[0]/s))))
    if Ts.shape[0]>=G.shape[0] or Ts.shape[1]>=G.shape[1]: continue
    r=cv2.matchTemplate(G,Ts,cv2.TM_CCOEFF_NORMED); _,v,_,p=cv2.minMaxLoc(r)
    if v>best[0]: best=(v,(s,p))
  v,(s,(px,py))=best
  # painted point (px,py) maps to base (max(0,x),max(0,y)); base = s*painted + t
  tx=max(0,x)-s*px; ty=max(0,y)-s*py
  return dict(s=float(s),rot=0.0,tx=float(tx),ty=float(ty),inl=0,ncc=float(v),Bh=B.shape[0],Bw=B.shape[1],face=1,fallback=1,ok=1)
out={}
for k in sys.argv[1:]:
  r=fit(k.split('-')[0],k); out[k]=r; print(k,round(r['ncc'],2),round(r['s'],2),'old',round(R[k]['s'],2),round(R[k]['tx']),round(R[k]['ty']),'new',round(r['tx']),round(r['ty']))
json.dump(out,open('reg5.json','w'))
