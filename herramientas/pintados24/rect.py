import json,os,numpy as np,cv2
from PIL import Image
from reg import load
N=json.load(open('n22.json')); R=json.load(open('reg.json'))
BASE='/root/w/web/mitopia-web/img/especies/'
out={}
os.makedirs('web',exist_ok=True)
F=2.0  # trabajar al doble del marco base
for k,r in sorted(R.items()):
  e,p=k.split('-',1)
  if e not in N: continue
  bw,bh=Image.open(BASE+e+'.webp').size; Wn=bw*1024/bh
  I=N[e]['i']; kx=I[2]/Wn; ky=I[3]/1024
  B=np.asarray(Image.open('cut/%s.png'%k).convert('RGBA'))
  sb=1024/B.shape[0]  # reg está en la versión de 1024 de alto
  th=np.radians(r.get('rot',0)); s=r['s']
  M=np.float64([[s*np.cos(th),-s*np.sin(th),r['tx']],[s*np.sin(th),s*np.cos(th),r['ty']]])
  M[:,:2]*=sb  # de píxeles originales a la versión 1024
  # esquinas para saber el tamaño
  h,w=B.shape[:2]; C=np.array([[0,0,1],[w,0,1],[0,h,1],[w,h,1]],float)@M.T
  x0,y0=C.min(0); x1,y1=C.max(0)
  M2=M.copy(); M2[:,2]-=[x0,y0]; M2*=F
  W2,H2=int(np.ceil((x1-x0)*F)),int(np.ceil((y1-y0)*F))
  P=np.zeros((h,w,4),np.float32); a=B[...,3:4]/255.0; P[...,:3]=B[...,:3]*a; P[...,3:]=a*255
  Wp=cv2.warpAffine(P,M2,(W2,H2),flags=cv2.INTER_AREA if s*sb*F<1 else cv2.INTER_CUBIC,borderValue=0)
  al=np.clip(Wp[...,3],0,255); rgb=np.where(al[...,None]>0,Wp[...,:3]/np.maximum(al[...,None]/255,1e-6),0)
  im=Image.fromarray(np.dstack([np.clip(rgb,0,255),al]).astype(np.uint8),'RGBA')
  bb=im.getbbox(); im=im.crop(bb)
  X0=x0+bb[0]/F; Y0=y0+bb[1]/F; Wb=(bb[2]-bb[0])/F; Hb=(bb[3]-bb[1])/F
  X=I[0]+X0*kx; Y=I[1]+Y0*ky; W=Wb*kx; H=Hb*ky
  vb=[-30,-40,260,250]
  a0=min(vb[0],X-3); b0=min(vb[1],Y-3); a1=max(vb[0]+vb[2],X+W+3); b1=max(vb[1]+vb[3],Y+H+3)
  v=''
  if (a0,b0,a1,b1)!=(vb[0],vb[1],vb[0]+vb[2],vb[1]+vb[3]):
    ww,hh=a1-a0,b1-b0; asp=260/250
    if ww/hh<asp: nw=hh*asp; a0-=(nw-ww)/2; ww=nw
    else: nh=ww/asp; b0-=(nh-hh); hh=nh
    v='%.1f %.1f %.1f %.1f'%(a0,b0,ww,hh)
  out[e+'|'+p]=[round(X,1),round(Y,1),round(W,1),round(H,1)]+([v] if v else [])
  if im.height>900: im=im.resize((round(im.width*900/im.height),900),Image.LANCZOS)
  im.save('web/%s.webp'%k,'WEBP',quality=80,method=4)
json.dump(out,open('n24p.json','w'),separators=(',',':'))
print(len(out),sum(1 for v in out.values() if len(v)>4))
