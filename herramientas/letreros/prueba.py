import asyncio,sys,json
import importlib.util as iu; sp=iu.spec_from_file_location('sitio','/root/w/tools/site.py'); m=iu.module_from_spec(sp); sp.loader.exec_module(m); nuevo=m.nuevo; ORI=m.ORI
from playwright.async_api import async_playwright
CASOS=[('mapa','Ciudad de los Héroes · una ciudad junto al mar',1),('mapa','Villa del Pan · pan gigante',1),('isla','Gran Árbol · entrar por la puerta del tronco',0),('isla','Globo · el mapa del mundo',0),('isla','Museo · la estatua y tus colecciones',0),('ciudad-heroes','Coliseo · Gol de héroe',1),('ciudad-coralina','Torre Caracola · Coro de caracolas',1),('sopa','Plato de sopa gigante: toma tu pedazo',0)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':1440,'height':900},service_workers='block',storage_state='/tmp/estado_pets.json')
        await ctx.route(ORI+'/**',m.serve)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        for k,(pag,alt,idx) in enumerate(CASOS):
            await pg.goto(ORI+'/'+pag+'.html'); await pg.wait_for_timeout(900); print(pg.url, await pg.evaluate('document.querySelectorAll(".luz").length'))
            ar=pg.locator(f'area[alt="{alt}"]').nth(idx)
            co=await ar.get_attribute('coords'); sh=await ar.get_attribute('shape')
            c=list(map(int,co.split(',')))
            img=pg.locator('img[usemap]'); await img.evaluate('e=>e.scrollIntoView({block:"center"})'); await pg.wait_for_timeout(150); bb=await img.bounding_box()
            if sh=='rect': x=(c[0]+c[2])/2; y=(c[1]+c[3])/2
            elif sh=='circle': x,y=c[0],c[1]
            else: xs=c[0::2]; ys=c[1::2]; x=sum(xs)/len(xs); y=sum(ys)/len(ys)
            await pg.mouse.move(bb['x']+x,bb['y']+y); await pg.wait_for_timeout(400); print('  punto',await pg.evaluate('([x,y])=>{const e=document.elementFromPoint(x,y);return e&&e.tagName+"."+e.className+" "+(e.alt||"")}',[bb['x']+x,bb['y']+y]))
            on=await pg.evaluate('[...document.querySelectorAll(".luz.on")].map(e=>e.className+"|"+(e.textContent||""))')
            vis=await pg.evaluate('[...document.querySelectorAll(".sil,.etq")].filter(e=>getComputedStyle(e).display!="none").length')
            tit=await pg.evaluate('document.querySelectorAll("area[title]").length')
            print(pag,alt[:30],'on=',on,'sil/etq visibles=',vis,'titles=',tit)
            await pg.screenshot(path=f'/root/w/etq/cap/{k}-{pag}.png',clip={'x':bb['x'],'y':bb['y'],'width':bb['width'],'height':bb['height']})
        print('errores',errs)
        await b.close()
asyncio.run(main())
