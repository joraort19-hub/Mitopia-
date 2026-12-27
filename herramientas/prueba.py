import asyncio,sys,importlib.util,json,pathlib
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
OUT=pathlib.Path('/tmp/pr'); OUT.mkdir(exist_ok=True)
async def main():
    async with async_playwright() as p:
        b,ctx=await S.nuevo(p)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+pg.url.split('/')[-1][:30]+' '+str(e)[:160])); pg.on('console',lambda m: m.type=='error' and errs.append('CE '+pg.url.split('/')[-1][:30]+' '+m.text[:160]))
        await pg.goto(S.ORI+'/entrar.html'); await pg.wait_for_timeout(1000)
        await pg.fill('#form-crear [name=nick]','Prueba208'); await pg.fill('#form-crear [name=clave]','Clave-208x'); await pg.fill('#form-crear [name=clave2]','Clave-208x'); await pg.check('#form-crear [name=reglas]'); await pg.check('#form-crear [name=permiso]')
        await pg.click('#form-crear button'); await pg.wait_for_timeout(2500)
        await pg.evaluate("(()=>{const f=document.querySelector('#adoptar-form');f.especie.value='conejo';f.nombre.value='Nube'})()")
        await pg.evaluate("document.querySelector('#adoptar-form').requestSubmit()"); await pg.wait_for_timeout(3000)
        print('tras adoptar',pg.url[:120])
        # modo foto
        await pg.goto(S.ORI+'/foto.html'); await pg.wait_for_timeout(3500)
        print('foto: selector', await pg.evaluate("!!document.querySelector('#f-vis')"), 'hilo', await pg.evaluate("window.__hilo||0"))
        for v in ['tres','perfil']:
            await pg.select_option('#f-vis',v); await pg.wait_for_timeout(3500)
            await pg.screenshot(path=str(OUT/f'foto-{v}.png'))
        print('pie', await pg.evaluate("(document.querySelector('.copy')||{}).textContent||''"))
        # panorámica
        await pg.goto(S.ORI+'/region-bosque.html'); await pg.wait_for_timeout(2500)
        await pg.evaluate("document.querySelector('details.pano').open=true"); await pg.wait_for_timeout(2500)
        print('pano', await pg.evaluate("(()=>{const i=document.querySelector('.pano img'),v=document.querySelector('.pano-v');return JSON.stringify({src:i&&i.currentSrc,nw:i&&i.naturalWidth,nh:i&&i.naturalHeight,sw:v.scrollWidth,cw:v.clientWidth,h:v.clientHeight,ov:document.documentElement.scrollWidth-innerWidth})})()"))
        await pg.evaluate("document.querySelector('.pano').scrollIntoView()"); await pg.wait_for_timeout(400); await pg.screenshot(path=str(OUT/'pano-a.png'))
        await pg.evaluate("document.querySelector('.pano-v').scrollLeft=99999"); await pg.wait_for_timeout(600); await pg.screenshot(path=str(OUT/'pano-b.png'))
        # juego dentro de su página
        await pg.goto(S.ORI+'/juego-calaveritas.html'); await pg.wait_for_timeout(5000)
        print('juego marcos', [f.url[-40:] for f in pg.frames])
        await pg.screenshot(path=str(OUT/'juego.png'))
        print('errores', errs[:10], len(errs))
        await ctx.storage_state(path='/tmp/estado.json'); await b.close()
asyncio.run(main())
