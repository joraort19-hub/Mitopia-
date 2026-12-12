import asyncio,sys,importlib.util,json,pathlib,os
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
if len(sys.argv)>3: S.ROOT=pathlib.Path(sys.argv[3])
import os
if os.environ.get('ORI'): S.ORI=os.environ['ORI']
W=int(sys.argv[1]); estado=sys.argv[2]
pages=sorted(f.name for f in S.ROOT.glob('*.html'))
async def main():
    res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        kw=dict(viewport={'width':W,'height':800},service_workers='block',timezone_id='America/Mexico_City')
        if estado!='-': kw['storage_state']=estado
        ctx=await b.new_context(**kw); await ctx.route(S.ORI+'/**',S.serve)
        if os.environ.get('ONLINE'):
            async def cfg(r): await r.fulfill(status=200,body=b'window.MITOPIA_SOCIAL={url:"https://prueba.supabase.co",clave:"sb_publishable_x"};',headers={'content-type':'text/javascript'})
            async def lib(r): await r.fulfill(status=200,body=open('/root/w/prueba-nube/sb-falso.js','rb').read(),headers={'content-type':'text/javascript'})
            await ctx.route(S.ORI+'/social-config.js',cfg); await ctx.route(S.ORI+'/lib/supabase-2.120.0.js',lib)
        sem=asyncio.Semaphore(6)
        async def one(n):
            async with sem:
                pg=await ctx.new_page(); e=[]
                pg.on('pageerror',lambda x:e.append('PE '+str(x)[:140]))
                pg.on('console',lambda m: m.type=='error' and e.append('CE '+m.text[:140]))
                pg.on('response',lambda r: r.status>=400 and e.append('404 '+r.url[-60:]))
                try:
                    await pg.goto(S.ORI+'/'+n,timeout=30000); await pg.wait_for_timeout(2500)
                    d=await pg.evaluate("({aviso:!!document.querySelector('.nube-aviso'),ov:document.documentElement.scrollWidth-innerWidth,bad:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.loading!=='lazy').map(i=>i.src.slice(-40)),u:location.pathname})")
                    res.setdefault('_aviso',0)
                    if d['aviso']: res['_aviso']=res.get('_aviso',0)+1
                    if d['ov']>2: e.append('OV %d'%d['ov'])
                    if d['bad']: e.append('IMG '+','.join(d['bad'][:3]))
                except Exception as x: e.append('EX '+str(x)[:100])
                await pg.close()
                if e: res[n]=e
        await asyncio.gather(*[one(n) for n in pages])
        await b.close()
    av=res.pop('_aviso',0); print(len(pages),'páginas;',len(res),'con avisos; aviso flotante en',av)
    for k,v in sorted(res.items()): print(k,v[:4])
asyncio.run(main())
