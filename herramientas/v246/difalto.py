"""difalto.py pagina ancho [n]: carga n veces y muestra los hijos de #contenido cuyo alto cambia entre cargas"""
import asyncio,json,sys,importlib.util
sp=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
from playwright.async_api import async_playwright
P=sys.argv[1];W=int(sys.argv[2]);N=int(sys.argv[3]) if len(sys.argv)>3 else 3
J='''(()=>{var o=[];var w=function(e,d){[].forEach.call(e.children,function(c,i){var r=c.getBoundingClientRect();o.push(d+c.tagName+'.'+String(c.className).slice(0,30)+'#'+c.id+' y'+Math.round(r.top+scrollY)+' h'+Math.round(r.height)+' '+(c.textContent||'').trim().slice(0,50).replace(/\\s+/g,' '));d.length<4&&w(c,d+'  ')})};w(document.body,'');return o})()'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':W,'height':860 if W>600 else 780},service_workers='block',storage_state=json.load(open('/tmp/estado_pets.json')),**({'is_mobile':True,'has_touch':True,'device_scale_factor':2} if W<600 else {}))
    await ctx.route(m.ORI+'/**',m.serve)
    pg=await ctx.new_page(); prev=None
    for i in range(N):
      if i==0: await pg.goto(m.ORI+'/'+P,wait_until='load')
      else: await pg.reload(wait_until='load')
      await pg.wait_for_timeout(2500); cur=await pg.evaluate(J)
      if prev:
        import difflib
        print('--- carga',i); [print(l) for l in difflib.unified_diff(prev,cur,lineterm='',n=0) if not l.startswith(('---','+++','@@'))]
      prev=cur
asyncio.run(main())
