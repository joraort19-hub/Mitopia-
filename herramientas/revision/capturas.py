import asyncio,importlib.util,io,sys
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
W=int(sys.argv[1]); H=900 if W>800 else 844
pages=sorted(f.name for f in S.ROOT.glob('*.html'))
async def main():
    shots={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':W,'height':H},service_workers='block',storage_state='/tmp/estado_pets.json',timezone_id='Asia/Tokyo'); await ctx.route(S.ORI+'/**',S.serve)
        sem=asyncio.Semaphore(6)
        async def uno(n):
            async with sem:
                pg=await ctx.new_page(); await pg.goto(S.ORI+'/'+n); await pg.wait_for_timeout(2200)
                await pg.evaluate("window.scrollTo(0,Math.min(560,document.body.scrollHeight))"); await pg.wait_for_timeout(500)
                shots[n]=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); await pg.close()
        await asyncio.gather(*[uno(n) for n in pages]); await b.close()
    tw,th=(400,281) if W>800 else (200,433); cols=6 if W>800 else 8; per=cols*4 if W>800 else cols*2
    for s in range(0,len(pages),per):
        grp=pages[s:s+per]; rows=(len(grp)+cols-1)//cols; sh=Image.new('RGB',(cols*tw,rows*th),'white')
        for k,n in enumerate(grp):
            im=shots[n].resize((tw,th)); ImageDraw.Draw(im).text((4,4),n,fill='yellow',stroke_width=2,stroke_fill='black'); sh.paste(im,((k%cols)*tw,(k//cols)*th))
        sh.save('/root/w/rev/cap%d-%02d.png'%(W,s//per))
    print('ok',len(pages))
asyncio.run(main())
