import asyncio,importlib.util,pathlib
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
OUT=pathlib.Path('/tmp/pz'); OUT.mkdir(exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        errs=[]
        def mira(pg,et):
            pg.on('pageerror',lambda e:errs.append(et+' PE '+str(e)[:200])); pg.on('console',lambda m: m.type=='error' and errs.append(et+' CE '+m.text[:200]))
        ctx=await b.new_context(viewport={'width':1280,'height':900},service_workers='block',storage_state='/tmp/estado.json'); await ctx.route(S.ORI+'/**',S.serve)
        a=await ctx.new_page(); mira(a,'A'); await a.goto(S.ORI+'/plaza.html'); await a.wait_for_timeout(2500)
        c=await ctx.new_page(); mira(c,'B'); await c.set_viewport_size({'width':390,'height':844}); await c.goto(S.ORI+'/plaza.html'); await c.wait_for_timeout(2500)
        print('A ve', await a.evaluate("Object.keys(__plaza.personas).length"), 'B ve', await c.evaluate("Object.keys(__plaza.personas).length"))
        await a.fill('.plz-form input','Hola, mira mi web www.ejemplo.com y mi tel 55 1234 5678, idiota'); await a.press('.plz-form input','Enter'); await a.wait_for_timeout(600)
        await c.click('.plz-per:not(.yo) .plz-acc button'); await c.wait_for_timeout(600)
        await a.click('.plz-chip >> nth=1'); await a.wait_for_timeout(500)
        print('log B:', await c.evaluate("[...document.querySelectorAll('.plz-l')].map(x=>x.textContent).join(' | ')"))
        print('log A:', await a.evaluate("[...document.querySelectorAll('.plz-l')].map(x=>x.textContent).join(' | ')"))
        print('img A', await a.evaluate("[...document.querySelectorAll('.plz-per img')].map(i=>i.src.slice(0,30))"))
        # inyección
        await a.evaluate("new BroadcastChannel('mitopia-plaza-plaza').postMessage({t:'hola',u:'malo1',n:'<img src=x onerror=alert(1)>',l:5,p:{species:'gato\"><svg',name:'<b>x</b>'}})")
        await a.evaluate("const bc=new BroadcastChannel('mitopia-plaza-plaza');bc.postMessage({t:'hola',u:'malo2',n:'Spam',l:1,p:{species:'gato'}});for(let i=0;i<20;i++)bc.postMessage({t:'msg',u:'malo2',x:'spam '+i})")
        await a.wait_for_timeout(800)
        print('nombres', await a.evaluate("[...document.querySelectorAll('.plz-per b')].map(x=>x.innerHTML)"), 'tags img sueltos', await a.evaluate("document.querySelectorAll('#plaza-dyn img[src=x]').length"))
        print('spam visto', await a.evaluate("[...document.querySelectorAll('.plz-l')].filter(x=>x.textContent.includes('spam')).length"))
        await a.screenshot(path=str(OUT/'a.png'),full_page=True); await a.evaluate("document.documentElement.classList.remove('noche')"); await a.wait_for_timeout(300); await a.screenshot(path=str(OUT/'dia.png'),full_page=True); await c.screenshot(path=str(OUT/'b.png'),full_page=True)
        # sala distinta
        await c.click('.plz-sala >> nth=2'); await c.wait_for_timeout(800)
        print('tras cambiar sala A ve', await a.evaluate("Object.keys(__plaza.personas).length"))
        await c.close(); await a.wait_for_timeout(500)
        # visitante
        v=await b.new_context(service_workers='block'); await v.route(S.ORI+'/**',S.serve); pv=await v.new_page(); mira(pv,'V'); await pv.goto(S.ORI+'/plaza.html'); await pv.wait_for_timeout(1500); print('visitante va a', pv.url[-40:])
        # modo en línea con servidor falso
        o=await b.new_context(service_workers='block',storage_state='/tmp/estado.json')
        async def cfg(route): await route.fulfill(status=200,body=b'window.MITOPIA_SOCIAL={url:"https://falso-proyecto.supabase.co",clave:"sb_publishable_prueba"};',headers={'content-type':'text/javascript'})
        await o.route(S.ORI+'/**',S.serve); await o.route(S.ORI+'/social-config.js',cfg)
        po=await o.new_page(); ws=[]; po.on('websocket',lambda w: ws.append(w.url[:90])); await po.goto(S.ORI+'/plaza.html'); await po.wait_for_timeout(6000)
        print('en línea: supabase', await po.evaluate("typeof supabase"), 'ws', ws[:2], 'aviso oculto', await po.evaluate("document.querySelector('.plz-modo').hidden"), 'estado', await po.evaluate("__plaza.estado()"))
        print('errores', [e for e in errs][:8])
        await b.close()
asyncio.run(main())
