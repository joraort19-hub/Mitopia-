import asyncio,json,importlib.util,sys
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
O=m.ORI
def estado(mod=False):
    d=json.load(open('/tmp/estado_pets.json'))
    if mod:
        for it in d['origins'][0]['localStorage']:
            if it['name'].endswith(':inv'):
                v=json.loads(it['value']);v['brushes']={'rojo':2,'mofeta':1,'agua':1,'ini_azul':1};v['cajaFuerte']={'pin:pastel':1,'com:manzana':1};it['value']=json.dumps(v)
            if it['name'].endswith(':pets'):
                v=json.loads(it['value']);v['pets'][0]['paint']='estrellado';it['value']=json.dumps(v)
    return d
async def ctx_(b,mod=False,w=1280,h=800,**k):
    c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',storage_state=estado(mod),**k);await c.route(O+'/**',m.serve);return c
async def lee_avisos(pg):
    """Lo que hay por leer en el rincón de avisos (v27.4), y lo deja leído. Las tarjetas hacen fila y esperan a que no haya
    ventanas abiertas: se cierran las ventanas y se van leyendo y quitando hasta que no salga otra."""
    leidos=[]
    for vuelta in range(12):
        await pg.wait_for_timeout(400)
        salen=await pg.evaluate("""()=>{document.querySelectorAll('.dlg').forEach(ventana=>ventana.remove());
          const tarjetas=[...document.querySelectorAll('.ra-lista > *')],dicen=tarjetas.map(tarjeta=>tarjeta.innerText);
          tarjetas.forEach(tarjeta=>window.MITOPIA_AVISOS.quita(tarjeta));return dicen}""")
        leidos+=[texto for texto in salen if texto not in leidos]
        if vuelta>1 and not salen: break
    return ' | '.join(leidos)
F=[]
def ok(c,msg):
    print(('OK  ' if c else 'MAL ')+msg); c or F.append(msg)
async def atras(pg,n):
    r=[]
    for _ in range(n):
        a=pg.locator('a.volver').first
        if not await a.count(): break
        async with pg.expect_navigation(): await a.click()
        r.append(pg.url.split('/')[-1])
    return r
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await ctx_(b);pg=await c.new_page()
    for u in ['index.html','mapa.html','isla.html','pinceles.html','boutique.html','boutique-cabeza-1.html']: await pg.goto(O+'/'+u)
    await pg.goto(O+'/boutique-cabeza-1.html?aviso=hola')
    r=await atras(pg,5);ok(r==['boutique.html','pinceles.html','isla.html','mapa.html','index.html'],'ruta normal '+str(r))
    c2=await ctx_(b);pg=await c2.new_page();await pg.goto(O+'/boutique-cabeza-1.html')
    r=await atras(pg,4);ok(r==['boutique.html','isla.html','mapa.html','index.html'],'entrada directa '+str(r))
    pg=await c2.new_page();await pg.goto(O+'/juego-lava.html');r=await atras(pg,2);ok(r==['juegos.html','isla.html'],'directa juego '+str(r))
    c3=await ctx_(b);pg=await c3.new_page()
    for u in ['index.html','isla.html','pinceles.html','isla.html','fuente.html']: await pg.goto(O+'/'+u)
    r=await atras(pg,2);ok(r==['isla.html','index.html'],'ciclo '+str(r))
    for u in ['mapa.html','ciudad-coralina.html','pinceles.html']: await pg.goto(O+'/'+u)
    await pg.go_back();ok(pg.url.endswith('ciudad-coralina.html'),'atrás del navegador')
    r=await atras(pg,3);ok(r==['mapa.html','index.html'],'tras atrás del navegador '+str(r))
    # migración de pinceles
    c4=await ctx_(b,True);pg=await c4.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    await pg.goto(O+'/pinceles.html');await pg.wait_for_timeout(600)
    n=await pg.locator('.tarjeta[data-t=pin]').count();ok(n==31,'31 pinceles en la tienda (%d)'%n)
    await pg.goto(O+'/mochila.html');await pg.wait_for_timeout(600)
    ls=await pg.evaluate("Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mitopia_v1')).map(k=>[k,localStorage[k]]))")
    inv=json.loads([v for k,v in ls.items() if k.endswith(':inv')][0]);pets=json.loads([v for k,v in ls.items() if k.endswith(':pets')][0])
    print(inv['brushes'],inv['cajaFuerte'],pets['pets'][0].get('paint'))
    ok(inv['brushes']=={'navideno':2,'sigilo':1,'agua':2},'pinceles migrados')
    ok(inv['cajaFuerte'].get('pin:bebe')==1 and 'pin:pastel' not in inv['cajaFuerte'],'caja fuerte migrada')
    ok(pets['pets'][0].get('paint')=='dimensional','criatura pintada migrada')
    ok(not er,'sin errores js '+str(er[:3]))
    await pg.goto(O+'/pinceles.html');await pg.screenshot(path='/tmp/v229-pinceles.png',full_page=False)
    await pg.goto(O+'/fuente.html');await pg.wait_for_timeout(800);await pg.screenshot(path='/tmp/v229-fuente.png',full_page=True)
    print('FALLAS',F)
if __name__=="__main__": asyncio.run(main())
