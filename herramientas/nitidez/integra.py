"""Pasa las salidas de Real-ESRGAN al sitio (mismo nombre, el doble de pixeles)."""
import sys,os,glob
from PIL import Image
W='/root/w/web/mitopia-web/img/'
def pasa(d,dest,q=86,factor=2):
    n=0
    for f in sorted(glob.glob('/root/w/fondo23/out/%s/*.png'%d)):
        b=os.path.basename(f)[:-4]; src='/root/w/fondo23/in/%s/%s.png'%(d,b)
        a=Image.open(f).convert('RGBA'); o=Image.open(src)
        exp=(o.size[0]*factor,o.size[1]*factor)
        if a.size!=exp: a=a.resize(exp,Image.LANCZOS)
        # sin halos: donde el original era transparente del todo, queda transparente
        al=o.getchannel('A').resize(exp,Image.BILINEAR)
        r,g,bb,aa=a.split()
        from PIL import ImageChops
        aa=ImageChops.multiply(aa,al.point(lambda v:255 if v>0 else 0))
        a=Image.merge('RGBA',(r,g,bb,aa))
        a.save(dest+b+'.webp',quality=q,method=6); n+=1
    print(d,n)
if __name__=='__main__':
    w=sys.argv[1]
    if w=='obj': pasa('obj',W+'objetos/')
    if w=='ten': pasa('ten',W+'criaturas/')
    if w=='web': pasa('web',W+'web/',factor=3)
