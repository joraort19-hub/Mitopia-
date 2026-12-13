import asyncio, json, sys
sys.path.insert(0,'/root/w/tools')
import importlib.util as _u; _s=_u.spec_from_file_location("sitio","/root/w/tools/site.py"); S=_u.module_from_spec(_s); _s.loader.exec_module(S); ORI=S.ORI; serve=S.serve
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx = await b.new_context(viewport={'width':1280,'height':800}, service_workers='block', storage_state='/tmp/estado_pets.json')
        await ctx.route(ORI+'/**', serve)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type=='error' and errs.append(m.text))
        for i,u in enumerate(['banco.html','banco.html','index.html','boutique-cara-1.html','fuente.html','rueda.html','curiosidades.html','cuarto.html','calculadora.html','mercado.html']):
            await pg.goto(ORI+'/'+u); await pg.wait_for_timeout(900)
            pil = await pg.evaluate("(document.querySelector('#jugador a.pildora[href=\"banco.html\"]')||{}).textContent")
            sv = await pg.evaluate("(()=>{var u=localStorage.mitopia_sesion;var o=JSON.parse(localStorage['mitopia_v1:'+u]);return [o.coins,o.eco]})()")
            print(u, 'pildora=',pil, 'guardado=',sv)
        await pg.goto(ORI+'/banco.html'); await pg.wait_for_timeout(800)
        print((await pg.inner_text('#banco-dyn'))[:400])
        await pg.goto(ORI+'/rueda.html'); await pg.wait_for_timeout(800)
        print((await pg.inner_text('main'))[:300] if await pg.query_selector('main') else '')
        await pg.screenshot(path='/tmp/rueda.png')
        await pg.goto(ORI+'/boutique-cara-1.html'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/bout.png')
        print('errores', errs[:10])
        await b.close()
asyncio.run(main())
