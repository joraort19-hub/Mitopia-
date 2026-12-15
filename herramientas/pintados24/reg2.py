import numpy as np,json,glob,os
from PIL import Image
from reg import reg,load,BASE
import cv2
def iou_fit(e,k):
  A,_=load(BASE+e+'.webp',256); B,_=load('cut/%s.png'%k,256)
  a=(A[...,3]>128).astype(np.float32); b=(B[...,3]>128).astype(np.float32)
  best=(-1,None)
  H=256
  for s in np.arange(0.8,1.45,0.03):
    bs=cv2.resize(b,(max(1,round(b.shape[1]*s)),max(1,round(b.shape[0]*s))),interpolation=cv2.INTER_NEAREST)
    # coarse translation search via FFT correlation
    Hc=max(a.shape[0],bs.shape[0])+a.shape[0]; Wc=max(a.shape[1],bs.shape[1])+a.shape[1]
    Fa=np.fft.rfft2(a,(Hc,Wc)); Fb=np.fft.rfft2(bs,(Hc,Wc))
    c=np.fft.irfft2(Fa*np.conj(Fb),(Hc,Wc))
    iy,ix=np.unravel_index(np.argmax(c),c.shape); v=c[iy,ix]
    ty=iy if iy<Hc/2 else iy-Hc; tx=ix if ix<Wc/2 else ix-Wc
    inter=v; uni=a.sum()+bs.sum()-inter; i=inter/uni
    if i>best[0]: best=(i,(s,tx,ty))
  i,(s,tx,ty)=best; f=1024/256
  return dict(s=float(s),rot=0.0,tx=float(tx*f),ty=float(ty*f),inl=0,iou=float(i),Bh=1024,Bw=round(B.shape[1]*f))
R=json.load(open('reg.json')) if os.path.exists('reg.json') else {}
for f in sorted(glob.glob('cut/*.png')):
  k=os.path.basename(f)[:-4]; e=k.split('-')[0]
  if e=='gordis' or (k in R and R[k] and R[k].get('ok')): continue
  r=reg(e,k)
  ok=r and r['inl']>=40 and 0.8<r['s']<1.45 and abs(r['rot'])<3
  if not ok:
    r2=iou_fit(e,k); r2['fallback']=1; r=r2
  r['ok']=1; R[k]=r; print(k,{x:round(v,2) for x,v in r.items()})
json.dump(R,open('reg.json','w'))
