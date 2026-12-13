"""Pasadas de revisión: cada página × ancho × sesión × hora del día. Errores JS, consola, peticiones fallidas, imágenes rotas, desbordes; y pasa el ratón por cada zona de los mapas."""
import asyncio,sys,importlib.util,json,pathlib,time
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
pages=sorted(f.name for f in S.ROOT.glob('*.html'))
MATRIZ=[(w,est,tz) for w in (1280,390) for est in ('-','/tmp/estado_pets.json') for tz in ('America/Mexico_City','Asia/Tokyo')]
res={'cargas':0,'zonas':0,'fallos':[]}
async def corre(p,w,est,tz):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    kw=dict(viewport={'width':w,'height':860},service_workers='block',timezone_id=tz)
    if est!='-': kw['storage_state']=est
    ctx=await b.new_context(**kw); await ctx.route(S.ORI+'/**',S.serve)
    sem=asyncio.Semaphore(6)
    async def una(n):
        async with sem:
            pg=await ctx.new_page(); e=[]
            pg.on('pageerror',lambda x:e.append('PE '+str(x)[:160]))
            pg.on('console',lambda m: m.type=='error' and e.append('CE '+m.text[:160]))
            pg.on('requestfailed',lambda r: e.append('RF '+r.url[-70:]))
            pg.on('response',lambda r: r.status>=400 and e.append('%d %s'%(r.status,r.url[-70:])))
            try:
                await pg.goto(S.ORI+'/'+n,timeout=40000); await pg.wait_for_timeout(1800)
                d=await pg.evaluate("""()=>({ov:document.documentElement.scrollWidth-innerWidth,
                  bad:[...document.images].filter(i=>i.complete&&i.src&&!i.naturalWidth).map(i=>i.src.slice(-50)),
                  bg:[...document.querySelectorAll('[style*="url("]')].map(x=>(x.getAttribute('style').match(/url\\(([^)]+)\\)/)||[])[1]).filter(Boolean).slice(0,400),
                  areas:document.querySelectorAll('area').length})""")
                if d['ov']>2: e.append('OV %d'%d['ov'])
                if d['bad']: e.append('IMG '+','.join(d['bad'][:3]))
                for u in set(d['bg']):
                    u=u.strip('"').strip("'")
                    if u.startswith('img/') and not (S.ROOT/u.split('?')[0]).exists(): e.append('BG '+u)
                if d['areas'] and w==1280:
                    # pasa el ratón por cada zona y revisa que la etiqueta quede cerca de la zona
                    n_ar=await pg.evaluate("document.querySelectorAll('area').length")
                    for i in range(n_ar):
                        r=await pg.evaluate("""(i)=>{const a=document.querySelectorAll('area')[i];const im=document.querySelector('img[usemap="#'+a.parentNode.name+'"]');if(!im)return null;
                          im.scrollIntoView({block:'center'});const R=im.getBoundingClientRect();const k=R.width/(+im.dataset.w||im.naturalWidth||R.width);const c=a.coords.split(',').map(Number);
                          let xs=[],ys=[];for(let j=0;j<c.length;j+=2){xs.push(c[j]);ys.push(c[j+1])}
                          let x,y; if(a.shape==='rect'){x=(c[0]+c[2])/2;y=(c[1]+c[3])/2}else{x=xs.reduce((s,v)=>s+v)/xs.length;y=ys.reduce((s,v)=>s+v)/ys.length}
                          return {x:R.left+x*k,y:R.top+y*k,href:a.getAttribute('href'),sil:a.dataset.sil||''}}""",i)
                        if not r: continue
                        await pg.mouse.move(r['x'],r['y']); await pg.wait_for_timeout(120)
                        q=await pg.evaluate("""(p)=>{const t=[...document.querySelectorAll('.etq')].filter(e=>e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).opacity!=='0');
                          return t.map(e=>{const r=e.getBoundingClientRect();return Math.hypot(r.left+r.width/2-p.x,r.top+r.height/2-p.y)})}""",r)
                        res['zonas']+=1
                        if any(dd>420 for dd in q): e.append('ETQ lejos zona %d %s'%(i,r['href']))
                        if r['sil'] and not (S.ROOT/r['sil'].split('|')[0]).exists(): e.append('SIL falta '+r['sil'])
                        h=r['href'].split('#')[0].split('?')[0]
                        if h and not (S.ROOT/h).exists(): e.append('HREF roto '+h)
            except Exception as x: e.append('EX '+str(x)[:120])
            res['cargas']+=1
            await pg.close()
            if e: res['fallos'].append([n,w,est[-15:],tz[:4]]+e[:5])
    await asyncio.gather(*[una(n) for n in pages]); await b.close()
async def main():
    rondas=int(sys.argv[1]) if len(sys.argv)>1 else 1
    t=time.time()
    async with async_playwright() as p:
        for r in range(rondas):
            for (w,est,tz) in MATRIZ:
                await corre(p,w,est,tz)
                print('ronda',r,w,est[-12:],tz,'cargas',res['cargas'],'zonas',res['zonas'],'fallos',len(res['fallos']),'%.0fs'%(time.time()-t),flush=True)
    json.dump(res,open('/root/w/rev/paginas.json','w'),ensure_ascii=False,indent=0)
asyncio.run(main())
