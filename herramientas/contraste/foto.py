import asyncio,sys,importlib.util
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
# uso: foto.py ancho tz pagina:scrollY:salida ...
async def main():
    w=int(sys.argv[1]); tz=sys.argv[2]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':w,'height':900},service_workers='block',timezone_id=tz,storage_state='/tmp/estado_pets.json')
        await ctx.route(S.ORI+'/**',S.serve)
        pg=await ctx.new_page()
        for a in sys.argv[3:]:
            n,y,o=a.split(':'); await pg.goto(S.ORI+'/'+n); await pg.wait_for_timeout(1200)
            if y=='fin': await pg.evaluate('scrollTo(0,document.documentElement.scrollHeight)')
            else: await pg.evaluate(f'scrollTo(0,{y})')
            await pg.wait_for_timeout(700); await pg.screenshot(path=o)
        await b.close()
asyncio.run(main())
