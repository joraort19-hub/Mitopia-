import asyncio,importlib.util,sys
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for W,H,D in [(390,844,3),(390,844,2),(1440,900,2),(1440,900,1),(1280,720,1),(2560,1440,1)]:
            ctx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=D,service_workers='block'); await ctx.route(S.ORI+'/**',S.serve)
            pg=await ctx.new_page(); await pg.goto(S.ORI+'/acerca.html'); await pg.wait_for_timeout(1500)
            print(W,H,D,await pg.evaluate("performance.getEntriesByType('resource').map(e=>e.name).filter(n=>n.includes('fondo/')).map(n=>n.split('/').pop())"))
            await ctx.close()
        await b.close()
asyncio.run(main())
