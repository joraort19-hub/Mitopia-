# Prueba de v24.6: 70 piezas de autor por capas en los puestos, Únicos, familias 1 y 3 redibujadas
import asyncio,os,sys,json
sys.path.insert(0,'/root/w/volver')
from prueba import ctx_,O
from playwright.async_api import async_playwright
MUEBLES=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','portal','src','datos','muebles.json')))
ok=[];mal=[]
def chk(n,c,info=''):
  (ok if c else mal).append(n); print(('OK  ' if c else 'MAL ')+n+(' · '+str(info)[:300] if info and not c else ''))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for w in (1280,390):
      c=await ctx_(b,False,w,850,device_scale_factor=1);pg=await c.new_page();err=[];rotas=[]
      pg.on('pageerror',lambda e:err.append(str(e)[:200]));pg.on('console',lambda m:m.type=='error' and 'ERR_TUNNEL' not in m.text and err.append('console: '+m.text[:200]))
      pg.on('response',lambda r:r.status>=400 and rotas.append(r.url))
      async def ir(u,t=1300): await pg.goto(O+'/'+u);await pg.wait_for_timeout(t)
      async def ev(js): return await pg.evaluate(js)
      await ir('index.html')
      n=sum(m[0].startswith('n246_') for m in MUEBLES);chk('%d: 70 piezas nuevas'%w,n==70,n)
      # v27.2: cada pieza se vende en la tienda de su familia. Las 110, en alguna; y cada puesto enseña las suyas.
      sin=await ev('%s.filter(id=>!MITOPIA_SURTIDO.reglas.donde("pz",id).length)'%json.dumps([m[0] for m in MUEBLES if m[5].startswith('t:')]));chk('%d: ninguna pieza de autor se queda sin tienda'%w,sin==[],sin)
      for t in ['isla','dulce','coralina','aurora','oasis','draco','cempasuchil','heroes','caldera']:
        await ir('puesto.html?t='+t)
        await ev('document.querySelectorAll(".pz244 img").forEach(i=>i.loading="eager")');await pg.wait_for_timeout(700)
        r=await ev('({n:document.querySelectorAll("#surtido-dyn .pz244").length,fx:document.querySelectorAll("#surtido-dyn .pz244 img.fx244").length,rotas:[...document.querySelectorAll(".pz244 img")].filter(i=>i.complete&&i.naturalWidth===0).length})')
        k=await ev('MITOPIA_SURTIDO.reglas.hoy(MITOPIA_SURTIDO.reglas.puestoDe("%s")).giros.filter(g=>g.tipo==="pz").flatMap(g=>g.ids).length'%t)
        chk('%d: puesto %s con sus %d piezas, sin imágenes rotas'%(w,t,k),r['n']==k and k>0 and r['rotas']==0,r)
      await ir('puesto.html?t=draco')
      u=await ev('document.querySelectorAll(".pz244.rz244-un").length');chk('%d: cinco Únicos en Isla Draco'%w,u==5,u)
      if w==1280:
        await ev('(()=>{var c=MITOPIA_PRUEBAS.partida();c.coins=4e6;MITOPIA_PRUEBAS.guarda()})()')
        pid='n246_espejo_del_eclipse';m0=await ev('MITOPIA_PRUEBAS.partida().coins')
        await ir('cuarto.html?accion=mueble&id='+pid,1500);a=await ev('(document.querySelector("#aviso")||{}).textContent||""')
        m1=await ev('MITOPIA_PRUEBAS.partida().coins');chk('comprar un Único (1,500,000 MP)',a.startswith('Compraste') and m0-m1==1500000,(a,m0,m1))
        chk('el Único queda en el cuarto con su efecto',await ev('!!document.querySelector(".cuarto243 .mb24 img.fx244")'))
        await ir('cuarto.html?accion=mueble&id='+pid,1200);a=await ev('(document.querySelector("#aviso")||{}).textContent||""');chk('un Único no se compra dos veces','Ya tienes' in a,a)
        asp=next(m[7] for m in MUEBLES if m[0]=='m24_sofa_nube_de_algodon_lunar');chk('sofá nube redibujado con su nueva proporción',abs(asp-0.937)<0.01,asp)
        await ir('heraldo-2026-12.html');chk('noticia de v24.6',await ev('!!document.getElementById("n24-6")'))
        chk('pie con v24.6 o posterior',await ev('/v2(4\\.[6-9]|[5-9]\\.\\d)/.test(document.body.innerText)'))
      chk('%d: sin errores de JavaScript'%w,not err,err[:3]);chk('%d: sin archivos rotos'%w,not [u for u in rotas if 'mitopia.test' in u],rotas[:3])
      await c.close()
  print(len(ok),'OK ·',len(mal),'MAL')
asyncio.run(main())
