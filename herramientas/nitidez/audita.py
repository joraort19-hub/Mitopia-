import asyncio,importlib.util,sys,json,collections
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
JS=r"""async (dpr)=>{
 const out=[];
 const vis=e=>{const r=e.getBoundingClientRect();return r.width>8&&r.height>8&&getComputedStyle(e).visibility!='hidden'&&r.bottom>-2000};
 const real=new Map(); const dims=u=>{ if(!real.has(u)) real.set(u,new Promise(res=>{const i=new Image();i.onload=()=>res([i.naturalWidth,i.naturalHeight]);i.onerror=()=>res([0,0]);i.src=u})); return real.get(u)};
 for(const im0 of document.images){ if(!im0.complete||!im0.naturalWidth||!vis(im0))continue; const r=im0.getBoundingClientRect(); const dd=await dims(im0.currentSrc||im0.src); const im={naturalWidth:dd[0]||im0.naturalWidth,naturalHeight:dd[1]||im0.naturalHeight,currentSrc:im0.currentSrc,src:im0.src}; const imEl=im0;
   const fit=getComputedStyle(imEl).objectFit; let need=r.width*dpr, needh=r.height*dpr;
   let ratio=Math.min(im.naturalWidth/need, im.naturalHeight/needh);
   if(fit=='cover') ratio=Math.max(im.naturalWidth/need, im.naturalHeight/needh); 
   out.push({k:'img',src:(im.currentSrc||im.src).replace(location.origin+'/',''),nw:im.naturalWidth,nh:im.naturalHeight,w:Math.round(r.width),h:Math.round(r.height),ratio:+ratio.toFixed(2)});}
 const seen=new Map();
 const els=[document.documentElement,document.body,...document.body.querySelectorAll('*')];
 for(const e of els){ for(const ps of [null,'::before','::after']){ const cs=getComputedStyle(e,ps); const bi=cs.backgroundImage; if(!bi||bi=='none'||!bi.includes('url('))continue;
   if(ps&&cs.content=='none')continue;
   const urls=[...bi.matchAll(/url\("?([^")]+)"?\)/g)].map(m=>m[1]).filter(u=>!u.startsWith('data:'));
   if(!urls.length)continue; let r=e.getBoundingClientRect(); if(e===document.body||e===document.documentElement||cs.position=='fixed') r={width:innerWidth,height:innerHeight};
   if(r.width<8||r.height<8)continue; const sz=cs.backgroundSize;
   for(const u of urls){ let d=seen.get(u); if(!d){ d=await new Promise(res=>{const i=new Image();i.onload=()=>res([i.naturalWidth,i.naturalHeight]);i.onerror=()=>res([0,0]);i.src=u}); seen.set(u,d);} if(!d[0])continue;
     let need;
     if(sz.includes('cover')) need=Math.max(r.width*dpr/d[0], r.height*dpr/d[1]);
     else if(sz.includes('contain')) need=Math.min(r.width*dpr/d[0], r.height*dpr/d[1]);
     else { const m=sz.split(' ')[0]; let w=m.endsWith('px')?parseFloat(m):m.endsWith('%')?r.width*parseFloat(m)/100:d[0]; need=w*dpr/d[0]; }
     out.push({k:'bg'+(ps||''),sel:e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className=='string'?'.'+e.className.split(' ')[0]:''),src:u.replace(location.origin+'/',''),nw:d[0],nh:d[1],w:Math.round(r.width),h:Math.round(r.height),sz,ratio:+(1/need).toFixed(2)}); } } }
 return out;}"""
async def main():
    W,H,D=int(sys.argv[1]),int(sys.argv[2]),float(sys.argv[3]); out=sys.argv[4]
    pages=sorted(f.name for f in S.ROOT.glob('*.html'))
    res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=D,service_workers='block',storage_state='/tmp/estado_pets.json'); await ctx.route(S.ORI+'/**',S.serve)
        sem=asyncio.Semaphore(5)
        async def uno(n):
            async with sem:
                pg=await ctx.new_page()
                try:
                    await pg.goto(S.ORI+'/'+n,timeout=30000); await pg.wait_for_timeout(1800)
                    await pg.evaluate("window.scrollTo(0,document.body.scrollHeight)"); await pg.wait_for_timeout(700); await pg.evaluate("window.scrollTo(0,0)")
                    res[n]=await pg.evaluate(JS,D)
                except Exception as e: res[n]=[{'err':str(e)[:100]}]
                await pg.close()
        await asyncio.gather(*[uno(n) for n in pages]); await b.close()
    json.dump(res,open(out,'w'))
asyncio.run(main())
