import asyncio,importlib.util as iu
sp=iu.spec_from_file_location('sitio','/root/w/tools/site.py'); m=iu.module_from_spec(sp); sp.loader.exec_module(m)
from playwright.async_api import async_playwright
PAGS=['mapa','isla','ciudad-aurora','ciudad-caldera','ciudad-cempasuchil','ciudad-coralina','ciudad-draco','ciudad-dulce','ciudad-heroes','ciudad-oasis','gelatina','omelette','pan','sopa']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':1440,'height':1000},service_workers='block',storage_state='/tmp/estado_pets.json')
        await ctx.route(m.ORI+'/**',m.serve); pg=await ctx.new_page()
        for pag in PAGS:
            await pg.goto(m.ORI+'/'+pag+'.html'); await pg.wait_for_timeout(900)
            await pg.evaluate('document.querySelectorAll(".luz").forEach(e=>e.classList.add("on"))')
            img=pg.locator('img[usemap]'); await img.evaluate('e=>e.scrollIntoView({block:"center"})'); await pg.wait_for_timeout(300)
            bb=await img.bounding_box()
            await pg.screenshot(path=f'/root/w/etq/cap/todo-{pag}.png',clip=bb)
        await b.close()
asyncio.run(main())
