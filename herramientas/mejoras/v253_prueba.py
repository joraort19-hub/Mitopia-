# Prueba de v25.3: Croac y Zen se asoman por debajo del sombrero; gafas y máscara no más anchas que la cabeza
import asyncio,sys,json,re,os,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');S=importlib.util.module_from_spec(sp);sp.loader.exec_module(S)
import pathlib
if os.environ.get('SITIO'): S.ROOT=pathlib.Path(os.environ['SITIO'])
from playwright.async_api import async_playwright
D=json.load(open('/root/w/mejoras/v249_datos.json')); SPS=sorted(D['N25'])
N26=json.load(open('/root/w/atu2/N26.json'))
ok=[];mal=[]
def chk(n,c,info=''):
  (ok if c else mal).append(n); print(('OK  ' if c else 'MAL ')+n+(' · '+str(info)[:300] if info and not c else ''))
def pet(sp,acc,paint=None,**k):
  return dict({"name":sp,"species":sp,"c1":"#f4a261","c2":"#fff","c3":"#333","eye":"#333","pattern":"liso","eyes":"brillantes","mouth":"sonrisa","cheeks":True,"size":1,"build":1,"persona":"juguetona","acc":acc,"needs":{"h":85,"e":85,"f":85,"l":85},"growth":999,"paint":paint},**k)
COPA="o24_corona_real"; MONO="o24_monoculo_de_cuarzo_rosa"   # (v25.5) el Sombrero de copa jardín secreto ya se viste con su dibujo nuevo, sin capas a la medida: la prueba sigue con otra pieza de cabeza que sí las tiene
JS='''async (jobs)=>{
 let f=document.querySelector('iframe#m253');
 if(!f){f=document.createElement('iframe');f.id='m253';f.src='motor/arte.html?modo=arte';f.style.cssText='width:300px;height:300px';document.body.appendChild(f);
  await new Promise(r=>{addEventListener('message',function h(e){if(e.data&&e.data.tipo==='listo'){removeEventListener('message',h);r()}})});}
 const out={};
 for(const [id,p] of jobs){
   out[id]=await new Promise(r=>{const h=e=>{if(e.data&&e.data.tipo==='criatura'&&e.data.id===id){removeEventListener('message',h);r(e.data.svg||'')}};addEventListener('message',h);f.contentWindow.postMessage({tipo:'criatura',id,pet:p,o:{expr:'happy',pose:'stand'}},'*');setTimeout(()=>r('TIMEOUT'),15000)});
 }
 return out;}'''

W={"o24_gafas_del_visionario_astral":[151,872],"o24_gafas_de_aviador":[264,759],"o24_mascara_festiva":[260,810]}
PAJA="o24_sombrero_de_paja"
def caja_img(svg,q):
  """x y ancho de la capa «delante» de la pieza (la última <image> del grupo acc-q)"""
  i=[m.start() for m in re.finditer(r'<g class="acc-%s"'%q,svg)][-1]; m=re.search(r'<image[^>]*?x="([-\d.]+)"[^>]*?y="([-\d.]+)"[^>]*?width="([-\d.]+)"',svg[i:])
  return float(m.group(1)),float(m.group(3))
async def motor(p):
  b,ctx=await S.nuevo(p); pg=await ctx.new_page(); err=[]
  pg.on('pageerror',lambda e:err.append(str(e)[:200]))
  await pg.goto(S.ORI+'/404.html')
  J=[('sin-'+s,pet(s,{})) for s in ('croac','zen')]+[('cab-'+s+'-'+h,pet(s,{"cabeza":h})) for s in ('croac','zen','pelusi','mono') for h in (COPA,PAJA)]
  J+=[('cara-'+s+'-'+i,pet(s,{"cara":i})) for s in SPS for i in W]
  J+=[('pint-croac',pet('croac',{"cabeza":PAJA},'dulce')),('far-croac',pet('croac',{"cabeza":PAJA},'faraon'))]
  for _ in range(3): R=await pg.evaluate(JS,J)
  if os.environ.get('VOLCAR'): json.dump(R,open('/tmp/v253_svgs.json','w'))
  chk('motor: las %d criaturas de prueba se dibujan'%len(J),all(v.startswith('<svg') for v in R.values()),[k for k,v in R.items() if not v.startswith('<svg')])
  L={k:re.sub(r'href="data:[^"]*"','',v) for k,v in R.items()}
  rotos=[k for k,v in L.items() if 'NaN' in v or 'undefined' in v]
  chk('motor: ningún número roto (NaN/undefined)',not rotos,rotos[:5])
  ya=[k for k in R if k.startswith('cab-') and k.split('-')[1] in ('croac','zen')]
  fal=[k for k in ya if 'n26-asoma' not in R[k] or R[k].index('n26-asoma')<R[k].rindex('acc-cabeza')]
  chk('motor: Croac y Zen con sombrero dibujan sus ojos encima del sombrero (%d casos)'%len(ya),not fal,fal)
  chk('motor: la capa de ojos trae el dibujo (no vacía)',all(re.search(r'class="n26-asoma"><image href="data:image/webp;base64,.{200}',R[k]) for k in ya))
  chk('motor: sin sombrero, Croac y Zen no llevan capa extra',all('n26-asoma' not in R['sin-'+s] for s in ('croac','zen')))
  otros=[k for k in R if k.startswith('cab-') and k.split('-')[1] in ('pelusi','mono') and 'n26-asoma' in R[k]]
  chk('motor: las demás especies no llevan capa extra',not otros,otros)
  chk('motor: con pincel, los ojos que se asoman llevan el mismo recoloreo',re.search(r'class="n26-asoma"><image [^>]*filter="url\(#n\d+r\)"',L['pint-croac']) is not None)
  chk('motor: Faraón sigue sin sombrero (y sin capa extra)','n26-asoma' not in R['far-croac'] and 'acc-cabeza' not in R['far-croac'])
  # ancho: la parte que se usa de gafas y máscara no pasa del ancho de la cabeza (+4 %)
  anchos=[]
  for s in SPS:
    c=D['N25'][s]['c']
    for i,w in W.items():
      x,wd=caja_img(L['cara-'+s+'-'+i],'cara'); F=N26[i]; k=wd/F['d'][2]
      util=(w[1]-w[0])*k
      if util>c[2]*1.04+.6: anchos.append((s,i[4:12],round(util,1),c[2]))
  chk('motor: en las %d especies gafas y máscara no son más anchas que la cabeza'%len(SPS),not anchos,anchos[:6])
  fuera=[]
  for s in SPS:
    c=D['N25'][s]['c']; hl=c[0]-c[2]*.52-1; hr=c[0]+c[2]*.52+1
    x,wd=caja_img(L['cara-'+s+'-o24_gafas_de_aviador'],'cara'); k=wd/N26['o24_gafas_de_aviador']['d'][2]; d0=N26['o24_gafas_de_aviador']['d'][0]
    esp='scale(-1 1)' in L['cara-'+s+'-o24_gafas_de_aviador'][L['cara-'+s+'-o24_gafas_de_aviador'].rindex('acc-cara'):][:900]
    a=x+(264-d0)*k; z=x+(759-d0)*k
    if esp: a,z=x+wd-(759-d0)*k,x+wd-(264-d0)*k
    if s=='mono' and (a<hl or z>hr): fuera.append((s,round(a,1),round(z,1),hl,hr))
  chk('motor: las gafas de aviador de Mono quedan dentro de su cabeza',not fuera,fuera)
  chk('motor: sin errores de JavaScript',not err,err[:3])
  await b.close()
def archivos():
  R_=str(S.ROOT)
  fal=[f for f in ('croac-asoma.webp','zen-asoma.webp') if not os.path.exists(R_+'/img/especies/'+f)]
  chk('archivos: capas de ojos de Croac y Zen en img/especies',not fal,fal)
  bad=[f for f in ('motor/arte.html','motor/arte-w.js','motor/juegos.html','motor/motor.html') if open(R_+'/'+f).read().count('/*v253*/')!=1]
  chk('archivos: el arreglo v25.3 va una vez en los 4 motores',not bad,bad)
async def main():
  archivos()
  async with async_playwright() as p: await motor(p)
  print('\n%d bien, %d mal'%(len(ok),len(mal))); sys.exit(1 if mal else 0)
asyncio.run(main())
