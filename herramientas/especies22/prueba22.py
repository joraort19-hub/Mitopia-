import asyncio,sys,importlib.util,json
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b,ctx=await S.nuevo(p)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:200])); pg.on('console',lambda m: m.type=='error' and errs.append('CE '+m.text[:200]))
        pg.on('response',lambda r: r.status>=400 and errs.append('404 '+r.url[-60:]))
        await pg.goto(S.ORI+'/entrar.html'); await pg.wait_for_timeout(1200)
        await pg.fill('#form-crear [name=nick]','Prueba223'); await pg.fill('#form-crear [name=clave]','Clave-223x'); await pg.fill('#form-crear [name=clave2]','Clave-223x'); await pg.check('#form-crear [name=reglas]'); await pg.check('#form-crear [name=permiso]')
        await pg.click('#form-crear button'); await pg.wait_for_timeout(2500)
        await pg.goto(S.ORI+'/adoptar.html?especie=boti#adoptar-form'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/t_adoptar.png',full_page=False)
        await pg.fill('#ad-nombre','Azulín'); await pg.click('#adoptar-form button.verde-b'); await pg.wait_for_timeout(2500)
        print('tras adoptar',pg.url)
        keys=await pg.evaluate("Object.keys(localStorage)"); print(keys)
        k=[x for x in keys if x.startswith('mitopia_v1:') and x.endswith(':pets')] or [x for x in keys if 'pets' in x]
        print('k',k)
        v=json.loads(await pg.evaluate("k=>localStorage.getItem(k)",k[0]))
        print(json.dumps(v)[:300])
        pets=v['pets'] if 'pets' in v else v
        viejo=json.loads(json.dumps(pets[0])); viejo['species']='grifo'; viejo['name']='Grifito'; viejo['acc']={'cabeza':'mago','cuello':'bufanda'}
        v2=json.loads(json.dumps(pets[0])); v2['species']='panda'; v2['name']='Pandita'; v2['paint']='arcoiris'
        v3=json.loads(json.dumps(pets[0])); v3['species']='ajolote'; v3['name']='Axo'
        pets[:]=[viejo,v2,v3]
        await pg.evaluate("([k,v])=>localStorage.setItem(k,v)",[k[0],json.dumps(v)])
        await pg.goto(S.ORI+'/criaturas.html'); await pg.wait_for_timeout(4000)
        await pg.screenshot(path='/tmp/t_criaturas.png',full_page=True)
        v=json.loads(await pg.evaluate("k=>localStorage.getItem(k)",k[0])); pets=v['pets'] if 'pets' in v else v
        print('migradas',[(x['name'],x['species'],x.get('antes'),x.get('acc'),x.get('paint')) for x in pets])
        for n,f in [('criatura.html?i=0','t_perfil'),('vestidor.html','t_vest'),('especies.html','t_esp'),('colorear.html?e=pogu','t_col'),('index.html','t_index'),('mapa.html','t_mapa')]:
            await pg.goto(S.ORI+'/'+n); await pg.wait_for_timeout(3500); await pg.screenshot(path='/tmp/%s.png'%f)
        print('errores',errs[:12])
        await b.close()
asyncio.run(main())
