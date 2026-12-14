# v23.3: cada rueda se gira 3 veces al día con contador independiente
import asyncio,sys,re
sys.path.insert(0,'/root/w/volver')
from prueba import ctx_,O
from playwright.async_api import async_playwright
ok=[];mal=[]
def chk(n,c,i=''):
  (ok if c else mal).append(n);print(('OK  ' if c else 'MAL ')+n+(' · '+str(i) if not c else ''))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await ctx_(b,True,1280,850,device_scale_factor=1);pg=await c.new_page()
    err=[];pg.on('pageerror',lambda e:err.append(str(e)[:160]))
    async def av(): return await pg.evaluate('(document.querySelector("#aviso")||{}).textContent||""')
    async def dyn(): return await pg.inner_text('#rueda-dyn')
    for en,nom,marco in [('','Gran Árbol','fantasia'),('dulce','Torre Dona','dulce'),('aurora','Carrito','neon')]:
      q=('?en='+en) if en else ''
      await pg.goto(O+'/rueda.html'+q);await pg.wait_for_timeout(700)
      chk(nom+': empieza con 3 de 3','3 de 3' in await dyn(),await dyn())
      for i in range(1,4):
        href=await pg.get_attribute('#rueda-dyn a.btn','href')
        await pg.goto(O+'/'+href);await pg.wait_for_timeout(5600)
        a=await av()
        chk(nom+' vuelta %d aceptada'%i,'Ya diste' not in a and ('Te quedan %d de 3'%(3-i) in a if i<3 else 'Ya usaste tus 3' in a),a)
        src=await pg.evaluate('document.querySelector(".r22-marco").getAttribute("src")')
        chk(nom+' vuelta %d sigue en su rueda'%i,marco in src,src)
      d=await dyn()
      chk(nom+': sin botón tras 3 vueltas','Ya diste tus 3' in d and not await pg.query_selector('#rueda-dyn a.btn'),d)
      await pg.goto(O+'/rueda.html?accion=rueda'+('&en='+en if en else ''));await pg.wait_for_timeout(1200)
      chk(nom+': cuarta vuelta rechazada','Ya diste tus 3' in await av(),await av())
    await pg.goto(O+'/diarias.html');await pg.wait_for_timeout(900)
    t=await pg.inner_text('#contenido')
    chk('Diarias muestran las 3 ruedas','Torre Dona' in t and 'Carrito de la suerte' in t,t[:600])
    chk('sin errores JS',not err,err)
    print(len(ok),'OK',len(mal),'MAL')
asyncio.run(main())
