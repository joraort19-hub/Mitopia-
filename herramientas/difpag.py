import asyncio,importlib.util,json
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
def dif(a,b,p=''):
    out=[]
    if isinstance(a,dict) and isinstance(b,dict):
        for k in set(a)|set(b):
            out+=dif(a.get(k),b.get(k),p+'.'+k)
    elif isinstance(a,list) and isinstance(b,list) and len(a)==len(b):
        for i,(x,y) in enumerate(zip(a,b)): out+=dif(x,y,p+'[%d]'%i)
    elif a!=b: out.append(p)
    return out
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(service_workers='block',storage_state='/tmp/estado.json'); await ctx.route(S.ORI+'/**',S.serve)
        pg=await ctx.new_page(); await pg.goto(S.ORI+'/index.html'); await pg.wait_for_timeout(3000)
        G="JSON.stringify(MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')))"
        prev=json.loads(await pg.evaluate(G))
        for n in ['mapa.html','criatura.html','mochila.html','region-bosque.html','juegos.html','index.html','diarias.html','tiendas.html']:
            await pg.wait_for_timeout(1500); await pg.goto(S.ORI+'/'+n); await pg.wait_for_timeout(3000)
            cur=json.loads(await pg.evaluate(G)); print(n, sorted(set(dif(prev,cur)))); prev=cur
        await b.close()
asyncio.run(main())
