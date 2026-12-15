import glob,sys
from PIL import Image,ImageDraw
fs=sorted(glob.glob(sys.argv[1]))[:int(sys.argv[3]) if len(sys.argv)>3 else 999]
W=8;tw,th=200,240
S=Image.new('RGB',(W*tw,((len(fs)+W-1)//W)*(th+14)),'white');d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGBA');bg=Image.new('RGBA',im.size,(60,170,110,255) if i%2 else (230,120,170,255));bg.alpha_composite(im);bg=bg.convert('RGB');bg.thumbnail((tw-4,th-4))
  x,y=(i%W)*tw,(i//W)*(th+14);S.paste(bg,(x+2,y+2));d.text((x+2,y+th),f.split('/')[-1][:30],fill='black')
S.save(sys.argv[2],quality=82)
