import asyncio,importlib.util as iu,sys
sp=iu.spec_from_file_location('sitio','/root/w/tools/site.py'); m=iu.module_from_spec(sp); sp.loader.exec_module(m)
from playwright.async_api import async_playwright
from PIL import Image
ALTS=['Árbol de donaciones · los regalos colgados','Globo · el mapa del mundo','Globo del cielo · el observatorio','Casitas de los vecinos','Fuente de los deseos · tu regalo diario','Fuente del reloj · lo que hay que hacer hoy','Museo · la estatua y tus colecciones','Río · pescar','Orilla del río · buscar conchas']
async def main(W):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':W,'height':900},service_workers='block',storage_state='/tmp/estado_pets.json')
        await ctx.route(m.ORI+'/**',m.serve); pg=await ctx.new_page()
        await pg.goto(m.ORI+'/isla.html'); await pg.wait_for_timeout(900)
        img=pg.locator('img[usemap]'); await img.evaluate('e=>e.scrollIntoView({block:"center"})'); await pg.wait_for_timeout(300)
        bb=await img.bounding_box(); tiles=[]
        for i,alt in enumerate(ALTS):
            await pg.locator(f'area[alt="{alt}"]').dispatch_event('mouseenter'); await pg.wait_for_timeout(250)
            await pg.screenshot(path='/tmp/f.png',clip=bb); tiles.append(Image.open('/tmp/f.png').convert('RGB'))
            await pg.locator(f'area[alt="{alt}"]').dispatch_event('mouseleave')
        w=tiles[0].width; h=tiles[0].height; out=Image.new('RGB',(w*3,h*3))
        for i,t in enumerate(tiles): out.paste(t,((i%3)*w,(i//3)*h))
        out.thumbnail((2000,2000)); out.save(f'/tmp/flota-{W}.jpg',quality=82)
        await b.close()
asyncio.run(main(int(sys.argv[1])))
