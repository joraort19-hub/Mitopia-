# Prueba de v24.0: fama y hora dorada, visitantes, noches especiales, fiestas, misterio del Gran Árbol,
# Gran Colección y estatua, títulos, Mundo vivo, portada, instalar con QR, clubes sin conexión.
import asyncio,sys,json,re
sys.path.insert(0,'/root/w/volver')
from prueba import ctx_,O,lee_avisos
from playwright.async_api import async_playwright
ok=[];mal=[]
def chk(n,c,info=''):
  (ok if c else mal).append(n); print(('OK  ' if c else 'MAL ')+n+(' · '+str(info)[:300] if info and not c else ''))
TIERRAS=['isla','aurora','caldera','coralina','cempasuchil','draco','dulce','heroes','oasis']
def pag(k): return 'mapa.html' if k=='central' else ('isla.html' if k=='isla' else 'ciudad-%s.html'%k)
def reloj(y=None,mo=None,d=None,hh=None):
  s='const f=new D();'
  if y is not None: s+='f.setFullYear(%d,%d,%d);'%(y,mo-1,d)
  if hh is not None: s+='f.setHours(%d,5,0,0);'%hh
  return '(()=>{const D=Date;'+s+'const off=f-D.now();class X extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}};window.Date=X})()'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    err=[]
    async def nueva(script=None,w=1280,h=850):
      c=await ctx_(b,False,w,h,device_scale_factor=1)
      if script: await c.add_init_script(script)
      pg=await c.new_page();pg.on('pageerror',lambda e:err.append(str(e)[:200]));pg.on('console',lambda m:m.type=='error' and 'ERR_TUNNEL' not in m.text and err.append('console: '+m.text[:200]))
      return c,pg
    c,pg=await nueva(reloj(hh=12))
    async def ir(u,t=900,P=None):
      P=P or pg;await P.goto(O+'/'+u);await P.wait_for_timeout(t)
    async def aviso(P=None):
      P=P or pg;return await P.evaluate('(document.querySelector("#aviso:not([hidden])")||{}).innerText||""')
    async def limpia(P=None): await (P or pg).evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(e=>e.remove())')
    # 1) fama por visitar una tierra (una vez al día)
    await ir('ciudad-dulce.html')
    f1=await pg.evaluate('MITOPIA_PRUEBAS.partida().clasico.m240.fama.dulce|0')
    chk('fama al visitar Villa Dulce',f1 in (10,20),f1)
    chk('caja de la tierra con fama y hora dorada',await pg.evaluate('(()=>{var t=document.querySelector(".tierra240");return !!t&&/Tu fama en Villa Dulce/.test(t.innerText)&&/Hora dorada de hoy/.test(t.innerText)})()'))
    await ir('ciudad-dulce.html');chk('la visita cuenta una vez al día',await pg.evaluate('MITOPIA_PRUEBAS.partida().clasico.m240.fama.dulce|0')==f1)
    await ir('juego-petalos.html',1500);chk('abrir un juego de la tierra da fama',await pg.evaluate('MITOPIA_PRUEBAS.partida().clasico.m240.fama.dulce|0')==f1+6)
    # 2) visitantes
    vs=await pg.evaluate('MITOPIA_PRUEBAS.viajeros()')
    chk('3 visitantes en lugares distintos',len(vs)==3 and len({v['k'] for v in vs})==3,vs)
    vs2=await pg.evaluate('MITOPIA_PRUEBAS.viajeros()');chk('los visitantes no cambian en el día',vs==vs2)
    v0=vs[0];await ir(pag(v0['k']))
    chk('el visitante aparece en su mapa',await pg.evaluate('document.querySelectorAll(".mapa .vis240").length')==1)
    otro=[k for k in TIERRAS+['central'] if k not in [v['k'] for v in vs]][0]
    await ir(pag(otro));chk('donde no hay visita no aparece nadie',await pg.evaluate('document.querySelectorAll(".mapa .vis240").length')==0)
    await ir(pag(v0['k']));await limpia()
    co0=await pg.evaluate('0')
    await pg.evaluate('document.querySelector(".vis240").click()');await pg.wait_for_timeout(1200)
    a=await aviso();chk('saludar al visitante da regalo',v0['v'][1] in a and 'Te regaló' in a and '1,500 MP' in a,a)
    chk('ya no aparece después de saludar',await pg.evaluate('document.querySelectorAll(".mapa .vis240").length')==0)
    await ir(pag(v0['k'])+'?accion=visita240&k='+v0['k'],1000);chk('no se saluda dos veces',re.search('Ya saludaste',await aviso()) is not None,await aviso())
    await ir(pag(otro)+'?accion=visita240&k='+otro,1000);chk('visita falsa: no',re.search('no hay visitas',await aviso()) is not None,await aviso())
    # 3) Mundo vivo
    await ir('mundo.html',1200)
    d=await pg.evaluate('({f:document.querySelectorAll(".fama240 tbody tr").length,cal:document.querySelectorAll(".cal240 li").length,hoy:(document.querySelector(".hoy240")||{}).innerText||"",mas:document.querySelectorAll(".mas240 a").length})')
    chk('Mundo vivo: 9 tierras con fama y hora dorada',d['f']==9,d)
    chk('Mundo vivo: calendario de 11 fiestas',d['cal']==11,d)
    chk('Mundo vivo: hoy con viajeros',('Viajeros de visita hoy' in d['hoy']) and d['mas']==4,d)
    await limpia();await pg.screenshot(path='/tmp/v240/mundo.png',full_page=True)
    # 4) portada
    await ir('index.html',1200);chk('portada con «Mundo vivo»',await pg.evaluate('!!document.querySelector(".hoy240-p a.mas")'))
    # 5) instalar con QR
    await ir('instalar.html',1500)
    q=await pg.evaluate('(()=>{var i=document.querySelector(".qr240 img");return{w:i&&i.naturalWidth,pasos:document.querySelectorAll(".inst-pasos h3").length}})()')
    chk('instalar: QR cargado y pasos',q['w']>0 and q['pasos']==3,q)
    await limpia();await pg.screenshot(path='/tmp/v240/instalar.png',full_page=True)
    # 6) clubes sin Mundo en línea
    await ir("clubes.html",11000);chk('clubes sin conexión explica qué falta','Mundo en línea' in await pg.evaluate('document.querySelector("#clubes-dyn").innerText'))
    # 7) misterio
    await ir('misterio.html',1000)
    chk('misterio: capítulo 1 cerrado sin pistas',await pg.evaluate('document.querySelectorAll(".cap240.cerrado").length')>=4)
    await ir('misterio.html?accion=misterio240&cap=0&r=0',1000);chk('sin pistas no se resuelve','faltan pistas' in await aviso(),await aviso())
    await pg.evaluate('(()=>{var m=MITOPIA_PRUEBAS.partida().clasico.m237;m.hz=m.hz||{};["central-2","draco-2","heroes-1","aurora-1","oasis-2","cempasuchil-2","central-0"].forEach(k=>m.hz[k]="2026-12-14");return (()=>{const c=MITOPIA_PRUEBAS.partida();c.last=Date.now()-0*36e5;return MITOPIA_CLASICA.escribe(MITOPIA_PRUEBAS.cuenta(),c)})()})()')
    await ir('misterio.html',1000)
    chk('con la semilla se abre el capítulo 1',await pg.evaluate('document.querySelectorAll(".cap240.abierto .ops240 a").length')==3)
    await ir('misterio.html?accion=misterio240&cap=1&r=1',1000);chk('no se salta capítulos','anterior' in await aviso(),await aviso())
    await ir('misterio.html?accion=misterio240&cap=0&r=2',1000);chk('respuesta equivocada: pista amable sin castigo','no es eso' in await aviso(),await aviso())
    for i,r in [(0,0),(1,1),(2,1)]:
      await ir('misterio.html?accion=misterio240&cap=%d&r=%d'%(i,r),1000);chk('capítulo %d resuelto'%(i+1),'Capítulo resuelto' in await aviso(),await aviso())
    await ir('misterio.html',1000)
    t=await pg.evaluate('document.querySelector(".cap240.cerrado").innerText')
    chk('capítulo 4 pide visitar las nueve tierras','Visitar las nueve tierras' in t,t)
    for k in TIERRAS: await ir(pag(k),500)
    await ir('misterio.html?accion=misterio240&cap=3&r=1',1000);chk('capítulo 4 resuelto','Capítulo resuelto' in await aviso(),await aviso())
    await ir('isla.html',1000);chk('la isla ofrece plantar la semilla',await pg.evaluate('!!document.querySelector(".florece240-txt a[href*=plantar240]")'))
    await ir('mapa.html?accion=plantar240',1000);chk('solo se planta en el Centro de Mitopía','Centro de Mitopía' in await aviso(),await aviso())
    await ir('isla.html?accion=plantar240',1200);a=await aviso();chk('plantar la semilla: final del misterio','Guardián del Gran Árbol' in a and '50,000' in a,a)
    await ir('isla.html',1000);chk('el Gran Árbol florece',await pg.evaluate('document.querySelector(".mapa").classList.contains("florece240")&&!!document.querySelector(".florece240-txt")'))
    await limpia();await pg.locator('.mapa').first.screenshot(path='/tmp/v240/isla-florece.png')
    await ir('misterio.html',1000);await limpia();await pg.screenshot(path='/tmp/v240/misterio.png',full_page=True)
    chk('misterio completo',await pg.evaluate('document.querySelectorAll(".cap240.hecho").length')==4)
    # 8) títulos
    tits=await pg.evaluate('MITOPIA_PRUEBAS.titulos()');chk('título de Guardián ganado','Guardián del Gran Árbol' in tits,tits)
    await ir('mundo.html?accion=titulo240&t='+'Guardi%C3%A1n%20del%20Gran%20%C3%81rbol',1000);chk('elegir título','Ahora tu título' in await aviso(),await aviso())
    await ir('mundo.html?accion=titulo240&t=Rey',1000);chk('título ajeno: no','todavía no es tuyo' in await aviso(),await aviso())
    # 9) Gran Colección
    await ir('coleccion.html',2500)
    d=await pg.evaluate('({f:document.querySelectorAll(".col240-f").length,carg:/cargando/.test(document.querySelector(".col240").innerText),pc:MITOPIA_PRUEBAS.coleccion()})')
    chk('Gran Colección: 7 categorías cargadas',d['f']==7 and not d['carg'],d)
    if d['pc']>=15:
      await ir('coleccion.html?accion=coleccion240&n=0',1500);chk('cobrar nivel bronce','bronce' in await aviso(),await aviso())
      await ir('plaza.html',1500);chk('estatua en la Plaza',await pg.evaluate('!!document.querySelector(".plaza240 .estatua240 img")'))
      await limpia();el=pg.locator('.plaza240');await el.screenshot(path='/tmp/v240/estatua.png')
    else:
      await ir('coleccion.html?accion=coleccion240&n=0',1500);chk('bronce sin llegar: no','Te falta' in await aviso(),await aviso())
    await ir('coleccion.html?accion=coleccion240&n=3',1500);chk('diamante sin llegar: no','Te falta' in await aviso() or 'Ya cobraste' in await aviso(),await aviso())
    await ir('coleccion.html',2000);await limpia();await pg.screenshot(path='/tmp/v240/coleccion.png',full_page=True)
    # 10) hora dorada de Caldera
    hd=await pg.evaluate('MITOPIA_PRUEBAS.horaDorada("caldera")')
    c2,p2=await nueva(reloj(hh=hd))
    await p2.goto(O+'/ciudad-caldera.html');await p2.wait_for_timeout(1500)
    m=await p2.evaluate('MITOPIA_PRUEBAS.partida().clasico.m240')
    chk('hora dorada: propina y fama doble',m['propD'].get('caldera') and (m['fama'].get('caldera')|0)==20,(hd,m['fama'],m['propD']))
    chk('hora dorada: aviso','Hora dorada' in await lee_avisos(p2))
    # 11) noche de Gemínidas (14 de diciembre, 10 de la noche)
    c3,p3=await nueva(reloj(2026,12,14,22))
    await p3.goto(O+'/mapa.html');await p3.wait_for_timeout(1200)
    n=await p3.evaluate('MITOPIA_PRUEBAS.noche(new Date())');chk('14 de diciembre: lluvia de Gemínidas',n and 'Gemínidas' in n['nombre'],n)
    chk('estrella fugaz en el mapa de noche',await p3.evaluate('!!document.querySelector(".mapa .estrella240")'))
    await p3.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(e=>e.remove())');await p3.locator('.mapa').first.screenshot(path='/tmp/v240/mapa-estrella.png')
    await p3.goto(O+'/mapa.html?accion=estrella240');await p3.wait_for_timeout(1000);a=await aviso(p3);chk('pedir un deseo','Pediste un deseo' in a and '3,000' in a,a)
    await p3.goto(O+'/mapa.html?accion=estrella240');await p3.wait_for_timeout(1000);chk('un deseo por noche','Ya pediste' in await aviso(p3))
    chk('sin estrella después del deseo',not await p3.evaluate('!!document.querySelector(".mapa .estrella240")'))
    c4,p4=await nueva(reloj(2026,12,15,12))
    await p4.goto(O+'/mapa.html');await p4.wait_for_timeout(900);chk('de día no hay estrella',not await p4.evaluate('!!document.querySelector(".estrella240")'))
    chk('luna llena detectada (24 de diciembre de 2026)',(await p4.evaluate('(MITOPIA_PRUEBAS.noche(new Date(2026,11,24,12))||{}).id'))=='luna')
    chk('noche normal sin evento',await p4.evaluate('MITOPIA_PRUEBAS.noche(new Date(2026,11,9,12))') is None)
    # 12) fiestas
    c5,p5=await nueva(reloj(2026,12,24,12))
    await p5.goto(O+'/mundo.html');await p5.wait_for_timeout(1200)
    chk('24 de diciembre: Navidad',(await p5.evaluate('MITOPIA_PRUEBAS.fiesta()'))[0]=='navidad')
    chk('Mundo vivo anuncia la fiesta','¡Hoy es Navidad!' in await p5.evaluate('document.querySelector(".hoy240").innerText'))
    await p5.goto(O+'/mundo.html?accion=fiesta240');await p5.wait_for_timeout(1000);a=await aviso(p5);chk('regalo de la fiesta','Feliz Navidad' in a and '5,000' in a,a)
    await p5.goto(O+'/mundo.html?accion=fiesta240');await p5.wait_for_timeout(1000);chk('un regalo por fiesta','Ya recibiste' in await aviso(p5))
    await p5.goto(O+'/ciudad-aurora.html');await p5.wait_for_timeout(1200);chk('fiesta: fama doble en su tierra',(await p5.evaluate('MITOPIA_PRUEBAS.partida().clasico.m240.fama.aurora|0')) in (20,40))
    c6,p6=await nueva(reloj(2027,1,1,12))
    await p6.goto(O+'/index.html');await p6.wait_for_timeout(1000);chk('1 de enero: Año Nuevo',(await p6.evaluate('MITOPIA_PRUEBAS.fiesta()'))[0]=='anio')
    chk('la portada avisa la fiesta','Año Nuevo' in await p6.evaluate('(document.querySelector(".hoy240-p")||{}).innerText||""'))
    c7,p7=await nueva(reloj(2026,12,14,12))
    await p7.goto(O+'/mundo.html?accion=fiesta240');await p7.wait_for_timeout(900);chk('sin fiesta no hay regalo','no hay fiesta' in await aviso(p7))
    # 13) cada rueda con su tabla
    t=await pg.evaluate('[MITOPIA_PRUEBAS.premiosDeLaRueda("arbol"),MITOPIA_PRUEBAS.premiosDeLaRueda("dulce"),MITOPIA_PRUEBAS.premiosDeLaRueda("aurora")]')
    chk('tablas: suman 100 y la Torre Dona da más comida y el Carrito más pinceles',all(sum(x[1] for x in tb)==100 for tb in t) and t[1][2][1]>t[0][2][1] and t[2][5][1]>t[0][5][1],t)
    await ir('rueda.html?en=aurora',1200);tx=await pg.evaluate('(document.querySelector(".premios240")||{}).textContent||""')
    chk('la página del Carrito muestra sus premios','Carrito' in tx and '24 %' in tx,tx)
    await ir('rueda.html?en=dulce&accion=rueda',1500);a=await aviso()
    chk('la Torre Dona gira sin cuenta en línea','gira=' in pg.url and 'en=dulce' in pg.url and 'aviso=' in pg.url,(a,pg.url))
    # 14) celular
    c8,p8=await nueva(reloj(hh=12),390,800)
    for u in ['mundo.html','misterio.html','coleccion.html','instalar.html','clubes.html','ciudad-dulce.html']:
      await p8.goto(O+'/'+u);await p8.wait_for_timeout(1500)
      ov=await p8.evaluate('document.documentElement.scrollWidth-innerWidth');chk('celular sin desbordar: '+u,ov<=1,ov)
    await p8.goto(O+'/mundo.html');await p8.wait_for_timeout(1200);await p8.evaluate('document.querySelectorAll(".dlg,.avisos236").forEach(e=>e.remove())');await p8.screenshot(path='/tmp/v240/mundo-cel.png',full_page=True)
    chk('sin errores de JavaScript',not err,err[:4])
    await b.close()
  print();print(len(ok),'bien,',len(mal),'mal')
asyncio.run(main())
