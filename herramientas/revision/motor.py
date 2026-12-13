"""Pasada del motor de arte: 45 especies × todos los pinceles, y cada accesorio del catálogo en una especie distinta; por iframe (arte.html) y por Worker (arte-w.js)."""
import asyncio,importlib.util,json,sys,time
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
JS=r'''async (modo)=>{
 let post,on;
 if(modo==='iframe'){const f=document.createElement('iframe');f.src='motor/arte.html?modo=arte';document.body.appendChild(f);
   await new Promise(r=>{addEventListener('message',function h(e){if(e.data&&e.data.tipo==='listo'){removeEventListener('message',h);r()}})});
   post=m=>f.contentWindow.postMessage(m,'*');on=fn=>addEventListener('message',e=>fn(e.data));
   window.__W=f.contentWindow;
 }else{const w=new Worker('motor/arte-w.js');await new Promise(r=>{w.addEventListener('message',function h(e){if(e.data&&e.data.tipo==='listo'){w.removeEventListener('message',h);r()}});setTimeout(r,8000)});
   post=m=>w.postMessage(m);on=fn=>w.addEventListener('message',e=>fn(e.data));}
 const pend={};on(d=>{if(d&&d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}});
 const pide=(id,msg)=>new Promise(r=>{pend[id]=r;post(Object.assign({id},msg));setTimeout(()=>{if(pend[id]){delete pend[id];r({svg:'TIMEOUT'})}},20000)});
 const M=window.MDAT;const esp=Object.keys(M.esp),pin=Object.keys(M.pin);
 let acc=[];try{acc=Object.keys(M.acc)}catch(e){}
 const base=s=>({name:'x',species:s,c1:M.esp[s][3],c2:M.esp[s][4],c3:M.esp[s][5],eye:M.esp[s][6],pattern:'liso',eyes:'brillantes',mouth:'sonrisa',cheeks:true,size:1,build:1,acc:{},growth:999});
 const P=new DOMParser();let n=0;const bad=[];
 const chk=(svg,tag)=>{n++;if(!svg||svg==='TIMEOUT'||!/^<svg/.test(svg)){bad.push(tag+' '+String(svg).slice(0,60));return}
   if(/NaN|undefined/.test(svg.replace(/base64,[A-Za-z0-9+\/=]+/g,'')))bad.push(tag+' NaN/undefined');const d=P.parseFromString(svg,'image/svg+xml');if(d.querySelector('parsererror'))bad.push(tag+' parse')};
 let i=0;
 for(const s of esp){for(const b of pin){const p=base(s);p.paint=b;const r=await pide('p'+(i++),{tipo:'criatura',pet:p,o:{expr:'happy',pose:'stand'}});chk(r.svg,s+'/'+b)}}
 const slot={};for(const a of acc){const x=M.acc[a];slot[a]=x[1]}
 let j=0;for(const a of acc){const s=esp[j%esp.length];const p=base(s);p.acc={[slot[a]]:a};j++;const r=await pide('a'+(i++),{tipo:'criatura',pet:p,o:{expr:['happy','sad','sleep','eat'][j%4],pose:['stand','sit','jump','curl'][j%4]}});chk(r.svg,s+'/'+a)}
 return {n,bad:bad.slice(0,40),nbad:bad.length,esp:esp.length,pin:pin.length,acc:acc.length};}'''
async def main():
    async with async_playwright() as p:
        b,ctx=await S.nuevo(p); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.goto(S.ORI+'/vestidor.html'); await pg.wait_for_timeout(2500)
        # carga el catálogo de objetos completo si la página no lo trae
        import glob,os
        objs=[os.path.basename(f) for f in glob.glob('/root/w/web/mitopia-web/obj-*.js') if not os.path.basename(f).startswith('obj-r-')]
        for o in objs:
            await pg.add_script_tag(url=S.ORI+'/'+o)
        print('acc cargados',await pg.evaluate("window.MDAT&&MDAT.acc?Object.keys(MDAT.acc).length:-1"))
        for modo in ('iframe','worker'):
            t=time.time(); r=await pg.evaluate(JS,modo); print(modo,json.dumps(r,ensure_ascii=False)[:1500],'%.0fs'%(time.time()-t),flush=True)
        print('errores página',errs[:10]); await b.close()
asyncio.run(main())
