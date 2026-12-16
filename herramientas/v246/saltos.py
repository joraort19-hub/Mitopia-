"""Auditoría de saltos: en cada página, con sesión y criaturas, red lenta y CPU lenta.
 A) carga desde arriba: CLS total (incluye todo, aun con la página oculta) y que el scroll no se mueva solo.
 B) recarga a media página: el scroll debe volver al mismo lugar, sin brincos visibles (se muestrea cada 30 ms).
uso: saltos.py ancho salida.json [patrón] [lento=1]"""
import asyncio,json,sys,glob,os,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
W=int(sys.argv[1]); OUT=sys.argv[2]; PAT=sys.argv[3] if len(sys.argv)>3 else '*.html'; LENTO=(sys.argv[4]!='0') if len(sys.argv)>4 else True
PAGS=sorted(os.path.basename(f) for f in glob.glob('/root/w/web/mitopia-web/'+PAT)); PAGS=[p for p in PAGS if p not in ('mando.html',)]
INIT="""(function(){window.__cls=0;window.__sh=[];window.__ys=[];var t0=performance.now();
new PerformanceObserver(function(l){l.getEntries().forEach(function(e){window.__cls+=e.value;window.__sh.length<5&&window.__sh.push([Math.round(e.startTime),+e.value.toFixed(4),(e.sources||[]).slice(0,1).map(function(s){var n=s.node;return n&&n.nodeType===1?(n.tagName+'.'+String(n.className||'').slice(0,30)+'#'+(n.id||'')):''})])})}).observe({type:'layout-shift',buffered:true});
var vis=function(){var c=document.documentElement.classList;return !c.contains('cargando245')};
var mira=function(){window.__ys.push([Math.round(performance.now()-t0),Math.round(scrollY),vis()?1:0]);if(performance.now()-t0<6000)setTimeout(mira,30)};mira();
})();"""
async def una(ctx,pag,res):
  pg=await ctx.new_page(); r={}
  try:
    cdp=await ctx.new_cdp_session(pg)
    if LENTO:
      await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':120,'downloadThroughput':400000,'uploadThroughput':200000})
      await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    # visita previa: los avisos de primera vez (Don Sabio, cartas, estampas) ya no cuentan como salto
    await pg.goto(m.ORI+'/'+pag,wait_until='load',timeout=60000); await pg.wait_for_timeout(1500)
    await pg.evaluate('document.querySelectorAll(".dlg").forEach(function(e){e.remove()})')
    await pg.goto(m.ORI+'/'+pag,wait_until='load',timeout=60000); await pg.wait_for_timeout(2500)
    a=await pg.evaluate('({cls:+__cls.toFixed(4),sh:__sh,ys:__ys.filter(function(v){return v[1]!==0}).slice(0,3),alto:document.documentElement.scrollHeight})')
    r['A']=a
    alto=a['alto']; vh=await pg.evaluate('innerHeight')
    if alto>vh*1.6:
      y=int(min(alto-vh-10,max(600,alto*0.45)))
      await pg.evaluate('document.querySelectorAll(".dlg").forEach(function(e){e.remove()})')
      await pg.evaluate('scrollTo(0,%d)'%y); await pg.wait_for_timeout(400); y=await pg.evaluate('Math.round(scrollY)')
      ANC='''(()=>{var path=function(e){var p=[];while(e&&e.nodeType===1&&e!==document.body){var i=1,s=e;while(s=s.previousElementSibling)i++;p.unshift(e.tagName.toLowerCase()+':nth-child('+i+')');e=e.parentElement}return 'body>'+p.join('>')};
        var o=[];[0.3,0.5,0.7].forEach(function(f){var e=document.elementFromPoint(innerWidth*0.5,innerHeight*f);if(e&&e!==document.body&&e!==document.documentElement){var b=e.getBoundingClientRect();o.push([path(e),Math.round(b.top)])}});return o})()'''
      anc=await pg.evaluate(ANC)
      await pg.reload(wait_until='load',timeout=60000); await pg.wait_for_timeout(3000)
      d=await pg.evaluate('({y:Math.round(scrollY),ys:__ys,cls:+__cls.toFixed(4),sh:__sh})')
      desp=[]
      for sel,top in anc:
        t2=await pg.evaluate('s=>{var e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top):null}',sel)
        if t2 is not None: desp.append(t2-top)
      vis=[v for v in d['ys'] if v[2]]
      # brinco visible: con la página ya visible, el scroll cambia más de 8 px entre muestras
      br=[(vis[i][0],vis[i-1][1],vis[i][1]) for i in range(1,len(vis)) if abs(vis[i][1]-vis[i-1][1])>8]
      r['B']={'antes':y,'despues':d['y'],'brincos':br[:4],'primera_visible':vis[0] if vis else None,'cls':d['cls'],'sh':d['sh'],'desp':desp}
  except Exception as e: r['fallo']=str(e)[:200]
  res[pag]=r; await pg.close()
async def main():
  res={}
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':W,'height':860 if W>600 else 780},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')),**({'is_mobile':True,'has_touch':True,'device_scale_factor':2} if W<600 else {}))
    await ctx.add_init_script(INIT); await ctx.route(m.ORI+'/**',m.serve)
    q=list(PAGS)
    async def obrero():
      while q: await una(ctx,q.pop(0),res)
    await asyncio.gather(*[obrero() for _ in range(4)])
  json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=0)
  mal=0;nB=0
  for k,v in sorted(res.items()):
    A=v.get('A',{});B=v.get('B');nB+=bool(B)
    prob=[]
    if v.get('fallo'): prob.append('fallo '+v['fallo'])
    if A.get('cls',0)>0.01: prob.append('CLS carga %s %s'%(A['cls'],A['sh'][:2]))
    if A.get('ys'): prob.append('scroll se movió solo %s'%A['ys'])
    if B:
      dd=[abs(x) for x in B.get('desp',[])]
      if dd and min(dd)>8: prob.append('recarga: el contenido que veías quedó %s px movido (scroll %d→%d)'%(B['desp'],B['antes'],B['despues']))
      if B['brincos']: prob.append('recarga: brincos visibles %s'%B['brincos'])
      if B['cls']>0.01: prob.append('CLS recarga %s %s'%(B['cls'],B['sh'][:2]))
    if prob: mal+=1; print(k,' | '.join(prob))
  print('ancho',W,'páginas',len(res),'probadas con recarga a media página',nB,'con algún problema',mal)
asyncio.run(main())
