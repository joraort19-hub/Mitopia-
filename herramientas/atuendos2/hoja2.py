# Hoja de prueba: especies x atuendos, dibujadas con el motor real (motor/arte.html)
import asyncio,sys,base64,json,io
sys.path.insert(0,'/root/w/catpdf')
_a=sys.argv; sys.argv=[_a[0],"pelusi"]
import render_pets as RP
sys.argv=_a
from PIL import Image,ImageDraw
S=RP.S
import os,pathlib
if os.environ.get('SITIO'): S.ROOT=pathlib.Path(os.environ['SITIO'])
sps=sys.argv[1].split(',')
outs=json.loads(sys.argv[2])   # lista de [etiqueta, {slot:id}, pincel|null]
dest=sys.argv[3]
jobs=[]
for sp in sps:
  for et,acc,pin in outs:
    p=(RP.pet(sp,pin) if sp in RP.D['esp'] else dict(RP.pet('pelusi',pin),species=sp,name=sp)); p['acc']=acc; jobs.append((f'{sp}|{et}',p))
async def main():
    async with RP.async_playwright() as p:
        b,ctx=await S.nuevo(p); pg=await ctx.new_page()
        pg.on('pageerror',lambda e:print('pe',str(e)[:200]))
        await pg.goto(S.ORI+'/404.html')
        # dos pasadas: la 1.ª carga las imágenes de los objetos
        await pg.evaluate(RP.JS,jobs[:len(outs)])
        out=await pg.evaluate(RP.JS,jobs)
        out=await pg.evaluate(RP.JS,jobs)
        cols=len(outs); sz=int(sys.argv[4]) if len(sys.argv)>4 else 200
        sh=Image.new('RGB',(cols*sz,len(sps)*(sz+14)),'white'); d=ImageDraw.Draw(sh)
        for i,(k,_) in enumerate(jobs):
            v=out[k]; x=(i%cols)*sz; y=(i//cols)*(sz+14)
            if v.startswith('data:image/png'):
                im=Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGBA')
                bg=Image.new('RGBA',im.size,'white'); bg.alpha_composite(im); sh.paste(bg.resize((sz,sz)).convert('RGB'),(x,y))
            else: print('fallo',k,v[:60])
            d.text((x+3,y+sz),k,fill='black')
        sh.save(dest); print('ok',dest)
        await b.close()
asyncio.run(main())
