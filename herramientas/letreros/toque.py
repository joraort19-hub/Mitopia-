import asyncio,importlib.util as iu,json
sp=iu.spec_from_file_location('sitio','/root/w/tools/site.py'); m=iu.module_from_spec(sp); sp.loader.exec_module(m)
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        dev=p.devices['iPhone 13']
        ctx=await b.new_context(**{k:v for k,v in dev.items() if k!='default_browser_type'},service_workers='block',storage_state='/tmp/estado_pets.json')
        await ctx.route(m.ORI+'/**',m.serve); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        for pag,alt in [('ciudad-heroes','Coliseo · Gol de héroe'),('mapa','Aldea Aurora · pueblo nevado bajo la aurora'),('isla','Museo · la estatua y tus colecciones')]:
            await pg.goto(m.ORI+'/'+pag+'.html'); await pg.wait_for_timeout(900)
            img=pg.locator('img[usemap]'); await img.evaluate('e=>e.scrollIntoView({block:"center"})'); await pg.wait_for_timeout(200)
            bb=await img.bounding_box(); a=pg.locator(f'area[alt="{alt}"]').last
            c=list(map(int,(await a.get_attribute('coords')).split(','))); sh=await a.get_attribute('shape')
            if sh=='rect': x=(c[0]+c[2])/2;y=(c[1]+c[3])/2
            else: x=sum(c[0::2])/len(c[0::2]); y=sum(c[1::2])/len(c[1::2])
            await pg.touchscreen.tap(bb['x']+x,bb['y']+y); await pg.wait_for_timeout(120)
            on=await pg.evaluate('[...document.querySelectorAll(".luz.on")].map(e=>e.className+"|"+e.textContent)')
            await pg.screenshot(path=f'/tmp/toque-{pag}.png')
            await pg.wait_for_timeout(700)
            print(pag,'luz:',on,'-> url',pg.url.split('/')[-1])
        print('errores',errs)
        # noche
        ctx2=await b.new_context(viewport={'width':1280,'height':900},service_workers='block',storage_state='/tmp/estado_pets.json')
        await ctx2.route(m.ORI+'/**',m.serve); pg=await ctx2.new_page()
        await pg.goto(m.ORI+'/mapa.html'); await pg.evaluate('localStorage.setItem("mitopia_pref",JSON.stringify(Object.assign(JSON.parse(localStorage.getItem("mitopia_pref")||"{}"),{noche:"si"})))')
        for pag,alt in [('isla','Banco Dublón · los ahorros de tus Mitopuntos'),('ciudad-draco',None)]:
            await pg.goto(m.ORI+'/'+pag+'.html'); await pg.wait_for_timeout(900)
            alts=await pg.evaluate('[...document.querySelectorAll("area")].map(a=>a.alt)')
            al=[x for x in alts if x.startswith('Banco')] or alts
            await pg.locator(f'area[alt="{al[0]}"]').first.dispatch_event('mouseenter'); await pg.wait_for_timeout(300)
            img=pg.locator('img[usemap]'); await img.evaluate('e=>e.scrollIntoView({block:"center"})'); await pg.wait_for_timeout(200)
            print(pag,'noche',await pg.evaluate('document.documentElement.className'),al[0])
            await pg.screenshot(path=f'/tmp/noche-{pag}.png',clip=await img.bounding_box())
        await b.close()
asyncio.run(main())
