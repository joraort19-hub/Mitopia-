import asyncio,json,sys,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
PAG=sys.argv[1]; SEL=sys.argv[2]; W=int(sys.argv[3]) if len(sys.argv)>3 else 1280
INIT="""(function(){window.__h=[];var t0=performance.now();var last='';var mira=function(){var e=document.querySelector(%s);if(e){var b=e.getBoundingClientRect();var cs=getComputedStyle(e);var k=Math.round(b.top+scrollY)+','+Math.round(b.height)+','+Math.round(b.width)+'|'+e.className+'|'+cs.backgroundImage.slice(-40)+'|'+document.documentElement.className;if(k!==last){last=k;window.__h.push([Math.round(performance.now()-t0),k])}}if(performance.now()-t0<5000)setTimeout(mira,10)};mira();
new PerformanceObserver(function(l){l.getEntries().forEach(function(e){window.__h.push([Math.round(e.startTime),'SHIFT '+e.value.toFixed(4)+' '+(e.sources||[]).map(function(s){var n=s.node;return n&&n.nodeType===1?n.tagName+'.'+n.className+' '+JSON.stringify(s.previousRect)+'->'+JSON.stringify(s.currentRect):''}).join(' ; ')])})}).observe({type:'layout-shift',buffered:true})})();"""%json.dumps(SEL)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':W,'height':860},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')))
    await ctx.add_init_script(INIT); await ctx.route(m.ORI+'/**',m.serve); pg=await ctx.new_page()
    cdp=await ctx.new_cdp_session(pg); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':120,'downloadThroughput':400000,'uploadThroughput':200000}); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    await pg.goto(m.ORI+'/'+PAG,wait_until='load'); await pg.wait_for_timeout(3000)
    if len(sys.argv)>4:
      await pg.evaluate('scrollTo(0,%s)'%sys.argv[4]); await pg.wait_for_timeout(300); await pg.reload(wait_until='load'); await pg.wait_for_timeout(3000)
    for x in await pg.evaluate('__h'): print(x)
asyncio.run(main())
