import sys,io,base64
sys.path.insert(0,'/root/w/pj'); from anclas import A
from PIL import Image,ImageFilter,ImageChops
import numpy as np
def linea(src):
    im=Image.open(src).convert('RGBA'); s=900/max(im.size); im=im.resize((round(im.size[0]*s),round(im.size[1]*s)),Image.LANCZOS)
    a=np.asarray(im).astype(float); al=a[...,3]/255
    g=(0.299*a[...,0]+0.587*a[...,1]+0.114*a[...,2])*al+255*(1-al)
    G=Image.fromarray(g.astype(np.uint8)); bl=np.asarray(G.filter(ImageFilter.GaussianBlur(5))).astype(float)
    d=np.clip((bl-g-10)*6,0,255)
    d=np.maximum(d,np.clip((110-g)*3,0,255)*(al>0.5))
    m=Image.fromarray((al>0.5).astype(np.uint8)*255); e=np.asarray(ImageChops.subtract(m,m.filter(ImageFilter.MinFilter(5)))).astype(float)
    d=np.maximum(d,e)
    L=Image.fromarray((255-d).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
    w,h=L.size; c=Image.new('L',(w+40,h+40),255); c.paste(L,(20,20))
    b=io.BytesIO(); c.convert('1',dither=Image.NONE).save(b,'PNG',optimize=True)
    return c.size,base64.b64encode(b.getvalue()).decode()
if __name__=='__main__':
    ids=sys.argv[1:] or list(A)
    for k in ids:
        (w,h),d=linea('cut/%s.png'%A[k][0])
        open('col/%s.svg'%k,'w').write('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 %d %d"><image width="%d" height="%d" xlink:href="data:image/png;base64,%s"/></svg>'%(w,h,w,h,d))
        print(k,len(d)//1024,'KB')
