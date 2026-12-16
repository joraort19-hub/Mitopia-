"""Auditoría de acciones: en cada página toca hasta N botones (comprar, alimentar, girar, pestañas, abrir/cerrar ventanas)
y mide que nada brinque: scroll quieto, el botón tocado (o lo que quedó en su lugar) sin moverse, sin corrimiento horizontal
al abrir ventanas, sin errores de JS.
uso: acciones.py ancho salida.json [patrón] [max_botones=8]"""
import asyncio,json,sys,glob,os,re,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
W=int(sys.argv[1]); OUT=sys.argv[2]; PAT=sys.argv[3] if len(sys.argv)>3 else '*.html'; NB=int(sys.argv[4]) if len(sys.argv)>4 else 8
PAGS=sorted(set(os.path.basename(f) for pt in PAT.split(',') for f in glob.glob('/root/w/web/mitopia-web/'+pt))); PAGS=[p for p in PAGS if p not in ('mando.html',)]
MALO=re.compile(r'salir|eliminar|borrar|cerrar sesi|reiniciar|olvidar|bloquear|suspender|vender todo|denunciar|reportar',re.I)
INIT="""(function(){window.__sh=[];new PerformanceObserver(function(l){l.getEntries().forEach(function(e){window.__sh.push([Math.round(e.startTime),+e.value.toFixed(4),e.hadRecentInput?1:0,(e.sources||[]).slice(0,2).map(function(s){var n=s.node;return n&&n.nodeType===1?(n.tagName+'.'+String(n.className||'').slice(0,30)+'#'+(n.id||''))+' '+Math.round(s.previousRect.top)+'→'+Math.round(s.currentRect.top)+' x'+Math.round(s.previousRect.left)+'→'+Math.round(s.currentRect.left):''})])})}).observe({type:'layout-shift',buffered:true});})();"""
CAND="""(n)=>{var path=function(e){var p=[];while(e&&e.nodeType===1&&e!==document.body){var i=1,s=e;while(s=s.previousElementSibling)i++;p.unshift(e.tagName.toLowerCase()+':nth-child('+i+')');e=e.parentElement}return 'body>'+p.join('>')};
 var v=[].slice.call(document.querySelectorAll('main button, main [role=button], main input[type=button], main .boton:not(a[href]), main summary, main [role=tab], #contenido button, .contenido button, button'));
 var vis=v.filter(function(e,i){if(v.indexOf(e)!==i)return false;if(e.closest('header,nav,.barra-piel,#lateral,.pie,footer,.dlg,#ambulante,.migas,.avisos236,.guia236,aside'))return false;if(e.disabled)return false;var b=e.getBoundingClientRect();if(b.width<8||b.height<8)return false;var cs=getComputedStyle(e);if(cs.visibility==='hidden')return false;return true});
 var vistos={},o=[];vis.forEach(function(e){var t=(e.innerText||e.value||e.getAttribute('aria-label')||e.title||'').trim().slice(0,40);var k=t.replace(/[0-9.,]+/g,'#')+'|'+e.className;if(vistos[k])return;vistos[k]=1;o.push([path(e),t,k])});return o.slice(0,n)}"""
DBG='''(function(){window.__L=[];var w=function(o,n){var f=o[n];o[n]=function(){__L.push(n+' y='+Math.round(scrollY)+' '+(new Error().stack||'').split('\\n').slice(2,4).join(' / ').slice(0,200));return f.apply(this,arguments)}};w(window,'scrollTo');w(window,'scroll');w(window,'scrollBy');w(Element.prototype,'scrollIntoView');w(HTMLElement.prototype,'focus');addEventListener('scroll',function(){__L.push('scroll '+Math.round(scrollY))})})();'''
async def una(ctx,pag,res):
  pg=await ctx.new_page(); r=[]; errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
  pg.on('console',lambda msg: msg.type=='error' and 'Failed to load resource' not in msg.text and errs.append(msg.text[:160]))
  try:
    cdp=await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':2})
    await pg.goto(m.ORI+'/'+pag,wait_until='load',timeout=60000); await pg.wait_for_timeout(1800)
    await pg.evaluate('document.querySelectorAll(".dlg").forEach(function(e){e.remove()})')
    # la guía de Don Sabio se oculta antes de medir (es de primera vez)
    await pg.evaluate('()=>{[].forEach.call(document.querySelectorAll("button"),function(b){if(/Ocultar la gu/.test(b.innerText))b.click()})}'); await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelectorAll(\".avisos236\").forEach(function(e){e.remove()})")
    hechos=0; prob=set()
    for vuelta in range(NB*3):
      if hechos>=NB: break
      if not pg.url.endswith(pag) and pag not in pg.url:
        await pg.goto(m.ORI+'/'+pag,wait_until='load',timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate('document.querySelectorAll(".dlg").forEach(function(e){e.remove()})')
      cands=await pg.evaluate(CAND,60)
      cs=[c for c in cands if c[2] not in prob and not MALO.search(c[1])]
      if not cs: break
      sel,txt,key=cs[0]; prob.add(key)
      el=await pg.query_selector(sel)
      if not el: continue
      try:
        if not await el.is_visible(): continue
      except Exception: continue
      await pg.evaluate('s=>{var e=document.querySelector(s);var b=e.getBoundingClientRect();scrollBy(0,b.top-innerHeight*0.55)}',sel); await pg.wait_for_timeout(350)
      st=await pg.evaluate('''s=>{window.__sh=[];var e=document.querySelector(s);var b=e.getBoundingClientRect();var mn=document.querySelector('main')||document.body;
        window.__ys=[];var t0=performance.now();var f=function(){__ys.push([Math.round(performance.now()-t0),Math.round(scrollY)]);if(performance.now()-t0<1800)requestAnimationFrame(f)};requestAnimationFrame(f);
        var h=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);var tapa=h&&!e.contains(h)&&!h.contains(e)?(h.tagName+'.'+String(h.className).slice(0,40)+' < '+(h.parentElement?h.parentElement.className:'')):'';return {tapa:tapa,y:Math.round(scrollY),top:Math.round(b.top),left:Math.round(mn.getBoundingClientRect().left),url:location.href,dlg:document.querySelectorAll('.dlg,[role=dialog]:not([hidden])').length}}''',sel)
      hechos+=1; nav=False
      try:
        async with pg.expect_navigation(timeout=900) as nv: await el.click(timeout=2000)
        nav=True
      except Exception: pass
      if nav or pg.url!=st['url']:
        await pg.wait_for_timeout(2600)
        try: tn=await pg.evaluate('s=>{var e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top):null}',sel)
        except Exception: tn=None
        try: dd=await pg.evaluate('({cls:+__sh.filter(function(s){return !s[2]}).reduce(function(a,s){return a+s[1]},0).toFixed(4),sh:__sh.filter(function(s){return !s[2]}).slice(0,2)})')
        except Exception: dd={'cls':0,'sh':[]}
        mismo=pg.url.split('?')[0]==st['url'].split('?')[0]
        r.append({'b':txt,'nav':pg.url.replace(m.ORI,'')[:90],'cls_destino':dd['cls'],'sh':dd['sh'],'mismo':mismo,'dtop':(tn-st['top']) if (mismo and tn is not None) else None}); continue
      await pg.wait_for_timeout(1900)
      d=await pg.evaluate('''([s,y0])=>{var e=document.querySelector(s);var mn=document.querySelector('main')||document.body;
        return {y:Math.round(scrollY),top:e?Math.round(e.getBoundingClientRect().top):null,left:Math.round(mn.getBoundingClientRect().left),ys:__ys,sh:__sh,
        dlg:document.querySelectorAll('.dlg,[role=dialog]:not([hidden])').length,ov:getComputedStyle(document.documentElement).overflow+'/'+getComputedStyle(document.body).overflow}}''',[sel,st['y']])
      ys=[v[1] for v in d['ys']]; brinco=[(d['ys'][i][0],ys[i-1],ys[i]) for i in range(1,len(ys)) if abs(ys[i]-ys[i-1])>8]
      x={'tapa':st.get('tapa',''),'b':txt,'sel':sel,'dy':d['y']-st['y'],'dtop':(d['top']-st['top']) if d['top'] is not None else None,'dleft':d['left']-st['left'],'brinco':brinco[:3],
         'sh':[s for s in d['sh'] if s[1]>0.002][:3],'dlg':d['dlg']-st['dlg']}
      if d['dlg']>st['dlg']:
        # cerrar la ventana como lo haría una persona y medir que todo vuelva a su lugar
        await pg.evaluate('''()=>{var d=[].slice.call(document.querySelectorAll('.dlg,[role=dialog]:not([hidden])')).pop();var c=d&&d.querySelector('[data-cerrar],.cerrar,button[aria-label*="errar"],.x');if(c)c.click();else document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))}''')
        await pg.wait_for_timeout(700)
        await pg.evaluate('document.querySelectorAll(".dlg").forEach(function(e){e.remove()})')
        z=await pg.evaluate('()=>({y:Math.round(scrollY),left:Math.round((document.querySelector("main")||document.body).getBoundingClientRect().left)})')
        x['cierre_dy']=z['y']-st['y']; x['cierre_dleft']=z['left']-st['left']
      if os.environ.get('DBG'): x['L']=await pg.evaluate('__L.slice(-14)')
      r.append(x)
  except Exception as e: r.append({'fallo':str(e)[:200]})
  res[pag]={'acc':r,'err':errs[:6]}; await pg.close()
async def main():
  res={}
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    q=list(PAGS)
    async def obrero():
      ctx=await b.new_context(viewport={'width':W,'height':860 if W>600 else 780},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')),**({'is_mobile':True,'has_touch':True,'device_scale_factor':2} if W<600 else {}))
      await ctx.add_init_script(INIT); os.environ.get('DBG') and await ctx.add_init_script(DBG); await ctx.route(m.ORI+'/**',m.serve)
      while q: await una(ctx,q.pop(0),res)
    await asyncio.gather(*[obrero() for _ in range(int(os.environ.get('OBREROS','3')))])
  json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=0)
  mal=0;n=0
  for k,v in sorted(res.items()):
    prob=[]
    if v['err']: prob.append('errores JS %s'%v['err'][:2])
    for a in v['acc']:
      if a.get('fallo'): prob.append('fallo '+a['fallo']); continue
      if 'nav' in a:
        if a.get('mismo') and 'aviso=' in a['nav'] and (a.get('dtop') is None or abs(a['dtop'])>24): prob.append('«%s» vuelve a la misma página pero no en su lugar (botón %s px)'%(a['b'][:30],a.get('dtop')))
        if a.get('cls_destino',0)>0.01: prob.append('«%s» → %s: CLS al llegar %s %s'%(a['b'][:30],a['nav'][:40],a['cls_destino'],a['sh'][:1]))
        continue
      n+=1; q=[]
      if abs(a['dy'])>8: q.append('scroll %+d'%a['dy'])
      if a['brinco']: q.append('brinco %s'%a['brinco'])
      if a['dtop'] is not None and abs(a['dtop'])>8: q.append('botón movido %+d'%a['dtop'])
      if a['dleft']: q.append('corrimiento horizontal %+d'%a['dleft'])
      if a.get('cierre_dy'): q.append('al cerrar scroll %+d'%a['cierre_dy'])
      if a.get('cierre_dleft'): q.append('al cerrar horizontal %+d'%a['cierre_dleft'])
      if q and a.get('tapa'): q.append('(el botón estaba tapado por %s)'%a['tapa'])
      if q: prob.append('«%s»: %s %s'%(a['b'][:30],', '.join(q),a['sh'][:2]))
    if prob: mal+=1; print(k,' | '.join(prob))
  print('ancho',W,'páginas',len(res),'acciones medidas',n,'páginas con algo',mal)
asyncio.run(main())
