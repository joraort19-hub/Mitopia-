import asyncio,importlib.util,io,sys,json
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
pages=sorted(f.name for f in S.ROOT.glob('juego-*.html'))
async def main():
    shots=[];fallos=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':1100,'height':900},service_workers='block',storage_state='/tmp/estado_pets.json'); await ctx.route(S.ORI+'/**',S.serve)
        sem=asyncio.Semaphore(4)
        async def uno(n):
            async with sem:
                pg=await ctx.new_page(); e=[]
                pg.on('pageerror',lambda x:e.append('PE '+str(x)[:160])); pg.on('console',lambda m: m.type=='error' and e.append('CE '+m.text[:160]))
                pg.on('response',lambda r: r.status>=400 and e.append('%d %s'%(r.status,r.url[-60:])))
                await pg.goto(S.ORI+'/'+n); await pg.wait_for_timeout(2500)
                # botón de jugar si hay
                for sel in ['button:has-text("Jugar")','a:has-text("Jugar")','#jugar','.jugar']:
                    el=await pg.query_selector(sel)
                    if el:
                        try: await el.click(timeout=2000)
                        except Exception: pass
                        break
                await pg.wait_for_timeout(3000)
                fr=await pg.query_selector('iframe'); bb=await fr.bounding_box() if fr else None
                if bb:
                    for k in range(8):
                        await pg.mouse.click(bb['x']+bb['width']*(0.3+0.05*k),bb['y']+bb['height']*(0.5+0.04*(k%3)))
                        await pg.keyboard.press(['ArrowLeft','ArrowRight','Space','ArrowUp'][k%4]); await pg.wait_for_timeout(500)
                await pg.wait_for_timeout(15000)  # los fallos por temporizador salían a los 15 s
                png=await pg.screenshot(); shots.append((n,Image.open(io.BytesIO(png)).convert('RGB')))
                if e: fallos.append([n]+e[:4])
                await pg.close()
        await asyncio.gather(*[uno(n) for n in pages]); await b.close()
    shots.sort(); cols=5; rows=(len(shots)+cols-1)//cols
    sh=Image.new('RGB',(cols*330,rows*270),'white')
    for k,(n,im) in enumerate(shots):
        im=im.resize((330,270)); ImageDraw.Draw(im).text((6,4),n,fill='white',stroke_width=2,stroke_fill='black'); sh.paste(im,((k%cols)*330,(k//cols)*270))
    sh.save('/root/w/rev/juegos.png'); print(len(pages),'juegos; fallos',json.dumps(fallos,ensure_ascii=False))
asyncio.run(main())
