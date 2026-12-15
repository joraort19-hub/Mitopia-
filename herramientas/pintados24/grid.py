import sys
from PIL import Image,ImageDraw
ks=sys.argv[2:];tw=700
S=Image.new('RGB',(tw*len(ks),tw+20),'white');d=ImageDraw.Draw(S)
for i,k in enumerate(ks):
  im=Image.open('cut/%s.png'%k).convert('RGBA');H=im.height;W=im.width
  # recortar mitad superior
  im=im.crop((0,0,W,int(H*0.6)));f=tw/max(im.size);im=im.resize((round(im.width*f),round(im.height*f)))
  bg=Image.new('RGBA',im.size,'white');bg.alpha_composite(im);c=bg.convert('RGB');dd=ImageDraw.Draw(c)
  step=50
  for x in range(0,W,step):
    X=x*f;dd.line([(X,0),(X,c.height)],fill=(255,0,0) if x%200==0 else (255,190,190),width=1)
    if x%200==0: dd.text((X+2,2),str(x),fill='red')
  for y in range(0,int(H*0.6),step):
    Y=y*f;dd.line([(0,Y),(c.width,Y)],fill=(0,0,255) if y%200==0 else (190,190,255),width=1)
    if y%200==0: dd.text((2,Y+2),str(y),fill='blue')
  S.paste(c,(i*tw,0));d.text((i*tw+4,tw+4),k+' %dx%d'%(W,H),fill='black')
S.save(sys.argv[1],quality=88)
