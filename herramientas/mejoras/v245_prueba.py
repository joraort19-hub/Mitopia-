"""Pruebas de v24.5 en navegador (sitio servido local, partida de prueba)."""
import asyncio,json,sys,copy,importlib.util,time
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
O=m.ORI; F=[]
def ok(c,msg): print(('OK  ' if c else 'MAL ')+msg); c or F.append(msg)
BASE=json.load(open('/tmp/estado_pets.json'))
def estado(fn=None):
  d=copy.deepcopy(BASE); L={i['name']:i for i in d['origins'][0]['localStorage']}
  uid=L['mitopia_sesion']['value']; g=lambda k:json.loads(L['mitopia_v1:'+uid+k]['value'])
  st={'main':g(''),'pets':g(':pets'),'inv':g(':inv')}
  st['main']['coins']=2000000
  fn and fn(st)
  L['mitopia_v1:'+uid]['value']=json.dumps(st['main']);L['mitopia_v1:'+uid+':pets']['value']=json.dumps(st['pets']);L['mitopia_v1:'+uid+':inv']['value']=json.dumps(st['inv'])
  d['origins'][0]['localStorage'].append({'name':'mitopia_cfg_clasico','value':json.dumps({'bazarDias':[0,1,2,3,4,5,6]})})
  return d,uid
async def ctx_(b,fn=None,w=1280,h=860,**k):
  d,uid=estado(fn); c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',storage_state=d,**k); await c.route(O+'/**',m.serve); return c,uid
async def lee(pg,uid,k=''): return json.loads(await pg.evaluate("k=>localStorage.getItem(k)",'mitopia_v1:'+uid+k))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); er=[]
    def mira(pg): pg.on('pageerror',lambda e:er.append(str(e)[:200]))
    # 1) perfil
    c,uid=await ctx_(b); pg=await c.new_page(); mira(pg); await pg.goto(O+'/criatura.html'); await pg.wait_for_timeout(700)
    r=await pg.evaluate("""()=>{var c=document.querySelector('#criatura-dyn .dos>.centro');var k=c?[].map.call(c.children,function(e){return e.tagName+'.'+e.className}):[];var cu=[].filter.call(document.querySelectorAll('#criatura-dyn .caja h2'),function(h){return h.textContent.trim()==='Cuidados'&&!h.closest('.cuida245')}).length;return {k:k,cu:cu,bars:document.querySelectorAll('.cuida245 .n245').length,bt:document.querySelectorAll('.cuida245 .acc245 a.btn').length,nec:document.querySelectorAll('#criatura-dyn .caja .nec').length}}""")
    ok(r['k'][:3]==['H2.','SPAN.retrato-vivo respira','P.'] or (r['k'][0].startswith('H2') and 'retrato-vivo' in r['k'][1]),'nombre arriba y retrato después '+str(r['k']))
    ok(r['k'][-1]=='SECTION.caja cuida245','panel de cuidados justo debajo de la criatura')
    ok(r['bars']==4 and r['bt']==5 and r['cu']==0 and r['nec']==0,'4 barras, 5 botones, sin caja «Cuidados» repetida '+str(r))
    # 2) scroll se queda al cuidar
    await pg.set_viewport_size({'width':1280,'height':500}); await pg.evaluate("document.querySelectorAll('.dlg').forEach(e=>e.remove())"); await pg.evaluate("scrollTo(0,420)"); y0=await pg.evaluate("scrollY")
    async with pg.expect_navigation(): await pg.evaluate("document.querySelector('.cuida245 a.btn.rosa').click()")
    await pg.wait_for_timeout(700); y1=await pg.evaluate("scrollY"); fl=await pg.evaluate("(function(a){return !!a&&!a.hidden&&!!a.closest('#rincon-avisos')&&a.getBoundingClientRect().bottom<=innerHeight&&a.getBoundingClientRect().top>=0})(document.getElementById('aviso'))")
    ok(abs(y1-y0)<30,'la página se queda donde estaba al cuidar (%d→%d)'%(y0,y1)); ok(fl,'el aviso flota a la vista')
    # 3) comidas especiales
    def conAmb(st): st['inv']['inv']['ambrosia']=2; st['inv']['inv']['pz_pan_oro']=1
    c,uid=await ctx_(b,conAmb); pg=await c.new_page(); mira(pg); await pg.goto(O+'/mochila.html'); await pg.wait_for_timeout(600)
    ok(await pg.locator('.m238-it .esp245').count()==2,'la mochila marca las 2 comidas especiales')
    await pg.goto(O+'/mochila.html?accion=comer&i=0&comida=ambrosia'); await pg.wait_for_timeout(600)
    pe=await lee(pg,uid,':pets'); t=pe['pets'][0]; dias=(t.get('lleno245',0)/1000-time.time())/86400
    ok(all(round(t['needs'][k])==100 for k in 'hefl'),'Ambrosía deja todo al 100 '+str(t['needs']))
    import datetime; hoy=datetime.date.today(); fin=datetime.date.fromtimestamp(t['lleno245']/1000); hab=sum(1 for i in range(1,(fin-hoy).days+1) if (hoy+datetime.timedelta(i)).weekday()<5)
    ok(hab==5,'dura 5 días hábiles (hasta %s, %d hábiles)'%(fin,hab))
    av=await pg.inner_text('#aviso'); ok('100 %' in av,'el aviso explica el efecto')
    await pg.evaluate("""([u])=>{var k='mitopia_v1:'+u;var s=JSON.parse(localStorage.getItem(k));s.last=Date.now()-3*86400000;localStorage.setItem(k,JSON.stringify(s))}""",[uid])
    await pg.goto(O+'/criatura.html'); await pg.wait_for_timeout(600); pe=await lee(pg,uid,':pets')
    ok(all(round(pe['pets'][0]['needs'][k])==100 for k in 'hefl'),'tres días después sigue al 100')
    ok(await pg.locator('.cuida245 .lleno245').count()==1,'el perfil muestra hasta cuándo')
    await pg.evaluate("""([u])=>{var k='mitopia_v1:'+u+':pets';var s=JSON.parse(localStorage.getItem(k));s.pets[0].lleno245=Date.now()-1000;localStorage.setItem(k,JSON.stringify(s));var k2='mitopia_v1:'+u;var m=JSON.parse(localStorage.getItem(k2));m.last=Date.now()-60*60000;localStorage.setItem(k2,JSON.stringify(m))}""",[uid])
    await pg.goto(O+'/criatura.html'); await pg.wait_for_timeout(600); pe=await lee(pg,uid,':pets')
    ok(pe['pets'][0]['needs']['h']<100 and 'lleno245' not in pe['pets'][0],'al vencer vuelve a bajar normal')
    # 4) Bazar y Supermercado
    await pg.goto(O+'/mercado-3.html'); await pg.wait_for_timeout(500)
    ok(await pg.locator('[data-id=ambrosia],[data-id=nectar]').count()==0,'el Supermercado ya no vende Ambrosía ni Néctar')
    await pg.goto(O+'/mercado.html?accion=comprar&t=com&id=ambrosia&tienda=mercado'); await pg.wait_for_timeout(400)
    ok('Bazar' in await pg.inner_text('#aviso'),'comprarla en el mercado lo impide y manda al Bazar')
    await pg.goto(O+'/bazar.html'); await pg.wait_for_selector('#surtido-dyn .tarjeta')
    n=await pg.locator('#surtido-dyn .tarjeta[data-t=com]').count(); ok(n==2,'el Bazar muestra los 2 manjares de leyenda (%d)'%n)
    pr=await pg.locator('#surtido-dyn .tarjeta[data-id=ambrosia]').get_attribute('data-p'); ok(pr=='400000','precio 400,000 MP')
    inv0=(await lee(pg,uid,':inv'))['inv'].get('nectar',0)
    await pg.goto(O+'/bazar.html?accion=comprar&t=com&id=nectar&tienda=bazar'); await pg.wait_for_timeout(500)
    inv1=(await lee(pg,uid,':inv'))['inv'].get('nectar',0); av=await pg.inner_text('#aviso')
    ok(inv1==inv0+1 or 'agotad' in av.lower(),'se compra en el Bazar ('+av[:60]+')')
    # 5) máximo 5
    def cinco(st): st['pets']['pets']=(st['pets']['pets']*3)[:5]
    c,uid=await ctx_(b,cinco); pg=await c.new_page(); mira(pg); await pg.goto(O+'/adoptar.html?accion=adoptar&especie=aeris&nombre=Nueva'); await pg.wait_for_timeout(500)
    av=await pg.inner_text('#aviso'); await pg.goto(O+'/criatura.html'); await pg.wait_for_timeout(500); n=await pg.locator('#selc option').count()
    ok('5 Mitpets' in av and n==5,'con 5 ya no se puede adoptar otra (%s, %d)'%(av[:50],n))
    # 6) ruedas sin recargar
    c,uid=await ctx_(b); pg=await c.new_page(); mira(pg); await pg.set_viewport_size({'width':1280,'height':600}); await pg.goto(O+'/rueda.html'); await pg.wait_for_timeout(600)
    await pg.evaluate("document.querySelectorAll('.dlg').forEach(e=>e.remove())"); await pg.evaluate("scrollTo(0,250)"); y0=await pg.evaluate("scrollY"); u0=pg.url; nav=[]
    pg.on('framenavigated',lambda f:f==pg.main_frame and nav.append(f.url))
    await pg.evaluate("document.querySelector('#rueda-dyn a[href*=\"accion=rueda\"]').click()"); await pg.wait_for_selector('.dlg',timeout=9000)
    ok(not nav and pg.url==u0,'girar no recarga la página'); ok(abs(await pg.evaluate("scrollY")-y0)<5,'la página se queda en su lugar')
    t=await pg.inner_text('.dlg'); ok(len(t)>10,'el premio sale en ventana al centro: '+t.replace('\n',' | ')[:90])
    ok('2 de 3' in await pg.inner_text('#rueda-dyn'),'el contador baja a 2 de 3')
    # 7) Enciclopedia de Mitpets
    await pg.goto(O+'/especies.html'); await pg.wait_for_timeout(600); await pg.evaluate("document.querySelectorAll('.dlg').forEach(e=>e.remove())")
    ok(await pg.locator('a.mp245').count()==34,'34 tarjetas de Mitpets'); ok('Mitpets' in await pg.inner_text('h1'),'título Enciclopedia de Mitpets')
    await pg.click('a.mp245#nebulo'); await pg.wait_for_timeout(300)
    ok(await pg.locator('.mpv245:not([hidden]) h2').inner_text()=='Nebulo','vista completa abre la ficha')
    await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(200); h2=await pg.locator('.mpv245 h2').inner_text(); ok(h2!='Nebulo','flecha pasa a la siguiente ('+h2+')')
    await pg.keyboard.press('Escape'); ok(await pg.locator('.mpv245[hidden]').count()==1,'Esc cierra')
    await pg.fill('.mp245-busca','dragon'); await pg.wait_for_timeout(200); vis=await pg.locator('a.mp245:not([hidden])').count(); ok(0<vis<34,'buscar filtra (%d)'%vis)
    await pg.goto(O+'/especies.html#draco'); await pg.wait_for_timeout(600); ok(await pg.locator('.mpv245:not([hidden])').count()==1,'enlace directo #draco abre su ficha')
    ok(not er,'sin errores de JavaScript '+str(er[:3]))
    print('FALLAS',F); sys.exit(1 if F else 0)
asyncio.run(main())
