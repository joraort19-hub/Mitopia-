import asyncio,json,sys
sys.path.insert(0,'/root/w/volver')
import prueba as P
from playwright.async_api import async_playwright
OUT='/mnt/project-files/mitopia-v23/capturas-v23.4/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    d=P.estado()
    for it in d['origins'][0]['localStorage']:
        if it['name'].endswith(':inv'):
            v=json.loads(it['value']); print([k for k in v if 'clas' in k][:3], list(v.keys())[:30])
    c=await b.new_context(viewport={'width':1280,'height':900},service_workers='block',storage_state=d,device_scale_factor=2);await c.route(P.O+'/**',P.m.serve)
    pg=await c.new_page()
    for al in ['omelette','gelatina','sopa','pan']:
        await pg.goto(P.O+'/'+al+'.html'); await pg.wait_for_timeout(800)
        await pg.evaluate("""a=>{const k=Object.keys(localStorage).find(k=>k.endsWith(':inv'));const v=JSON.parse(localStorage[k]);const c=v.clasico=v.clasico||{};c.platos=c.platos||{};MDAT.platos[a][1].forEach((x,i)=>{if(i!=2)c.platos[x[0]]=i+1});localStorage[k]=JSON.stringify(v)}""",al)
        await pg.reload(); await pg.wait_for_timeout(800)
        
        g=pg.get_by_text('¡Genial!')
        if await g.count(): await g.first.click(); await pg.wait_for_timeout(400)
        el=pg.locator('#platillo-dyn .caja').first; await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(900)
        print(al, await pg.evaluate("getComputedStyle(document.querySelector('#platillo-dyn .tarjeta')).opacity"), await pg.locator('#platillo-dyn .tarjeta b').all_inner_texts())
        await el.screenshot(path=OUT+'coleccion-'+al+'.png')
asyncio.run(main())
