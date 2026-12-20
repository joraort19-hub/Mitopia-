# compara.py antes.png ahora.png  → /mnt/project-files/mitopia-v24/atuendos/puestos-antes-y-ahora-N.png
import sys
from PIL import Image,ImageDraw,ImageFont
A=Image.open(sys.argv[1]).convert('RGB'); B=Image.open(sys.argv[2]).convert('RGB')
W,H=A.size; C=7; R=8; cw=W/C; rh=H/R; keep=.86
esp=['Pelusi','Mono','Nebulo','Ruge','Chispita','Zumbis','Pompón','Burbu']
col=['Sin nada','Sombrero de copa','Sombrero de paja','Corona real','Corona de flores','Gafas de aviador','Máscara festiva']
F=lambda n,b=True:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),n)
for parte,sel in ((1,range(0,4)),(2,range(4,8))):
  ch=int(rh*keep); lw=150; top=120; gap=30
  out=Image.new('RGB',(lw+W,top+len(sel)*(2*ch+gap)+20),'#fff8fb'); d=ImageDraw.Draw(out)
  d.text((24,22),'Atuendos «ya puestos» · antes (v25.1) y ahora (v25.2)',font=F(34),fill='#5a3d6b')
  for c in range(C): d.text((lw+c*cw+cw/2,top-30),col[c],font=F(17,False),fill='#7a5a8a',anchor='mm')
  y=top
  for r in sel:
    for k,(im,et,bg) in enumerate(((A,'Antes','#f2eef4'),(B,'Ahora','#ffffff'))):
      d.rounded_rectangle((8,y,lw+W-8,y+ch-4),18,fill=bg)
      out.paste(im.crop((0,int(r*rh),W,int(r*rh+ch))),(lw,y))
      if k==0: d.text((20,y+ch/2-16),esp[r],font=F(22),fill='#5a3d6b')
      d.text((20,y+ch/2+14),et,font=F(18,False),fill='#9a7aa8' if k==0 else '#d0508a')
      y+=ch
    y+=gap
  out.save('/mnt/project-files/mitopia-v24/atuendos/puestos-antes-y-ahora-%d.png'%parte)
