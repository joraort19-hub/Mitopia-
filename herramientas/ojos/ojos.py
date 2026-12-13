"""Detecta los ojos de cada especie (pupila oscura con brillo + interior encerrado por el contorno) y hace una capa de ojos."""
import json,re,sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
R='/root/w/web/mitopia-web/'
src=open('/home/user/mitop-a/herramientas/especies22/n22.js').read()
N=json.JSONDecoder().raw_decode(src[src.index("var N22=")+8:])[0]
def lum(a): a=a[...,:3]/255.0; return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
def detecta(sp,dbg=False):
    d=N[sp]; I=d['i']; h=d['h']
    im=np.asarray(Image.open(R+'img/especies/%s.webp'%sp).convert('RGBA')).astype(float)
    H,W=im.shape[:2]; k=W/I[2]
    cx=(h[0]-I[0])*k; cy=(h[1]-I[1])*k; r=h[2]*k*0.5
    x0=int(max(0,cx-r*1.1)); x1=int(min(W,cx+r*1.1)); y0=int(max(0,cy-r*1.0)); y1=int(min(H,cy+r*1.1))
    sub=im[y0:y1,x0:x1]; L=lum(sub); A=sub[...,3]>200
    th=np.percentile(L[A],4) if A.any() else 0.15
    dark=(L<max(0.12,min(0.3,th+0.03)))&A
    lab,n=nd.label(dark)
    cand=[]
    for i in range(1,n+1):
        m=nd.binary_fill_holes(lab==i); a=m.sum()
        if a<(r*0.05)**2 or a>(r*0.45)**2: continue
        ys,xs=np.nonzero(m); bw=xs.max()-xs.min()+1; bh=ys.max()-ys.min()+1
        fill=a/(bw*bh)
        if fill<0.4 or bw>bh*2.4 or bh>bw*2.8: continue
        # brillo dentro o pegado a la pupila
        cy_,cx_=ys.mean(),xs.mean()
        win=L[max(0,int(ys.min())-2):int(ys.max())+3,max(0,int(xs.min())-2):int(xs.max())+3]
        if win.size==0 or win.max()<0.8: continue
        cand.append((a,cx_,cy_,bw,bh,i))
    # se queda con los dos más grandes de altura parecida
    cand.sort(reverse=True)
    ojos=[]
    for c in cand:
        if len(ojos)>=2: break
        if ojos and abs(c[2]-ojos[0][2])>r*0.35: continue
        if ojos and abs(c[1]-ojos[0][1])<r*0.25: continue
        ojos.append(c)
    mask=np.zeros(L.shape,bool)
    for a,cx_,cy_,bw,bh,i in ojos:
        pup=nd.binary_fill_holes(lab==i)
        # región: elipse alrededor de la pupila; dentro, píxeles que no son pelaje (oscuros, blancos o del color del iris)
        rr=max(bw,bh)*0.5
        yy,xx=np.mgrid[0:L.shape[0],0:L.shape[1]]
        ell=((xx-cx_)/(rr*1.55))**2+((yy-cy_)/(rr*1.55))**2<=1
        # color del iris: anillo justo fuera de la pupila
        ring=nd.binary_dilation(pup,iterations=max(2,int(rr*0.25)))&~pup&ell
        reg=pup|ring
        # crece hacia píxeles encerrados por oscuros (blanco del ojo y brillos)
        cerr=nd.binary_fill_holes(nd.binary_dilation(dark&ell,iterations=1)|reg)&ell
        reg=reg|cerr
        reg=nd.binary_closing(reg,iterations=2)
        mask|=reg
    return ojos,mask,(x0,y0,x1,y1),im
if __name__=='__main__':
    sps=sys.argv[1].split(',') if len(sys.argv)>1 else list(N)
    cols=9;sz=180;sheet=Image.new('RGB',(cols*sz,((len(sps)+cols-1)//cols)*(sz+14)),'white');dr=ImageDraw.Draw(sheet)
    info={}
    for j,sp in enumerate(sps):
        ojos,mask,(x0,y0,x1,y1),im=detecta(sp)
        info[sp]=len(ojos)
        sub=im[y0:y1,x0:x1].copy(); vis=sub.copy()
        vis[mask,0]=vis[mask,0]*0.4+255*0.6; vis[mask,1]*=0.4; vis[mask,2]*=0.4
        pi=Image.fromarray(vis.astype('uint8'),'RGBA'); s=sz/max(pi.size); pi=pi.resize((int(pi.width*s),int(pi.height*s)))
        x=(j%cols)*sz;y=(j//cols)*(sz+14); sheet.paste(pi,(x,y),pi); dr.text((x+3,y+sz),'%s %d'%(sp,len(ojos)),fill='black')
    sheet.save('/tmp/ojos-hoja.png'); print(info)
