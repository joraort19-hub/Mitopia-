import asyncio,importlib.util,io
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
from PIL import Image
pages=sorted(f.name for f in S.ROOT.glob('juego-*.html'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':1100,'height':900},service_workers='block',storage_state='/tmp/estado_pets.json'); await ctx.route(S.ORI+'/**',S.serve)
        sem=asyncio.Semaphore(3)
        async def uno(n):
            async with sem:
                pg=await ctx.new_page(); await pg.goto(S.ORI+'/'+n); await pg.wait_for_timeout(2500)
                src=await pg.evaluate("(document.querySelector('#applet img')||{}).getAttribute?document.querySelector('#applet img').getAttribute('src'):null")
                if not src: print('sin previa',n); await pg.close(); return
                await pg.click('#jugar'); await pg.wait_for_timeout(6500)
                ap=await pg.query_selector('#applet'); await ap.scroll_into_view_if_needed(); bb=await ap.bounding_box()
                await pg.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.wait_for_timeout(4800)
                im=Image.open(io.BytesIO(await ap.screenshot())).convert('RGB')
                w,h=im.size; tw=int(h*4/3); x0=(w-tw)//2; im=im.crop((x0+8,8,x0+tw-8,h-8)).resize((320,240),Image.LANCZOS)
                im.save(str(S.ROOT/src),quality=86,method=6); print(n,src)
                await pg.close()
        await asyncio.gather(*[uno(n) for n in pages]); await b.close()
asyncio.run(main())
