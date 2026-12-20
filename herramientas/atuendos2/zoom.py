import sys
from PIL import Image
# zoom.py hoja filas salida r,c r,c ...   (15 columnas)
im=Image.open(sys.argv[1]); R=int(sys.argv[2]); W,H=im.size; cw=W/15; rh=H/R
sel=[tuple(map(int,a.split(','))) for a in sys.argv[4:]]
z=2.2; tw,th=int(cw*z),int(rh*.86*z)
out=Image.new('RGB',(tw*4,th*((len(sel)+3)//4)),'white')
for n,(r,c) in enumerate(sel):
  out.paste(im.crop((int(c*cw),int(r*rh),int((c+1)*cw),int((r+.86)*rh))).resize((tw,th)),((n%4)*tw,(n//4)*th))
out.save(sys.argv[3])
