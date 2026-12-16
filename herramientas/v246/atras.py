"""atras.py ancho pagina... : baja a media página, va a otra página y regresa con «atrás»; el contenido debe quedar donde estaba"""
import asyncio,json,sys,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
W=int(sys.argv[1]);PAGS=sys.argv[2:]
ANC='''(()=>{var path=function(e){var p=[];while(e&&e.nodeType===1&&e!==document.body){var i=1,s=e;while(s=s.previousElementSibling)i++;p.unshift(e.tagName.toLowerCase()+':nth-child('+i+')');e=e.parentElement}return 'body>'+p.join('>')};
 var o=[];[0.3,0.5,0.7].forEach(function(f){var e=document.elementFromPoint(innerWidth*0.5,innerHeight*f);if(e&&e!==document.body&&e!==document.documentElement){o.push([path(e),Math.round(e.getBoundingClientRect().top)])}});return o})()'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':W,'height':860 if W>600 else 780},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')),**({'is_mobile':True,'has_touch':True,'device_scale_factor':2} if W<600 else {}))
    await ctx.route(m.ORI+'/**',m.serve)
    pg=await ctx.new_page(); cdp=await ctx.new_cdp_session(pg)
    await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':120,'downloadThroughput':400000,'uploadThroughput':200000}); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    mal=0
    for P in PAGS:
      await pg.goto(m.ORI+'/'+P,wait_until='load'); await pg.wait_for_timeout(1500)
      await pg.evaluate('document.querySelectorAll(".dlg").forEach(function(e){e.remove()})')
      alto=await pg.evaluate('document.documentElement.scrollHeight-innerHeight'); y=int(alto*0.55)
      await pg.evaluate('scrollTo(0,%d)'%y); await pg.wait_for_timeout(400); anc=await pg.evaluate(ANC); y=await pg.evaluate('Math.round(scrollY)')
      await pg.goto(m.ORI+'/acerca.html',wait_until='load'); await pg.wait_for_timeout(800)
      await pg.go_back(wait_until='load'); await pg.wait_for_timeout(2500)
      y2=await pg.evaluate('Math.round(scrollY)'); d=[]
      for sel,top in anc:
        t2=await pg.evaluate('s=>{var e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top):null}',sel)
        t2 is not None and d.append(t2-top)
      ok=d and min(abs(x) for x in d)<=8
      mal+=not ok; print(P,'OK' if ok else 'MAL','scroll',y,'->',y2,'desp',d)
    print('ancho',W,'páginas',len(PAGS),'mal',mal)
asyncio.run(main())
