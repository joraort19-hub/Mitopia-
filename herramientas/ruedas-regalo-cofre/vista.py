from PIL import Image
import json,sys
I=json.load(open('ruedas.json')); rot=float(sys.argv[1]) if len(sys.argv)>1 else 0
W=Image.new('RGB',(1900,1300),(250,244,230)); x=0
for i,(n,p) in enumerate(I.items()):
    m=Image.open('marco-'+n+'.png'); d=Image.open('disco-'+n+'.png').rotate(-rot,resample=Image.BICUBIC)
    c=Image.new('RGBA',(m.width,m.height),(0,0,0,0)); c.paste(d,(p['cx']-d.width//2,p['cy']-d.height//2),d); c.alpha_composite(m)
    W.paste(c,((i%3)*630,(i//3)*640),c)
W.save('/tmp/vista.png')
