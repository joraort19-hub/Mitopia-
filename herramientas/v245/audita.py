"""Auditoría de páginas: imágenes deformadas o rotas, saltos de diseño (CLS), errores JS y tiempos.
uso: audita.py ancho salida.json [patrón]"""
import asyncio,json,sys,glob,os,importlib.util,time
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
W=int(sys.argv[1]); OUT=sys.argv[2]; PAT=sys.argv[3] if len(sys.argv)>3 else '*.html'
PAGS=sorted(os.path.basename(f) for f in glob.glob('/root/w/web/mitopia-web/'+PAT))
PAGS=[p for p in PAGS if p not in ('mando.html',)]
INIT="""window.__cls=0;window.__shifts=[];new PerformanceObserver(function(l){l.getEntries().forEach(function(e){if(!e.hadRecentInput){window.__cls+=e.value;window.__shifts.length<6&&window.__shifts.push([Math.round(e.startTime),+e.value.toFixed(4),(e.sources||[]).slice(0,2).map(function(s){var n=s.node;return n&&n.nodeType===1?(n.tagName+'.'+(n.className&&n.className.baseVal===undefined?n.className:'')+'#'+(n.id||'')).slice(0,60):''})])}})}).observe({type:'layout-shift',buffered:true});"""
MIDE="""()=>{var r=[],rotas=[];document.querySelectorAll('img').forEach(function(i){var b=i.getBoundingClientRect();if(b.width<20||b.height<20)return;var cs=getComputedStyle(i);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)return;
 if(i.complete&&i.naturalWidth===0){rotas.push(i.currentSrc||i.src);return}if(!i.naturalWidth)return;var of=cs.objectFit;if(of!=='fill'&&of!=='')return;
 var pr=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),pv=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom),bw=parseFloat(cs.borderLeftWidth)*2,bh=parseFloat(cs.borderTopWidth)*2;
 var w=b.width-pr-bw,h=b.height-pv-bh;if(w<10||h<10)return;var rn=i.naturalWidth/i.naturalHeight,rr=w/h,d=rr/rn-1;if(Math.abs(d)>0.04)r.push([(i.currentSrc||i.src).replace(location.origin+'/','').slice(0,70),Math.round(w)+'x'+Math.round(h),i.naturalWidth+'x'+i.naturalHeight,+d.toFixed(2),(i.className||'')+'|'+(i.parentElement&&i.parentElement.className||'')])});
 var t=performance.getEntriesByType('navigation')[0]||{};return{def:r,rotas:rotas,cls:+window.__cls.toFixed(4),shifts:window.__shifts,dcl:Math.round(t.domContentLoadedEventEnd||0),load:Math.round(t.loadEventEnd||0),alto:document.documentElement.scrollHeight,ancho:document.documentElement.scrollWidth,y:scrollY}}"""
async def una(ctx,pag,res):
  pg=await ctx.new_page(); er=[]
  pg.on('pageerror',lambda e:er.append(str(e)[:160]))
  pg.on('console',lambda x:x.type=='error' and 'Failed to load resource' not in x.text and er.append(x.text[:160]))
  try:
    await pg.goto(m.ORI+'/'+pag,wait_until='load',timeout=30000); await pg.wait_for_timeout(1800)
    d=await pg.evaluate(MIDE); d['err']=er; res[pag]=d
  except Exception as e: res[pag]={'fallo':str(e)[:200],'err':er}
  await pg.close()
async def main():
  res={}
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':W,'height':860},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')),**({'is_mobile':True,'has_touch':True,'device_scale_factor':1} if W<600 else {}))
    await ctx.add_init_script(INIT); await ctx.route(m.ORI+'/**',m.serve)
    q=list(PAGS)
    async def obrero():
      while q: await una(ctx,q.pop(0),res)
    await asyncio.gather(*[obrero() for _ in range(4)])
  json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=0)
  mal=0
  for k,v in sorted(res.items()):
    if v.get('fallo') or v.get('def') or v.get('rotas') or v.get('err') or v.get('cls',0)>0.05 or v.get('ancho',0)>W+2:
      mal+=1; print(k, 'cls=%s'%v.get('cls'), 'ancho=%s'%v.get('ancho') if v.get('ancho',0)>W+2 else '', 'def=%s'%v.get('def')[:3] if v.get('def') else '', 'rotas=%s'%v.get('rotas')[:3] if v.get('rotas') else '', 'err=%s'%v.get('err')[:2] if v.get('err') else '', v.get('fallo',''))
  print('páginas',len(res),'con algo',mal)
asyncio.run(main())
