# Sonda: ¿un mensaje de otra página puede inyectar contenido en los motores (motor/*.html)?
import asyncio,sys,json,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');S=importlib.util.module_from_spec(sp);sp.loader.exec_module(S)
from playwright.async_api import async_playwright
C='"\'><img src=x id=inj777 onerror="window.__xss=1"><b id=inj778>x</b>'
PET={'species':'pelusi','name':'Lu'+C,'c1':'#fff'+C,'c2':C,'c3':C,'eye':C,'pattern':'liso'+C,'eyes':'redondos'+C,'mouth':'sonrisa'+C,'persona':'juguetona'+C,'acc':{'cabeza':'x'+C,'cara':C},'paint':C,'needs':{'h':80,'e':80,'f':80,'l':80},'born':0,'size':1,'build':1}
SONDA='({x:window.__xss||0,e:[...document.querySelectorAll("#inj777,#inj778")].map(n=>(n.parentElement&&(n.parentElement.id||n.parentElement.className))||"?").slice(0,4)})'
async def main():
    res=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':900,'height':700},service_workers='block'); await ctx.route(S.ORI+'/**',S.serve)
        # página atacante de otro origen que incrusta el motor
        async def ataca(r): await r.fulfill(status=200,content_type='text/html',body='<!doctype html><iframe id=f style="width:800px;height:600px"></iframe><script>window.rec=[];addEventListener("message",e=>rec.push(e.data&&e.data.tipo))</script>')
        await ctx.route('http://atacante.test/**',ataca)
        for url,msgs in [('motor/arte.html?modo=arte',[{'tipo':'criatura','id':1,'pet':PET,'o':{'expr':'happy'+C,'pose':'stand'+C}},{'tipo':'objeto','id':2,'t':'com'+C,'k':'manzana'+C}]),
                         ('motor/juegos.html?modo=juego&j=trineo',[{'tipo':'jugar','juego':'trineo','pet':PET}]),
                         ('motor/juegos.html?modo=juego&j=memoplaza',[{'tipo':'jugar','juego':'memoplaza','pet':PET}]),
                         ('motor/motor.html',[{'tipo':'criatura','id':1,'pet':PET},{'tipo':'jugar','juego':'trineo','pet':PET}])]:
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:80]))
            await pg.goto('http://atacante.test/x'); 
            await pg.evaluate('u=>{document.getElementById("f").src=u}',S.ORI+'/'+url); await pg.wait_for_timeout(6000)
            fr=[f for f in pg.frames if f.url.startswith(S.ORI)]
            if not fr: res.append((url,'no cargó incrustado')); print(url,'→ el motor no cargó dentro de otra página'); await pg.close(); continue
            for m in msgs: await pg.evaluate('m=>document.getElementById("f").contentWindow.postMessage(m,"*")',m)
            await pg.wait_for_timeout(5000)
            try: r=await fr[0].evaluate(SONDA)
            except Exception as e: r={'x':0,'e':['sin acceso: '+str(e)[:60]]}
            rec=await pg.evaluate('rec')
            print(url,'→ respuestas al atacante:',rec[:6],'| inyección:',r,'| errores:',errs[:2]); res.append((url,r,rec)); await pg.close()
        await b.close()
asyncio.run(main())
