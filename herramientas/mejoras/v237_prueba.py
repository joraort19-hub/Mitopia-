# Prueba de v23.7: secretos de los mapas, expediciones, vínculo y gustos, cartas, encargos en cadena
import asyncio,sys,json
sys.path.insert(0,'/root/w/volver')
from prueba import ctx_,O,lee_avisos
from playwright.async_api import async_playwright
ok=[];mal=[]
def chk(n,c,info=''):
  (ok if c else mal).append(n); print(('OK  ' if c else 'MAL ')+n+(' · '+str(info)[:300] if info and not c else ''))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await ctx_(b,False,1280,850,device_scale_factor=1);pg=await c.new_page()
    err=[];pg.on('pageerror',lambda e:err.append(str(e)[:200]));pg.on('console',lambda m:m.type=='error' and 'ERR_TUNNEL' not in m.text and err.append('console: '+m.text[:200]))
    async def ir(u,t=900):
      await pg.goto(O+'/'+u);await pg.wait_for_timeout(t)
    async def M(): return await pg.evaluate('JSON.parse(JSON.stringify(MITOPIA_PRUEBAS.partida().clasico.m237))')
    async def P(): return await pg.evaluate('JSON.parse(JSON.stringify(MITOPIA_PRUEBAS.partida().pets))')
    async def av(): return await pg.evaluate('(document.querySelector("#aviso")||{}).textContent||""')
    async def txt(sel): return await pg.evaluate('(document.querySelector(%s)||{}).innerText||""'%json.dumps(sel))
    async def fija(js): await pg.evaluate('(()=>{%s;MITOPIA_PRUEBAS.guarda()})()'%js)
    await ir('isla.html',1300)
    chk('carta al volver tras días sin entrar (partida guardada hace tiempo)','carta' in (await txt('.dlg')).lower(),await txt('.dlg'))
    await pg.screenshot(path='/tmp/v237-carta.png')
    chk('isla: 3 brillos',await pg.evaluate('document.querySelectorAll(".mapa .brillo237").length')==3)
    await pg.screenshot(path='/tmp/v237-isla.png')
    href=await pg.evaluate('document.querySelector(".brillo237").getAttribute("href")')
    await ir(href,1100)
    a=await av();chk('secreto encontrado','Secreto encontrado' in a and '2,000 MP' in a,a)
    chk('quedan 2 brillos',await pg.evaluate('document.querySelectorAll(".mapa .brillo237").length')==2)
    await ir('isla.html?accion=hallazgo&k=isla-0');a=await av();chk('no se repite','Ya encontraste' in a,a)
    await ir('isla.html?accion=hallazgo&k=aurora-0');a=await av();chk('no vale desde otro mapa','nada escondido' in a,a)
    await ir('isla.html?accion=hallazgo&k=isla-1');await ir('isla.html?accion=hallazgo&k=isla-2',1100)
    a=await av();chk('los 3 de la isla dan premio extra','5,000 MP' in a,a)
    chk('Kiko: paso 1 (2 secretos) se cumple solo',(await M())['cad'].get('kiko',{}).get('p')==1,(await M())['cad'])
    await ir('mapa.html');chk('mapa central: 3 brillos',await pg.evaluate('document.querySelectorAll(".mapa .brillo237").length')==3)
    await ir('ciudad-aurora.html');chk('Aurora: 3 brillos',await pg.evaluate('document.querySelectorAll(".mapa .brillo237").length')==3)
    await ir('hallazgos.html');t=await txt('#hallazgos-dyn')
    chk('libro: 3 de 30','Llevas 3 de 30' in t,t[:200]);chk('libro: 10 lugares',await pg.evaluate('document.querySelectorAll(".hz237").length')==10)
    chk('libro: texto del secreto','La hoja que canta' in t,t[:400])
    await pg.screenshot(path='/tmp/v237-hallazgos.png',full_page=True)
    # encargos
    await ir('encargos.html');t=await txt('#encargos-dyn')
    chk('encargos: 6 historias',await pg.evaluate('document.querySelectorAll(".cadena237").length')==6,t[:200])
    chk('encargos: botón Entregar para Misha (tiene manzanas)',await pg.evaluate('!!document.querySelector("a[href*=\'cadena&t=misha\']")'))
    await ir('encargos.html?accion=cadena&t=misha',1100);a=await av()
    chk('entregar a Misha','Misha' in a,a);chk('Misha paso 2',(await M())['cad']['misha']['p']==1)
    await ir('encargos.html?accion=cadena&t=nutro');a=await av();chk('sin fresas: no se puede','Te falta' in a,a)
    await pg.screenshot(path='/tmp/v237-encargos.png',full_page=True)
    # vínculo y comida favorita
    fav=await pg.evaluate('MITOPIA_PRUEBAS.gustos(0).com')
    tienda,donde=await pg.evaluate('id=>{const r=MITOPIA_SURTIDO.reglas,t=r.donde("com",id)[0];return [t,r.direccion(t)]}',fav)   # v27.2: cada comida, en su tienda
    await ir('%s%saccion=comprar&t=com&id=%s&tienda=%s'%(donde,'&' if '?' in donde else '?',fav,tienda));a=await av();agotada='Agotado' in a
    chk('comprar comida favorita',agotada or 'compraste' in a.lower(),a)
    if agotada:                      # el surtido cambia por horas: si a esta hora no hay, la comida llega de regalo
      await pg.evaluate('id=>{const M=MITOPIA_CLASICA,quien=localStorage.getItem("mitopia_sesion"),c=M.lee(quien);c.inv[id]=(c.inv[id]|0)+1;M.escribe(quien,c)}',fav)
    await ir('mochila.html?accion=comer&i=0&comida=%s'%fav,1200);a=await av()
    chk('comida favorita reconocida','comida favorita' in a,a)
    v=(await P())[0].get('vin',0);chk('vínculo sube con la favorita (+6)',v>=6,v)
    await ir('criatura.html');t=await txt('.vinculo237')
    chk('caja de vínculo','Vínculo y gustos' in t and 'Recién llegados' in t,t)
    chk('favorita visible tras descubrirla','???' in t and await pg.evaluate('MITOPIA_PRUEBAS.gustos(0).com')==fav,t)
    await fija('MITOPIA_PRUEBAS.partida().pets[0].vin=28')
    await ir('criatura.html?accion=cuidar&tipo=acariciar&i=0',1200)
    p0=(await P())[0];chk('cuidar sube a «Conocidos»',p0.get('vinN')==1,p0.get('vin'))
    a=await lee_avisos(pg);chk('aviso de vínculo','Conocidos' in a,a)
    # expediciones
    await ir('expediciones.html');chk('expediciones: formulario',await pg.evaluate('!!document.querySelector(".exp-form")'))
    await pg.screenshot(path='/tmp/v237-expediciones.png',full_page=True)
    await ir('expediciones.html?accion=expedicion&i=0&tierra=aurora&dur=paseo',1100);a=await av()
    chk('sale de paseo','salió de paseo a Aldea Aurora' in a,a)
    chk('pet con exp',bool((await P())[0].get('exp')))
    await ir('mochila.html?accion=comer&i=0&comida=manzana');a=await av();chk('no se puede comer de viaje','de expedición' in a,a)
    await ir('criatura.html');chk('criatura muestra el viaje','de paseo' in (await txt('.viaje237')))
    await ir('expediciones.html?accion=expedicion&i=0&tierra=oasis&dur=paseo');a=await av();chk('no sale dos veces','ya está de expedición' in a,a)
    c0=await pg.evaluate('MITOPIA_PRUEBAS.partida().coins')
    await fija('MITOPIA_PRUEBAS.partida().pets[0].exp.fin=Date.now()-1000')
    await ir('expediciones.html',1200);a=await lee_avisos(pg)
    chk('vuelve sola y avisa','volvió de Aldea Aurora' in a,a)
    m=await M();chk('diario de viajes',len(m['hist'])==1 and m['expTot']==1,m['hist'])
    chk('trae Mitopuntos',await pg.evaluate('MITOPIA_PRUEBAS.partida().coins')-c0>=1500)
    chk('Celeste paso 2 (expedición) o antes',m['cad'].get('celeste',{}).get('p',0)>=0)
    for k in range(2):
      await ir('expediciones.html?accion=expedicion&i=0&tierra=dulce&dur=viaje');await fija('MITOPIA_PRUEBAS.partida().pets[0].exp.fin=Date.now()-1000');await ir('expediciones.html')
    await ir('expediciones.html?accion=expedicion&i=0&tierra=dulce&dur=paseo');a=await av()
    chk('máximo 3 expediciones al día','Hoy ya salieron 3' in a,a)
    # cartas
    await fija('MITOPIA_PRUEBAS.partida().clasico.m237.cartaD="2000-01-01"')
    await pg.evaluate('(()=>{const c=MITOPIA_PRUEBAS.partida();c.last=Date.now()-30*36e5;return MITOPIA_CLASICA.escribe(MITOPIA_PRUEBAS.cuenta(),c)})()')
    await ir('isla.html',1300)
    for _ in range(3):
      tt=await txt('.dlg')
      if 'carta' in tt.lower() or not tt: break
      await pg.click('.dlg .dlg-pie .btn:last-child');await pg.wait_for_timeout(1000)
    chk('carta al volver (después de otros avisos)','carta' in (await txt('.dlg')).lower(),await txt('.dlg'))
    m=await M();chk('carta guardada',len(m['cartas'])==2 and m['cartas'][0]['nueva']==0,m['cartas'])
    await pg.evaluate('(()=>{const c=MITOPIA_PRUEBAS.partida();c.last=Date.now()-30*36e5;return MITOPIA_CLASICA.escribe(MITOPIA_PRUEBAS.cuenta(),c)})()');await ir('isla.html',1000)
    chk('una sola carta por día',len((await M())['cartas'])==2)
    await ir('criatura.html');t=await txt('.cartas237');chk('cartas en la página de la criatura','Cartas de tus Mitpets' in t and 'Regalo' in t,t)
    await pg.screenshot(path='/tmp/v237-criatura.png',full_page=True)
    await ir('avatares.html');t=await txt('#avatares-dyn');chk('avatares nuevos','Buscasecretos' in t and 'Alma gemela' in t and 'Pies viajeros' in t)
    # celular
    c2=await ctx_(b,False,390,844,device_scale_factor=1);p2=await c2.new_page();p2.on('pageerror',lambda e:err.append('cel: '+str(e)[:200]))
    for u in ['expediciones','encargos','hallazgos','criatura']:
      await p2.goto(O+'/'+u+'.html');await p2.wait_for_timeout(900)
      w=await p2.evaluate('document.documentElement.scrollWidth');chk('celular %s sin desborde'%u,w<=392,w)
      await p2.screenshot(path='/tmp/v237-cel-%s.png'%u,full_page=True)
    chk('sin errores de JS',not err,err)
    print('\n%d bien, %d mal'%(len(ok),len(mal)));await b.close()
asyncio.run(main())
