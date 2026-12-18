"""Sonda: toca «¡Que se vaya de viaje!» en expediciones.html y dice a dónde llega y dónde queda la vista.
uso: sonda_exp.py <carpeta del sitio> [ancho]"""
import asyncio,json,sys,pathlib,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
m.ROOT=pathlib.Path(sys.argv[1]); W=int(sys.argv[2]) if len(sys.argv)>2 else 1280
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':W,'height':860},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')))
    await ctx.route(m.ORI+'/**',m.serve); pg=await ctx.new_page()
    await pg.goto(m.ORI+'/expediciones.html'); await pg.wait_for_timeout(3500)
    await pg.evaluate('document.querySelectorAll(".dlg,.avisos236,.carta237").forEach(function(e){e.remove()})')
    el=None
    for e in await pg.query_selector_all('main button, main a.boton, main input[type=submit]'):
      if 'viaje' in ((await e.text_content()) or ''): el=e;break
    st=await pg.evaluate('e=>({y:Math.round(scrollY),top:Math.round(e.getBoundingClientRect().top),form:e.closest("form")?e.closest("form").outerHTML.slice(0,300):"",caja:(e.closest(".caja,.tarjeta,section")||e.parentElement).className})',el)
    print('antes',st)
    await el.click(); 
    for t in (400,1200,2600):
      await pg.wait_for_timeout(t if t==400 else 800 if t==1200 else 1400)
      print(t, pg.url.replace(m.ORI,'')[:110], await pg.evaluate('({y:Math.round(scrollY),aviso:(document.querySelector("#aviso")||{}).textContent||"",avTop:document.querySelector("#aviso")?Math.round(document.querySelector("#aviso").getBoundingClientRect().top):null,boton:!![...document.querySelectorAll("main button")].find(function(b){return /viaje/.test(b.textContent)}),alto:document.documentElement.scrollHeight})'))
    await pg.screenshot(path='/tmp/exp-%s-%d.png'%(m.ROOT.name,W))
    await b.close()
asyncio.run(main())
