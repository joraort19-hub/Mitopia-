import asyncio,sys,importlib.util
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b,ctx=await S.nuevo(p)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e))); pg.on('console',lambda m: m.type=='error' and errs.append('CE '+m.text))
        await pg.goto(S.ORI+'/entrar.html'); await pg.wait_for_timeout(1200)
        await pg.fill('#form-crear [name=nick]','Prueba208'); await pg.fill('#form-crear [name=clave]','Clave-208x'); await pg.fill('#form-crear [name=clave2]','Clave-208x'); await pg.check('#form-crear [name=reglas]'); await pg.check('#form-crear [name=permiso]')
        await pg.click('#form-crear button'); await pg.wait_for_timeout(2500)
        print('tras crear', pg.url)
        await pg.goto(S.ORI+'/adoptar.html'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("[...document.querySelectorAll('form')].map(f=>f.id+'|'+[...f.elements].map(e=>e.tagName+':'+e.name+':'+e.type+':'+(e.value||'').slice(0,14)).join(',')).slice(1,4)"))
        print(await pg.evaluate("[...document.querySelectorAll('main a,main button')].slice(0,14).map(a=>a.textContent.trim().slice(0,30)+'→'+(a.getAttribute('href')||''))"))
        print(errs[:5]); await ctx.storage_state(path='/tmp/estado.json'); await b.close()
asyncio.run(main())
