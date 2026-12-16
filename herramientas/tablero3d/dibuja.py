import re,json,subprocess
from PIL import Image,ImageDraw,ImageFont
s=open('/root/w/mj/src/tablero/tablero.js').read()
P=json.loads(subprocess.run(['node','-e','const s=require("fs").readFileSync("/root/w/mj/src/tablero/tablero.js","utf8");const a=eval(s.match(/const ANILLO_JROV = (\\[[\\s\\S]*?\\]\\]);/)[1]);const c=eval(s.match(/const CENTRO_JROV = (\\[[\\s\\S]*?\\]\\]);/)[1]);console.log(JSON.stringify(a.concat(c)))'],capture_output=True,text=True).stdout)
sal=json.loads(re.search(r'const SALTOS_JROV = (\{[^}]*\})',s).group(1).replace(' ','').replace('{','{"').replace(',',',"').replace(':','":'))
im=Image.open('original.jpeg').convert('RGB'); d=ImageDraw.Draw(im); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',28)
for i in range(len(P)-1): d.line([tuple(P[i]),tuple(P[i+1])],fill=(255,255,255),width=5)
for a,b in sal.items():
  a=int(a); d.line([tuple(P[a]),tuple(P[b])],fill=(0,200,80) if b>a else (240,60,140),width=9)
for i,(x,y) in enumerate(P):
  d.ellipse([x-8,y-8,x+8,y+8],fill=(255,0,0)); d.text((x+8,y-30),str(i),fill=(255,255,0),font=f,stroke_width=3,stroke_fill=(0,0,0))
im.resize((1400,1400)).save('/tmp/camino.jpg',quality=85)
