import asyncio,json,sys,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
JS="""window.__LT=[];new PerformanceObserver(function(l){l.getEntries().forEach(function(e){window.__LT.push([Math.round(e.startTime),Math.round(e.duration)])})}).observe({type:'longtask',buffered:true});"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await b.new_context(viewport={'width':1280,'height':860},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')))
    await c.add_init_script(JS); await c.route(m.ORI+'/**',m.serve); pg=await c.new_page()
    for u in sys.argv[1:]:
      for k in range(2):
        await pg.goto(m.ORI+'/'+u); await pg.wait_for_timeout(1500)
        d=await pg.evaluate("()=>{var t=performance.getEntriesByType('navigation')[0];var fcp=performance.getEntriesByName('first-contentful-paint')[0];return [u=location.pathname,Math.round(t.responseEnd),Math.round(t.domInteractive),Math.round(t.domContentLoadedEventStart),Math.round(t.domContentLoadedEventEnd),Math.round(t.loadEventEnd),fcp&&Math.round(fcp.startTime),window.__LT]}")
        print(d)
asyncio.run(main())
