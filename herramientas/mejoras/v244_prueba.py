# Prueba de v24.4: reembolso de accesorios viejos y Curiosidades, especies retiradas, puestos con piezas de autor,
# compra y Cuarto con capa de efecto, Boutique depurada, sin imágenes rotas.
import asyncio,os,sys,json,re
sys.path.insert(0,'/root/w/volver')
from prueba import ctx_,O,lee_avisos
from playwright.async_api import async_playwright
DATOS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','portal','src','datos')
RETIRADOS=json.load(open(os.path.join(DATOS,'objetos-retirados.json')))
MUEBLES={m[0]:m for m in json.load(open(os.path.join(DATOS,'muebles.json')))}
ok=[];mal=[]
def chk(n,c,info=''):
  (ok if c else mal).append(n); print(('OK  ' if c else 'MAL ')+n+(' · '+str(info)[:300] if info and not c else ''))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await ctx_(b,False,1280,850,device_scale_factor=1);pg=await c.new_page()
    err=[];rotas=[]
    pg.on('pageerror',lambda e:err.append(str(e)[:200]));pg.on('console',lambda m:m.type=='error' and 'ERR_TUNNEL' not in m.text and err.append('console: '+m.text[:200]))
    pg.on('response',lambda r:r.status>=400 and rotas.append(r.url))
    async def ir(u,t=1000): await pg.goto(O+'/'+u);await pg.wait_for_timeout(t)
    async def ev(js): return await pg.evaluate(js)
    async def fija(js): await ev('(()=>{var c=MITOPIA_PRUEBAS.partida();%s;MITOPIA_PRUEBAS.guarda()})()'%js)
    async def limpia(): await ev('document.querySelectorAll(".dlg,.avisos236").forEach(e=>e.remove())')
    await ir('index.html',1300)
    q=RETIRADOS;viejo=sorted(q)[0];viejo2=sorted(q)[5]
    chk('1,851 accesorios en la lista de retiro',len(q)==1851,len(q))
    chk('34 especies, sin Aria/Lanitas/Tilo',await ev('Object.keys(MDAT.esp).length===34&&!("aria" in MDAT.esp&&Object.keys(MDAT.esp).indexOf("aria")>=0)&&Object.keys(MDAT.esp).indexOf("tilo")<0'))
    # 1) reembolso de accesorios y curiosidades; especie retirada
    await fija('c.owned.push(%s,%s);c.pets[0].acc.cabeza=%s;c.cajaFuerte["acc:%s"]=2;c.clasico.cosas={"juguete-pelota":2,"lla-nieve":1,"rec-isla":1,"cof-bosque":1};c.clasico.frutales=[{id:"x"}];c.pets[0].species="tilo";c.clasico.m244={}'%(json.dumps(viejo),json.dumps(viejo2),json.dumps(viejo),viejo2))
    m0=await ev('MITOPIA_PRUEBAS.partida().coins')
    await ir('mochila.html',1500)
    st=await ev('(quita=>{var c=MITOPIA_PRUEBAS.partida();return{mp:c.coins,owned:c.owned.filter(i=>quita.includes(i)).length,acc:c.pets[0].acc.cabeza||"",caja:Object.keys(c.cajaFuerte).filter(k=>k.indexOf("acc:")===0&&quita.includes(k.slice(4))).length,cosas:c.clasico.cosas,fr:c.clasico.frutales.length,sp:c.pets[0].species,antes:c.pets[0].antes}})(%s)'%json.dumps(list(RETIRADOS)))
    esper=q[viejo]+q[viejo2]*3
    chk('accesorios viejos fuera (mochila, criatura y caja fuerte)',st['owned']==0 and st['acc']=='' and st['caja']==0,st)
    chk('se devolvió lo que costaron los accesorios + curiosidades',st['mp']-m0>=esper and st['mp']-m0<=esper+40000,(st['mp']-m0,esper))
    chk('Curiosidades: quedan recuerdos y cofres (arte de JROV); llaves fuera',st['cosas']=={'rec-isla':1,'cof-bosque':1} and st['fr']==0,st)
    chk('Tilo pasa a Nébulo',st['sp']=='nebulo' and st['antes']=='tilo',st)
    avs=await lee_avisos(pg)
    chk('avisos de retiro y de especie',('Accesorios con arte nuevo' in avs) and ('nueva especie' in avs) and ('Baúl de las mareas' in avs),[que for que in ('Accesorios con arte nuevo','nueva especie','Baúl de las mareas') if que not in avs]+[avs])
    await ir('mochila.html',1200);m1=await ev('MITOPIA_PRUEBAS.partida().coins');chk('el reembolso no se repite',m1==st['mp'],(m1,st['mp']))
    # 2) puestos con piezas de autor
    await fija('c.coins=2e6')
    await ir('puesto.html?t=isla',1800);nacc=await ev('Object.keys(MDAT.acc||{}).length');chk('481 accesorios en el catálogo',nacc==481,nacc)
    for t in ['aurora','isla','heroes','caldera','dulce']:   # v27.2: cada pieza se vende en la tienda de su familia; el puesto enseña las suyas
      await ir('puesto.html?t='+t,1500)
      k=await ev('[...document.querySelectorAll("#surtido-dyn .pz244 a.verde-b")].map(a=>a.getAttribute("href").split("id=")[1]).sort()')
      n=await ev('MITOPIA_SURTIDO.reglas.hoy(MITOPIA_SURTIDO.reglas.puestoDe("%s")).giros.filter(g=>g.tipo==="pz").flatMap(g=>g.ids).sort()'%t)
      chk('puesto %s: sus %d piezas de autor'%(t,len(n)),k==n and len(n)>0,(k,n))
    await ir('puesto.html?t=aurora',1500);await limpia()
    fx=await ev('document.querySelectorAll(".pz244 img.fx244").length');chk('cada pieza trae su capa de efecto',fx==22,fx)
    anim=await ev('getComputedStyle(document.querySelector(".pz244 img.fx244")).animationName');chk('el efecto respira (animación)',anim=='brillo244',anim)
    await pg.screenshot(path='/tmp/v244/puesto-aurora.png',full_page=True)
    href=await ev('document.querySelector(".pz244 a.verde-b").getAttribute("href")');pid=href.split('id=')[1]
    m2=await ev('MITOPIA_PRUEBAS.partida().coins');await ir(href,1500)
    a=await ev('(document.querySelector("#aviso")||{}).textContent||""');chk('comprar una pieza de autor',a.startswith('Compraste'),a)
    m3=await ev('MITOPIA_PRUEBAS.partida().coins');pr=MUEBLES[pid][2];chk('se cobra su precio',m2-m3==pr,(m2,m3,pr))
    await limpia()
    chk('la pieza está en el cuarto con su efecto',await ev('!!document.querySelector(".cuarto243 .mb24 img.fx244")'))
    chk('caja «Piezas de autor de las tierras» con la pieza',await ev('document.querySelectorAll("#cuarto-dyn .pz244caja .pz244").length')==1)
    await pg.screenshot(path='/tmp/v244/cuarto.png',full_page=True)
    await ir('cuarto.html?accion=mueble&id='+pid,1200);a=await ev('(document.querySelector("#aviso")||{}).textContent||""');chk('no se compra dos veces','Ya tienes' in a,a)
    # 3) Boutique, adoptar, especies, curiosidades
    await ir('boutique-varios-1.html',1500);chk('la dirección de la Boutique de antes abre la Tienda de Magia, con tarjetas',await ev('/boutique[.]html$/.test(location.pathname)&&document.querySelectorAll("#surtido-dyn .tarjeta").length>=5'))
    await ir('adoptar.html',1200);chk('Refugio sin Aria, Lanitas ni Tilo',await ev('!document.querySelector("[data-esp=aria],[data-esp=lanitas],[data-esp=tilo]")'))
    await ir('especies.html',1200);chk('Especies: 34',await ev('document.querySelectorAll(".mitpets245 a.mp245").length===34&&!document.getElementById("tilo")&&!document.querySelector("#tilo,[data-id=tilo],a[href$=\'#tilo\']")'))
    await ir('curiosidades.html',1500);chk('Curiosidades: sin juguetes ni libros',await ev('!/juguetes, libros/.test(document.body.innerText)'))
    await ir('curiosidades.html?ver=cof',1500);chk('Curiosidades: 4 cofres con dibujo de JROV',await ev('document.querySelectorAll("#curiosidades-dyn svg image[href*=cofre]").length')>=4)
    await fija('c.clasico.cosas["cof-nieve"]=1;c.clasico.visTie=c.clasico.visTie||{};c.clasico.visTie.aurora=1')
    await ir('curiosidades.html?ver=cof&accion=cosa_usa&k=cof-nieve',1500);a=await ev('(document.querySelector("#aviso")||{}).textContent||""');chk('el cofre de Aurora abre sin llave (Aurora visitada)','se abrió' in a,a)
    await ir('index.html',1300);chk('pie con v24.4 o posterior',await ev('/v2(4\\.[4-9]|[5-9]\\.\\d)/.test(document.body.innerText)'))
    await ir('heraldo-2026-12.html',1300);chk('noticia v24.4 en Noticias (la portada guarda solo las más nuevas)',await ev('!!document.getElementById("n24-4")'))
    chk('sin insignias pixeladas en el pie',await ev('!document.querySelector(".botones88")'))
    rot=[u for u in rotas if 'mitopia.test' in u]
    chk('sin imágenes ni archivos rotos',not rot,rot[:8])
    chk('sin errores de JavaScript',not err,err[:5])
    print('\n%d OK · %d MAL'%(len(ok),len(mal)))
import os;os.makedirs('/tmp/v244',exist_ok=True);asyncio.run(main())
