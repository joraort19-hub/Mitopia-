"""Vista previa del Gran Tablero 3D para Juegos (320×240, 640×480, 960×720)."""
import asyncio, sys
sys.path.insert(0, '/root/w/mj/prueba')
from juegos import serve, ARGS, ORI
from playwright.async_api import async_playwright
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
    ctx=await b.new_context(viewport={'width':640,'height':480},device_scale_factor=3)
    await ctx.route(ORI+'/**',serve); pg=await ctx.new_page()
    await pg.goto(ORI+'/juegos3d/juego.html?j=tablero&demo=1&rapido=1&gl=1&esp=pelusi&auto=1')
    for _ in range(120):
      if await pg.evaluate('window.__mj && window.__mj.estado')=='jugando': break
      await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(float(sys.argv[1]) if len(sys.argv)>1 else 2500)
    await pg.evaluate("document.querySelectorAll('.evento').forEach(e=>e.remove())")
    await pg.screenshot(path='/tmp/prev-tablero3d.png'); await b.close()
  im=Image.open('/tmp/prev-tablero3d.png').convert('RGB')
  for n,w in (('tablero-3x.webp',960),('tablero-2x.webp',640),('tablero.webp',320)):
    im.resize((w,w*3//4),Image.LANCZOS).save('/root/w/tab3d/site/'+n,quality=84,method=6)
  im.resize((960,720),Image.LANCZOS).save('/tmp/prev3d.jpg',quality=85)
asyncio.run(main())
