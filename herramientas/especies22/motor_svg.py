import asyncio,importlib.util,json,sys
spec=importlib.util.spec_from_file_location('sitio','/root/w/tools/site.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
from playwright.async_api import async_playwright
JS='''async (jobs)=>{
 const f=document.createElement('iframe');f.src='motor/arte.html?modo=arte';document.body.appendChild(f);
 await new Promise(r=>{addEventListener('message',function h(e){if(e.data&&e.data.tipo==='listo'){removeEventListener('message',h);r()}})});
 const out={};
 for(const [id,msg] of jobs){
   out[id]=await new Promise(r=>{const h=e=>{if(e.data&&e.data.id===id){removeEventListener('message',h);r(e.data.svg||JSON.stringify(e.data))}};addEventListener('message',h);f.contentWindow.postMessage(Object.assign({id},msg),'*');setTimeout(()=>r('TIMEOUT'),15000)});
 }
 return out;}'''
async def run(jobs,root='/root/w/web/mitopia-web'):
    S.ROOT=__import__('pathlib').Path(root)
    async with async_playwright() as p:
        b,ctx=await S.nuevo(p); pg=await ctx.new_page()
        pg.on('pageerror',lambda e:print('pe',str(e)[:200]))
        pg.on('console',lambda m:print('con',m.text[:200]) if m.type=='error' else None)
        await pg.goto(S.ORI+'/404.html')
        out=await pg.evaluate(JS,jobs); await b.close(); return out
if __name__=='__main__':
    jobs=json.load(open(sys.argv[1])); out=asyncio.run(run(jobs, sys.argv[3] if len(sys.argv)>3 else '/root/w/web/mitopia-web'))
    json.dump(out,open(sys.argv[2],'w'))
