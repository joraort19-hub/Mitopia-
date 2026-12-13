import asyncio,sys,base64,json,importlib.util
sys.path.insert(0,'/root/w/catpdf')
_a=sys.argv; sys.argv=[_a[0],"pelusi"]
import render_pets as RP
sys.argv=_a
from playwright.async_api import async_playwright
S=RP.S
sps=sys.argv[1].split(','); pins=sys.argv[2].split(',')
jobs=[(f'{sp}-{pi}',RP.pet(sp,None if pi=='-' else pi)) for sp in sps for pi in pins]
async def main():
    async with async_playwright() as p:
        b,ctx=await S.nuevo(p); pg=await ctx.new_page()
        pg.on('pageerror',lambda e:print('pe',str(e)[:200]))
        await pg.goto(S.ORI+'/404.html')
        out=await pg.evaluate(RP.JS,jobs)
        from PIL import Image,ImageDraw
        import io
        cols=len(pins); sz=170
        sh=Image.new('RGB',(cols*sz,len(sps)*(sz+12)),'white'); d=ImageDraw.Draw(sh)
        for i,(k,_) in enumerate(jobs):
            v=out[k]
            if not v.startswith('data:image/png'): print('fallo',k,v[:60]); continue
            im=Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGBA')
            bg=Image.new('RGBA',im.size,'white'); bg.alpha_composite(im); im=bg.resize((sz,sz))
            x=(i%cols)*sz; y=(i//cols)*(sz+12); sh.paste(im.convert('RGB'),(x,y)); d.text((x+3,y+sz),k,fill='black')
        sh.save(sys.argv[3]); print('ok')
        await b.close()
asyncio.run(main())
