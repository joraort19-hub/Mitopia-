# Prueba de v24.9: atuendos bien puestos (motor N25) y aviso del Vestidor
import asyncio,sys,json,re,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');S=importlib.util.module_from_spec(sp);sp.loader.exec_module(S)
from playwright.async_api import async_playwright
D=json.load(open('/root/w/mejoras/v249_datos.json')); SPS=sorted(D['N25'])
ok=[];mal=[]
def chk(n,c,info=''):
  (ok if c else mal).append(n); print(('OK  ' if c else 'MAL ')+n+(' · '+str(info)[:300] if info and not c else ''))
def pet(sp,acc,paint=None,**k):
  return dict({"name":sp,"species":sp,"c1":"#f4a261","c2":"#fff","c3":"#333","eye":"#333","pattern":"liso","eyes":"brillantes","mouth":"sonrisa","cheeks":True,"size":1,"build":1,"persona":"juguetona","acc":acc,"needs":{"h":85,"e":85,"f":85,"l":85},"growth":999,"paint":paint},**k)
TODO={"cabeza":"o24_corona_real","cara":"o24_monoculo_de_cuarzo_rosa","cuello":"o24_medallon_solar","espalda":"e24_corazon_cielo","mano":"o24_cetro_del_soberano_solar","pies":"o24_botas_de_viajero"}
JS='''async (jobs)=>{
 let f=document.querySelector('iframe#m249');
 if(!f){f=document.createElement('iframe');f.id='m249';f.src='motor/arte.html?modo=arte';f.style.cssText='width:300px;height:300px';document.body.appendChild(f);
  await new Promise(r=>{addEventListener('message',function h(e){if(e.data&&e.data.tipo==='listo'){removeEventListener('message',h);r()}})});}
 const out={};
 for(const [id,p] of jobs){
   out[id]=await new Promise(r=>{const h=e=>{if(e.data&&e.data.tipo==='criatura'&&e.data.id===id){removeEventListener('message',h);r(e.data.svg||'')}};addEventListener('message',h);f.contentWindow.postMessage({tipo:'criatura',id,pet:p,o:{expr:'happy',pose:'stand'}},'*');setTimeout(()=>r('TIMEOUT'),15000)});
 }
 return out;}'''
def grupo(svg,q):
  m=re.search(r'<g class="acc-%s"[^>]*>'%q,svg); return m is not None
def vb(svg):
  m=re.search(r'viewBox="([^"]+)"',svg); return [float(x) for x in m.group(1).split()]
async def motor(p):
  b,ctx=await S.nuevo(p); pg=await ctx.new_page(); err=[]
  pg.on('pageerror',lambda e:err.append(str(e)[:200]))
  await pg.goto(S.ORI+'/404.html')
  J=[('paja',pet('pelusi',{"cabeza":"o24_sombrero_de_paja"})),('mago',pet('mono',{"cabeza":"mago"})),('botas',pet('pelusi',{"pies":"o24_botas_de_viajero"})),
     ('keta',pet('keta',{"pies":"o24_botas_de_viajero"})),('pipin',pet('pipin',{"cabeza":"o24_sombrero_de_paja","cuello":"o24_bufanda_de_nube_con_arcoiris","pies":"o24_botas_de_viajero"})),
     ('faraon',pet('zig',dict(TODO),'faraon')),('faraon-alas',pet('zig',{"espalda":"hada"},'faraon')),('navidad',pet('pelusi',dict(TODO),'navideno')),
     ('sinpintado',pet('aeris',dict(TODO),'navideno')),('manto',pet('brinco',{"espalda":"capa"})),('capa',pet('mono',{"espalda":"capa"})),
     ('tinte',pet('pelusi',{"cabeza":"o24_sombrero_de_paja"},tinte={"cabeza":90})),('gafas',pet('zig',{"cara":"o24_gafas_de_aviador"})),('mano',pet('mono',{"mano":"o24_cetro_del_soberano_solar"}))]
  J+=[('t-'+s,pet(s,dict(TODO))) for s in SPS]
  for _ in range(3): R=await pg.evaluate(JS,J)
  chk('motor: las %d criaturas de prueba se dibujan'%len(J),all(v.startswith('<svg') for v in R.values()),[k for k,v in R.items() if not v.startswith('<svg')])
  L={k:re.sub(r'href="data:[^"]*"','',v) for k,v in R.items()}; rotos={k:re.findall(r'.{40}(?:NaN|undefined).{20}',v)[:1] for k,v in L.items() if 'NaN' in v or 'undefined' in v}
  chk('motor: ningún número roto (NaN/undefined) en los SVG',not rotos,list(rotos.items())[:3])
  for k in ('paja','mago'):
    v=vb(R[k]); m=re.search(r'<g class="acc-cabeza"[^>]*><image [^>]*? y="(-?[\d.]+)"',R[k])
    chk('motor: el sombrero (%s) va con el motor nuevo y cabe en el marco'%k,bool(m) and float(m.group(1))>=v[1],(v,m and m.group(1)))
  chk('motor: el marco se abre hacia arriba cuando el sombrero es alto',vb(R['mago'])[1]<-40,vb(R['mago']))
  g=re.search(r'<g class="acc-pies"[^>]*>(.*?)</g>',R['botas'],re.S); n=len(re.findall('<image',g.group(1))) if g else 0
  chk('motor: una bota por pata (Pelusi enseña 3)',n==len(D['N25']['pelusi']['p'])==3,n)
  chk('motor: especie sin patas no dibuja botas',not grupo(R['keta'],'pies'))
  chk('motor: Pipín no encima gorro ni bufanda, sí botas',not grupo(R['pipin'],'cabeza') and not grupo(R['pipin'],'cuello') and grupo(R['pipin'],'pies'))
  chk('motor: Faraón no encima ninguna pieza ni mochila',not any(grupo(R['faraon'],q) for q in ('cabeza','cara','cuello','mano','pies','espalda')),[q for q in ('cabeza','cara','cuello','mano','pies','espalda') if grupo(R['faraon'],q)])
  chk('motor: Faraón conserva las alas','pintados' not in R['faraon-alas'] and ('acc-espalda' in R['faraon-alas']))
  chk('motor: Navidad quita gorro y bufanda y deja lo demás',not grupo(R['navidad'],'cabeza') and not grupo(R['navidad'],'cuello') and all(grupo(R['navidad'],q) for q in ('cara','mano','pies','espalda')))
  # v25.4: Aeris navideño ya tiene su dibujo pintado (paquete 1), así que su disfraz manda como en las demás especies
  chk('motor: Aeris navideño (ya con dibujo pintado desde v25.4) quita gorro y bufanda',not grupo(R['sinpintado'],'cabeza') and not grupo(R['sinpintado'],'cuello'))
  chk('motor: capa como manto sobre el lomo en cuatro patas',re.search(r'<use href="#n\d+cv"',R['manto']) is not None)
  chk('motor: capa colgada detrás en quien anda de pie',grupo(R['capa'],'espalda') and re.search(r'<use href="#n\d+cv"',R['capa']) is None)
  chk('motor: el tinte de la pieza se conserva','hue-rotate(90deg)' in R['tinte'])
  # desde v25.2 las 4 piezas de cara son dibujos «ya puestos» de JROV (bloque N26): ya no se recortan con la silueta
  chk('motor: las gafas se dibujan (v25.2: dibujo puesto, sin recorte)',grupo(R['gafas'],'cara') and re.search(r'<g class="acc-cara"[^>]*><g mask=',R['gafas']) is None)
  chk('motor: la pata sujeta el objeto (recorte de la pata encima)',re.search(r'<clipPath id="n\d+pm"><circle',R['mano']) is not None)
  sin=[s for s in SPS if D['N25'][s]['p'] and not grupo(R['t-'+s],'pies')]+[s for s in SPS if not all(grupo(R['t-'+s],q) for q in ('cara','mano'))]+[s for s in SPS if s!='pipin' and not all(grupo(R['t-'+s],q) for q in ('cabeza','cuello'))]
  chk('motor: en las %d especies se dibujan las 6 ranuras que les tocan'%len(SPS),not sin,sin)
  chk('motor: sin errores de JavaScript',not err,err[:3])
  await b.close()
async def portal(p):
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
  for w in (1280,390):
    ctx=await b.new_context(viewport={'width':w,'height':850},service_workers='block',storage_state=json.load(open('/root/w/mejoras/v249_estado.json')))
    await ctx.route(S.ORI+'/**',S.serve); err=[]
    pg=await ctx.new_page(); pg.on('pageerror',lambda e:err.append(str(e)[:200]))
    async def ir(u):
      await pg.goto(S.ORI+'/'+u,wait_until='load'); await pg.wait_for_timeout(2200); await pg.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(function(e){e.remove()})')
    q='({a:(document.querySelector(".aviso249")||{}).textContent||"",n:[...document.querySelectorAll("#vestidor-dyn table.tabla small.nota")].length,x:document.documentElement.scrollWidth-innerWidth,img:!!document.querySelector("#vestidor-dyn .dos img")})'
    await ir('vestidor.html?i=0'); r=await pg.evaluate(q)
    chk('%d: Vestidor sin aviso cuando todo se dibuja'%w,r['a']=='' and r['n']==0 and r['img'],r)
    await ir('vestidor.html?i=1'); r=await pg.evaluate(q)
    chk('%d: Vestidor avisa con el pincel Faraón (6 piezas guardadas)'%w,'Faraón' in r['a'] and 'guardadas' in r['a'] and r['n']==6,r)
    chk('%d: el aviso no ensancha la página'%w,r['x']<=1,r)
    await ir('vestidor.html?i=2'); r=await pg.evaluate(q)
    chk('%d: Vestidor avisa en Pipín (gorro y bufanda de su dibujo)'%w,'gorro' in r['a'] and r['n']==2,r)
    await ir('index.html'); v=await pg.evaluate('document.body.innerText.match(/v2\\d\\.\\d/g)')
    chk('%d: el pie dice v24.9 o posterior'%w,bool(v) and any(float(x[1:])>=24.9 for x in v),v)
    await ir('noticias.html'); chk('%d: noticia de v24.9'%w,await pg.evaluate('!!document.getElementById("n24-9")'))
    chk('%d: sin errores de JavaScript'%w,not err,err[:3])
    await ctx.close()
  await b.close()
async def main():
  async with async_playwright() as p:
    await motor(p); await portal(p)
  print('%d bien, %d mal'%(len(ok),len(mal))); 
  if mal: print('MAL: '+'; '.join(mal)); sys.exit(1)
asyncio.run(main())
