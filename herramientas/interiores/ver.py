import asyncio,importlib.util as iu,sys
sp=iu.spec_from_file_location('sitio','/root/w/tools/site.py'); m=iu.module_from_spec(sp); sp.loader.exec_module(m)
sys.path.insert(0,'/root/w/interiores'); from datos import L
from playwright.async_api import async_playwright
from PIL import Image
W=int(sys.argv[1]); pags=[x[1] for x in L]+['boutique-cabeza-1','mercado-2']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':W,'height':1100 if W>500 else 844},service_workers='block',storage_state='/tmp/estado_pets.json')
        await ctx.route(m.ORI+'/**',m.serve); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
        ims=[]
        for pag in pags:
            await pg.goto(m.ORI+'/'+pag+'.html'); await pg.wait_for_timeout(1200)
            el=pg.locator('.escena22, .interior.int-foto').first
            await el.evaluate('e=>e.scrollIntoView({block:"start"})'); await pg.evaluate('scrollBy(0,-20)'); await pg.wait_for_timeout(400)
            await pg.screenshot(path='/tmp/v.png'); ims.append(Image.open('/tmp/v.png').convert('RGB'))
            d=await pg.evaluate('[...document.querySelectorAll(".escena22 img,.int-foto img")].map(i=>i.currentSrc.split("/").pop()+" "+i.naturalWidth)')
            print(pag,d)
        print('errores',errs)
        await b.close()
    k=4 if W>500 else 6; tw=600 if W>500 else 300
    ims=[i.resize((tw,round(i.height*tw/i.width))) for i in ims]; h=ims[0].height
    for g in range(0,len(ims),k*2):
        grp=ims[g:g+k*2]; out=Image.new('RGB',(tw*k,h*((len(grp)+k-1)//k)),'white')
        for j,im in enumerate(grp): out.paste(im,((j%k)*tw,(j//k)*h))
        out.save('/tmp/int-%d-%d.jpg'%(W,g//(k*2)),quality=80)
asyncio.run(main())
