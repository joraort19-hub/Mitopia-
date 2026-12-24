# Prueba de v24.6: 70 piezas de autor por capas en los puestos, Únicos, familias 1 y 3 redibujadas
import asyncio,sys,json
sys.path.insert(0,'/root/w/volver')
from prueba import ctx_,O
from playwright.async_api import async_playwright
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
      n=await ev('MITOPIA_V246.mb.filter(m=>m[0].indexOf("n246_")===0).length');chk('%d: 70 piezas nuevas'%w,n==70,n)
      tot=0
      for t,k,fams in [('isla',22,3),('dulce',11,2),('coralina',11,2),('aurora',22,2),('oasis',10,1),('draco',11,2),('cempasuchil',2,1),('heroes',11,2),('caldera',10,1)]:
        await ir('puesto.html?t='+t)
        await ev('document.querySelectorAll(".pz244 img").forEach(i=>i.loading="eager")');await pg.wait_for_timeout(700)
        r=await ev('({n:document.querySelectorAll(".pz244caja .pz244").length,f:document.querySelectorAll(".pz244caja h3.fam246").length,fx:document.querySelectorAll(".pz244 img.fx244").length,rotas:[...document.querySelectorAll(".pz244 img")].filter(i=>i.complete&&i.naturalWidth===0).length})')
        tot+=r['n'];chk('%d: puesto %s con %d piezas en %d familias, todas con efecto y sin imágenes rotas'%(w,t,k,fams),r=={'n':k,'f':fams,'fx':k,'rotas':0},r)
      chk('%d: 110 piezas de autor en total'%w,tot==110,tot)
      await ir('puesto.html?t=draco')
      u=await ev('document.querySelectorAll(".pz244.rz244-un").length');chk('%d: cinco Únicos en Isla Draco'%w,u==5,u)
      if w==1280:
        await ev('(()=>{var c=MITOPIA_V244.estado();c.coins=4e6;MITOPIA_V236.guarda()})()')
        pid='n246_espejo_del_eclipse';m0=await ev('MITOPIA_V236.mp()')
        await ir('cuarto.html?accion=mueble&id='+pid,1500);a=await ev('(document.querySelector("#aviso")||{}).textContent||""')
        m1=await ev('MITOPIA_V236.mp()');chk('comprar un Único (1,500,000 MP)',a.startswith('Compraste') and m0-m1==1500000,(a,m0,m1))
        chk('el Único queda en el cuarto con su efecto',await ev('!!document.querySelector(".cuarto243 .mb24 img.fx244")'))
        await ir('cuarto.html?accion=mueble&id='+pid,1200);a=await ev('(document.querySelector("#aviso")||{}).textContent||""');chk('un Único no se compra dos veces','Ya tienes' in a,a)
        asp=await ev('MITOPIA_V246.mb.filter(m=>m[0]==="m24_sofa_nube_de_algodon_lunar")[0][7]');dibujo=await ev('new Promise(r=>{var i=new Image;i.onload=()=>r(i.naturalWidth/i.naturalHeight);i.src="img/objetos/arte/m24_sofa_nube_de_algodon_lunar.webp"})')  # v25.5 cambió el dibujo de v24.6 (0.937) por el del paquete 5: se compara con el dibujo que hay, no con un número fijo
        chk('sofá nube: la proporción de la tabla es la de su dibujo',abs(asp-dibujo)<0.01,(asp,dibujo))
        fx=await ev('Object.keys(FX244||{}).length') if await ev('typeof FX244!="undefined"') else -1
        await ir('noticias.html');chk('noticia de v24.6',await ev('!!document.getElementById("n24-6")'))
        chk('pie con v24.6 o posterior',await ev('/v2(4\\.[6-9]|[5-9]\\.\\d)/.test(document.body.innerText)'))
      chk('%d: sin errores de JavaScript'%w,not err,err[:3]);chk('%d: sin archivos rotos'%w,not [u for u in rotas if 'mitopia.test' in u],rotas[:3])
      await c.close()
  print(len(ok),'OK ·',len(mal),'MAL')
asyncio.run(main())
