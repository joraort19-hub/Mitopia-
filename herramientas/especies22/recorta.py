import sys,glob,os,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage
sys.path.insert(0,'/root/w/catpdf'); from analiza import rgb2lab
PASA={'aeris':'Aeris','aria':'Aria','aullo':'Aullo','ardis':'Ardita','brinco':'Brinco','celeste':'Celeste','chispita':'Chispita','croac':'Croac','Fleimus':'Flamas','ignis':'Ignis','jabato':'Jabato','keta':'Keta','kipo':'Kipo','krok':'Krok','lanitas':'Lanitas','melenas':'Melenas','mono':'Mono','nutro':'Nutro','peco':'Peco','pelus':'Pelusi','pelusa':'Pelusa','pintas':'Pintas','pip':'Pip','pipin':'Pipín','plumas':'Plumas','rulito':'Rulito','ruge':'Ruge','siseo':'Siseo','trompo':'Trompo','velo':'Velo','zaphir':'Zafir','zarpon':'Zarpón','zen':'Zen','zig':'Zig'}
def corta(src,out,T=14,bolsas=True):
    im=Image.open(src).convert('RGB'); im=im.resize((768,1024),Image.LANCZOS)
    a=np.asarray(im).astype(float); lab=rgb2lab(a)
    H,W=a.shape[:2]
    # fondo local: degradados suaves -> comparar con fondo suavizado de bordes
    borde=np.concatenate([lab[:6].reshape(-1,3),lab[-6:].reshape(-1,3),lab[:,:6].reshape(-1,3),lab[:,-6:].reshape(-1,3)])
    bg=np.median(borde,0)
    d=np.sqrt(((lab-bg)**2).sum(-1))
    cand=d<T
    lb,n=ndimage.label(cand)
    ids=set(np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])))-{0}
    fondo=np.isin(lb,list(ids))
    fg=~fondo
    fg=ndimage.binary_opening(fg,iterations=1)
    l2,n2=ndimage.label(fg); tam=ndimage.sum(fg,l2,range(1,n2+1))
    body=int(np.argmax(tam))+1
    ys,xs=np.where(l2==body); bb=(ys.min(),ys.max(),xs.min(),xs.max())
    keep=np.zeros_like(fg)
    sl=ndimage.find_objects(l2)
    for i,s in enumerate(sl):
        if s is None:continue
        t=tam[i]
        if i+1==body or (t>120 and s[0].start<bb[1]-40 and s[0].stop<bb[1]+10):
            keep|=(l2==i+1)
    keep=ndimage.binary_fill_holes(keep) & ~(fondo & ~ndimage.binary_fill_holes(keep)) if False else keep
    # bolsas internas de fondo (no tocan el borde) casi idénticas al fondo
    for i,sl_ in enumerate(ndimage.find_objects(lb)):
        if not bolsas or sl_ is None or (i+1) in ids: continue
        reg=lb==i+1
        if reg.sum()>700 and np.median(d[reg])<5.5: keep&=~reg
    alpha=Image.fromarray((keep*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    rgba=im.convert('RGBA'); rgba.putalpha(alpha)
    bbx=rgba.getbbox(); rgba=rgba.crop(bbx)
    rgba.save(out)
    return bbx
if __name__=='__main__':
    for k in PASA:
        p='/mnt/project-files/%s.jpeg'%k
        print(k,corta(p,'/root/w/pj/cut/%s.png'%k,bolsas=k not in ('lanitas','pelusa','celeste','pintas','pipin')))
