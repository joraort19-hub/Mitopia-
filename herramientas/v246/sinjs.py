"""sinjs.py pagina ancho: alto de barra-piel, estandarte, #tira, #jugador sin JS (primer dibujo) y con JS (final)"""
import asyncio,json,sys,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
P=sys.argv[1];W=int(sys.argv[2])
J='''(()=>{var o={};[".barra-piel","header.estandarte","#tira","#jugador","#lateral","#contenido",".estandarte .busca",".estandarte .sup"].forEach(function(s){var e=document.querySelector(s);if(e){var r=e.getBoundingClientRect();o[s]=[Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width)]}});return o})()'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for js in (False,True):
      ctx=await b.new_context(viewport={'width':W,'height':860 if W>600 else 780},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')),**({'is_mobile':True,'has_touch':True,'device_scale_factor':2} if W<600 else {}))
      await ctx.route(m.ORI+'/**',m.serve)
      if not js:
        # primer dibujo: pref.js sí corre (va en <head>), portal.js todavía no
        await ctx.route(m.ORI+'/portal.js',lambda r:r.abort())
        await ctx.add_init_script("setInterval(function(){document.documentElement.classList.remove('cargando245')},50)")
      pg=await ctx.new_page(); await pg.goto(m.ORI+'/'+P,wait_until='load'); await pg.wait_for_timeout(1500)
      print('JS' if js else 'sin JS', await pg.evaluate(J)); await ctx.close()
asyncio.run(main())
