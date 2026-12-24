# Prueba de v23.8: mapas con vida, clima, noche, zoom, rareza, ambiente, identidad por tierra, mochila en cuadrícula
import asyncio,sys,json
sys.path.insert(0,'/root/w/volver')
from prueba import ctx_,O
from playwright.async_api import async_playwright
ok=[];mal=[]
def chk(n,c,info=''):
  (ok if c else mal).append(n); print(('OK  ' if c else 'MAL ')+n+(' · '+str(info)[:300] if info and not c else ''))
TIERRAS=['isla','aurora','caldera','coralina','cempasuchil','draco','dulce','heroes','oasis']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await ctx_(b,False,1280,850,device_scale_factor=1);pg=await c.new_page()
    err=[];pg.on('pageerror',lambda e:err.append(str(e)[:200]));pg.on('console',lambda m:m.type=='error' and 'ERR_TUNNEL' not in m.text and err.append('console: '+m.text[:200]))
    async def ir(u,t=900):
      await pg.goto(O+'/'+u);await pg.wait_for_timeout(t)
    async def limpia(): await pg.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(e=>e.remove())')
    for k in TIERRAS+['central']:
      await ir('mapa.html' if k=='central' else ('isla.html' if k=='isla' else 'ciudad-%s.html'%k))
      d=await pg.evaluate('({t:document.body.dataset.tierra,v:document.querySelectorAll(".mapa .vida238").length,p:document.querySelectorAll(".mapa .p238").length,m:!!document.querySelector(".mapa .marco238"),cl:(document.querySelector(".clima238")||{}).innerText||"",a:!!document.querySelector(".amb238")})')
      chk('%s: capa de vida con partículas'%k,d['v']==1 and d['p']>=6,d)
      chk('%s: identidad y marco'%k,d['t']==k and d['m'],d)
      chk('%s: clima del día'%k,'Hoy en' in d['cl'],d)
      chk('%s: botón de ambiente'%k,d['a'],d)
      if k in('aurora','coralina','cempasuchil','central'):
        await limpia();await pg.locator('.mapa').first.screenshot(path='/tmp/v238-mapa-%s.png'%k)
    cl1=await pg.evaluate('MITOPIA_V238.clima("aurora")');cl2=await pg.evaluate('MITOPIA_V238.clima("aurora")')
    chk('clima estable en el día',cl1==cl2,(cl1,cl2))
    # juego toma la tierra
    await ir('juego-trineo.html',1500);chk('juego de Aurora con identidad de Aurora',await pg.evaluate('document.body.dataset.tierra')=='aurora')
    # ambiente: encender y apagar
    await ir('ciudad-coralina.html');await limpia()
    await pg.click('.amb238');await pg.wait_for_timeout(400)
    chk('ambiente encendido',await pg.evaluate('MITOPIA_V238.amb()') and 'on' in await pg.evaluate('document.querySelector(".amb238").className'))
    chk('preferencia guardada',await pg.evaluate('JSON.parse(localStorage.getItem("mitopia_pref")||"{}").ambiente')==True)
    await pg.click('.amb238');await pg.wait_for_timeout(200)
    chk('ambiente apagado',not await pg.evaluate('MITOPIA_V238.amb()'))
    # zoom al tocar un lugar del mapa
    await ir('mapa.html');await limpia()
    href=await pg.evaluate('(document.querySelector(".mapa area[href$=\'.html\']")||{}).getAttribute&&document.querySelector(".mapa area[href$=\'.html\']").getAttribute("href")')
    await pg.evaluate('(()=>{var a=document.querySelector(".mapa area[href$=\'.html\']");var e=new MouseEvent("click",{bubbles:true,cancelable:true,clientX:400,clientY:500});a.dispatchEvent(e)})()')
    await pg.wait_for_timeout(150)
    chk('zoom al tocar una tierra',await pg.evaluate('document.querySelector(".mapa").classList.contains("zoom238")'))
    await pg.wait_for_timeout(1500)
    chk('navega a la tierra tocada',pg.url.endswith(href),(pg.url,href))
    chk('llegada con animación',await pg.evaluate('!!document.querySelector(".llega238")'))
    # noche (hora 22)
    c3=await ctx_(b,False,1280,850,device_scale_factor=1);await c3.add_init_script('(()=>{const D=Date;const f=new D();f.setHours(22,0,0,0);const off=f-D.now();class X extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}};window.Date=X})()')
    p3=await c3.new_page();await p3.goto(O+'/ciudad-dulce.html');await p3.wait_for_timeout(1000)
    chk('de noche: tinte y lucecitas',await p3.evaluate('document.querySelector(".mapa").classList.contains("noche238")&&document.querySelectorAll(".luz238").length>=10'))
    chk('de noche: letrero dice noche','noche' in await p3.evaluate('document.querySelector(".clima238").innerText'))
    await p3.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(e=>e.remove())');await p3.locator('.mapa').first.screenshot(path='/tmp/v238-mapa-dulce-noche.png')
    # carta por rareza
    await ir('boutique.html');await limpia()
    await pg.wait_for_function('Object.keys(MDAT.acc||{}).length>100',timeout=15000)
    acc=await pg.evaluate('(()=>{var A=MDAT.acc,best=null;for(var k in A){var r=A[k];if(/Legend/.test(r[3])&&String(r[6])==="z"&&r[2]>0){best=k;break}}return best})()')
    r=await pg.evaluate('MITOPIA_V238.rareza("acc",%s)'%json.dumps(acc)) if acc else -1
    chk('rareza legendaria detectada',r==4,(acc,r))
    await pg.evaluate('MDAT.acc[%s]&&0'%json.dumps(acc)) if acc else None
    await ir('boutique.html?dlg=ok&t=com&id=ambrosia',1200)
    chk('carta con etiqueta de rareza',await pg.evaluate('!!document.querySelector(".dlg .etq-rz238")'),await pg.evaluate('(document.querySelector(".dlg")||{}).innerText'))
    chk('rayos detrás del objeto',await pg.evaluate('!!document.querySelector(".dlg .rayos238")'))
    await pg.screenshot(path='/tmp/v238-carta-rareza.png')
    if acc:
      await ir('bazar.html?dlg=ok&t=acc&id=%s'%acc,1300)
      chk('legendario: brillo dorado y confeti',await pg.evaluate('!!document.querySelector(".dlg .rz238.r4")&&!!document.querySelector(".confeti238")'))
      await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/v238-carta-legendaria.png')
    # mochila
    await ir('mochila.html');await limpia()
    n=await pg.evaluate('document.querySelectorAll(".m238-it").length')
    chk('mochila en cuadrícula',n>=1,n)
    await pg.click('.m238-it');await pg.wait_for_timeout(200)
    chk('tocar un objeto lo elige y ofrece darlo',await pg.evaluate('!document.querySelector(".m238-accion").hidden && document.querySelector(".m238-accion a").href.includes("accion=comer")'))
    chk('y lo marca en la lista de comida',await pg.evaluate('document.querySelector("select[name=comida]").value===document.querySelector(".m238-it.elegido").dataset.id'))
    await pg.fill('.m238-busca','zzzz');chk('buscar filtra',await pg.evaluate('[...document.querySelectorAll(".m238-it")].every(e=>e.hidden)'))
    await pg.fill('.m238-busca','');chk('buscar vacío muestra todo',await pg.evaluate('[...document.querySelectorAll(".m238-it")].some(e=>!e.hidden)'))
    await pg.screenshot(path='/tmp/v238-mochila.png',full_page=True)
    # celular
    c2=await ctx_(b,False,390,844,device_scale_factor=1);p2=await c2.new_page();p2.on('pageerror',lambda e:err.append('cel: '+str(e)[:200]))
    for u in ['mochila','ciudad-oasis','mapa','isla']:
      await p2.goto(O+'/'+u+'.html');await p2.wait_for_timeout(900)
      w=await p2.evaluate('document.documentElement.scrollWidth');chk('celular %s sin desborde'%u,w<=392,w)
    await p2.goto(O+'/mochila.html');await p2.wait_for_timeout(900);await p2.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(e=>e.remove())');await p2.screenshot(path='/tmp/v238-cel-mochila.png')
    bt=await p2.evaluate('(()=>{var a=document.querySelector(".amb238"),ab=document.querySelector("#abajo");if(!a||!ab)return null;return a.getBoundingClientRect().bottom<=ab.getBoundingClientRect().top+1})()')
    await p2.goto(O+'/isla.html');await p2.wait_for_timeout(900)
    bt=await p2.evaluate('(()=>{var a=document.querySelector(".amb238"),ab=document.querySelector("#abajo");if(!a)return "sin botón";if(!ab)return true;return a.getBoundingClientRect().bottom<=ab.getBoundingClientRect().top+1})()')
    chk('celular: botón de ambiente encima de la barra',bt is True,bt)
    chk('sin errores de JS',not err,err)
    print('\n%d bien, %d mal'%(len(ok),len(mal)));await b.close()
asyncio.run(main())
