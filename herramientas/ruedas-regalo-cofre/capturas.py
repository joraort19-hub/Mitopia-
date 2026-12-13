import asyncio,sys
sys.path.insert(0,'/root/w/volver')
from prueba import ctx_,O
from playwright.async_api import async_playwright
D='/mnt/project-files/mitopia-v23/capturas-v23.2/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await ctx_(b,True,1280,900,device_scale_factor=2);pg=await c.new_page()
    async def ir(u,t=1300): await pg.goto(O+'/'+u);await pg.wait_for_timeout(t)
    async def foto(sel,n):
      el=await pg.query_selector(sel);await el.scroll_into_view_if_needed();await pg.wait_for_timeout(500);await el.screenshot(path=D+n)
    await ir('ciudad-aurora.html');await ir('ciudad-dulce.html');await ir('isla.html')
    await ir('rueda.html');await foto('.rueda-lugar','rueda-gran-arbol.png')
    await ir('rueda.html?en=dulce');await foto('.rueda-lugar','rueda-villa-dulce.png')
    await ir('rueda.html?en=aurora');await foto('.rueda-lugar','rueda-aldea-aurora.png')
    await ir('regalo.html');await foto('#regalo-dyn','regalo-cerrado.png')
    await ir('regalo.html?accion=regalo',2200);await foto('#regalo-dyn','regalo-abierto.png')
    await ir('curiosidades.html?ver=cof');await foto('#curiosidades-dyn','cofres-curiosidades.png')
    await ir('curiosidades.html?ver=lla&accion=cosa_compra&k=lla-nieve');await ir('curiosidades.html?ver=cof&accion=cosa_compra&k=cof-nieve')
    await ir('curiosidades.html?ver=cof&accion=cosa_usa&k=cof-nieve',1800);await foto('#contenido','cofre-abierto.png')
    await ir('pasaporte.html');await foto('#pasaporte-dyn','pasaporte-tierras.png')
    await ir('tienda-editar.html');await foto('fieldset:has(input[name=diseno]), #tienda-editar-dyn','disenos-de-tienda.png')
    await ir('index.html');await foto('.baldosas, #noticias-hoy','portada.png')
asyncio.run(main())
