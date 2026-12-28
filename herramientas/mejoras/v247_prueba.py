# Prueba de v24.7: iconos, escudos, medallas y moneda de JROV; avisos flotantes; acciones sin brincos; especiales solo en el Bazar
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
      async def ir(u,t=1500): await pg.goto(O+'/'+u);await pg.wait_for_timeout(t);await pg.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(e=>e.remove())')
      async def ev(js): return await pg.evaluate(js)
      await ir('index.html')
      r=await ev('(()=>{var v=[...document.querySelectorAll(".ic")].filter(e=>e.offsetWidth);var con=v.filter(e=>/img\\/ic\\//.test(getComputedStyle(e).backgroundImage));return [v.length,con.length]})()')
      chk('%d: iconos a color de JROV en la página (%s)'%(w,r),r[1]>=5 and r[1]>=r[0]*0.8,r)
      await ir('misiones.html')
      r=await ev('({n:document.querySelectorAll(".sellos236 li.esc247").length,h:[...new Set([...document.querySelectorAll(".sellos236 li.esc247 span.capa247")].map(e=>Math.round(e.getBoundingClientRect().height)))]})')
      chk('%d: 14 escudos de antigüedad, todos del mismo alto'%w,r['n']==14 and len(r['h'])==1,r)
      await ir('logros.html')
      r=await ev('({m:document.querySelectorAll(".logro236 .med247").length,l:document.querySelectorAll(".logro236").length,rg:document.querySelectorAll(".rangos247 li, .rangos247 > *").length})')
      chk('%d: cada logro con su medalla de JROV y franja de rangos'%w,r['m']==r['l'] and r['l']>=14 and r['rg']>=5,r)
      await ir('pasaporte.html')
      r=await ev('document.querySelectorAll("img.pas247").length');chk('%d: 12 medallas del pasaporte (8 de v24.7 + 4 de v25.4)'%w,r==12,r)
      # aviso que llega con la página a la vista: flota, no empuja
      await ir('foto.html')
      y=await ev('(()=>{var b=[...document.querySelectorAll("button")].find(x=>/Guardar foto/.test(x.innerText));b.scrollIntoView({block:"center"});return [Math.round(scrollY),Math.round(b.getBoundingClientRect().top)]})()')
      await pg.wait_for_timeout(300);y=await ev('(()=>{var b=[...document.querySelectorAll("button")].find(x=>/Guardar foto/.test(x.innerText));return [Math.round(scrollY),Math.round(b.getBoundingClientRect().top)]})()')
      await ev('[...document.querySelectorAll("button")].find(x=>/Guardar foto/.test(x.innerText)).click()');await pg.wait_for_timeout(700)
      r=await ev('(()=>{var a=document.getElementById("aviso"),b=[...document.querySelectorAll("button")].find(x=>/Guardar foto/.test(x.innerText)),q=a.getBoundingClientRect();return {rincon:!!a.closest("#rincon-avisos"),vis:!a.hidden&&q.top>=0&&q.bottom<=innerHeight,y:Math.round(scrollY),t:Math.round(b.getBoundingClientRect().top)}})()')
      chk('%d: «Foto guardada» flota a la vista y nada se mueve'%w,r['rincon'] and r['vis'] and r['y']==y[0] and abs(r['t']-y[1])<=2,(y,r))
      await pg.wait_for_timeout(7200);chk('%d: el aviso se va solo'%w,await ev('document.getElementById("aviso").hidden'))
      # acción que vuelve a la misma página: te deja donde estabas
      await ev('(()=>{var c=MITOPIA_PRUEBAS.partida();c.inv.manzana=(c.inv.manzana|0)+4;MITOPIA_PRUEBAS.guarda()})()')
      await ir('cocina.html')
      t0=await ev('(()=>{var b=[...document.querySelectorAll("button")].find(x=>/A la olla/.test(x.innerText));var s=b.form;s.querySelector("[name=a]").value="manzana";s.querySelector("[name=b]").value="manzana";scrollTo(0,0);var r=b.getBoundingClientRect();scrollBy(0,r.top-innerHeight*0.6);return Math.round(b.getBoundingClientRect().top)})()')
      await pg.wait_for_timeout(300)
      async with pg.expect_navigation(): await ev('[...document.querySelectorAll("button")].find(x=>/A la olla/.test(x.innerText)).click()')
      await pg.wait_for_timeout(2200)
      r=await ev('(()=>{var b=[...document.querySelectorAll("button")].find(x=>/A la olla/.test(x.innerText));var a=document.getElementById("aviso");return {t:b?Math.round(b.getBoundingClientRect().top):null,av:a.textContent,pos:getComputedStyle(a).position}})()')
      chk('%d: cocinar te deja donde estabas (botón %s → %s)'%(w,t0,r['t']),r['t'] is not None and abs(r['t']-t0)<=4,r)
      chk('%d: Manzana + Manzana ya no da Ambrosía ni Néctar'%w,'Manzana' in r['av'] and not any(k in r['av'] for k in ('= Ambrosía.','= Néctar')),r['av'])
      # ventana de temas: abrir y cerrar no mueve la página
      await ir('ajustes.html')
      y0=await ev('(()=>{var b=[...document.querySelectorAll("main button")].find(x=>/Cambiar tema del portal/.test(x.innerText));b.scrollIntoView({block:"center"});return Math.round(scrollY)})()');await pg.wait_for_timeout(300);y0=await ev('Math.round(scrollY)')
      await ev('[...document.querySelectorAll("main button")].find(x=>/Cambiar tema del portal/.test(x.innerText)).click()');await pg.wait_for_timeout(500)
      y1=await ev('Math.round(scrollY)');await ev('document.querySelector(".piel-modal .cerrar").click()');await pg.wait_for_timeout(400);y2=await ev('Math.round(scrollY)')
      chk('%d: la ventana de temas abre y cierra sin mover la página'%w,y0==y1==y2,(y0,y1,y2))
      if w==390:
        await ir('isla.html')
        r=await ev('(()=>{var m=document.querySelector(".mapa.isla-m"),b=document.getElementById("isla-zoom");b.scrollIntoView({block:"center"});var h0=m.offsetHeight,t0=b.getBoundingClientRect().top;b.click();var h1=m.offsetHeight,t1=b.getBoundingClientRect().top;b.click();return [h0,h1,Math.round(t1-t0),m.offsetHeight]})()')
        chk('390: «Acercar» en la Isla no hace crecer el mapa ni mueve el botón',r[0]==r[1]==r[3] and abs(r[2])<=1,r)
      if w==1280:
        m=await ev('fetch("manifest.json").then(r=>r.json()).then(j=>j.icons.map(i=>i.src+" "+(i.purpose||"")).join(","))')
        chk('manifiesto con icono de JROV (192, 512 y maskable)','icon-maskable-512.png' in m and 'icon-512.png' in m,m)
        ap=await ev('fetch("apple-touch-icon.png").then(r=>r.ok)');chk('icono para iPhone',ap)
      chk('%d: sin errores de JS'%w,not err,err[:3])
      rr=[u for u in rotas if 'supabase' not in u and 'mitopia.test' in u];chk('%d: sin imágenes ni archivos rotos'%w,not rr,rr[:4])
      await c.close()
  print('%d OK · %d MAL'%(len(ok),len(mal)))
asyncio.run(main())
