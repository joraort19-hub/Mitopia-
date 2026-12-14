import asyncio,json,sys
sys.path.insert(0,'/root/w/volver')
import prueba as P
from playwright.async_api import async_playwright
OUT='/mnt/project-files/mitopia-v23/capturas-v23.4/'
NUEVAS=['coco','algodon','ambrosia','baston','baya','bollovapor','chocolate','colacion','sopa','elote','empanadamar','ensalada','fresa','galletajengibre','galletaluna','hamburguesaveg','heladoarcoiris','huevodino','jugo','fantasma_dulce','mango','manzana','manzanacaramelo','maiz','pan','panvolcan','pastelfresa','pescado','ponche','ramen','rosca','sushi','taco','tamal','te','zanahoria']
def estado():
    d=P.estado()
    for it in d['origins'][0]['localStorage']:
        if it['name'].endswith(':inv'):
            v=json.loads(it['value']); v['inv']={k:1 for k in NUEVAS[:20]}; it['value']=json.dumps(v)
    return d
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await b.new_context(viewport={'width':1280,'height':900},service_workers='block',storage_state=estado(),device_scale_factor=2);await c.route(P.O+'/**',P.m.serve)
    pg=await c.new_page(); err=[]; pg.on('pageerror',lambda e:err.append(str(e)))
    for u in sys.argv[1:]:
        await pg.goto(P.O+'/'+u); await pg.wait_for_timeout(1200)
        n=u.replace('.html','').replace('?','-').replace('=','-')
        await pg.screenshot(path=OUT+n+'.png',full_page=True)
        # imágenes rotas
        rot=await pg.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)")
        print(u,'rotas',len(rot))
    print('errores',err)
asyncio.run(main())
