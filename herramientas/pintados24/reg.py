import cv2,numpy as np,json,glob,os,sys
from PIL import Image
BASE='/root/w/web/mitopia-web/img/especies/'
def load(p,maxh=1024):
  im=Image.open(p).convert('RGBA'); s=maxh/im.height; im=im.resize((round(im.width*s),maxh),Image.LANCZOS)
  a=np.asarray(im); return a,s
sift=cv2.SIFT_create(4000)
def reg(e,k):
  A,sa=load(BASE+e+'.webp'); B,sb=load('cut/%s.png'%k)
  ga=cv2.cvtColor(A[...,:3],cv2.COLOR_RGB2GRAY); gb=cv2.cvtColor(B[...,:3],cv2.COLOR_RGB2GRAY)
  ka,da=sift.detectAndCompute(ga,(A[...,3]>128).astype(np.uint8)); kb,db=sift.detectAndCompute(gb,(B[...,3]>128).astype(np.uint8))
  if da is None or db is None: return None
  m=cv2.BFMatcher().knnMatch(db,da,k=2)
  good=[x for x,y in (p for p in m if len(p)==2) if x.distance<0.8*y.distance]
  if len(good)<8: return None
  pb=np.float32([kb[g.queryIdx].pt for g in good]); pa=np.float32([ka[g.trainIdx].pt for g in good])
  M,inl=cv2.estimateAffinePartial2D(pb,pa,method=cv2.RANSAC,ransacReprojThreshold=12,maxIters=5000)
  if M is None: return None
  s=np.hypot(M[0,0],M[1,0]); rot=np.degrees(np.arctan2(M[1,0],M[0,0]))
  return dict(s=float(s),rot=float(rot),tx=float(M[0,2]),ty=float(M[1,2]),inl=int(inl.sum()),n=len(good),Bh=B.shape[0],Bw=B.shape[1])
if __name__=='__main__':
  R={}
  for f in sorted(glob.glob('cut/*.png')):
    k=os.path.basename(f)[:-4]; e=k.split('-')[0]
    if e=='gordis': continue
    r=reg(e,k); R[k]=r; print(k,r and {x:round(v,2) for x,v in r.items()})
  json.dump(R,open('reg.json','w'))
