import asyncio,importlib.util
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w in (1280,390):
            ctx=await b.new_context(viewport={'width':w,'height':844},service_workers='block',storage_state='/tmp/estado.json'); await ctx.route(S.ORI+'/**',S.serve)
            E={}; pages=[]
            for n in ['index.html','criatura.html','mapa.html','plaza.html','foto.html','juego-nado.html','region-bosque.html']:
                pg=await ctx.new_page(); E[n]=[]
                pg.on('pageerror',lambda e,n=n:E[n].append(str(e)[:70])); pg.on('console',lambda m,n=n: m.type=='error' and E[n].append(m.text[:70]))
                await pg.goto(S.ORI+'/'+n); pages.append(pg)
            await asyncio.sleep(45)
            print(w,{k:(len(v),v[:1]) for k,v in E.items()})
            await ctx.close()
        await b.close()
asyncio.run(main())
