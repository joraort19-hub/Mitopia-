import sys, asyncio, pathlib, json
from playwright.async_api import async_playwright
ROOT = pathlib.Path('/root/w/web/mitopia-web')
JS = r'''(()=>{const P=new DOMParser,views=['','tres','perfil'];let n=0,bad=[],tapa=0,sinSobre=0;
const chk=(svg,tag)=>{n++;const d=P.parseFromString(svg,'image/svg+xml');if(d.querySelector('parsererror')||!/^<svg/.test(svg)||/NaN|undefined/.test(svg))bad.push(tag)};
for(const sp of SPECIES){for(const v of views)for(const pose of ['stand','sit','jump','wave','curl']){const p=newPet(sp.id);chk(petSVG(p,{vista:v,pose}),sp.id+'/'+v+'/'+pose)}
  for(const g of [30,120]){const p=newPet(sp.id);p.growth=g;for(const v of views)chk(petSVG(p,{vista:v}),sp.id+'/g'+g+'/'+v)}}
ACC.forEach((a,i)=>{const sp=SPECIES[i%SPECIES.length],p=newPet(sp.id);p.acc={[a.slot]:a.id};const v=views[i%3];try{chk(petSVG(p,{vista:v}),sp.id+'+'+a.id+'/'+v)}catch(e){bad.push('EXC '+sp.id+'+'+a.id+' '+e.message)}});
const hats=ACC.filter(a=>a.slot==='cabeza').slice(0,12);
for(const sp of SPECIES)for(const h of hats){const p=newPet(sp.id);p.acc={cabeza:h.id,cara:'redondos',cuello:'bufanda',mano:(ACC.find(a=>a.slot==='mano')||{}).id,pies:(ACC.find(a=>a.slot==='pies')||{}).id,espalda:(ACC.find(a=>a.slot==='espalda')||{}).id};for(const v of views){const s=petSVG(p,{vista:v});chk(s,sp.id+'+'+h.id+'/'+v)}}
return JSON.stringify({n,bad:bad.slice(0,20),nbad:bad.length,acc:ACC.length,sp:SPECIES.length})})()'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for page in ['motor/arte.html','motor/motor.html','motor/juegos.html']:
            pg = await b.new_page()
            await pg.goto((ROOT/page).as_uri()+'?modo=captura')
            await pg.wait_for_timeout(3000)
            try: print(page, await pg.evaluate(JS))
            except Exception as e: print(page,'ERR',str(e)[:300])
            await pg.close()
        await b.close()
asyncio.run(main())
