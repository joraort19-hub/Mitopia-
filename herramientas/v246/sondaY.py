"""sondaY.py pagina ancho y : recarga en y y registra scrollY/scrollHeight cada 20 ms"""
import asyncio,json,sys,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
P=sys.argv[1];W=int(sys.argv[2]);Y=int(sys.argv[3]);LENTO=len(sys.argv)<5 or sys.argv[4]!='0'
INIT="""(function(){window.__mapa=function(){var o={};var w=function(e,d){[].forEach.call(e.children,function(c,i){var k=d+c.tagName+'.'+String(c.className).slice(0,20)+'#'+c.id+i;o[k]=Math.round(c.getBoundingClientRect().height);d.length<16&&w(c,d+'  ')})};document.body&&w(document.body,'');return o};var _st=window.scrollTo;window.scrollTo=function(a,b){window.__l=window.__l||[];__l.push(Math.round(performance.now())+':scrollTo '+b+' alto '+document.documentElement.scrollHeight+' cls '+document.documentElement.className.slice(0,60));window.__hs=window.__hs||[];__hs.push(window.__mapa());return _st.apply(window,arguments)};window.__l=window.__l||[];var t0=performance.now(),last='';var f=function(){var d=document.documentElement;if(!d){setTimeout(f,5);return}var s=Math.round(scrollY)+'/'+d.scrollHeight+'/'+(d.classList.contains('cargando245')?'H':'V');if(s!==last){__l.push(Math.round(performance.now()-t0)+':'+s);last=s}if(performance.now()-t0<5000)setTimeout(f,15)};f();
new PerformanceObserver(function(l){l.getEntries().forEach(function(e){__l.push(Math.round(e.startTime)+':SHIFT '+e.value.toFixed(4)+' '+(e.sources||[]).map(function(s){var n=s.node;return n&&n.nodeType===1?n.tagName+'.'+String(n.className).slice(0,25)+'#'+n.id+' '+Math.round(s.previousRect.y)+'>'+Math.round(s.currentRect.y)+' h'+Math.round(s.previousRect.height)+'>'+Math.round(s.currentRect.height):''}).join(' ; '))})}).observe({type:'layout-shift',buffered:true});})();"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':W,'height':860 if W>600 else 780},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')),**({'is_mobile':True,'has_touch':True,'device_scale_factor':2} if W<600 else {}))
    await ctx.add_init_script(INIT); await ctx.route(m.ORI+'/**',m.serve)
    pg=await ctx.new_page(); cdp=await ctx.new_cdp_session(pg)
    if LENTO:
      await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':120,'downloadThroughput':400000,'uploadThroughput':200000}); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    await pg.goto(m.ORI+'/'+P,wait_until='load'); await pg.wait_for_timeout(2500)
    print('primera:', (await pg.evaluate('__l'))[-6:])
    await pg.evaluate('scrollTo(0,%d)'%Y); await pg.wait_for_timeout(400); print('y antes',await pg.evaluate('[scrollY,document.documentElement.scrollHeight]'))
    await pg.reload(wait_until='load'); await pg.wait_for_timeout(3500)
    for l in await pg.evaluate('__l'): print(l[:400])
    hs=await pg.evaluate('__hs'); now=await pg.evaluate('__mapa()')
    for k in now:
      if k in hs[0] and abs(hs[0][k]-now[k])>2: print('CAMBIA',k,hs[0][k],'->',now[k])
      elif k not in hs[0] and now[k]>2: print('NUEVO',k,now[k])
asyncio.run(main())
