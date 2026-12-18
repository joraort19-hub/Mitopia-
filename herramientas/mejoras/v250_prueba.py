# Prueba de v25.0: Boti, Ardita, Melenas, Pogu, Velo y Zafir retiradas por completo; sus criaturas cambian de especie con aviso
import asyncio,sys,json,re,glob,pathlib,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');S=importlib.util.module_from_spec(sp);sp.loader.exec_module(S)
from playwright.async_api import async_playwright
R=pathlib.Path('/root/w/web/mitopia-web')
FUERA={'boti':'nebulo','ardita':'kipo','melenas':'chispita','pogu':'pompon','velo':'aullo','zafir':'zarpon'}
ok=[];mal=[]
def chk(n,c,info=''):
  (ok if c else mal).append(n); print(('OK  ' if c else 'MAL ')+n+(' · '+str(info)[:300] if info and not c else ''))
def estatico():
  d=next(R.glob('datos.*.js')).read_text(); esp=re.findall(r'"([a-z]+)":\["[^"]+","[^"]+","[^"]+","#[0-9a-f]{6}"',d)
  chk('datos: quedan 37 especies y ninguna de las seis',len(esp)==37 and not set(esp)&set(FUERA),(len(esp),set(esp)&set(FUERA)))
  m=json.loads(re.search(r'MDAT\.n22m=m;.*?\}\)\((\{.*?\})\)',d).group(1))
  chk('datos: las seis apuntan a su especie parecida',all(m.get(k)==v for k,v in FUERA.items()),m)
  chk('datos: ningún mapa viejo apunta a una especie retirada',not [k for k,v in m.items() if v in FUERA or v not in esp],[k for k,v in m.items() if v in FUERA or v not in esp])
  chk('datos: los temas no usan criaturas retiradas',not re.search(r'"cr":\[[^\]]*"(%s)"'%'|'.join(FUERA),d))
  arch=[x for sp in FUERA for x in glob.glob(str(R)+'/img/**/*%s*'%sp,recursive=True) if re.search(r'(^|[/-])%s[.-]'%sp,x)]
  chk('arte: no queda ningún archivo de las seis',not arch,arch[:5])
  sw=(R/'sw.js').read_text(); chk('sin conexión: la lista no nombra archivos de las seis',not re.search(r'img/(especies|criaturas|colorear)/[^"]*\b(%s)[.-]'%'|'.join(FUERA),sw))
  MAN=json.loads(re.search(r'const MAN=(\{.*?\});',sw,re.S).group(1)); falt=[k for k in MAN if not (R/k).exists()]
  chk('sin conexión: todo lo que lista existe',not falt,falt[:5])
  for f in ['motor/arte-w.js','motor/arte.html','motor/juegos.html','motor/motor.html']:
    t=(R/f).read_text(); mal_=[sp for sp in FUERA if '"%s":{'%sp in t or '"%s|'%sp in t]
    chk('motor %s: sin tablas de las seis'%f,not mal_,mal_)
  ad=(R/'adoptar.html').read_text(); n=len(re.findall(r'class="tarjeta cuna"',ad)); chk('adoptar: 37 tarjetas',n==37,n)
  for f in R.glob('*.html'):
    t=f.read_text()
    for sp in FUERA:
      if re.search(r'img/(especies|criaturas|colorear)/(?:[mb]-)?%s[.-]'%sp,t): chk('página %s sin imágenes de %s'%(f.name,sp),False)
  j=''.join(p.read_text(errors='ignore') for p in R.glob('juegos3d/*.js')); chk('juegos 3D: sin nombres de las seis',not re.search(r'[{,](%s):"'%'|'.join(FUERA),j))
JS='''async (jobs)=>{
 let f=document.querySelector('iframe#m250');
 if(!f){f=document.createElement('iframe');f.id='m250';f.src='motor/arte.html?modo=arte';f.style.cssText='width:300px;height:300px';document.body.appendChild(f);
  await new Promise(r=>{addEventListener('message',function h(e){if(e.data&&e.data.tipo==='listo'){removeEventListener('message',h);r()}})});}
 const out={};
 for(const [id,p] of jobs){
   out[id]=await new Promise(r=>{const h=e=>{if(e.data&&e.data.tipo==='criatura'&&e.data.id===id){removeEventListener('message',h);r(e.data.svg||'')}};addEventListener('message',h);f.contentWindow.postMessage({tipo:'criatura',id,pet:p,o:{expr:'happy',pose:'stand'}},'*');setTimeout(()=>r('TIMEOUT'),15000)});
 }
 return out;}'''
def pet(sp,paint=None):
  return {"name":sp,"species":sp,"c1":"#f4a261","c2":"#fff","c3":"#333","eye":"#333","pattern":"liso","eyes":"brillantes","mouth":"sonrisa","cheeks":True,"size":1,"build":1,"persona":"juguetona","acc":{"cabeza":"o24_corona_real"},"needs":{"h":85,"e":85,"f":85,"l":85},"growth":999,"paint":paint}
async def motor(p):
  b,ctx=await S.nuevo(p); pg=await ctx.new_page(); err=[]; f404=[]
  pg.on('pageerror',lambda e:err.append(str(e)[:200])); pg.on('response',lambda r:r.status==404 and f404.append(r.url))
  await pg.goto(S.ORI+'/404.html')
  J=[(sp,pet(sp)) for sp in FUERA]+[(sp+'-p',pet(sp,'faraon')) for sp in FUERA]+[('n-'+v,pet(v)) for v in FUERA.values()]
  for _ in range(2): Rr=await pg.evaluate(JS,J)
  chk('motor: una criatura guardada con especie retirada se dibuja (con la especie nueva)',all(v.startswith('<svg') for v in Rr.values()),[k for k,v in Rr.items() if not v.startswith('<svg')])
  L={k:re.sub(r'href="data:[^"]*"','',v) for k,v in Rr.items()}
  chk('motor: sin números rotos',not [k for k,v in L.items() if 'NaN' in v or 'undefined' in v])
  chk('motor: lleva su sombrero con el motor de atuendos',all('acc-cabeza' in Rr[sp] for sp in FUERA),[sp for sp in FUERA if 'acc-cabeza' not in Rr[sp]])
  chk('motor: sin pedir archivos que ya no existen',not [u for u in f404 if 'img/' in u],f404[:4]); chk('motor: sin errores de JavaScript',not err,err[:3])
  await b.close()
async def portal(p):
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
  for w in (1280,390):
    ctx=await b.new_context(viewport={'width':w,'height':850},service_workers='block',storage_state=json.load(open('/root/w/mejoras/v250_estado.json')))
    await ctx.route(S.ORI+'/**',S.serve); err=[]; f404=[]
    pg=await ctx.new_page(); pg.on('pageerror',lambda e:err.append(str(e)[:200])); pg.on('response',lambda r:r.status==404 and f404.append(r.url))
    async def ir(u,quita=True,t=2200):
      await pg.goto(S.ORI+'/'+u,wait_until='load'); await pg.wait_for_timeout(t)
      if quita: await pg.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(function(e){e.remove()})')
    await ir('criaturas.html',False,2600)
    st=await pg.evaluate('window.MITOPIA_V244.estado().pets.map(function(p){return [p.name,p.species,p.antes||"",p.paint||""]})')
    esperado=[['Anillos','nebulo','boti'],['Bellota','kipo','ardita'],['Canela','chispita','melenas'],['Rojito','pompon','pogu'],['Rayo','aullo','velo'],['Azulin','zarpon','zafir'],['Tilín','nebulo','tilo']]
    chk('%d: las criaturas pasan a su especie parecida y conservan nombre y pincel'%w,[x[:3] for x in st]==esperado and st[0][3]=='abuelito' and st[5][3]=='sigilo',st)
    av=await pg.evaluate('[...document.querySelectorAll(".aviso236")].map(function(e){return e.innerText}).join(" | ")')
    mia=[x for x in av.split(' | ') if 'Tu Mitpet tiene nueva especie' in x]
    chk('%d: se avisa una vez, con nombre y especie nueva'%w,len(mia)==1 and 'Anillos ahora es Nebulo' in mia[0] and 'Azulin ahora es Zarpón' in mia[0] and 'Rayo ahora es Aullo' in mia[0] and 'Tilín' not in mia[0],av[-400:])
    await ir('criaturas.html',False,2600); av=await pg.evaluate('[...document.querySelectorAll(".aviso236")].map(function(e){return e.innerText}).join(" | ")')
    chk('%d: al volver a entrar ya no se repite el aviso'%w,'nueva especie' not in av,av[-300:])
    r=await pg.evaluate('({n:document.querySelectorAll("#contenido img").length,rotas:[...document.images].filter(function(i){return i.complete&&!i.naturalWidth}).map(function(i){return i.src.slice(-50)})})')
    chk('%d: Mis criaturas dibuja a las 7 sin imágenes rotas'%w,r['n']>=7 and not r['rotas'],r)
    for i in (0,3,5):
      await ir('criatura.html?i=%d'%i); r=await pg.evaluate('[...document.images].filter(function(i){return i.complete&&!i.naturalWidth}).map(function(i){return i.src.slice(-50)})'); chk('%d: ficha de la criatura %d sin imágenes rotas'%(w,i),not r,r)
    await ir('vestidor.html?i=0'); r=await pg.evaluate('!!document.querySelector("#vestidor-dyn .dos img")'); chk('%d: el Vestidor abre con la criatura migrada'%w,r)
    await ir('adoptar.html'); n=await pg.evaluate('document.querySelectorAll("a.tarjeta.cuna").length'); chk('%d: adoptar muestra 37 especies (o el aviso de máximo)'%w,n in (0,37),n)
    await ir('especies.html'); r=await pg.evaluate('({n:document.querySelectorAll("a.mp245").length,t:(document.querySelector(".mp245-cuenta")||{}).textContent,x:["boti","ardita","melenas","pogu","velo","zafir"].filter(function(k){return document.getElementById(k)})})')
    chk('%d: la Enciclopedia tiene 37 Mitpets y ninguna de las seis'%w,r['n']==37 and '37' in (r['t'] or '') and not r['x'],r)
    await ir('especies.html#boti'); r=await pg.evaluate('document.querySelectorAll(".mpv245:not([hidden])").length'); chk('%d: un enlace viejo a #boti no abre ficha ni rompe'%w,r==0,r)
    await ir('colorear.html'); r=await pg.evaluate('[...document.querySelectorAll("#col-e option")].map(function(o){return o.value})'); chk('%d: Colorear ofrece 37 especies'%w,len(r)==37 and not set(r)&set(FUERA),len(r))
    await ir('colorear.html?e=velo'); r=await pg.evaluate('document.querySelector("#col-e").value'); chk('%d: Colorear con una especie retirada cae en una vigente'%w,r not in FUERA and bool(r),r)
    await ir('cielo.html'); t=await pg.evaluate('document.querySelector("#cielo-dyn").innerText.slice(0,80)'); chk('%d: el cielo cuenta 37 constelaciones'%w,'de 37' in t,t)
    await ir('index.html'); v=await pg.evaluate('document.body.innerText.match(/v2\\d\\.\\d/g)'); chk('%d: el pie dice v25.0 o posterior'%w,bool(v) and any(x>='v25.0' for x in v),v)
    await ir('noticias.html'); chk('%d: noticia de v25.0'%w,await pg.evaluate('!!document.getElementById("n25-0")'))
    for u in ('mapa.html','logros.html','mochila.html','isla.html','plaza.html','tablon.html'):
      await ir(u,True,1500)
    malas=[u for u in f404 if re.search(r'\.(webp|svg|png|avif|js|css)$',u.split('?')[0])]
    chk('%d: ninguna página pide un archivo que no existe'%w,not malas,malas[:5])
    chk('%d: sin errores de JavaScript'%w,not err,err[:3])
    await ctx.close()
  # con 3 criaturas: adoptar con enlace viejo
  ctx=await b.new_context(viewport={'width':1280,'height':850},service_workers='block',storage_state=json.load(open('/root/w/mejoras/v249_estado.json'))); await ctx.route(S.ORI+'/**',S.serve); pg=await ctx.new_page(); f404=[]; pg.on('response',lambda r:r.status==404 and f404.append(r.url))
  await pg.goto(S.ORI+'/adoptar.html?especie=boti#adoptar-form'); await pg.wait_for_timeout(2000)
  r=await pg.evaluate('({n:document.querySelectorAll("a.tarjeta.cuna").length,e:(document.querySelector("#ad-especie")||{}).value,img:(document.querySelector("#ad-img")||{}).src||""})')
  chk('adoptar: 37 tarjetas y un enlace viejo de adopción lleva a la especie vigente',r['n']==37 and r['e'] in ('nebulo','',None) and 'boti' not in r['img'] and not [u for u in f404 if 'img/' in u],(r,f404[:3]))
  await pg.goto(S.ORI+'/adoptar.html?especie=toString#adoptar-form'); await pg.wait_for_timeout(1500)
  r=await pg.evaluate('(document.querySelector("#adoptar-form")||{}).hidden'); chk('adoptar: una especie inventada no abre el formulario',r is True or r is None,r)
  await ctx.close(); await b.close()
async def main():
  estatico()
  async with async_playwright() as p:
    await motor(p); await portal(p)
  print('%d bien, %d mal'%(len(ok),len(mal)))
  if mal: print('MAL: '+'; '.join(mal)); sys.exit(1)
asyncio.run(main())
