import json,os,sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage
L=json.load(open('lista.json'))
def proc(x,dbg=False):
  k='%s-%s'%(x['e'],x['p'])
  mp='mask/%s.png'%k
  if not os.path.exists(mp): return None
  im=Image.open(x['f']).convert('RGB'); m=np.asarray(Image.open(mp).convert('L')).astype(np.float32)/255
  H,W=m.shape
  b=m>0.5
  lb,n=ndimage.label(b); 
  if n==0: return None
  sz=ndimage.sum(b,lb,range(1,n+1)); main=int(np.argmax(sz))+1
  ys,xs=np.where(lb==main); y0,y1=ys.min(),ys.max()
  # label: text in bottom band. Find row profile of main comp; cut label if main comp touches bottom zone
  keep=np.zeros_like(b)
  for i,sl in enumerate(ndimage.find_objects(lb)):
    if sl is None: continue
    if i+1==main: keep|=lb==main; continue
    # keep small decorative bits above main bottom (sparkles, notes) only if large-ish and inside main vertical span
    if sl[0].stop<=y1-0.02*H and sz[i]>0.0004*H*W: keep|=lb==i+1
  # if main component itself extends into label band (y>0.80H), cut at the largest empty-ish gap in rows between .70H and bottom
  rows=(keep[:, :]).sum(1)
  cut=None
  lo=int(0.70*H)
  if y1>0.84*H:
    # find row in [lo,y1] with min mask width, where below it width is text-like
    seg=rows[lo:y1+1].astype(float)
    sm=np.convolve(seg,np.ones(9)/9,'same')
    r=int(np.argmin(sm))+lo
    if sm[r-lo] < 0.15*rows[int(0.5*H)]+5: cut=r
  CUT={'nutro-faraon':1985,'velo-navideno':2050,'velo-faraon':2090,'peco-faraon':1915,'siseo-faraon':1922,'pintas-faraon':1968,'rino-faraon':1995,'flamas-faraon':1985,'zen-faraon':1975}
  if k in CUT: cut=CUT[k]
  if cut is not None: keep[cut:]=False
  # alpha: soft mask inside kept region
  a=(m*keep.astype(np.float32))
  a=np.clip(a,0,1)
  alpha=Image.fromarray((a*255).astype(np.uint8))
  rgba=im.convert('RGBA'); rgba.putalpha(alpha)
  bb=rgba.getbbox(); rgba=rgba.crop(bb)
  return k,rgba,(H,W,y1,cut,bb)
if __name__=='__main__':
  only=sys.argv[1:]
  for x in L:
    if only and '%s-%s'%(x['e'],x['p']) not in only: continue
    r=proc(x)
    if not r: continue
    k,rgba,info=r
    rgba.save('cut/%s.png'%k); print(k,info)
