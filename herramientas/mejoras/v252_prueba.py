# Prueba de v25.2: atuendos «ya puestos» de JROV (bloque N26: capa delante y capa detrás)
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
 let f=document.querySelector('iframe#m252');
 if(!f){f=document.createElement('iframe');f.id='m252';f.src='motor/arte.html?modo=arte';f.style.cssText='width:300px;height:300px';document.body.appendChild(f);
  await new Promise(r=>{addEventListener('message',function h(e){if(e.data&&e.data.tipo==='listo'){removeEventListener('message',h);r()}})});}
 const out={};
 for(const [id,p] of jobs){
   out[id]=await new Promise(r=>{const h=e=>{if(e.data&&e.data.tipo==='criatura'&&e.data.id===id){removeEventListener('message',h);r(e.data.svg||'')}};addEventListener('message',h);f.contentWindow.postMessage({tipo:'criatura',id,pet:p,o:{expr:'happy',pose:'stand'}},'*');setTimeout(()=>r('TIMEOUT'),15000)});
 }
 return out;}'''
def grupos(svg,q): return [m.start() for m in re.finditer(r'<g class="acc-%s"'%q,svg)]
def cuerpo(svg):
  """dónde va la ilustración de la especie: el primer <use> del dibujo después de <defs>"""
  i=svg.index('</defs>'); m=re.search(r'<use href="#n\d+i"',svg[i:]); return i+m.start() if m else -1
async def motor(p):
  b,ctx=await S.nuevo(p); pg=await ctx.new_page(); err=[]
  pg.on('pageerror',lambda e:err.append(str(e)[:200]))
  await pg.goto(S.ORI+'/404.html')
  J=[('0-'+s,pet(s,{})) for s in SPS]+[('c-'+s,pet(s,{"cabeza":COPA,"cara":MONO})) for s in SPS]
  J+=[('pieza-'+i,pet('pelusi',{"cabeza" if F['k']=='c' else "cara":i})) for i,F in N26.items()]
  J+=[('faraon',pet('zig',{"cabeza":COPA,"cara":MONO},'faraon')),('navidad',pet('pelusi',{"cabeza":COPA,"cara":MONO},'navideno')),
      ('pipin',pet('pipin',{"cabeza":COPA,"cara":MONO})),('tinte',pet('pelusi',{"cabeza":COPA},tinte={"cabeza":90})),('vieja',pet('pelusi',{"cabeza":"mago"}))]
  for _ in range(3): R=await pg.evaluate(JS,J)
  if os.environ.get('VOLCAR'): json.dump(R,open('/tmp/v252_svgs.json','w'))
  chk('motor: las %d criaturas de prueba se dibujan'%len(J),all(v.startswith('<svg') for v in R.values()),[k for k,v in R.items() if not v.startswith('<svg')])
  L={k:re.sub(r'href="data:[^"]*"','',v) for k,v in R.items()}; rotos=[k for k,v in L.items() if 'NaN' in v or 'undefined' in v]
  chk('motor: ningún número roto (NaN/undefined) en los SVG',not rotos,rotos[:5])
  fal=[i for i,F in N26.items() if len(grupos(R['pieza-'+i],'cabeza' if F['k']=='c' else 'cara'))!=(2 if F['t'] else 1)]
  chk('motor: las %d piezas nuevas se dibujan con sus capas (delante y, si tiene, detrás)'%len(N26),not fal,fal)
  mal_orden=[]
  for s in SPS:
    if s=='pipin': continue
    v=L['c-'+s]; g=grupos(v,'cabeza'); j=cuerpo(v)
    if len(g)!=2 or j<0 or not (g[0]<j<g[1]): mal_orden.append((s,len(g),j))
  chk('motor: en las 36 especies la capa «detrás» queda detrás del cuerpo y la de «delante» encima',not mal_orden,mal_orden[:4])
  sinc=[s for s in SPS if not grupos(R['c-'+s],'cara')]
  chk('motor: el monóculo se dibuja en las %d especies'%len(SPS),not sinc,sinc)
  der=[s for s in SPS if D['N25'][s].get('f',0)>0 and s!='pipin']; izq=[s for s in SPS if D['N25'][s].get('f',0)<=0 and s!='pipin']
  esp=lambda s:'scale(-1 1)' in re.search(r'<g class="acc-cabeza"[^>]*>(.*?)</g>',L['c-'+s][grupos(L['c-'+s],'cabeza')[-1]:],re.S).group(1)
  chk('motor: las especies que miran a la derecha llevan el dibujo en espejo (%d)'%len(der),all(esp(s) for s in der),[s for s in der if not esp(s)])
  chk('motor: las que miran a la izquierda o de frente no',not any(esp(s) for s in izq),[s for s in izq if esp(s)])
  chk('motor: Faraón sigue sin sombrero ni monóculo',not grupos(R['faraon'],'cabeza') and not grupos(R['faraon'],'cara'))
  chk('motor: Navidad quita el sombrero y deja el monóculo',not grupos(R['navidad'],'cabeza') and grupos(R['navidad'],'cara'))
  chk('motor: Pipín no se pone sombrero (su dibujo ya trae gorro)',not grupos(R['pipin'],'cabeza') and grupos(R['pipin'],'cara'))
  chk('motor: el tinte de la pieza se conserva en las dos capas',R['tinte'].count('hue-rotate(90deg)')==2)
  chk('motor: las piezas viejas siguen con su colocación (mago)',len(grupos(R['vieja'],'cabeza'))==1)
  chk('motor: sin errores de JavaScript',not err,err[:3])
  await b.close()
def archivos():
  P=str(S.ROOT)+'/img/objetos/puestos/'; fal=[f for i,F in N26.items() for f in [i+'-d.webp']+([i+'-t.webp'] if F['t'] else []) if not os.path.exists(P+f)]
  chk('archivos: las capas de las %d piezas están en img/objetos/puestos'%len(N26),not fal,fal)
  bad=[f for f in ('motor/arte.html','motor/arte-w.js','motor/juegos.html','motor/motor.html') if open(str(S.ROOT)+'/'+f).read().count('/*N26<*/')!=1]
  chk('archivos: el bloque N26 va una vez en los 4 motores',not bad,bad)
async def main():
  archivos()
  async with async_playwright() as p: await motor(p)
  print('\n%d bien, %d mal'%(len(ok),len(mal))); sys.exit(1 if mal else 0)
asyncio.run(main())
