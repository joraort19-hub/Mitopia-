import asyncio,json,sys,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
W=int(sys.argv[1]); PAGS=sys.argv[2:]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':W,'height':900 if W>600 else 800},service_workers='block',storage_state=json.load(open(__import__('os').environ.get('ESTADO','/root/w/atu/estado.json'))),**({'is_mobile':True,'has_touch':True,'device_scale_factor':2} if W<600 else {}))
    await ctx.route(m.ORI+'/**',m.serve); errs=[]
    pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.on('console',lambda msg: msg.type=='error' and errs.append(msg.text[:200]))
    for P in PAGS:
      pp,_,sel=P.partition('#')
      await pg.goto(m.ORI+'/'+pp,wait_until='load'); await pg.wait_for_timeout(2500)
      await pg.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(function(e){e.remove()})')
      nm='/root/w/atu/'+__import__('os').environ.get('PRE','v')+'-%d-%s%s.png'%(W,pp.split('.')[0].replace('?','_'),sel.replace('.','_').replace(' ','')[:20])
      if sel:
        el=await pg.query_selector(sel)
        if el: await el.scroll_into_view_if_needed(); await el.screenshot(path=nm)
        else: print('no',sel)
      else: await pg.screenshot(path=nm)
      print(nm)
    print('errores',errs[:8])
asyncio.run(main())
